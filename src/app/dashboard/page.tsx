'use client';

import { useState, useEffect } from 'react';
import { BankersAlgorithmSimulator } from '@/components/dashboard/bankers-algorithm-simulator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Users } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const [isConfigured, setIsConfigured] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if configuration exists in sessionStorage
    try {
      const storedConfig = sessionStorage.getItem('bankConfig');
      if (storedConfig) {
        setIsConfigured(true);
      }
    } catch (e) {
      console.error("Could not read from session storage", e);
    } finally {
      setIsLoading(false);
    }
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
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl lg:text-3xl font-bold font-headline tracking-tight">
          Banker's Guide
        </h1>
      </div>
      <BankersAlgorithmSimulator />
    </>
  );
}
