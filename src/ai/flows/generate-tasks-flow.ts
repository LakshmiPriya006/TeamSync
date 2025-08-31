'use server';
/**
 * @fileOverview A flow to generate a list of tasks for a new user based on their skills.
 *
 * - generateTasks - A function that handles the task generation process.
 * - GenerateTasksInput - The input type for the generateTasks function.
 * - GenerateTasksOutput - The return type for the generateTasks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTasksInputSchema = z.object({
  userSkills: z.array(z.string()).describe('The skills of the new user.'),
});
export type GenerateTasksInput = z.infer<typeof GenerateTasksInputSchema>;

export const GenerateTasksOutputSchema = z.object({
  tasks: z
    .array(
      z.object({
        title: z.string().describe('The title of the task.'),
        description: z.string().describe('The description of the task.'),
      })
    )
    .describe('A list of tasks for the new user.'),
});
export type GenerateTasksOutput = z.infer<typeof GenerateTasksOutputSchema>;

export async function generateTasks(
  input: GenerateTasksInput
): Promise<GenerateTasksOutput> {
  return generateTasksFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTasksPrompt',
  input: {schema: GenerateTasksInputSchema},
  output: {schema: GenerateTasksOutputSchema},
  prompt: `You are an expert in project management.

  Given the following information about a new user, generate a list of tasks for them.

  New User Skills: {{userSkills}}

  Generate a list of tasks for the new user based on their skills.

  Respond with a valid JSON object.
  `,
});

const generateTasksFlow = ai.defineFlow(
  {
    name: 'generateTasksFlow',
    inputSchema: GenerateTasksInputSchema,
    outputSchema: GenerateTasksOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
