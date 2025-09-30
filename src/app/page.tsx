import { stakeholderComments } from '@/app/lib/data';
import { analyzeCommentSentiment } from '@/ai/flows/analyze-comment-sentiment';
import { summarizeStakeholderComment } from '@/ai/flows/summarize-stakeholder-comments';
import { extractKeywordsFromComments } from '@/ai/flows/extract-keywords-from-comments';
import type { ProcessedComment } from '@/app/lib/types';
import { SentimentDashboard } from '@/components/sentiment-dashboard';

export const dynamic = 'force-dynamic';

// Helper to add a delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function processComment(comment: (typeof stakeholderComments)[0]): Promise<ProcessedComment> {
  const maxRetries = 1;
  let attempt = 0;
  
  while (attempt <= maxRetries) {
    try {
      // Run sequentially to avoid rate limiting on free tier
      const sentimentResult = await analyzeCommentSentiment({ comment: comment.comment });
      await delay(2000); // Add delay between individual AI calls
      const summaryResult = await summarizeStakeholderComment({ comment: comment.comment });

      return {
        ...comment,
        sentiment: sentimentResult.sentiment,
        sentimentConfidence: sentimentResult.confidence,
        summary: summaryResult.summary,
      };
    } catch (error) {
      attempt++;
      console.error(`Attempt ${attempt}: Failed to process comment ID ${comment.id}:`, error);
      if (attempt > maxRetries) {
        // If all retries fail, return the original comment with default/error values
        return {
          ...comment,
          summary: "Could not generate summary.",
          sentiment: 'neutral' as const,
          sentimentConfidence: 0,
        };
      }
      // Wait before retrying, with a longer delay for the second attempt
      await delay(attempt * 4000); 
    }
  }
  // This should not be reached, but as a fallback:
  return {
    ...comment,
    summary: "Could not generate summary.",
    sentiment: 'neutral' as const,
    sentimentConfidence: 0,
  };
}


export default async function Home() {
  const processedComments: ProcessedComment[] = [];
  for (const comment of stakeholderComments) {
    const processed = await processComment(comment);
    processedComments.push(processed);
    // Add a longer delay between processing each comment to be safe
    await delay(3000);
  }

  const allCommentsText = processedComments
    .map(c => c.comment)
    .join('\n\n');

  let keywords: string[] = [];
  if (allCommentsText) {
    try {
      const keywordsResult = await extractKeywordsFromComments({ comments: allCommentsText });
      keywords = keywordsResult.keywords;
    } catch (error) {
      console.error('Failed to extract keywords:', error);
      keywords = [];
    }
  }
  
  return <SentimentDashboard initialComments={processedComments} keywords={keywords} />;
}
