import React from 'react';
import { PlatformNavbar } from '@/components/layout/PlatformNavbar';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BottomNavigation } from '@/components/layout/BottomNavigation';
import { PlatformModeProvider } from '@/context/PlatformModeContext';

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <PlatformModeProvider>
      <div className="flex min-h-screen flex-col bg-[var(--color-background)] has-[.map-fullscreen]:h-screen has-[.map-fullscreen]:min-h-0 has-[.map-fullscreen]:overflow-hidden">
        <PlatformNavbar />
        {children}
        <SiteFooter />
        <BottomNavigation />
      </div>
    </PlatformModeProvider>
  );
}
