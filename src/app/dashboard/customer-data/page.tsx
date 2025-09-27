'use client';

import React, { useState, useEffect, useMemo } from 'react';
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
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const configFormSchema = z.object({
  numProcesses: z.coerce.number().min(1).max(10),
  numResources: z.coerce.number().min(1).max(10),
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
    {id: 0, name: 'Alice', accountNumber: '...7890', branch: 'Main St', balance: 50000, allocation: [0,1,0,0,0,1,0,2,0,1], maxNeed: [7,5,3,0,0,2,2,8,1,2]},
    {id: 1, name: 'Bob', accountNumber: '...1234', branch: 'West End', balance: 25000, allocation: [2,0,0,0,0,3,1,0,2,0], maxNeed: [3,2,2,0,0,4,2,1,3,1]},
    {id: 2, name: 'Charlie', accountNumber: '...5678', branch: 'Main St', balance: 120000, allocation: [3,0,2,0,0,1,0,1,0,3], maxNeed: [9,0,2,0,0,2,1,2,1,4]},
    {id: 3, name: 'Diana', accountNumber: '...2468', branch: 'Northside', balance: 75000, allocation: [2,1,1,0,0,0,2,0,1,1], maxNeed: [4,2,2,0,0,1,3,1,2,2]},
    {id: 4, name: 'Ethan', accountNumber: '...1357', branch: 'West End', balance: 15000, allocation: [0,0,2,0,0,2,0,0,3,0], maxNeed: [5,3,3,0,0,3,1,1,4,1]},
    {id: 5, name: 'Fiona', accountNumber: '...8642', branch: 'Main St', balance: 250000, allocation: [1,2,1,0,0,1,1,1,1,1], maxNeed: [6,4,3,0,0,2,2,2,2,2]},
    {id: 6, name: 'George', accountNumber: '...9753', branch: 'Southside', balance: 30000, allocation: [4,0,1,0,0,3,0,1,0,1], maxNeed: [8,1,2,0,0,4,1,2,1,2]},
    {id: 7, name: 'Hannah', accountNumber: '...1122', branch: 'West End', balance: 95000, allocation: [2,2,0,0,0,1,2,0,2,0], maxNeed: [5,3,1,0,0,2,3,1,3,1]},
    {id: 8, name: 'Ian', accountNumber: '...3344', branch: 'Northside', balance: 8000, allocation: [1,0,1,0,0,0,1,1,0,1], maxNeed: [3,1,2,0,0,1,2,2,1,2]},
    {id: 9, name: 'Julia', accountNumber: '...5566', branch: 'Main St', balance: 42000, allocation: [3,1,0,0,0,2,0,1,1,0], maxNeed: [7,2,1,0,0,3,1,2,2,1]},
  ];

const initialAvailable = [3,3,2,1,1,4,2,3,2,2];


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
        
        if (storedCustomers) {
            setCustomers(JSON.parse(storedCustomers));
        }
        if (storedAvailable) {
            setAvailable(JSON.parse(storedAvailable));
        }

      } else {
        // If no config, initialize with default
        onConfigSubmit(configForm.getValues());
      }
    } catch(e) {
      console.error("Failed to load from session storage", e);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function onConfigSubmit(values: z.infer<typeof configFormSchema>) {
    setConfig(values);
    
    const newCustomers = defaultCustomers.slice(0, values.numProcesses).map(c => ({
      ...c,
      allocation: c.allocation.slice(0, values.numResources),
      maxNeed: c.maxNeed.slice(0, values.numResources)
    }));
    setCustomers(newCustomers);

    const newAvailable = initialAvailable.slice(0, values.numResources);
    setAvailable(newAvailable);
    
    try {
        sessionStorage.setItem('bankConfig', JSON.stringify(values));
        sessionStorage.setItem('bankCustomers', JSON.stringify(newCustomers));
        sessionStorage.setItem('bankAvailable', JSON.stringify(newAvailable));
        toast({
            title: "Data Initialized",
            description: "New simulation data has been created and saved.",
        });
    } catch (e) {
        toast({
            variant: "destructive",
            title: "Save Failed",
            description: "Could not save initial data to session storage.",
        });
    }
  }

 const handleCustomerChange = (
    pIndex: number,
    field: keyof Customer,
    value: string | number,
    rIndex?: number
  ) => {
    setCustomers((prev) =>
      prev.map((customer, i) => {
        if (i !== pIndex) {
          return customer;
        }
        const updatedCustomer = { ...customer };
        if (field === 'allocation' || field === 'maxNeed') {
          const newArray = [...updatedCustomer[field]];
          if (rIndex !== undefined) {
            newArray[rIndex] = Number(value);
          }
          updatedCustomer[field] = newArray;
        } else if (field === 'balance') {
          updatedCustomer[field] = Number(value);
        } else if (field === 'name' || field === 'accountNumber' || field === 'branch') {
          updatedCustomer[field] = String(value);
        }
        return updatedCustomer;
      })
    );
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
    return customers.map((customer, p) => 
      Array.from({ length: config.numResources }, (_, r) => 
        Math.max(0, (customer.maxNeed[r] ?? 0) - (customer.allocation[r] ?? 0))
      )
    );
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
                        Enter a number between 1 and 10.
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
              <CardTitle>Available Bank Capital</CardTitle>
              <CardDescription>Specify the number of available units for each capital type.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-4">
              {Array.from({ length: config.numResources }, (_, rIndex) => (
                <div key={rIndex} className="space-y-2">
                  <Label htmlFor={`available-r${rIndex}`}>{capitalTypeNames[rIndex] || `Capital Type ${rIndex + 1}`}</Label>
                  <Input id={`available-r${rIndex}`} type="number" min="0" className="w-24 text-center" value={available[rIndex] ?? 0} onChange={(e) => handleAvailableChange(rIndex, parseInt(e.target.value) || 0)} />
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-4">
            <CardHeader className="p-0">
                <CardTitle>Customer Details</CardTitle>
                <CardDescription>
                    Overview of each customer's financial state. You can edit their current loans and credit lines here.
                </CardDescription>
            </CardHeader>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {customers.map((customer, pIndex) => (
                <Card key={pIndex} className="flex flex-col">
                  <CardHeader>
                    <CardTitle className="text-xl">C{customer.id} Details</CardTitle>
                    <CardDescription className="space-y-2 pt-2">
                      <div className="space-y-1">
                        <Label htmlFor={`name-${pIndex}`}>Name</Label>
                        <Input id={`name-${pIndex}`} value={customer.name} onChange={(e) => handleCustomerChange(pIndex, 'name', e.target.value)} />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor={`account-${pIndex}`}>Account No.</Label>
                        <Input id={`account-${pIndex}`} value={customer.accountNumber} onChange={(e) => handleCustomerChange(pIndex, 'accountNumber', e.target.value)} />
                      </div>
                       <div className="space-y-1">
                        <Label htmlFor={`branch-${pIndex}`}>Branch</Label>
                        <Input id={`branch-${pIndex}`} value={customer.branch} onChange={(e) => handleCustomerChange(pIndex, 'branch', e.target.value)} />
                      </div>
                       <div className="space-y-1">
                        <Label htmlFor={`balance-${pIndex}`}>Balance ($)</Label>
                        <Input id={`balance-${pIndex}`} type="number" value={customer.balance} onChange={(e) => handleCustomerChange(pIndex, 'balance', e.target.value)} />
                      </div>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow space-y-4">
                    <Separator />
                    <div className="grid grid-cols-3 gap-x-4 gap-y-2 text-sm">
                      <h4 className="font-semibold col-span-3 text-base">Loan Details</h4>
                      <div className="font-medium text-muted-foreground">Capital Type</div>
                      <div className="font-medium text-muted-foreground text-center">Current Loan</div>
                      <div className="font-medium text-muted-foreground text-center">Credit Line</div>
                      {Array.from({ length: config.numResources }, (_, rIndex) => (
                          <React.Fragment key={rIndex}>
                            <div className="flex items-center">{capitalTypeNames[rIndex] || `Capital ${rIndex + 1}`}</div>
                            <div>
                              <Input
                                type="number"
                                min="0"
                                className="w-20 h-8 text-center"
                                value={customer.allocation?.[rIndex] ?? 0}
                                onChange={(e) => handleCustomerChange(pIndex, 'allocation', parseInt(e.target.value) || 0, rIndex)}
                              />
                            </div>
                            <div>
                              <Input
                                type="number"
                                min="0"
                                className="w-20 h-8 text-center"
                                value={customer.maxNeed?.[rIndex] ?? 0}
                                onChange={(e) => handleCustomerChange(pIndex, 'maxNeed', parseInt(e.target.value) || 0, rIndex)}
                              />
                            </div>
                          </React.Fragment>
                      ))}
                    </div>
                     <Separator />
                     <div className="grid grid-cols-3 gap-x-4 gap-y-2 text-sm">
                        <h4 className="font-semibold col-span-3 text-base">Available Credit</h4>
                        <div className="font-medium text-muted-foreground">Capital Type</div>
                        <div className="font-medium text-muted-foreground text-center">Amount</div>
                        <div/>
                        {Array.from({ length: config.numResources }, (_, rIndex) => (
                            <React.Fragment key={rIndex}>
                                <div className="flex items-center">{capitalTypeNames[rIndex] || `Capital ${rIndex + 1}`}</div>
                                <div className="flex items-center justify-center font-mono">
                                    {need[pIndex]?.[rIndex] ?? 0}
                                </div>
                                <div/>
                            </React.Fragment>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          

          <div className="flex justify-end mt-6">
            <Button size="lg" onClick={handleSaveToSession}>
                Save Data
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
