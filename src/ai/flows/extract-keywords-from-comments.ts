'use server';
/**
 * @fileOverview Extracts keywords from stakeholder comments using the Gemini model.
 *
 * - extractKeywordsFromComments - A function that takes stakeholder comments as input and returns a list of keywords.
 * - ExtractKeywordsFromCommentsInput - The input type for the extractKeywordsFromComments function.
 * - ExtractKeywordsFromCommentsOutput - The return type for the extractKeywordsFromComments function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractKeywordsFromCommentsInputSchema = z.object({
  comments: z
    .string()
    .describe('The stakeholder comments to extract keywords from.'),
});
export type ExtractKeywordsFromCommentsInput = z.infer<
  typeof ExtractKeywordsFromCommentsInputSchema
>;

const ExtractKeywordsFromCommentsOutputSchema = z.object({
  keywords: z.array(z.string()).describe('The extracted keywords.'),
});
export type ExtractKeywordsFromCommentsOutput = z.infer<
  typeof ExtractKeywordsFromCommentsOutputSchema
>;

export async function extractKeywordsFromComments(
  input: ExtractKeywordsFromCommentsInput
): Promise<ExtractKeywordsFromCommentsOutput> {
  return extractKeywordsFromCommentsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractKeywordsFromCommentsPrompt',
  input: {schema: ExtractKeywordsFromCommentsInputSchema},
  output: {schema: ExtractKeywordsFromCommentsOutputSchema},
  prompt: `You are an expert in natural language processing. Your task is to extract the most relevant keywords and themes from the following stakeholder comments. Identify nouns, noun phrases, and concepts that represent the main topics, concerns, and suggestions. Return a comprehensive list of at least 20-30 keywords.

Comments:
{{comments}}`,
});

const extractKeywordsFromCommentsFlow = ai.defineFlow(
  {
    name: 'extractKeywordsFromCommentsFlow',
    inputSchema: ExtractKeywordsFromCommentsInputSchema,
    outputSchema: ExtractKeywordsFromCommentsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
