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

  Given the following capital allocation state, determine if a safe sequence exists by following the Banker's Algorithm precisely.

  **System State:**
  - Number of customers: {{{processes}}}
  - Number of capital types: {{{resources}}}
  - Credit Lines (Max loans): {{json maxNeed}}
  - Current Loans (Allocated): {{json allocation}}
  - Available Bank Capital: {{json available}}

  **Your Task:**
  1.  **Calculate Available Credit (Remaining Need):** For each customer, calculate their 'Available Credit' (Remaining Need) by subtracting 'Current Loans' from their 'Credit Line'.
  2.  **Execute the Banker's Algorithm:**
      - Initialize a 'Work' vector equal to 'Available Bank Capital' and a 'Finish' array (all 'false').
      - Repeatedly search for a customer whose 'Available Credit' is less than or equal to the 'Work' vector and who is not yet 'Finished'.
      - When you find one, add them to the safe sequence, and add their 'Current Loans' back to the 'Work' vector, marking them as 'Finished'.
      - Continue until no more customers can be serviced.
  3.  **Determine the Result:**
      - If all customers are marked 'Finished', the system is in a **safe state**. Provide the sequence.
      - If you cannot find any more serviceable customers but some are still not 'Finished', the system is in an **unsafe state**. Explain why a deadlock is possible.
  4.  **Provide an Explanation:** In your explanation, detail the steps you took. Show the initial 'Available Credit' calculation and describe the iterative process of finding the safe sequence, including how the 'Work' vector changed. Conclude with the final safety status.
  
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
