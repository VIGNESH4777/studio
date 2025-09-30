import { stakeholderComments } from '@/app/lib/data';
import { analyzeCommentSentiment } from '@/ai/flows/analyze-comment-sentiment';
import { summarizeStakeholderComment } from '@/ai/flows/summarize-stakeholder-comments';
import { extractKeywordsFromComments } from '@/ai/flows/extract-keywords-from-comments';
import type { ProcessedComment } from '@/app/lib/types';
import { SentimentDashboard } from '@/components/sentiment-dashboard';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const processedCommentsPromises = stakeholderComments.map(async (comment) => {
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
      console.error(`Failed to process comment ID ${comment.id}:`, error);
      // Return the original comment with default/error values
      return {
        ...comment,
        summary: "Could not generate summary.",
        sentiment: 'neutral' as const,
        sentimentConfidence: 0,
      };
    }
  });

  const processedComments: ProcessedComment[] = await Promise.all(processedCommentsPromises);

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
