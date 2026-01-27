'use server';
/**
 * @fileOverview Personalized tutoring session generation AI agent.
 *
 * - generatePersonalizedTutoringSession - A function that generates personalized tutoring sessions.
 * - PersonalizedTutoringSessionInput - The input type for the generatePersonalizedTutoringSession function.
 * - PersonalizedTutoringSessionOutput - The return type for the generatePersonalizedTutoringSession function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedTutoringSessionInputSchema = z.object({
  academicRecord: z
    .string()
    .describe(
      'The student’s academic record, including subjects studied, grades, and areas of difficulty.'
    ),
});
export type PersonalizedTutoringSessionInput = z.infer<
  typeof PersonalizedTutoringSessionInputSchema
>;

const PersonalizedTutoringSessionOutputSchema = z.object({
  sessionTitle: z.string().describe('The title of the tutoring session.'),
  topicsToReview: z
    .array(z.string())
    .describe('List of topics to review during the session.'),
  questions: z
    .array(z.string())
    .describe('List of questions to ask the student during the session.'),
  hints: z
    .array(z.string())
    .describe('List of hints to offer the student for each question.'),
});
export type PersonalizedTutoringSessionOutput = z.infer<
  typeof PersonalizedTutoringSessionOutputSchema
>;

export async function generatePersonalizedTutoringSession(
  input: PersonalizedTutoringSessionInput
): Promise<PersonalizedTutoringSessionOutput> {
  return personalizedTutoringSessionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedTutoringSessionPrompt',
  input: {schema: PersonalizedTutoringSessionInputSchema},
  output: {schema: PersonalizedTutoringSessionOutputSchema},
  prompt: `You are an AI tutor that generates personalized tutoring sessions for students based on their academic record.

  Based on the student's academic record, determine the topics to review, questions to ask, and hints to offer.

  Academic Record: {{{academicRecord}}}

  Output a JSON object with the following keys:
  - sessionTitle: The title of the tutoring session.
  - topicsToReview: A list of topics to review during the session.
  - questions: A list of questions to ask the student during the session.
  - hints: A list of hints to offer the student for each question.
  `,
});

const personalizedTutoringSessionFlow = ai.defineFlow(
  {
    name: 'personalizedTutoringSessionFlow',
    inputSchema: PersonalizedTutoringSessionInputSchema,
    outputSchema: PersonalizedTutoringSessionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
