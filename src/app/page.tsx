import { stakeholderComments } from '@/app/lib/data';
import { analyzeCommentSentiment } from '@/ai/flows/analyze-comment-sentiment';
import { summarizeStakeholderComment } from '@/ai/flows/summarize-stakeholder-comments';
import { extractKeywordsFromComments } from '@/ai/flows/extract-keywords-from-comments';
import type { ProcessedComment } from '@/app/lib/types';
import { SentimentDashboard } from '@/components/sentiment-dashboard';

export const dynamic = 'force-dynamic';

// Helper to add a delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export default async function Home() {
  const processedCommentsPromises = stakeholderComments.map(async (comment) => {
    const maxRetries = 1;
    let attempt = 0;
    
    while (attempt <= maxRetries) {
      try {
        const [sentimentResult, summaryResult] = await Promise.all([
          analyzeCommentSentiment({ comment: comment.comment }),
          summarizeStakeholderComment({ comment: comment.comment }),
        ]);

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
        // Wait before retrying
        await delay(1000); 
      }
    }
    // This should not be reached, but as a fallback:
    return {
      ...comment,
      summary: "Could not generate summary.",
      sentiment: 'neutral' as const,
      sentimentConfidence: 0,
    };
  });

  const processedComments: ProcessedComment[] = await Promise.all(processedCommentsPromises);

  const allCommentsText = processedComments
    .map(c => c.comment)
    .join('\n\n');

  let keywords: string[] = [];
  if (allCommentsText) {
    try {
      const keywordsResult = await extractKeywordsFromComments({ comments: allCommentsTensext });
      keywords = keywordsResult.keywords;
    } catch (error) {
      console.error('Failed to extract keywords:', error);
      keywords = [];
    }
  }
  
  return <SentimentDashboard initialComments={processedComments} keywords={keywords} />;
}
