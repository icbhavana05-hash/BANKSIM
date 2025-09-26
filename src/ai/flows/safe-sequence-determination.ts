'use server';

/**
 * @fileOverview Determines and displays a safe sequence of processes to avoid deadlock using the Banker's Algorithm.
 *
 * - determineSafeSequence - A function that determines a safe sequence based on provided resource allocation data.
 * - SafeSequenceInput - The input type for the determineSafeSequence function.
 * - SafeSequenceOutput - The return type for the determineSafeSequence function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SafeSequenceInputSchema = z.object({
  processes: z
    .number()
    .describe('The number of customers in the system.'),
  resources: z
    .number()
    .describe('The number of capital types in the system.'),
  maxNeed: z
    .array(z.array(z.number()))
    .describe(
      'A 2D array representing the credit line of each customer for each capital type.'
    ),
  allocation: z
    .array(z.array(z.number()))
    .describe(
      'A 2D array representing the current loans of each capital type to each customer.'
    ),
  available: z
    .array(z.number())
    .describe('An array representing the currently available capital of each type.'),
});
export type SafeSequenceInput = z.infer<typeof SafeSequenceInputSchema>;

const SafeSequenceOutputSchema = z.object({
  isSafe: z.boolean().describe('Whether a safe sequence exists or not.'),
  safeSequence: z
    .array(z.number())
    .describe('The safe sequence of customers, if it exists.'),
  explanation: z
    .string()
    .describe('An explanation of how the safe sequence was determined, using banking terms like "customer", "capital", "loans", and "credit lines".'),
});
export type SafeSequenceOutput = z.infer<typeof SafeSequenceOutputSchema>;

export async function determineSafeSequence(
  input: SafeSequenceInput
): Promise<SafeSequenceOutput> {
  return determineSafeSequenceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'safeSequencePrompt',
  input: {schema: SafeSequenceInputSchema},
  output: {schema: SafeSequenceOutputSchema},
  prompt: `You are an expert in the Banker's Algorithm for financial deadlock avoidance. Your audience understands banking, not computer science. Use banking terminology.

  - A "process" is a "customer".
  - A "resource" is a "capital type".
  - "Allocation" is "current loans".
  - "Maximum Need" is "credit lines".
  - "Available" is "available bank capital".
  - "Remaining Need" is "available credit".

  Given the following capital allocation state, determine if a safe sequence exists. A safe sequence is an order in which customers can be serviced without the bank running out of capital. If a safe sequence exists, provide it and explain the step-by-step process. If not, explain why the system is in an unsafe state.

  Number of customers: {{{processes}}}
  Number of capital types: {{{resources}}}
  Credit Lines (Maximum loans for each customer):
  {{#each maxNeed}}
    C{{@index}}: {{this}}
  {{/each}}
  Current Loans (Capital currently allocated to each customer):
  {{#each allocation}}
    C{{@index}}: {{this}}
  {{/each}}
  Available Bank Capital: {{available}}

  Analyze the state and determine if it's safe. Provide a clear, step-by-step explanation for a non-technical user.

  Ensure the output is valid JSON.
  `,
});

const determineSafeSequenceFlow = ai.defineFlow(
  {
    name: 'determineSafeSequenceFlow',
    inputSchema: SafeSequenceInputSchema,
    outputSchema: SafeSequenceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
