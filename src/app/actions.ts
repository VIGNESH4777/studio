'use server';

import { stakeholderComments } from '@/app/lib/data';
import { analyzeCommentSentiment } from '@/ai/flows/analyze-comment-sentiment';
import { summarizeStakeholderComment } from '@/ai/flows/summarize-stakeholder-comments';
import { extractKeywordsFromComments } from '@/ai/flows/extract-keywords-from-comments';
import type { ProcessedComment, StakeholderComment } from '@/app/lib/types';

// Helper to add a delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function processComment(comment: StakeholderComment): Promise<ProcessedComment> {
  const maxRetries = 3;
  let attempt = 0;
  
  while (attempt < maxRetries) {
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
      if (attempt >= maxRetries) {
        // If all retries fail, return the original comment with default/error values
        return {
          ...comment,
          summary: "Could not generate summary.",
          sentiment: 'neutral' as const,
          sentimentConfidence: 0,
        };
      }
      // Wait before retrying
      await delay(2000 * attempt); // Basic exponential backoff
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
  const processedComments: ProcessedComment[] = [];
  // Process comments one by one with a delay to avoid rate limits
  for (const comment of stakeholderComments) {
    const processed = await processComment(comment);
    processedComments.push(processed);
    await delay(1000); // 1-second delay between processing each comment
  }

  const allCommentsText = processedComments
    .map(c => c.comment)
    .join('\n\n');

  let keywords: string[] = [];
  if (allCommentsText) {
    try {
      // Retry logic for keyword extraction
      let keywordsResult;
      let attempts = 0;
      while(attempts < 3 && !keywordsResult) {
        try {
          keywordsResult = await extractKeywordsFromComments({ comments: allCommentsText });
          keywords = keywordsResult.keywords;
        } catch(error) {
          attempts++;
          console.error(`Attempt ${attempts} to extract keywords failed:`, error);
          if (attempts >= 3) {
            throw error; // Rethrow after final attempt
          }
          await delay(2000 * attempts);
        }
      }
    } catch (error) {
      console.error('Failed to extract keywords after multiple attempts:', error);
      keywords = []; // Ensure keywords is an empty array on error
    }
  }

  return { processedComments, keywords };
}
