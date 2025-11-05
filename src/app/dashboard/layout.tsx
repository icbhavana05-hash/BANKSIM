'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Banknote,
  Calculator,
  LogOut,
  PanelLeft,
  Users,
  Sparkles,
  Brain,
  BarChart3,
  UserCog,
  Database,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { getSessionUser, logout } from '@/app/actions';
import { ThemeToggle } from '@/components/theme-toggle';

function NavLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
        isActive 
          ? 'bg-primary/10 text-primary shadow-sm' 
          : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}

function MobileNav({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="shrink-0 md:hidden">
          <PanelLeft className="h-5 w-5" />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex flex-col">
        <nav className="grid gap-2 text-lg font-medium">
          <Link
            href="#"
            className="flex items-center gap-3 text-lg font-semibold mb-6"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
              <Banknote className="h-7 w-7 text-primary relative" />
            </div>
            <span className="font-headline text-xl bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">BankSim</span>
          </Link>
          <NavLink href="/dashboard" icon={<Sparkles className="h-5 w-5" />} label="AI Simulator" />
          <NavLink href="/dashboard/customer-data" icon={<Users className="h-5 w-5" />} label="Customer Data" />
          <NavLink href="/dashboard/loan-predictor" icon={<Brain className="h-5 w-5" />} label="Loan Predictor" />
          <NavLink href="/dashboard/loan-statistics" icon={<BarChart3 className="h-5 w-5" />} label="Loan Analytics" />
          {isSuperAdmin && (
            <>
              <NavLink href="/dashboard/admin-management" icon={<UserCog className="h-5 w-5" />} label="Admin Management" />
              <NavLink href="/dashboard/database-management" icon={<Database className="h-5 w-5" />} label="Database" />
            </>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

function SidebarNav({ onLogout, username, isSuperAdmin }: { onLogout: () => void; username?: string; isSuperAdmin: boolean }) {
  return (
     <div className="hidden border-r bg-card md:block">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-16 items-center border-b px-4 lg:h-[70px] lg:px-6">
          <Link href="/dashboard" className="flex items-center gap-3 font-semibold group">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full group-hover:bg-primary/30 transition-all" />
              <Banknote className="h-7 w-7 text-primary relative" />
            </div>
            <span className="font-headline text-2xl bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">BankSim</span>
          </Link>
        </div>
        <div className="flex-1 py-4">
          <nav className="grid items-start gap-1 px-3 lg:px-4">
            <NavLink href="/dashboard" icon={<Sparkles className="h-4 w-4" />} label="AI Simulator" />
            <NavLink href="/dashboard/customer-data" icon={<Users className="h-4 w-4" />} label="Customer Data" />
            <NavLink href="/dashboard/loan-predictor" icon={<Brain className="h-4 w-4" />} label="Loan Predictor" />
            <NavLink href="/dashboard/loan-statistics" icon={<BarChart3 className="h-4 w-4" />} label="Loan Analytics" />
            {isSuperAdmin && (
              <>
                <NavLink href="/dashboard/admin-management" icon={<UserCog className="h-4 w-4" />} label="Admin Management" />
                <NavLink href="/dashboard/database-management" icon={<Database className="h-4 w-4" />} label="Database" />
              </>
            )}
          </nav>
        </div>
        <div className="mt-auto p-4 space-y-3 border-t">
          {username && (
            <div className="px-3 py-2 text-sm text-muted-foreground">
              <div className="font-medium text-foreground">Logged in as</div>
              <div className="truncate">@{username}</div>
            </div>
          )}
          <ThemeToggle />
          <Button size="sm" variant="outline" className="w-full" onClick={onLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  )
}

function AuthGuard({ children, onUserLoaded }: { children: React.ReactNode; onUserLoaded: (username: string, role: string) => void }) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    (async () => {
      const user = await getSessionUser();
      if (user) {
        setIsAuthenticated(true);
        onUserLoaded(user.username, user.role);
      } else {
        router.replace('/');
      }
    })();
  }, [router, onUserLoaded]);
  
  if (!isAuthenticated) {
     return (
      <div className="flex h-screen w-screen items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [username, setUsername] = useState<string>('');
  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(false);
  
  const handleLogout = () => {
    logout().finally(() => router.push('/'));
  };

  const handleUserLoaded = (username: string, role: string) => {
    setUsername(username);
    setIsSuperAdmin(role === 'super-admin');
  };

  return (
    <AuthGuard onUserLoaded={handleUserLoaded}>
       <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr]">
        <SidebarNav onLogout={handleLogout} username={username} isSuperAdmin={isSuperAdmin} />
        <div className="flex flex-col">
          <header className="flex h-16 items-center gap-4 border-b bg-card px-4 lg:h-[70px] lg:px-6 md:hidden">
            <MobileNav isSuperAdmin={isSuperAdmin} />
            <div className="w-full flex-1" />
            <ThemeToggle />
          </header>
          <main className="flex flex-1 flex-col gap-6 p-4 lg:gap-8 lg:p-8 bg-gradient-to-br from-background to-muted/20">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
