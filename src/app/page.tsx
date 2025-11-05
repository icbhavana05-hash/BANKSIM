'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const LoginForm = dynamic(
  () => import('@/components/login-form').then((mod) => mod.LoginForm),
  {
    ssr: false,
    loading: () => (
       <div className="w-full max-w-sm mx-auto">
        <Skeleton className="h-[450px] w-full" />
      </div>
    ),
  }
);


export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen w-full items-center justify-center p-4 overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-accent/20" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/30 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>
      
      <LoginForm />
    </main>
  );
}
