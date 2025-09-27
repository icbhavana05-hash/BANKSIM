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
  prompt: `You are an expert in the Banker's Algorithm for financial deadlock avoidance. Your task is to determine if a banking system is in a safe state.

  You will be given the state of a banking system:
  - "processes" are "customers".
  - "resources" are "capital types".
  - "allocation" is "current loans".
  - "maxNeed" is "credit lines".
  - "available" is "available bank capital".

  System State:
  - Customers: {{{processes}}}
  - Capital Types: {{{resources}}}
  - Credit Lines (Max Need): {{json maxNeed}}
  - Current Loans (Allocated): {{json allocation}}
  - Available Bank Capital: {{json available}}

  Carefully execute the Banker's Algorithm to determine if a safe state exists.
  1. Calculate the 'Need' matrix for each customer ('Credit Line' - 'Current Loans').
  2. Find a sequence of customers {C0, C1, ... Cn} such that for each customer Ci, their 'Need' can be satisfied by the available capital, plus the capital from all preceding customers in the sequence.
  
  Based on your analysis, provide a JSON response indicating whether the state is safe ('isSafe') and the safe sequence of customer indices ('safeSequence'). If no safe sequence can be found, 'isSafe' must be false and 'safeSequence' must be an empty array.

  Your entire output must be only the valid JSON object specified in the output schema.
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
