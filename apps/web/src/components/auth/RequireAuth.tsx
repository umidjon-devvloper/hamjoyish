'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { AuthGateSkeleton } from '@/components/ui/LoadingState';

interface RequireAuthProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export function RequireAuth({ children, redirectTo = '/register' }: RequireAuthProps) {
  const router = useRouter();
  const { session, isHydrated, user } = useAuth();

  useEffect(() => {
    if (!isHydrated) return;
    if (!session) {
      router.replace(redirectTo);
      return;
    }
    if (user.blocked) {
      router.replace('/login?blocked=1');
    }
  }, [session, isHydrated, user.blocked, redirectTo, router]);

  if (!isHydrated) {
    return <AuthGateSkeleton />;
  }

  if (!session || user.blocked) {
    return <AuthGateSkeleton />;
  }

  return <>{children}</>;
}
