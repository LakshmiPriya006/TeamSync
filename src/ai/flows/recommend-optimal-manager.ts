'use server';

/**
 * @fileOverview A flow to recommend the optimal manager for a new user based on team structure and expertise.
 *
 * - recommendOptimalManager - A function that handles the manager recommendation process.
 * - RecommendOptimalManagerInput - The input type for the recommendOptimalManager function.
 * - RecommendOptimalManagerOutput - The return type for the recommendOptimalManager function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendOptimalManagerInputSchema = z.object({
  newUserSkills: z.array(z.string()).describe('The skills of the new user.'),
  availableManagers: z.array(z.object({
    id: z.string().describe('The ID of the available manager.'),
    name: z.string().describe('The name of the available manager.'),
    skills: z.array(z.string()).describe('The skills of the available manager.'),
    teamSize: z.number().describe('The current team size of the available manager.'),
  })).describe('A list of available managers with their IDs, names, skills, and team sizes.'),
  teamStructure: z.string().describe('The current team structure and reporting lines.'),
});
export type RecommendOptimalManagerInput = z.infer<typeof RecommendOptimalManagerInputSchema>;

const RecommendOptimalManagerOutputSchema = z.object({
  recommendedManagerId: z.string().describe('The ID of the recommended manager for the new user.'),
  reason: z.string().describe('The reason why this manager is recommended.'),
});
export type RecommendOptimalManagerOutput = z.infer<typeof RecommendOptimalManagerOutputSchema>;

export async function recommendOptimalManager(input: RecommendOptimalManagerInput): Promise<RecommendOptimalManagerOutput> {
  return recommendOptimalManagerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendOptimalManagerPrompt',
  input: {schema: RecommendOptimalManagerInputSchema},
  output: {schema: RecommendOptimalManagerOutputSchema},
  prompt: `You are an expert in team management and organizational structure.

  Given the following information about a new user, available managers, and the current team structure, recommend the best manager for the new user.

  New User Skills: {{newUserSkills}}

  Available Managers:
  {{#each availableManagers}}
  - ID: {{this.id}}, Name: {{this.name}}, Skills: {{this.skills}}, Team Size: {{this.teamSize}}
  {{/each}}

  Team Structure: {{teamStructure}}

  Consider the new user's skills, the available managers' skills and current team sizes, and the overall team structure to make your recommendation.

  Explain your reasoning for recommending this manager. Respond with a valid JSON object.
  `,
});

const recommendOptimalManagerFlow = ai.defineFlow(
  {
    name: 'recommendOptimalManagerFlow',
    inputSchema: RecommendOptimalManagerInputSchema,
    outputSchema: RecommendOptimalManagerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
