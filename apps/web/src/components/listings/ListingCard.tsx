'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BedDouble, Building2, Camera, ChevronLeft, ChevronRight, Layers, MapPin, Maximize2, SearchCheck, Star } from 'lucide-react';
import type { PropertyListing } from '@/types/listing';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/lib/navigation/routes';
import { formatListingDate, formatListingPrice, getListingIntent, PROPERTY_TYPE_LABELS } from '@/lib/listings/format';
import { SaveListingButton } from './SaveListingButton';

const arrowButton =
  'absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-md backdrop-blur transition-opacity hover:bg-white focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-gold)]/70 disabled:pointer-events-none disabled:opacity-0 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100';

function PremiumListingCard({
  listing,
  eager = false,
}: {
  listing: PropertyListing;
  eager?: boolean;
}) {
  const href = ROUTES.listing(listing.id);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = listing.images.length;
  const intent = getListingIntent(listing);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    setIndex(Math.round(track.scrollLeft / track.clientWidth));
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes premiumBorderSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes premiumPulse {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
        }
        @keyframes premiumShine {
          0% { transform: translateX(-100%) rotate(25deg); }
          100% { transform: translateX(200%) rotate(25deg); }
        }
        .premium-card-wrapper {
          position: relative;
          border-radius: 22px;
          padding: 3px;
        }
        .premium-card-wrapper::before {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: 24px;
          background: conic-gradient(from 0deg, #7c3aed, #ec4899, #f59e0b, #10b981, #3b82f6, #7c3aed);
          animation: premiumBorderSpin 3s linear infinite;
          z-index: 0;
        }
        .premium-card-wrapper::after {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: 24px;
          background: conic-gradient(from 0deg, #7c3aed, #ec4899, #f59e0b, #10b981, #3b82f6, #7c3aed);
          animation: premiumBorderSpin 3s linear infinite;
          filter: blur(12px);
          opacity: 0.5;
          z-index: -1;
        }
        .premium-badge {
          animation: premiumPulse 2.5s ease-in-out infinite;
        }
        .premium-card-inner {
          position: relative;
          z-index: 1;
          border-radius: 20px;
          overflow: hidden;
        }
      `}} />
      <div className="premium-card-wrapper group">
        <article className="premium-card-inner flex flex-col" style={{ background: 'linear-gradient(135deg, #1a0a2e, #16082b, #0f0520)' }}>
          {/* VIP ribbon corner badge */}
          <div className="pointer-events-none absolute right-0 top-0 z-30 h-[72px] w-[72px]">
            <Image src="/brand/vip-ribbon.webp" alt="VIP" fill className="object-contain" />
          </div>

          <div className="relative aspect-[4/3] overflow-hidden bg-gray-900">
            <Link href={href} tabIndex={-1} aria-hidden className="relative z-[1] block h-full">
              <div
                ref={trackRef}
                onScroll={onScroll}
                className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {count === 0 && (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-purple-900 to-gray-900 text-purple-300">
                    {listing.seeking ? <SearchCheck className="h-10 w-10" /> : <Building2 className="h-10 w-10" />}
                    <span className="text-sm font-semibold">{PROPERTY_TYPE_LABELS[listing.type]}</span>
                  </div>
                )}
                {listing.images.map((src, i) => (
                  <div key={src} className="relative h-full w-full shrink-0 snap-center">
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 280px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      loading={eager && i === 0 ? 'eager' : 'lazy'}
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                ))}
              </div>
            </Link>

            {/* Dark gradient overlay at bottom of image */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-1/3 bg-gradient-to-t from-[#1a0a2e] to-transparent" />

            {/* PREMIUM TOP glass badge */}
            <div className="premium-badge pointer-events-none absolute inset-0 z-[5] flex items-center justify-center">
              <div className="flex flex-col items-center rounded-full border border-white/20 bg-white/10 px-5 py-4 backdrop-blur-sm">
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">
                  <Star className="h-3 w-3 fill-amber-300 text-amber-300" strokeWidth={0} />
                  Premium
                </span>
                <span className="text-xl font-black uppercase tracking-wider text-white">TOP</span>
              </div>
            </div>

            <div className="pointer-events-none absolute left-3 top-3 z-10 flex gap-1.5">
              <span
                className={cn(
                  'flex h-[26px] items-center rounded-lg px-2.5 text-xs font-bold',
                  intent.seeking
                    ? 'border-[1.5px] border-[var(--color-brand-green)] bg-white text-[var(--color-brand-green)]'
                    : listing.deal === 'sotuv'
                      ? 'bg-[var(--color-brand-green)] text-white'
                      : listing.rentPeriod === 'kun'
                        ? 'bg-[var(--color-brand-gold)] text-[var(--color-ink-on-gold)]'
                        : 'bg-[#0B0B0C]/80 text-white'
                )}
              >
                {intent.badge}
              </span>
              <span className="flex h-[26px] items-center gap-1 rounded-lg bg-amber-400/90 px-2 text-xs font-bold tracking-wide text-gray-900">
                <Star className="h-3 w-3 fill-current" strokeWidth={0} aria-hidden />
                TOP
              </span>
            </div>

            <SaveListingButton listingId={listing.id} className="absolute right-2 top-2 z-10" />

            {listing.sold ? (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" aria-hidden />
                <span
                  aria-label="Sotildi"
                  className="relative -rotate-[8deg] rounded-md border-[3px] border-[#c73a7f] bg-white/95 px-5 py-2 text-xl font-extrabold uppercase tracking-[0.14em] text-[#c73a7f] shadow-[0_8px_28px_-14px_rgb(199,58,127,0.9)]"
                >
                  Sotildi
                </span>
              </div>
            ) : null}

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => goTo(index - 1)}
                  disabled={index === 0}
                  aria-label="Oldingi rasm"
                  className={cn(arrowButton, 'left-2')}
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(index + 1)}
                  disabled={index >= count - 1}
                  aria-label="Keyingi rasm"
                  className={cn(arrowButton, 'right-2')}
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-10 flex justify-center gap-1.5" aria-hidden>
                  {listing.images.map((src, i) => (
                    <span
                      key={src}
                      className={cn(
                        'h-1.5 rounded-full bg-white shadow transition-all',
                        i === index ? 'w-4' : 'w-1.5 opacity-60'
                      )}
                    />
                  ))}
                </div>
                <span className="pointer-events-none absolute bottom-2 right-2.5 z-10 flex items-center gap-1 rounded-md bg-black/55 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                  <Camera className="h-3 w-3" />
                  {index + 1}/{count}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-1 flex-col px-[18px] pb-[18px] pt-4">
            <p className="tabular text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-white">
              {formatListingPrice(listing)}
            </p>
            <h3 className="mt-1 line-clamp-1 text-[15px] font-semibold text-gray-200">
              <Link
                href={href}
                className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-purple-400/70"
              >
                {listing.title}
              </Link>
            </h3>

            <ul className="mb-3.5 mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-gray-400">
              {listing.rooms ? (
                <li className="flex items-center gap-1">
                  <BedDouble className="h-4 w-4" /> {listing.rooms} xona
                </li>
              ) : null}
              {listing.area ? (
                <li className="flex items-center gap-1">
                  <Maximize2 className="h-3.5 w-3.5" /> {listing.area} m²
                </li>
              ) : null}
              {listing.floor && listing.totalFloors ? (
                <li className="flex items-center gap-1">
                  <Layers className="h-4 w-4" /> {listing.floor}/{listing.totalFloors} qavat
                </li>
              ) : listing.landArea ? (
                <li className="flex items-center gap-1">
                  <Layers className="h-4 w-4" /> {listing.landArea} sotix
                </li>
              ) : null}
            </ul>

            <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-gray-400">
              <span className="flex min-w-0 items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{listing.district}</span>
              </span>
              <time dateTime={listing.postedAt} className="shrink-0">
                {formatListingDate(listing.postedAt)}
              </time>
            </div>
          </div>
        </article>
      </div>
    </>
  );
}

export function ListingCard({
  listing,
  eager = false,
}: {
  listing: PropertyListing;
  eager?: boolean;
}) {
  if (listing.promoTier === 'gold' && listing.isTop) {
    return <PremiumListingCard listing={listing} eager={eager} />;
  }

  const href = ROUTES.listing(listing.id);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = listing.images.length;
  const intent = getListingIntent(listing);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    setIndex(Math.round(track.scrollLeft / track.clientWidth));
  };

  const tierFrame =
    listing.promoTier === 'gold'
      ? 'ring-2 ring-[#c7a052] shadow-[0_18px_42px_-18px_rgb(199,160,82,0.65)]'
      : listing.promoTier === 'silver'
        ? 'ring-2 ring-[#8690a0] shadow-[0_14px_32px_-14px_rgb(134,144,160,0.55)]'
        : listing.promoTier === 'bronze'
          ? 'ring-2 ring-[#c58353]'
          : '';

  return (
    <article
      className={cn(
        'card card-hover group relative flex flex-col overflow-hidden',
        tierFrame,
      )}
    >
      {listing.promoTier ? (
        <span
          className={cn(
            'absolute left-0 right-0 top-0 z-20 text-center text-[10px] font-black uppercase tracking-[0.22em] text-white',
            listing.promoTier === 'gold' && 'bg-gradient-to-r from-[#c7a052] via-[#e4c478] to-[#c7a052]',
            listing.promoTier === 'silver' && 'bg-[#8690a0]',
            listing.promoTier === 'bronze' && 'bg-[#c58353]',
          )}
        >
          <span className="inline-block py-[3px]">
            {listing.promoTier === 'gold' ? '★ GOLD · TAVSIYA' : listing.promoTier === 'silver' ? 'SILVER' : 'TOP'}
          </span>
        </span>
      ) : null}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden
          className="relative z-[1] block h-full"
        >
          <div
            ref={trackRef}
            onScroll={onScroll}
            className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {count === 0 && (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[var(--color-primary-light)] to-white text-[var(--color-primary)]">
                {listing.seeking ? <SearchCheck className="h-10 w-10" /> : <Building2 className="h-10 w-10" />}
                <span className="text-sm font-semibold">{PROPERTY_TYPE_LABELS[listing.type]}</span>
              </div>
            )}
            {listing.images.map((src, i) => (
              <div key={src} className="relative h-full w-full shrink-0 snap-center">
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 280px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  loading={eager && i === 0 ? 'eager' : 'lazy'}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
            ))}
          </div>
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 z-10 flex gap-1.5">
          <span
            className={cn(
              'flex h-[26px] items-center rounded-lg px-2.5 text-xs font-bold',
              intent.seeking
                ? 'border-[1.5px] border-[var(--color-brand-green)] bg-white text-[var(--color-brand-green)]'
                : listing.deal === 'sotuv'
                  ? 'bg-[var(--color-brand-green)] text-white'
                  : listing.rentPeriod === 'kun'
                    ? 'bg-[var(--color-brand-gold)] text-[var(--color-ink-on-gold)]'
                    : 'bg-[#0B0B0C]/80 text-white'
            )}
          >
            {intent.badge}
          </span>
          {listing.isTop && (
            <span className="flex h-[26px] items-center gap-1 rounded-lg bg-[var(--color-brand-gold-soft)] px-2 text-xs font-bold tracking-wide text-[#3D2E07]">
              <Star className="h-3 w-3 fill-current" strokeWidth={0} aria-hidden />
              TOP
            </span>
          )}
        </div>

        <SaveListingButton listingId={listing.id} className="absolute right-2 top-2 z-10" />

        {listing.sold ? (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px]" aria-hidden />
            <span
              aria-label="Sotildi"
              className="relative -rotate-[8deg] rounded-md border-[3px] border-[#c73a7f] bg-white/95 px-5 py-2 text-xl font-extrabold uppercase tracking-[0.14em] text-[#c73a7f] shadow-[0_8px_28px_-14px_rgb(199,58,127,0.9)]"
            >
              Sotildi
            </span>
          </div>
        ) : null}

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              aria-label="Oldingi rasm"
              className={cn(arrowButton, 'left-2')}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              disabled={index >= count - 1}
              aria-label="Keyingi rasm"
              className={cn(arrowButton, 'right-2')}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-10 flex justify-center gap-1.5" aria-hidden>
              {listing.images.map((src, i) => (
                <span
                  key={src}
                  className={cn(
                    'h-1.5 rounded-full bg-white shadow transition-all',
                    i === index ? 'w-4' : 'w-1.5 opacity-60'
                  )}
                />
              ))}
            </div>
            <span className="pointer-events-none absolute bottom-2 right-2.5 z-10 flex items-center gap-1 rounded-md bg-black/55 px-1.5 py-0.5 text-[11px] font-semibold text-white">
              <Camera className="h-3 w-3" />
              {index + 1}/{count}
            </span>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col px-[18px] pb-[18px] pt-4">
        <p className="tabular text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-[var(--color-secondary)]">
          {formatListingPrice(listing)}
        </p>
        <h3 className="mt-1 line-clamp-1 text-[15px] font-semibold text-[var(--color-secondary)]">
          <Link
            href={href}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-[var(--color-brand-gold)]/70"
          >
            {listing.title}
          </Link>
        </h3>

        <ul className="mb-3.5 mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[var(--color-muted)]">
          {listing.rooms ? (
            <li className="flex items-center gap-1">
              <BedDouble className="h-4 w-4" /> {listing.rooms} xona
            </li>
          ) : null}
          {listing.area ? (
            <li className="flex items-center gap-1">
              <Maximize2 className="h-3.5 w-3.5" /> {listing.area} m²
            </li>
          ) : null}
          {listing.floor && listing.totalFloors ? (
            <li className="flex items-center gap-1">
              <Layers className="h-4 w-4" /> {listing.floor}/{listing.totalFloors} qavat
            </li>
          ) : listing.landArea ? (
            <li className="flex items-center gap-1">
              <Layers className="h-4 w-4" /> {listing.landArea} sotix
            </li>
          ) : null}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-muted)]">
          <span className="flex min-w-0 items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{listing.district}</span>
          </span>
          <time dateTime={listing.postedAt} className="shrink-0">
            {formatListingDate(listing.postedAt)}
          </time>
        </div>
      </div>
    </article>
  );
}
