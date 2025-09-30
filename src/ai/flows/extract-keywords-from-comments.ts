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
  prompt: `You are an expert in natural language processing. Your task is to extract the most relevant keywords from the following stakeholder comments. The keywords should reflect the main topics and concerns expressed in the comments. Return the keywords as a list of strings.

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
