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
});

const GenerateCourseOutputSchema = z.object({
  courseTitle: z.string().describe('The title of the generated course.'),
  description: z.string().describe('A brief description of the course.'),
  modules: z.array(ModuleSchema).describe('An array of course modules.'),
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

  The course should be broken down into logical modules, and each module should contain a list of specific topics and a brief summary.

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
