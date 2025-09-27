'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const configFormSchema = z.object({
  numProcesses: z.coerce.number().min(1).max(10),
  numResources: z.coerce.number().min(1).max(5),
});

const capitalTypeNames = ['Cash', 'Bonds', 'Fixed Deposits', 'Gold Reserves', 'Foreign Exchange'];

interface Customer {
  id: number;
  name: string;
  accountNumber: string;
  branch: string;
  balance: number;
  allocation: number[];
  maxNeed: number[];
}

const defaultCustomers: Customer[] = [
    {id: 0, name: 'Alice', accountNumber: '...7890', branch: 'Main St', balance: 50000, allocation: [0,1,0,0,0], maxNeed: [7,5,3,0,0]},
    {id: 1, name: 'Bob', accountNumber: '...1234', branch: 'West End', balance: 25000, allocation: [2,0,0,0,0], maxNeed: [3,2,2,0,0]},
    {id: 2, name: 'Charlie', accountNumber: '...5678', branch: 'Main St', balance: 120000, allocation: [3,0,2,0,0], maxNeed: [9,0,2,0,0]},
    {id: 3, name: 'Diana', accountNumber: '...2468', branch: 'Northside', balance: 75000, allocation: [2,1,1,0,0], maxNeed: [4,2,2,0,0]},
    {id: 4, name: 'Ethan', accountNumber: '...1357', branch: 'West End', balance: 15000, allocation: [0,0,2,0,0], maxNeed: [5,3,3,0,0]},
    {id: 5, name: 'Fiona', accountNumber: '...8642', branch: 'Main St', balance: 250000, allocation: [1,2,1,0,0], maxNeed: [6,4,3,0,0]},
    {id: 6, name: 'George', accountNumber: '...9753', branch: 'Southside', balance: 30000, allocation: [4,0,1,0,0], maxNeed: [8,1,2,0,0]},
    {id: 7, name: 'Hannah', accountNumber: '...1122', branch: 'West End', balance: 95000, allocation: [2,2,0,0,0], maxNeed: [5,3,1,0,0]},
    {id: 8, name: 'Ian', accountNumber: '...3344', branch: 'Northside', balance: 8000, allocation: [1,0,1,0,0], maxNeed: [3,1,2,0,0]},
    {id: 9, name: 'Julia', accountNumber: '...5566', branch: 'Main St', balance: 42000, allocation: [3,1,0,0,0], maxNeed: [7,2,1,0,0]},
  ];

const initialAvailable = [3,3,2,1,1];


