'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Banknote, LogIn, Loader2 } from 'lucide-react';
import { login } from '@/app/actions';

export function LoginForm() {
  const router = useRouter();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!loginId || !password) {
      setError('Login ID and password are required.');
      setIsLoading(false);
      return;
    }

    if (!/^[a-zA-Z\s]+$/.test(loginId)) {
      setError('Login ID must contain only letters and spaces.');
      setIsLoading(false);
      return;
    }

    if (!/^\d+$/.test(password)) {
      setError('Password must contain only numbers.');
      setIsLoading(false);
      return;
    }

    // Use MongoDB-backed session via server action
    const res = await login(loginId.trim());
    if (!res.ok) {
      setError(res.error || 'Login failed');
      setIsLoading(false);
      return;
    }
    router.push('/dashboard');
  };

  return (
    <Card className="w-full max-w-md mx-auto shadow-2xl border-2 glass card-hover">
      <CardHeader className="text-center space-y-4 pb-4">
        <div className="flex justify-center items-center">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full" />
            <div className="relative bg-primary/10 p-4 rounded-2xl">
              <Banknote className="w-12 h-12 text-primary" />
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <CardTitle className="text-4xl font-headline bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            BankSim
          </CardTitle>
          <CardDescription className="text-base">
            AI-powered Banker's Algorithm Simulation
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="px-6 pb-6">
        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="loginId" className="text-sm font-medium">Login ID</Label>
            <Input
              id="loginId"
              placeholder="e.g. Admin User"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              required
              disabled={isLoading}
              className="h-11"
              aria-describedby={error ? 'error-message' : undefined}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-medium">Password (Numbers only)</Label>
            <Input
              id="password"
              type="password"
              placeholder="e.g. 123456"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
              className="h-11"
              aria-describedby={error ? 'error-message' : undefined}
            />
          </div>
          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <p id="error-message" className="text-sm font-medium text-destructive">
                {error}
              </p>
            </div>
          )}
          <Button 
            type="submit" 
            className="w-full h-11 font-semibold text-base shadow-lg hover:shadow-xl transition-all" 
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Logging in...
              </>
            ) : (
              <>
                <LogIn className="mr-2 h-5 w-5" />
                Login
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
