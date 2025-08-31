
'use server';

/**
 * @fileOverview A flow to recommend the optimal manager for a new user based on team structure and expertise.
 * This flow is now deprecated in favor of suggest-optimal-manager.ts and hierarchical data filtering.
 * It remains in case a rollback is needed but is no longer actively used.
 *
 * - recommendOptimalManager - A function that handles the manager recommendation process.
 * - RecommendOptimalManagerInput - The input type for the recommendOptimalManager function.
 * - RecommendOptimalManagerOutput - The return type for the recommendOptimalManager function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {generateTasks, GenerateTasksOutput} from './generate-tasks-flow';

const RecommendOptimalManagerInputSchema = z.object({
  newUserSkills: z.array(z.string()).describe('The skills of the new user.'),
  availableManagers: z
    .array(
      z.object({
        id: z.string().describe('The ID of the available manager.'),
        name: z.string().describe('The name of the available manager.'),
        skills: z
          .array(z.string())
          .describe('The skills of the available manager.'),
        teamSize: z
          .number()
          .describe('The current team size of the available manager.'),
      })
    )
    .describe(
      'A list of available managers with their IDs, names, skills, and team sizes.'
    ),
  teamStructure: z
    .string()
    .describe('The current team structure and reporting lines.'),
});
export type RecommendOptimalManagerInput = z.infer<
  typeof RecommendOptimalManagerInputSchema
>;

const RecommendOptimalManagerOutputSchema = z.object({
  recommendedManagerId: z
    .string()
    .describe('The ID of the recommended manager for the new user.'),
  reason: z.string().describe('The reason why this manager is recommended.'),
  generatedTasks: z
    .array(
      z.object({
        title: z.string().describe('The title of the task.'),
        description: z.string().describe('The description of the task.'),
      })
    )
    .describe('A list of tasks for the new user.'),
});
export type RecommendOptimalManagerOutput = z.infer<
  typeof RecommendOptimalManagerOutputSchema
>;

const generateTasksTool = ai.defineTool(
  {
    name: 'generateTasks',
    description: 'Generates a list of tasks for a new user based on their skills.',
    inputSchema: z.object({
      userSkills: z.array(z.string()).describe('The skills of the new user.'),
    }),
    outputSchema: z.object({
      tasks: z
        .array(
          z.object({
            title: z.string().describe('The title of the task.'),
            description: z.string().describe('The description of the task.'),
          })
        )
        .describe('A list of tasks for the new user.'),
    }),
  },
  async (input) => {
    return await generateTasks(input);
  }
);


export async function recommendOptimalManager(
  input: RecommendOptimalManagerInput
): Promise<RecommendOptimalManagerOutput> {
  return recommendOptimalManagerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendOptimalManagerPrompt',
  input: {schema: RecommendOptimalManagerInputSchema},
  output: {schema: RecommendOptimalManagerOutputSchema},
  tools: [generateTasksTool],
  prompt: `You are an expert in team management and organizational structure.

  Given the following information about a new user, available managers, and the current team structure, recommend the best manager for the new user.

  New User Skills: {{newUserSkills}}

  Available Managers:
  {{#each availableManagers}}
  - ID: {{this.id}}, Name: {{this.name}}, Skills: {{this.skills}}, Team Size: {{this.teamSize}}
  {{/each}}

  Team Structure: {{teamStructure}}

  Consider the new user's skills, the available managers' skills and current team sizes, and the overall team structure to make your recommendation.

  Explain your reasoning for recommending this manager.

  Then, call the generateTasks tool to generate a list of tasks for the new user based on their skills.

  Respond with a valid JSON object.
  `,
});

const recommendOptimalManagerFlow = ai.defineFlow(
  {
    name: 'recommendOptimalManagerFlow',
    inputSchema: RecommendOptimalManagerInputSchema,
    outputSchema: RecommendOptimalManagerOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
