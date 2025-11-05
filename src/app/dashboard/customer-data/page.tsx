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
import { Loader2, Settings, DollarSign, Users as UsersIcon } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { getBankState, saveBankState } from '@/app/actions';

const configFormSchema = z.object({
  numProcesses: z.coerce.number().min(1).max(10),
  numResources: z.coerce.number().min(1).max(10),
});

const capitalTypeNames = ['Cash', 'Bonds', 'Fixed Deposits', 'Gold Reserves', 'Foreign Exchange', 'Capital Type 6', 'Capital Type 7', 'Capital Type 8', 'Capital Type 9', 'Capital Type 10'];

interface Customer {
  id: number;
  name: string;
  accountNumber: string;
  branch: string;
  balance: number;
  allocation: number[];
  maxNeed: number[];
}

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
    (async () => {
      const state = await getBankState();
      if (state && state.config) {
        setConfig(state.config);
        configForm.reset(state.config);
        setCustomers(state.customers || []);
        setAvailable(state.available || []);
      } else {
        // initialize with defaults if nothing stored
        onConfigSubmit(configForm.getValues());
      }
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function onConfigSubmit(values: z.infer<typeof configFormSchema>) {
    setConfig(values);
    
    const newCustomers = Array.from({ length: values.numProcesses }, (_, i) => ({
      id: i,
      name: '',
      accountNumber: '',
      branch: '',
      balance: 0,
      allocation: Array(values.numResources).fill(0),
      maxNeed: Array(values.numResources).fill(0),
    }));
    setCustomers(newCustomers);

    const newAvailable = Array(values.numResources).fill(0);
    setAvailable(newAvailable);
    
    toast({
        title: "Data Initialized",
        description: "Please fill in the customer and bank details below and click 'Save Data'.",
    });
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

  const handleSaveToDb = async () => {
    const res = await saveBankState({
      config,
      customers,
      available,
    });
    if ('ok' in res && res.ok) {
      toast({
        title: 'Data Saved',
        description: 'Your simulation configuration and customer data have been saved to MongoDB.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: (res as any).error || 'Could not save data.',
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
       <div className="flex items-center mb-8">
        <div className="space-y-1">
          <h1 className="text-3xl lg:text-4xl font-bold font-headline tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Customer & Bank Data
          </h1>
          <p className="text-muted-foreground text-sm lg:text-base">
            Configure simulation parameters and manage customer portfolios
          </p>
        </div>
      </div>
      <Card className="border-2 card-hover">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Bank Configuration
          </CardTitle>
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
          <Card className="border-2 card-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-accent" />
                Available Bank Capital
              </CardTitle>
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
            <div className="space-y-2">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <UsersIcon className="h-6 w-6 text-primary" />
                  Customer Details
                </h2>
                <p className="text-muted-foreground">
                    Overview of each customer's financial state. You can edit their current loans and credit lines here.
                </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {customers.map((customer, pIndex) => (
                <Card key={pIndex} className="flex flex-col border-2 card-hover">
                  <CardHeader>
                    <CardTitle className="text-xl flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                        C{customer.id}
                      </div>
                      Customer Details
                    </CardTitle>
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
            <Button size="lg" onClick={handleSaveToDb} className="shadow-lg">
                💾 Save Data to MongoDB
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
