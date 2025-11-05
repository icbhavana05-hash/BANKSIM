'use client';

import { useState, useEffect } from 'react';
import { BankersAlgorithmSimulator } from '@/components/dashboard/bankers-algorithm-simulator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Users } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getBankState } from '@/app/actions';

export default function DashboardPage() {
  const [isConfigured, setIsConfigured] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const state = await getBankState();
      if (state && state.config) setIsConfigured(true);
      setIsLoading(false);
    })();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Loading configuration...</p>
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <div className="flex items-center justify-center h-full">
         <Alert className="max-w-md">
          <Users className="h-4 w-4" />
          <AlertTitle>Not Configured</AlertTitle>
          <AlertDescription>
            Please set up the simulation parameters and customer data first.
          </AlertDescription>
           <div className="mt-4">
            <Button asChild>
                <Link href="/dashboard/customer-data">Go to Customer Data</Link>
            </Button>
           </div>
        </Alert>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <div className="space-y-1">
          <h1 className="text-3xl lg:text-4xl font-bold font-headline tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            AI Banker's Guide
          </h1>
          <p className="text-muted-foreground text-sm lg:text-base">
            Analyze safe sequences using AI-powered deadlock detection
          </p>
        </div>
      </div>
      <BankersAlgorithmSimulator />
    </>
  );
}