export default function CustomerDataPage() {
  const [config, setConfig] = useState<{numProcesses: number; numResources: number} | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [available, setAvailable] = useState<number[]>([]);
  const { toast } = useToast();

  const configForm = useForm<z.infer<typeof configFormSchema>>({
    resolver: zodResolver(configFormSchema),
    defaultValues: {
      numProcesses: 5,
      numResources: 3,
    },
  });

  useEffect(() => {
    try {
      const storedConfig = sessionStorage.getItem('bankConfig');
      const storedCustomers = sessionStorage.getItem('bankCustomers');
      const storedAvailable = sessionStorage.getItem('bankAvailable');

      if (storedConfig) {
        const parsedConfig = JSON.parse(storedConfig);
        setConfig(parsedConfig);
        configForm.reset(parsedConfig);
      }
      if (storedCustomers) {
        setCustomers(JSON.parse(storedCustomers));
      }
      if (storedAvailable) {
        setAvailable(JSON.parse(storedAvailable));
      }
    } catch(e) {
      console.error("Failed to load from session storage", e);
    }
  }, [configForm]);

  function onConfigSubmit(values: z.infer<typeof configFormSchema>) {
    setConfig(values);
    // Initialize customers and available based on new config
    const newCustomers = defaultCustomers.slice(0, values.numProcesses).map(c => ({
      ...c,
      allocation: c.allocation.slice(0, values.numResources),
      maxNeed: c.maxNeed.slice(0, values.numResources)
    }));
    setCustomers(newCustomers);

    const newAvailable = initialAvailable.slice(0, values.numResources);
    setAvailable(newAvailable);
  }

  const handleCustomerChange = (pIndex: number, rIndex: number, value: number, type: 'allocation' | 'max') => {
    setCustomers(prev => {
      const newCustomers = prev.map(c => ({...c, allocation: [...c.allocation], maxNeed: [...c.maxNeed]}));
      const customerToUpdate = newCustomers[pIndex];
      if (customerToUpdate) {
          if (type === 'allocation') {
              customerToUpdate.allocation[rIndex] = value;
          } else {
              customerToUpdate.maxNeed[rIndex] = value;
          }
      }
      return newCustomers;
    });
  };

  const handleAvailableChange = (rIndex: number, value: number) => {
    setAvailable(prev => {
      const newAvailable = [...prev];
      newAvailable[rIndex] = value;
      return newAvailable;
    });
  };

  const handleSaveToSession = () => {
    try {
      sessionStorage.setItem('bankConfig', JSON.stringify(config));
      sessionStorage.setItem('bankCustomers', JSON.stringify(customers));
      sessionStorage.setItem('bankAvailable', JSON.stringify(available));
      toast({
        title: "Data Saved",
        description: "Your simulation configuration and customer data have been saved.",
      });
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: "Could not save data to session storage.",
      });
    }
  };
  
  const need = useMemo(() => {
    if (!config) return [];
    return Array.from({ length: config.numProcesses }, (_, p) => 
      Array.from({ length: config.numResources }, (_, r) => 
        Math.max(0, (customers[p]?.maxNeed[r] ?? 0) - (customers[p]?.allocation[r] ?? 0))
      )
    )
  }, [config, customers]);

  return (
    <div className="space-y-6">
       <div className="flex items-center mb-6">
        <h1 className="text-2xl lg:text-3xl font-bold font-headline tracking-tight">
            Customer & Bank Data
        </h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Bank Configuration</CardTitle>
          <CardDescription>
            Define the number of customers and capital types for the simulation. This will reset the data below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...configForm}>
            <form onSubmit={configForm.handleSubmit(onConfigSubmit)} className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <FormField
                  control={configForm.control}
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
                  control={configForm.control}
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
              </div>
              <Button type="submit">
                {configForm.formState.isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Initialize/Reset Data
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {config && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Customer Details</CardTitle>
              <CardDescription>
                Overview of each customer's financial state. You can edit their current loans and credit lines here.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">Customer</TableHead>
                      <TableHead>Account No.</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead>Balance ($)</TableHead>
                      {Array.from({ length: config.numResources }, (_, i) => (
                        <TableHead key={i} className="text-center">{capitalTypeNames[i] || `Capital ${i}`}<br/>(Current Loan)</TableHead>
                      ))}
                      {Array.from({ length: config.numResources }, (_, i) => (
                        <TableHead key={i} className="text-center bg-muted/30">{capitalTypeNames[i] || `Capital ${i}`}<br/>(Credit Line)</TableHead>
                      ))}
                      {Array.from({ length: config.numResources }, (_, i) => (
                        <TableHead key={i} className="text-center">{capitalTypeNames[i] || `Capital ${i}`}<br/>(Available Credit)</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customers.map((customer, pIndex) => (
                      <TableRow key={pIndex}>
                        <TableCell className="font-medium">C{customer.id} - {customer.name}</TableCell>
                        <TableCell>{customer.accountNumber}</TableCell>
                        <TableCell>{customer.branch}</TableCell>
                        <TableCell>{customer.balance.toLocaleString()}</TableCell>

                        {/* Allocation */}
                        {Array.from({ length: config.numResources }, (_, rIndex) => (
                          <TableCell key={`alloc-${rIndex}`}>
                            <Input
                              type="number"
                              min="0"
                              className="w-20 text-center"
                              value={customer.allocation?.[rIndex] ?? 0}
                              onChange={(e) => handleCustomerChange(pIndex, rIndex, parseInt(e.target.value) || 0, 'allocation')}
                            />
                          </TableCell>
                        ))}
                        {/* Max Need */}
                        {Array.from({ length: config.numResources }, (_, rIndex) => (
                          <TableCell key={`max-${rIndex}`} className="bg-muted/30">
                            <Input
                              type="number"
                              min="0"
                              className="w-20 text-center"
                              value={customer.maxNeed?.[rIndex] ?? 0}
                              onChange={(e) => handleCustomerChange(pIndex, rIndex, parseInt(e.target.value) || 0, 'max')}
                            />
                          </TableCell>
                        ))}
                        {/* Need (Available Credit) */}
                        {Array.from({ length: config.numResources }, (_, rIndex) => (
                          <TableCell key={`need-${rIndex}`} className="text-center">
                            <div className="w-20 py-2">{need[pIndex]?.[rIndex] ?? 0}</div>
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

           <Card>
            <CardHeader>
              <CardTitle>Available Bank Capital</CardTitle>
              <CardDescription>Specify the number of available units for each capital type.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-4">
              {Array.from({ length: config.numResources }, (_, rIndex) => (
                <div key={rIndex} className="space-y-2">
                  <Label htmlFor={`available-r${rIndex}`}>{capitalTypeNames[rIndex] || `Capital Type ${rIndex}`}</Label>
                  <Input id={`available-r${rIndex}`} type="number" min="0" className="w-24 text-center" value={available[rIndex] ?? 0} onChange={(e) => handleAvailableChange(rIndex, parseInt(e.target.value) || 0)} />
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button size="lg" onClick={handleSaveToSession}>
                Save Data
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
