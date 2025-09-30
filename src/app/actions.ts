'use server';

import { stakeholderComments } from '@/app/lib/data';
import { analyzeCommentSentiment } from '@/ai/flows/analyze-comment-sentiment';
import { summarizeStakeholderComment } from '@/ai/flows/summarize-stakeholder-comments';
import { extractKeywordsFromComments } from '@/ai/flows/extract-keywords-from-comments';
import type { ProcessedComment, StakeholderComment } from '@/app/lib/types';

// Helper to add a delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function processComment(comment: StakeholderComment): Promise<ProcessedComment> {
  const maxRetries = 2;
  let attempt = 0;
  
  while (attempt <= maxRetries) {
    try {
      // Run sequentially to avoid rate limiting on free tier
      const [sentimentResult, summaryResult] = await Promise.all([
        analyzeCommentSentiment({ comment: comment.comment }),
        summarizeStakeholderComment({ comment: comment.comment })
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
      await delay(3000 * attempt); // Exponential backoff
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

export async function processAllComments() {
  // Process all comments in parallel with a delay between each to avoid rate limits
  const commentPromises = stakeholderComments.map((comment, index) => 
    new Promise<ProcessedComment>(resolve => 
      setTimeout(() => resolve(processComment(comment)), index * 2000)
    )
  );

  const processedComments = await Promise.all(commentPromises);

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
      keywords = []; // Ensure keywords is an empty array on error
    }
  }

  return { processedComments, keywords };
}
