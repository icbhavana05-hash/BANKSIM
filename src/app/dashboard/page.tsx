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
  numProcesses: z.coerce.number().min(1).max(10),
  numResources: z.coerce.number().min(1).max(5),
});

export default function DashboardPage() {
  const [config, setConfig] = useState<{numProcesses: number; numResources: number} | null>(null);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      numProcesses: 5,
      numResources: 3,
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    setConfig(values);
  }

  if (!config) {
    return (
      <>
        <div className="flex items-center mb-6">
          <h1 className="text-2xl lg:text-3xl font-bold font-headline tracking-tight">
            Start Simulation
          </h1>
        </div>
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Bank Configuration</CardTitle>
            <CardDescription>
              Define the number of customers and capital types for the simulation.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                  control={form.control}
                  name="numProcesses"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Customers</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormDescription>Enter a number between 1 and 10.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="numResources"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Capital Types</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Enter a number between 1 and 5.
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
          Banker's Guide
        </h1>
        <Button variant="outline" onClick={() => setConfig(null)}>
          Reset
        </Button>
      </div>
      <BankersAlgorithmSimulator 
        initialNumProcesses={config.numProcesses}
        initialNumResources={config.numResources}
      />
    </>
  );
}
