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
  prompt: `Analyze the sentiment of the following stakeholder comment and classify it as one of the following four options: 'positive', 'negative', 'neutral', or 'suggestive'.
- 'positive': The comment expresses clear approval, happiness, or support.
- 'negative': The comment expresses clear disapproval, anger, or opposition.
- 'neutral': The comment is purely informational, expresses no strong opinion, or is indifferent.
- 'suggestive': The comment offers a recommendation, idea, or a potential improvement.

Also provide a confidence score (from 0 to 1) for your analysis.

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
