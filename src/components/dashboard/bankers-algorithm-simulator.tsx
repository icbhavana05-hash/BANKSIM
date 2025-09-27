'use client';

import { useState, useTransition, useEffect, useMemo } from 'react';
import { getSafeSequence } from '@/app/actions';
import type { SafeSequenceOutput } from '@/ai/flows/safe-sequence-determination';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Loader2, CheckCircle, XCircle, BrainCircuit, Lightbulb } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

const capitalTypeNames = ['Cash', 'Bonds', 'Fixed Deposits', 'Gold Reserves', 'Foreign Exchange'];

const CustomerDetailsTable = ({
  numProcesses,
  numResources,
  allocation,
  maxNeed,
  need,
  handleMatrixChange
}: {
  numProcesses: number;
  numResources: number;
  allocation: number[][];
  maxNeed: number[][];
  need: number[][];
  handleMatrixChange: (pIndex: number, rIndex: number, value: number, type: 'allocation' | 'max') => void;
}) => (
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
              {Array.from({ length: numResources }, (_, i) => (
                <TableHead key={i} className="text-center">{capitalTypeNames[i] || `Capital ${i}`}<br/>(Current Loan)</TableHead>
              ))}
               {Array.from({ length: numResources }, (_, i) => (
                <TableHead key={i} className="text-center bg-muted/30">{capitalTypeNames[i] || `Capital ${i}`}<br/>(Credit Line)</TableHead>
              ))}
              {Array.from({ length: numResources }, (_, i) => (
                <TableHead key={i} className="text-center">{capitalTypeNames[i] || `Capital ${i}`}<br/>(Available Credit)</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: numProcesses }, (_, pIndex) => (
              <TableRow key={pIndex}>
                <TableCell className="font-medium">C{pIndex}</TableCell>
                {/* Allocation */}
                {Array.from({ length: numResources }, (_, rIndex) => (
                  <TableCell key={`alloc-${rIndex}`}>
                    <Input
                      type="number"
                      min="0"
                      className="w-20 text-center"
                      value={allocation[pIndex]?.[rIndex] ?? 0}
                      onChange={(e) => handleMatrixChange(pIndex, rIndex, parseInt(e.target.value) || 0, 'allocation')}
                    />
                  </TableCell>
                ))}
                {/* Max Need */}
                {Array.from({ length: numResources }, (_, rIndex) => (
                  <TableCell key={`max-${rIndex}`} className="bg-muted/30">
                     <Input
                      type="number"
                      min="0"
                      className="w-20 text-center"
                      value={maxNeed[pIndex]?.[rIndex] ?? 0}
                      onChange={(e) => handleMatrixChange(pIndex, rIndex, parseInt(e.target.value) || 0, 'max')}
                    />
                  </TableCell>
                ))}
                {/* Need (Available Credit) */}
                {Array.from({ length: numResources }, (_, rIndex) => (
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
);


export function BankersAlgorithmSimulator() {
  const [numProcesses, setNumProcesses] = useState(5);
  const [numResources, setNumResources] = useState(3);
  const [allocation, setAllocation] = useState<number[][]>([]);
  const [maxNeed, setMaxNeed] = useState<number[][]>([]);
  const [available, setAvailable] = useState<number[]>([]);
  
  const [result, setResult] = useState<SafeSequenceOutput | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const [requestProcess, setRequestProcess] = useState<number>(0);
  const [requestVector, setRequestVector] = useState<number[]>([]);
  const [isRequestPending, startRequestTransition] = useTransition();


  const defaultValues = {
    allocation: [[0,1,0], [2,0,0], [3,0,2], [2,1,1], [0,0,2]],
    maxNeed: [[7,5,3], [3,2,2], [9,0,2], [4,2,2], [5,3,3]],
    available: [3,3,2],
  };

  useEffect(() => {
    setAllocation(Array.from({ length: numProcesses }, (_, p) => 
      Array.from({ length: numResources }, (_, r) => defaultValues.allocation[p]?.[r] ?? 0)
    ));
    setMaxNeed(Array.from({ length: numProcesses }, (_, p) => 
      Array.from({ length: numResources }, (_, r) => defaultValues.maxNeed[p]?.[r] ?? 0)
    ));
    setAvailable(Array.from({ length: numResources }, (_, r) => defaultValues.available[r] ?? 0));
  }, [numProcesses, numResources]);
  
  useEffect(() => {
    setRequestVector(Array(numResources).fill(0));
  }, [numResources]);

  const need = useMemo(() => 
    Array.from({ length: numProcesses }, (_, p) => 
      Array.from({ length: numResources }, (_, r) => 
        (maxNeed[p]?.[r] ?? 0) - (allocation[p]?.[r] ?? 0)
      )
    ), [numProcesses, numResources, maxNeed, allocation]
  );
  
  const handleMatrixChange = (pIndex: number, rIndex: number, value: number, type: 'allocation' | 'max') => {
    const setter = type === 'allocation' ? setAllocation : setMaxNeed;
    setter(prev => {
      const newMatrix = prev.map(row => [...row]);
      if (newMatrix[pIndex]) {
        newMatrix[pIndex][rIndex] = value;
      }
      return newMatrix;
    });
  };

  const handleAvailableChange = (rIndex: number, value: number) => {
    setAvailable(prev => {
      const newAvailable = [...prev];
      newAvailable[rIndex] = value;
      return newAvailable;
    });
  };

  const handleRequestVectorChange = (rIndex: number, value: number) => {
    setRequestVector(prev => {
      const newVector = [...prev];
      newVector[rIndex] = value;
      return newVector;
    })
  }

  const handleInitialCheck = () => {
    setResult(null);
    startTransition(async () => {
      const res = await getSafeSequence({
        processes: numProcesses,
        resources: numResources,
        allocation,
        maxNeed,
        available,
      });
      setResult(res);
      if (res && 'explanation' in res && res.explanation) {
        toast({
            variant: "destructive",
            title: "Error Analyzing System",
            description: res.explanation,
        });
      }
    });
  };

  const handleRequestCheck = () => {
    startRequestTransition(async () => {
      // 1. Check if Request <= Need for the process
      const customerNeed = need[requestProcess];
      for(let i = 0; i < numResources; i++) {
        if (requestVector[i] > (customerNeed[i] ?? 0)) {
          toast({
            variant: "destructive",
            title: "Request Denied",
            description: `Customer C${requestProcess} request exceeds their available credit for ${capitalTypeNames[i] || `Capital Type ${i}`}.`,
            duration: 5000,
          });
          return;
        }
      }

      // 2. Check if Request <= Available
      for(let i = 0; i < numResources; i++) {
        if (requestVector[i] > (available[i] ?? 0)) {
          toast({
            variant: "destructive",
            title: "Request Waitlisted",
            description: `Not enough available capital for ${capitalTypeNames[i] || `Capital Type ${i}`}. Customer C${requestProcess} must wait.`,
            duration: 5000,
          });
          return;
        }
      }

      // 3. If checks pass, create a hypothetical new state
      const hypotheticalAvailable = available.map((val, i) => val - (requestVector[i] ?? 0));
      const hypotheticalAllocation = allocation.map((row, pIndex) => {
        if (pIndex === requestProcess) {
          return row.map((val, rIndex) => val + (requestVector[rIndex] ?? 0));
        }
        return [...row];
      });

      // 4. Send the hypothetical state to the AI to check for safety
      toast({
        title: "Analyzing Request",
        description: "AI is checking if granting this request is safe..."
      });
      const requestResult = await getSafeSequence({
        processes: numProcesses,
        resources: numResources,
        allocation: hypotheticalAllocation,
        maxNeed: maxNeed, // Max need doesn't change
        available: hypotheticalAvailable,
      });

      if (requestResult.isSafe) {
        toast({
          variant: 'default',
          className: 'bg-accent text-accent-foreground',
          title: 'Request Approved!',
          description: `Granting the request to C${requestProcess} leaves the system in a safe state.`,
          duration: 6000,
        });
      } else {
         toast({
          variant: 'destructive',
          title: 'Request Denied',
          description: `Granting the request to C${requestProcess} would put the bank in an unsafe state (potential for deadlock).`,
          duration: 6000,
        });
      }
    });
  }

  const chartData = useMemo(() => {
    const totalAllocation = Array(numResources).fill(0);
    for (let p = 0; p < numProcesses; p++) {
        for (let r = 0; r < numResources; r++) {
            totalAllocation[r] += allocation[p]?.[r] ?? 0;
        }
    }
    
    return Array.from({ length: numResources }, (_, r) => ({
      name: capitalTypeNames[r] || `Capital ${r}`,
      Loaned: totalAllocation[r],
      Available: available[r] ?? 0,
    }));
  }, [numProcesses, numResources, allocation, available]);

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Bank's Capital Configuration</CardTitle>
          <CardDescription>Define the number of customers and capital types in the system.</CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="numProcesses">Number of Customers</Label>
            <Input id="numProcesses" type="number" min="1" value={numProcesses} onChange={(e) => setNumProcesses(parseInt(e.target.value) || 1)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="numResources">Number of Capital Types</Label>
            <Input id="numResources" type="number" min="1" max={capitalTypeNames.length} value={numResources} onChange={(e) => setNumResources(parseInt(e.target.value) || 1)} />
          </div>
        </CardContent>
      </Card>

      <CustomerDetailsTable
        numProcesses={numProcesses}
        numResources={numResources}
        allocation={allocation}
        maxNeed={maxNeed}
        need={need}
        handleMatrixChange={handleMatrixChange}
      />

      <Card>
        <CardHeader>
          <CardTitle>Available Bank Capital</CardTitle>
          <CardDescription>Specify the number of available units for each capital type.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          {Array.from({ length: numResources }, (_, rIndex) => (
            <div key={rIndex} className="space-y-2">
              <Label htmlFor={`available-r${rIndex}`}>{capitalTypeNames[rIndex] || `Capital Type ${rIndex}`}</Label>
              <Input id={`available-r${rIndex}`} type="number" min="0" className="w-24 text-center" value={available[rIndex] ?? 0} onChange={(e) => handleAvailableChange(rIndex, parseInt(e.target.value) || 0)} />
            </div>
          ))}
        </CardContent>
        <CardFooter>
          <Button size="lg" onClick={handleInitialCheck} disabled={isPending}>
            {isPending ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</>
            ) : (
              <><BrainCircuit className="mr-2 h-4 w-4" /> Check Initial System Safety</>
            )}
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>Simulate Customer Request</CardTitle>
            <CardDescription>Check if granting a new capital request for a customer is safe.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Requesting Customer</Label>
                     <Select value={String(requestProcess)} onValueChange={(val) => setRequestProcess(Number(val))}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a customer..." />
                        </SelectTrigger>
                        <SelectContent>
                             {Array.from({ length: numProcesses }, (_, pIndex) => (
                                <SelectItem key={pIndex} value={String(pIndex)}>Customer C{pIndex}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div className="space-y-2">
                 <Label>Capital Requested</Label>
                <div className="flex flex-wrap gap-4 p-4 border rounded-lg">
                     {Array.from({ length: numResources }, (_, rIndex) => (
                        <div key={rIndex} className="space-y-2">
                            <Label htmlFor={`request-r${rIndex}`}>{capitalTypeNames[rIndex] || `Capital ${rIndex}`}</Label>
                            <Input 
                                id={`request-r${rIndex}`} 
                                type="number" 
                                min="0" 
                                className="w-24 text-center" 
                                value={requestVector[rIndex] ?? 0} 
                                onChange={(e) => handleRequestVectorChange(rIndex, parseInt(e.target.value) || 0)} />
                        </div>
                    ))}
                </div>
            </div>
        </CardContent>
        <CardFooter>
             <Button onClick={handleRequestCheck} disabled={isRequestPending}>
                {isRequestPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Checking...</>
                ) : (
                    <><Lightbulb className="mr-2 h-4 w-4" /> Check Request Safety</>
                )}
            </Button>
        </CardFooter>
      </Card>


      {isPending && (
          <div className="flex justify-center items-center flex-col gap-4 p-8">
            <Loader2 className="h-16 w-16 animate-spin text-primary"/>
            <p className="text-muted-foreground">AI is determining the system's safety...</p>
          </div>
      )}

      {result && (!('explanation' in result) || !result.explanation) && (
        <Card className={cn(
          "transition-all duration-500",
          result.isSafe ? "border-accent" : "border-destructive"
        )}>
          <CardHeader className="flex flex-row items-center gap-4 space-y-0">
             {result.isSafe ? 
                <CheckCircle className="w-10 h-10 text-accent" /> : 
                <XCircle className="w-10 h-10 text-destructive" />
             }
            <div>
              <CardTitle className={cn(result.isSafe ? "text-accent" : "text-destructive")}>
                {result.isSafe ? 'System is in a Safe State' : 'System is in an Unsafe State'}
              </CardTitle>
              <CardDescription>
                The AI has analyzed the initial capital allocation state.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.isSafe && result.safeSequence.length > 0 && (
                <div className="space-y-2">
                    <h3 className="font-semibold">Safe Sequence Found:</h3>
                    <div className="flex flex-wrap gap-2">
                    {result.safeSequence.map((p, index) => (
                        <div key={index} className="flex items-center">
                            <Badge variant="secondary">C{p}</Badge>
                            {index < result.safeSequence.length - 1 && <span className="mx-2 text-muted-foreground">&rarr;</span>}
                        </div>
                    ))}
                    </div>
                </div>
            )}
             {!result.isSafe && (
                <Alert variant='destructive'>
                    <AlertDescription>
                        No safe sequence could be found. Granting more loans is risky as it could lead to a deadlock where customers cannot be serviced.
                    </AlertDescription>
                </Alert>
             )}
          </CardContent>
        </Card>
      )}

       <Card>
          <CardHeader>
            <CardTitle>Capital Usage Visualization</CardTitle>
            <CardDescription>A visual summary of loaned vs. available capital.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] w-full">
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}/>
                <Legend />
                <Bar dataKey="Loaned" fill="hsl(var(--primary))" />
                <Bar dataKey="Available" fill="hsl(var(--accent))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
    </div>
  );
}

    