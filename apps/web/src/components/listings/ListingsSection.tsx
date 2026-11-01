'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ListingDeal } from '@/types/listing';
import { DEMO_LISTINGS } from '@/data/listings';
import { ROUTES } from '@/lib/navigation/routes';
import { cn } from '@/lib/utils';
import { ListingCard } from './ListingCard';
import { DemoBadge } from './DemoBadge';
import { useUserListings } from '@/lib/listings/user-listings';
import { useListingModeration } from '@/lib/listings/moderation';

type DealFilter = 'all' | ListingDeal | 'olish';

const FILTERS: { id: DealFilter; label: string }[] = [
  { id: 'all', label: 'Barchasi' },
  { id: 'sotuv', label: 'Sotuv' },
  { id: 'ijara', label: 'Ijara' },
  { id: 'olish', label: 'Soʻrovlar' },
];

const PAGE_SIZE = 12;

function Pagination({ page, totalPages, onPageChange }: { page: number; totalPages: number; onPageChange: (p: number) => void }) {
  if (totalPages <= 1) return null;

  const pages = useMemo(() => {
    const items: (number | '...')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) items.push(i);
    } else {
      items.push(1);
      if (page > 3) items.push('...');
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) items.push(i);
      if (page < totalPages - 2) items.push('...');
      items.push(totalPages);
    }
    return items;
  }, [page, totalPages]);

  const btnBase = 'flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-colors';

  return (
    <nav aria-label="Sahifalar" className="mt-8 flex items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        aria-label="Oldingi"
        className={cn(btnBase, 'text-[var(--color-secondary)] hover:bg-[var(--color-field)] disabled:opacity-30 disabled:pointer-events-none')}
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`dot-${i}`} className="flex h-10 w-10 items-center justify-center text-sm text-[var(--color-muted)]">...</span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              btnBase,
              p === page
                ? 'border-2 border-[var(--color-secondary)] text-[var(--color-secondary)]'
                : 'text-[var(--color-muted)] hover:bg-[var(--color-field)] hover:text-[var(--color-secondary)]'
            )}
          >
            {p}
          </button>
        )
      )}
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Keyingi"
        className={cn(btnBase, 'text-[var(--color-secondary)] hover:bg-[var(--color-field)] disabled:opacity-30 disabled:pointer-events-none')}
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </nav>
  );
}

/** Home page: latest Uy-joy listings under the section cards. */
export function ListingsSection() {
  const [filter, setFilter] = useState<DealFilter>('all');
  const [page, setPage] = useState(1);
  const userListings = useUserListings();
  const { isVisible } = useListingModeration();
  const visible = [...userListings, ...DEMO_LISTINGS].filter((l) => isVisible(l.id));
  const matches = (f: DealFilter) => (l: (typeof visible)[number]) =>
    f === 'all' ? !l.seeking : f === 'olish' ? Boolean(l.seeking) : !l.seeking && l.deal === f;
  const allFiltered = visible.filter(matches(filter));
  const totalPages = Math.max(1, Math.ceil(allFiltered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const listings = allFiltered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleFilterChange = (f: DealFilter) => {
    setFilter(f);
    setPage(1);
  };

  return (
    <section aria-labelledby="home-listings-heading" className="mt-12 sm:mt-14">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2
              id="home-listings-heading"
              className="text-[28px] font-extrabold tracking-[-0.025em] text-[var(--color-secondary)]"
            >
              Yangi eʼlonlar
            </h2>
            <DemoBadge />
          </div>
          <p className="mt-1 text-[var(--color-muted)]">
            Rasmlarni varaqlang, yoqqanini yurakcha bilan saqlab qoʻying.
          </p>
        </div>

        <div
          role="group"
          aria-label="Eʼlon turi"
          className="inline-flex flex-wrap self-start gap-1 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1 sm:self-auto"
        >
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleFilterChange(f.id)}
                className={cn(
                  'inline-flex h-[38px] items-center gap-1.5 rounded-[10px] px-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-green)]/50',
                  active ? 'bg-[var(--color-brand-green)] text-white' : 'text-[#3A3F47] hover:bg-[var(--color-field)]',
                )}
              >
                {f.label}
                <span
                  className={cn(
                    'tabular rounded-full px-[7px] py-px text-xs font-semibold',
                    active ? 'bg-white/20 text-white' : 'bg-[var(--color-field)] text-[var(--color-muted)]',
                  )}
                >
                  {visible.filter(matches(f.id)).length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {listings.map((listing, i) => (
          <ListingCard key={listing.id} listing={listing} eager={i < 2} />
        ))}
      </div>

      <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
    </section>
  );
}
