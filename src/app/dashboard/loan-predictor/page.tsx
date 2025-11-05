'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, TrendingUp, TrendingDown, CreditCard, IndianRupee } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { predictLoanApproval, type LoanPredictionResult } from '@/app/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';

const loanFormSchema = z.object({
  no_of_dependents: z.coerce.number().int().min(0, 'Must be 0 or more'),
  education: z.enum(['Graduate', 'Not Graduate']),
  self_employed: z.enum(['Yes', 'No']),
  income_annum: z.coerce.number().positive('Must be greater than 0'),
  loan_amount: z.coerce.number().positive('Must be greater than 0'),
  loan_term: z.coerce.number().positive('Must be greater than 0'),
  cibil_score: z.coerce.number().min(300, 'Minimum 300').max(900, 'Maximum 900'),
  residential_assets_value: z.coerce.number().min(0, 'Must be 0 or more'),
  commercial_assets_value: z.coerce.number().min(0, 'Must be 0 or more'),
  luxury_assets_value: z.coerce.number().min(0, 'Must be 0 or more'),
  bank_asset_value: z.coerce.number().min(0, 'Must be 0 or more'),
});

type LoanFormValues = z.infer<typeof loanFormSchema>;

export default function LoanPredictorPage() {
  const [result, setResult] = useState<LoanPredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<LoanFormValues>({
    resolver: zodResolver(loanFormSchema),
    defaultValues: {
      no_of_dependents: 0,
      education: 'Graduate',
      self_employed: 'No',
      income_annum: 0,
      loan_amount: 0,
      loan_term: 12,
      cibil_score: 750,
      residential_assets_value: 0,
      commercial_assets_value: 0,
      luxury_assets_value: 0,
      bank_asset_value: 0,
    },
  });

  const onSubmit = async (values: LoanFormValues) => {
    setIsLoading(true);
    setResult(null);

    try {
      const predictionResult = await predictLoanApproval(values);
      setResult(predictionResult);

      if (predictionResult.success) {
        toast({
          title: 'Prediction Complete',
          description: `Loan ${predictionResult.prediction}`,
          variant: predictionResult.prediction === 'Approved' ? 'default' : 'destructive',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Prediction Failed',
          description: predictionResult.error,
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center mb-8">
        <div className="space-y-1">
          <h1 className="text-3xl lg:text-4xl font-bold font-headline tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            🤖 AI Loan Predictor
          </h1>
          <p className="text-muted-foreground text-sm lg:text-base">
            Get instant loan approval predictions using machine learning
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="border-2 card-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Loan Application Details
              </CardTitle>
              <CardDescription>
                Fill in the applicant's financial information for AI prediction
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Personal Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="no_of_dependents"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Number of Dependents</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="education"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Education Level</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select education" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Graduate">Graduate</SelectItem>
                                <SelectItem value="Not Graduate">Not Graduate</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="self_employed"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Employment Status</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Yes">Self Employed</SelectItem>
                                <SelectItem value="No">Employed</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="cibil_score"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>CIBIL Score</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="300-900" {...field} />
                            </FormControl>
                            <FormDescription>Credit score (300-900)</FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* Financial Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <IndianRupee className="h-5 w-5" />
                      Financial Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="income_annum"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Annual Income (₹)</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="e.g. 9600000" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="loan_amount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Loan Amount (₹)</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="e.g. 29900000" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="loan_term"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Loan Term (months)</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="e.g. 12" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* Assets Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Assets Valuation (₹)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="residential_assets_value"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Residential Assets</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="Property value" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="commercial_assets_value"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Commercial Assets</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="Commercial property" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="luxury_assets_value"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Luxury Assets</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="Cars, jewelry, etc." {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="bank_asset_value"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Bank Assets</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="Savings, deposits" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <Button type="submit" size="lg" className="w-full shadow-lg" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>🔮 Predict Loan Approval</>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          {result && result.success && (
            <Card className={`border-2 shadow-lg ${
              result.prediction === 'Approved' 
                ? 'border-accent bg-accent/5' 
                : 'border-destructive bg-destructive/5'
            }`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {result.prediction === 'Approved' ? (
                    <>
                      <TrendingUp className="h-6 w-6 text-accent" />
                      <span className="text-accent">✅ Loan Approved!</span>
                    </>
                  ) : (
                    <>
                      <TrendingDown className="h-6 w-6 text-destructive" />
                      <span className="text-destructive">❌ Loan Rejected</span>
                    </>
                  )}
                </CardTitle>
                <CardDescription>
                  AI Prediction Result
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">Confidence Level</span>
                    <span className="font-bold">{result.confidence.toFixed(1)}%</span>
                  </div>
                  <Progress value={result.confidence} className="h-2" />
                </div>

                <div className="space-y-3 pt-4 border-t">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Approval Probability</span>
                    <span className="font-semibold text-accent">
                      {result.approval_probability.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Rejection Probability</span>
                    <span className="font-semibold text-destructive">
                      {result.rejection_probability.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {result.prediction === 'Approved' ? (
                  <Alert className="bg-accent/10 border-accent/50">
                    <AlertTitle className="text-accent">Great News!</AlertTitle>
                    <AlertDescription className="text-sm">
                      The AI model predicts this loan application will be approved based on the financial profile.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Alert variant="destructive" className="bg-destructive/10">
                    <AlertTitle>Application Concerns</AlertTitle>
                    <AlertDescription className="text-sm">
                      The AI model predicts potential issues with approval. Consider improving credit score or assets.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          )}

          {result && !result.success && (
            <Card className="border-2 border-destructive bg-destructive/5">
              <CardHeader>
                <CardTitle className="text-destructive">⚠️ Error</CardTitle>
              </CardHeader>
              <CardContent>
                <Alert variant="destructive">
                  <AlertDescription>
                    {result.error}
                  </AlertDescription>
                </Alert>
                <p className="text-sm text-muted-foreground mt-4">
                  Make sure the ML prediction service is running at localhost:8000
                </p>
              </CardContent>
            </Card>
          )}

          {!result && (
            <Card className="border-2 border-dashed">
              <CardHeader>
                <CardTitle className="text-muted-foreground">Awaiting Prediction</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Fill in the loan application form and click "Predict Loan Approval" to see AI-powered results.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
