'use client';

import { useState, useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { getSafeSequence } from '@/app/actions';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(2, {
    message: 'Name must be at least 2 characters.',
  }),
  amount: z.coerce.number().positive({
    message: 'Loan amount must be a positive number.',
  }),
});

// This represents the current state of the bank's resources.
// In a real-world app, this would come from a database.
const currentBankState = {
  processes: 5, // Represents customers
  resources: 3, // Represents capital types
  allocation: [ // Current loans
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2],
  ],
  maxNeed: [ // Credit lines
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [4, 2, 2],
    [5, 3, 3],
  ],
  available: [3, 3, 2], // Available capital
};

export default function LoanPage() {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      amount: 0,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    startTransition(async () => {
      // For simplicity, we'll model the loan as a request for the first capital type (Capital 0).
      const loanRequestAmount = Math.ceil(values.amount / 1000); // Scale down for simulation
      
      if (loanRequestAmount > currentBankState.available[0]) {
         toast({
          variant: 'destructive',
          title: 'Loan Application Denied',
          description: `Insufficient capital. The requested amount exceeds available funds.`,
          duration: 5000,
        });
        return;
      }

      // Create a hypothetical future state to check for safety.
      // This simulates the state *after* the loan is granted.
      const newCustomerIndex = currentBankState.processes;
      
      // 1. New customer's allocation (the loan they are getting now)
      const newCustomerAllocation = Array(currentBankState.resources).fill(0);
      newCustomerAllocation[0] = loanRequestAmount; // Loan is for the first capital type
      const hypotheticalAllocation = [...currentBankState.allocation, newCustomerAllocation];

      // 2. New customer's max need (their total credit line)
      // For this simulation, we'll assume the requested loan is their max need.
      const newCustomerMaxNeed = Array(currentBankState.resources).fill(0);
      newCustomerMaxNeed[0] = loanRequestAmount;
      const hypotheticalMaxNeed = [...currentBankState.maxNeed, newCustomerMaxNeed];

      // 3. The bank's new available capital (after granting the loan)
      const hypotheticalAvailable = [...currentBankState.available];
      hypotheticalAvailable[0] -= loanRequestAmount;
      
      const result = await getSafeSequence({
        processes: currentBankState.processes + 1,
        resources: currentBankState.resources,
        allocation: hypotheticalAllocation,
        maxNeed: hypotheticalMaxNeed,
        available: hypotheticalAvailable,
      });

      if (result.isSafe) {
        toast({
          variant: 'default',
          className: 'bg-accent text-accent-foreground',
          title: 'Loan Application Approved!',
          description: `Loan for ${values.name} of $${values.amount.toLocaleString()} was approved. The bank's system remains in a safe state.`,
          duration: 5000,
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Loan Application Denied',
          description: `Granting the loan for ${values.name} of $${values.amount.toLocaleString()} would put the bank in an unsafe state.`,
          duration: 5000,
        });
      }

      form.reset();
    });
  }

  return (
    <>
      <div className="flex items-center mb-6">
        <h1 className="text-2xl lg:text-3xl font-bold font-headline tracking-tight">
          Apply for a Loan
        </h1>
      </div>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Loan Application Details</CardTitle>
          <CardDescription>
            Submit your loan application. Our AI will check for capital availability
            to ensure system stability.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Jane Smith" {...field} disabled={isPending} />
                    </FormControl>
                    <FormDescription>
                      Your legal full name.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loan Amount ($)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g., 5000"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))}
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormDescription>
                      The amount you wish to borrow.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isPending ? 'Analyzing...' : 'Submit Application'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </>
  );
}
