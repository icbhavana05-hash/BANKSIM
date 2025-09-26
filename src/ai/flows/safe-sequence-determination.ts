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

  **Follow these steps exactly:**

  **Step 1: Calculate Available Credit (Remaining Need).**
  For each customer, calculate their 'Available Credit' (Remaining Need) by subtracting their 'Current Loans' from their 'Credit Line'.
  Available Credit = Credit Line - Current Loans.

  **Step 2: Find a Servicable Customer.**
  Initialize a 'Work' vector equal to the 'Available Bank Capital'. Initialize a 'Finish' array of booleans (one for each customer) to all 'false'.
  Iterate through the customers. Find a customer 'i' such that 'Finish[i]' is false AND their 'Available Credit' is less than or equal to the 'Work' vector (for all capital types).

  **Step 3: Simulate Servicing the Customer.**
  If you find such a customer 'i' in Step 2:
    - Add customer 'i' to the safe sequence.
    - Update the 'Work' vector by adding the 'Current Loans' of customer 'i' to it. (Work = Work + Current Loans[i]).
    - Set 'Finish[i]' to true.
    - Go back to Step 2 and repeat the process of finding the next serviceable customer.

  **Step 4: Determine the Final State.**
  If all customers have 'Finish' set to 'true' after the process, the system is in a **safe state**. The sequence you found is the safe sequence.
  If you iterate through all remaining customers and cannot find one that satisfies the condition in Step 2, the system is in an **unsafe state** because a deadlock is possible.

  **Your Task:**
  1.  Perform the algorithm as described above.
  2.  In your explanation, clearly show the calculation of 'Available Credit'.
  3.  Detail each step of your search for a safe sequence, showing how the 'Work' vector changes and which customer is chosen at each step.
  4.  Conclude with whether the state is safe or unsafe and provide the final safe sequence if one exists. If unsafe, explain why you could not complete the sequence.
  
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
