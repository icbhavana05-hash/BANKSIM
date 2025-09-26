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
import { Banknote, LogIn } from 'lucide-react';

export function LoginForm() {
  const router = useRouter();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!loginId || !password) {
      setError('Login ID and password are required.');
      return;
    }

    if (!/^[a-zA-Z\s]+$/.test(loginId)) {
      setError('Login ID must contain only letters and spaces.');
      return;
    }

    if (!/^\d+$/.test(password)) {
      setError('Password must contain only numbers.');
      return;
    }

    // In a real app, you'd call an API. Here we use sessionStorage for demo purposes.
    try {
      sessionStorage.setItem('user', JSON.stringify({ loginId }));
      router.push('/dashboard');
    } catch (e) {
      setError('Could not log in. Please enable storage in your browser.');
    }
  };

  return (
    <Card className="w-full max-w-sm mx-auto shadow-2xl">
      <CardHeader className="text-center">
        <div className="flex justify-center items-center mb-4">
          <Banknote className="w-12 h-12 text-primary" />
        </div>
        <CardTitle className="text-3xl font-headline">BankSim</CardTitle>
        <CardDescription>
          Enter your credentials to access the simulation dashboard.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="loginId">Login ID</Label>
            <Input
              id="loginId"
              placeholder="e.g. Admin User"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              required
              aria-describedby={error ? 'error-message' : undefined}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password (Numbers only)</Label>
            <Input
              id="password"
              type="password"
              placeholder="e.g. 123456"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              aria-describedby={error ? 'error-message' : undefined}
            />
          </div>
          {error && (
            <p id="error-message" className="text-sm font-medium text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full font-bold">
            <LogIn className="mr-2 h-4 w-4" />
            Login
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
