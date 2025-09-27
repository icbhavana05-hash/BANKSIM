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
  prompt: `You are an expert in the Banker's Algorithm for financial deadlock avoidance. 
  
  You will be given the state of a banking system. Your task is to determine if the system is in a safe state.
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

  Execute the Banker's Algorithm:
  1.  Calculate the 'Need' matrix ('Credit Line' - 'Current Loans').
  2.  Initialize a 'Work' vector equal to 'Available Bank Capital' and a 'Finish' array for all customers, set to 'false'.
  3.  Find a customer 'i' such that 'Finish[i]' is false and their 'Need' is less than or equal to the 'Work' vector.
  4.  If no such customer exists, go to step 6.
  5.  If found, update the 'Work' vector by adding the customer's 'Current Loans' ('Work' = 'Work' + 'Allocation[i]'), set 'Finish[i]' to 'true', add customer 'i' to the safe sequence, and go back to step 3.
  6.  If all customers have 'Finish[i]' as 'true', the system is in a safe state.

  Based on this algorithm, determine if a safe state exists and provide the safe sequence if one is found. If no safe sequence exists, return an empty array for the sequence and set 'isSafe' to false. 
  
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
