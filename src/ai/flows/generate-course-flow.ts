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

const QuestionSchema = z.object({
  question: z.string().describe('The text of the quiz question.'),
  options: z
    .array(z.string())
    .describe('An array of 4 possible answers.'),
  correctAnswerIndex: z
    .number()
    .describe("The 0-based index of the correct answer in the 'options' array."),
});

const ModuleSchema = z.object({
  moduleTitle: z.string().describe('The title of the course module.'),
  topics: z
    .array(z.string())
    .describe('A list of topics covered in this module.'),
  summary: z
    .string()
    .describe('A brief summary of what is covered in the module.'),
  content: z
    .string()
    .describe(
      "Detailed educational content for the module. For quiz modules, this should be instructions for the quiz."
    ),
  questions: z
    .array(QuestionSchema)
    .optional()
    .describe(
      'For quiz modules, provide a list of structured questions. For other modules, this is empty.'
    ),
});

const GenerateCourseOutputSchema = z.object({
  courseTitle: z.string().describe('The title of the generated course.'),
  description: z.string().describe('A brief description of the course.'),
  modules: z
    .array(ModuleSchema)
    .describe('An array of course modules, ending with a quiz module.'),
});
export type GenerateCourseOutput = z.infer<typeof GenerateCourseOutputSchema>;

export async function generateCourse(
  input: GenerateCourseInput
): Promise<GenerateCourseOutput> {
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
  - It MUST have a 'questions' array containing at least 5 questions.
  
  Each question in the 'questions' array must be a JSON object with the following structure:
  - 'question': A string containing the question text.
  - 'options': An array of exactly 4 strings representing the possible answers.
  - 'correctAnswerIndex': A number (0-3) indicating the index of the correct answer in the 'options' array.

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
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
