import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-stakeholder-comments.ts';
import '@/ai/flows/extract-keywords-from-comments.ts';
import '@/ai/flows/analyze-comment-sentiment.ts';