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
    <main className="flex min-h-screen w-full items-center justify-center p-4">
      <LoginForm />
    </main>
  );
}
