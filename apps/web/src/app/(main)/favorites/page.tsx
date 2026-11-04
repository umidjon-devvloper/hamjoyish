'use client';

import React from 'react';
import Link from 'next/link';
import { JobCard } from '@/components/jobs/JobCard';
import { ListingCard } from '@/components/listings/ListingCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { JobListSkeleton } from '@/components/ui/LoadingState';
import { QueryErrorBanner } from '@/components/ui/QueryErrorBanner';
import { useFavorites } from '@/context/FavoritesContext';
import { useScrollRestore } from '@/hooks/useScrollRestore';
import { useSavedListings } from '@/lib/listings/favorites';
import { DEMO_LISTINGS } from '@/data/listings';
import { Bookmark, Heart } from 'lucide-react';

export default function FavoritesPage() {
  useScrollRestore();
  const { savedJobs, isLoading, error, refresh, isHydrated } = useFavorites();
  const { savedIds } = useSavedListings();

  const savedListings = DEMO_LISTINGS.filter((l) => savedIds.has(l.id));
  const totalSaved = savedListings.length + savedJobs.length;

  return (
    <div className="page-container">
      <PageHeader
        title="Saqlanganlar"
        onRefresh={refresh}
        subtitle={
          totalSaved > 0
            ? `${totalSaved} ta saqlangan.`
            : 'Belgilangan eʼlon va ishlar shu yerda koʻrinadi.'
        }
      />

      <QueryErrorBanner message={error} onRetry={refresh} className="mb-4" />

      {savedListings.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 text-lg font-bold text-[var(--color-secondary)]">
            <Heart className="mr-1.5 inline-block h-5 w-5 fill-[var(--color-brand-green)] text-[var(--color-brand-green)]" />
            Saqlangan eʼlonlar
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {savedListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </section>
      )}

      {!isHydrated || isLoading ? (
        <JobListSkeleton count={4} />
      ) : savedJobs.length > 0 ? (
        <section>
          <h2 className="mb-4 text-lg font-bold text-[var(--color-secondary)]">
            <Bookmark className="mr-1.5 inline-block h-5 w-5 text-[var(--color-brand-green)]" />
            Saqlangan ishlar
          </h2>
          <div className="flex flex-col gap-3 sm:gap-4">
            {savedJobs.map((job, index) => (
              <JobCard key={job.id} job={job} index={index} />
            ))}
          </div>
        </section>
      ) : null}

      {totalSaved === 0 && isHydrated && !isLoading && (
        <EmptyState
          icon={Bookmark}
          title="Hali hech narsa saqlanmagan"
          description="Istalgan eʼlon yoki ishdagi ♡ tugmasini bosib, uni shu yerga saqlang."
          action={
            <Link href="/home">
              <Button>Eʼlonlarni koʻrish</Button>
            </Link>
          }
        />
      )}
    </div>
  );
}
