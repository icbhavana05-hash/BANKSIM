'use client';

import { useState } from 'react';
import { BankersAlgorithmSimulator } from '@/components/dashboard/bankers-algorithm-simulator';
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
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(2, {
    message: 'Name must be at least 2 characters.',
  }),
  amount: z.coerce.number().positive({
    message: 'Loan amount must be a positive number.',
  }),
});

export default function DashboardPage() {
  const [showSimulator, setShowSimulator] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      amount: 0,
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // In a real scenario, you might pass these values to the simulator
    console.log(values);
    setShowSimulator(true);
  }

  if (!showSimulator) {
    return (
      <>
        <div className="flex items-center mb-6">
          <h1 className="text-2xl lg:text-3xl font-bold font-headline tracking-tight">
            Start Simulation
          </h1>
        </div>
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Initial Details</CardTitle>
            <CardDescription>
              Enter your name and a loan amount to begin the simulation.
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
                        <Input placeholder="e.g., Jane Smith" {...field} />
                      </FormControl>
                      <FormDescription>Your legal full name.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Initial Loan Amount ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="e.g., 5000"
                          {...field}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value === '' ? '' : Number(e.target.value)
                            )
                          }
                        />
                      </FormControl>
                      <FormDescription>
                        An initial amount to configure the simulation.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit">
                  {form.formState.isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Open Simulator
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl lg:text-3xl font-bold font-headline tracking-tight">
          Banker's Algorithm Simulator
        </h1>
        <Button variant="outline" onClick={() => setShowSimulator(false)}>
          Reset
        </Button>
      </div>
      <BankersAlgorithmSimulator />
    </>
  );
}
