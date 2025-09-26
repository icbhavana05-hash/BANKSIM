'use client';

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

const formSchema = z.object({
  name: z.string().min(2, {
    message: 'Name must be at least 2 characters.',
  }),
  amount: z.coerce.number().positive({
    message: 'Loan amount must be a positive number.',
  }),
});

export default function LoanPage() {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      amount: undefined,
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // This is a simulation.
    // In a real scenario, this would trigger a resource request check.
    // Here, we just show a toast message indicating an unsafe state.
    toast({
      variant: 'destructive',
      title: 'Loan Application Denied',
      description: `Loan for ${values.name} of $${values.amount.toLocaleString()} was denied. Granting this loan would put the bank in an unsafe state.`,
      duration: 5000,
    });
    form.reset();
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
            Submit your loan application. Our system will check for resource availability.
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
                      <Input type="number" placeholder="e.g., 5000" {...field} />
                    </FormControl>
                     <FormDescription>
                      The amount you wish to borrow.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">Submit Application</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </>
  );
}
