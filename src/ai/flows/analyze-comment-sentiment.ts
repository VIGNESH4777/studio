'use server';

/**
 * @fileOverview A sentiment analysis AI agent for stakeholder comments.
 *
 * - analyzeCommentSentiment - A function that analyzes the sentiment of a comment.
 * - AnalyzeCommentSentimentInput - The input type for the analyzeCommentSentiment function.
 * - AnalyzeCommentSentimentOutput - The return type for the analyzeCommentSentiment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeCommentSentimentInputSchema = z.object({
  comment: z.string().describe('The stakeholder comment to analyze.'),
});
export type AnalyzeCommentSentimentInput = z.infer<typeof AnalyzeCommentSentimentInputSchema>;

const AnalyzeCommentSentimentOutputSchema = z.object({
  sentiment: z
    .enum(['positive', 'negative', 'neutral', 'suggestive'])
    .describe('The sentiment of the comment.'),
  confidence: z.number().describe('The confidence score of the sentiment analysis.'),
});
export type AnalyzeCommentSentimentOutput = z.infer<typeof AnalyzeCommentSentimentOutputSchema>;

export async function analyzeCommentSentiment(input: AnalyzeCommentSentimentInput): Promise<AnalyzeCommentSentimentOutput> {
  return analyzeCommentSentimentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeCommentSentimentPrompt',
  input: {schema: AnalyzeCommentSentimentInputSchema},
  output: {schema: AnalyzeCommentSentimentOutputSchema},
  prompt: `Determine the sentiment of the following stakeholder comment. The sentiment should be one of the following: positive, negative, neutral, or suggestive. Also provide a confidence score between 0 and 1 for your sentiment analysis.

Comment: {{{comment}}}

Output in JSON format.
`,
});

const analyzeCommentSentimentFlow = ai.defineFlow(
  {
    name: 'analyzeCommentSentimentFlow',
    inputSchema: AnalyzeCommentSentimentInputSchema,
    outputSchema: AnalyzeCommentSentimentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
