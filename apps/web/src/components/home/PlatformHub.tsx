'use client';

import { ListingsSection } from '@/components/listings/ListingsSection';
import { HomeHero } from './HomeHero';
import { HomeCategories } from './HomeCategories';
import { BuyerRequests } from './BuyerRequests';
import { HomeCtaBand } from './HomeCtaBand';
import { JobsHome } from './JobsHome';
import { usePlatformMode } from '@/context/PlatformModeContext';

export function PlatformHub() {
  const { mode } = usePlatformMode();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <HomeHero />
      {mode === 'ish' ? (
        <JobsHome />
      ) : (
        <>
          <HomeCategories />
          <ListingsSection />
          <BuyerRequests />
          <HomeCtaBand />
        </>
      )}
    </div>
  );
}
