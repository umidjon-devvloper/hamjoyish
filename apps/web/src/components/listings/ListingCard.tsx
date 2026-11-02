'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BedDouble, Building2, Camera, ChevronLeft, ChevronRight, Crown, Layers, MapPin, Maximize2, SearchCheck, Sparkles, Star } from 'lucide-react';
import type { PropertyListing } from '@/types/listing';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/lib/navigation/routes';
import { formatListingDate, formatListingPrice, getListingIntent, PROPERTY_TYPE_LABELS } from '@/lib/listings/format';
import { SaveListingButton } from './SaveListingButton';

const arrowButton =
  'absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-md backdrop-blur transition-opacity hover:bg-white focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-gold)]/70 disabled:pointer-events-none disabled:opacity-0 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100';

const premiumArrowButton =
  'absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white shadow-md backdrop-blur transition-opacity hover:bg-white/30 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c7a052]/70 disabled:pointer-events-none disabled:opacity-0 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100';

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
    <article className="premium-card group relative flex flex-col overflow-hidden rounded-[22px] shadow-[0_0_30px_-5px_rgba(167,139,250,0.35),0_0_60px_-15px_rgba(139,92,246,0.2)]">
      <style dangerouslySetInnerHTML={{ __html: `
        .premium-card {
          --pc-bg: linear-gradient(135deg, #1a1a2e, #16213e, #0f0f23);
        }
        .premium-card::before {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: 24px;
          background: linear-gradient(135deg, #a78bfa, #818cf8, #c084fc, #a78bfa, #818cf8);
          background-size: 300% 300%;
          animation: premiumGlow 4s ease infinite;
          z-index: 0;
          opacity: 0.7;
        }
        .premium-card::after {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 22px;
          background: var(--pc-bg);
          z-index: 0;
        }
        .premium-card > * {
          position: relative;
          z-index: 1;
        }
        @keyframes premiumGlow {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes sparkle {
          0%, 100% { opacity: 0; transform: scale(0) rotate(0deg); }
          50% { opacity: 1; transform: scale(1) rotate(180deg); }
        }
      ` }} />

      {/* PREMIUM TOP ribbon */}
      <div className="absolute left-0 top-0 z-30 overflow-hidden" style={{ width: 110, height: 110 }}>
        <div
          className="absolute flex items-center justify-center gap-1 text-[10px] font-black uppercase tracking-[0.2em] text-white"
          style={{
            width: 160,
            top: 22,
            left: -30,
            transform: 'rotate(-45deg)',
            background: 'linear-gradient(90deg, #b8860b, #daa520, #ffd700, #daa520, #b8860b)',
            padding: '5px 0',
            boxShadow: '0 2px 8px rgba(218,165,32,0.5)',
          }}
        >
          <Crown className="h-3 w-3" strokeWidth={2.5} />
          PREMIUM
        </div>
      </div>

      {/* VIP vertical badge on right */}
      <div className="absolute right-0 top-14 z-30 flex flex-col items-center rounded-l-lg px-1.5 py-2" style={{ background: 'linear-gradient(180deg, #ffd700, #b8860b)', boxShadow: '-2px 2px 8px rgba(184,134,11,0.4)' }}>
        <span className="text-[9px] font-black tracking-[0.3em] text-[#1a1a2e]" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>VIP</span>
      </div>

      {/* TOP badge with holographic effect */}
      <div className="absolute right-3 top-3 z-30">
        <div className="flex h-10 w-10 items-center justify-center rounded-full shadow-[0_0_16px_rgba(255,215,0,0.5)]" style={{ background: 'conic-gradient(from 0deg, #ffd700, #ff6b6b, #a78bfa, #00d4ff, #ffd700)' }}>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1a1a2e]">
            <Star className="h-4 w-4 fill-[#ffd700] text-[#ffd700]" strokeWidth={0} />
          </div>
        </div>
      </div>

      {/* Sparkle effects */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {[
          { top: '12%', left: '78%', delay: '0s', size: 10 },
          { top: '45%', left: '5%', delay: '1.3s', size: 8 },
          { top: '75%', left: '90%', delay: '2.6s', size: 6 },
          { top: '30%', left: '50%', delay: '0.8s', size: 7 },
        ].map((s, i) => (
          <Sparkles
            key={i}
            className="absolute text-[#ffd700]/70"
            style={{
              top: s.top,
              left: s.left,
              width: s.size,
              height: s.size,
              animation: `sparkle 3s ease-in-out ${s.delay} infinite`,
            }}
          />
        ))}
      </div>

      {/* Image carousel */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#0f0f23]">
        <Link href={href} tabIndex={-1} aria-hidden className="relative z-[1] block h-full">
          <div
            ref={trackRef}
            onScroll={onScroll}
            className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {count === 0 && (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1a1a2e] to-[#0f0f23] text-[#a78bfa]">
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

        {/* Deal badge */}
        <div className="pointer-events-none absolute left-3 bottom-3 z-10 flex gap-1.5">
          <span
            className={cn(
              'flex h-[26px] items-center rounded-lg px-2.5 text-xs font-bold',
              intent.seeking
                ? 'border-[1.5px] border-[#a78bfa] bg-[#1a1a2e]/80 text-[#a78bfa]'
                : listing.deal === 'sotuv'
                  ? 'bg-[var(--color-brand-green)] text-white'
                  : listing.rentPeriod === 'kun'
                    ? 'bg-[#ffd700] text-[#1a1a2e]'
                    : 'bg-white/20 text-white backdrop-blur'
            )}
          >
            {intent.badge}
          </span>
        </div>

        <SaveListingButton listingId={listing.id} className="absolute right-2 bottom-2 z-10" />

        {listing.sold ? (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            <div className="absolute inset-0 bg-[#1a1a2e]/60 backdrop-blur-[1px]" aria-hidden />
            <span
              aria-label="Sotildi"
              className="relative -rotate-[8deg] rounded-md border-[3px] border-[#c73a7f] bg-[#1a1a2e]/95 px-5 py-2 text-xl font-extrabold uppercase tracking-[0.14em] text-[#c73a7f] shadow-[0_8px_28px_-14px_rgb(199,58,127,0.9)]"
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
              className={cn(premiumArrowButton, 'left-2')}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              disabled={index >= count - 1}
              aria-label="Keyingi rasm"
              className={cn(premiumArrowButton, 'right-2')}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-10 flex justify-center gap-1.5" aria-hidden>
              {listing.images.map((src, i) => (
                <span
                  key={src}
                  className={cn(
                    'h-1.5 rounded-full shadow transition-all',
                    i === index ? 'w-4 bg-[#ffd700]' : 'w-1.5 bg-white/50'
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

      {/* Card info on dark background */}
      <div className="flex flex-1 flex-col px-[18px] pb-[18px] pt-4">
        <p className="tabular text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-white">
          {formatListingPrice(listing)}
        </p>
        <h3 className="mt-1 line-clamp-1 text-[15px] font-semibold text-white/90">
          <Link
            href={href}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-[#a78bfa]/70"
          >
            {listing.title}
          </Link>
        </h3>

        <ul className="mb-3.5 mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-white/50">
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

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-white/40">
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
