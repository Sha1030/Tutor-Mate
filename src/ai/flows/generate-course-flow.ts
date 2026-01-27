'use server';
/**
 * @fileOverview Course generation AI agent.
 *
 * - generateCourse - A function that generates a course structure based on a title.
 * - GenerateCourseInput - The input type for the generateCourse function.
 * - GenerateCourseOutput - The return type for the generateCourse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCourseInputSchema = z.object({
  title: z.string().describe('The title of the course to generate.'),
});
export type GenerateCourseInput = z.infer<typeof GenerateCourseInputSchema>;

const ModuleSchema = z.object({
    moduleTitle: z.string().describe('The title of the course module.'),
    topics: z.array(z.string()).describe('A list of topics covered in this module.'),
    summary: z.string().describe('A brief summary of what is covered in the module.'),
    content: z.string().describe("Detailed educational content for the module. For quiz modules, this should be instructions for the quiz."),
    questions: z.array(z.string()).optional().describe("For quiz modules, provide a list of questions. For other modules, this is empty."),
});

const GenerateCourseOutputSchema = z.object({
  courseTitle: z.string().describe('The title of the generated course.'),
  description: z.string().describe('A brief description of the course.'),
  modules: z.array(ModuleSchema).describe('An array of course modules, ending with a quiz module.'),
});
export type GenerateCourseOutput = z.infer<typeof GenerateCourseOutputSchema>;

export async function generateCourse(input: GenerateCourseInput): Promise<GenerateCourseOutput> {
  return generateCourseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCoursePrompt',
  input: {schema: GenerateCourseInputSchema},
  output: {schema: GenerateCourseOutputSchema},
  prompt: `You are an AI curriculum developer. Your task is to generate a structured course outline based on a given title.

  The course should be broken down into logical modules. Each module should contain:
  - A 'moduleTitle'.
  - A list of 'topics'.
  - A 'summary' of the module.
  - Detailed 'content' for the module, at least two paragraphs long.

  The VERY LAST module MUST be a quiz.
  - The 'moduleTitle' for the quiz must be "Final Quiz".
  - Its 'topics' should be a list of the main subjects covered in the course.
  - Its 'summary' should state that this is a final assessment.
  - Its 'content' should provide brief instructions for the quiz.
  - It MUST have a 'questions' array containing at least 5 multiple-choice style questions as strings. For example: "What is the capital of France? A) London, B) Paris, C) Berlin, D) Madrid".

  Regular content modules should have an empty 'questions' array or omit the field.

  Generate a course for the following title: {{{title}}}

  Output a JSON object.
  `,
});

const generateCourseFlow = ai.defineFlow(
  {
    name: 'generateCourseFlow',
    inputSchema: GenerateCourseInputSchema,
    outputSchema: GenerateCourseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
