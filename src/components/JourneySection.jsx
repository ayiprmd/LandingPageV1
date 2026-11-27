import { motion } from 'framer-motion';
import { Calendar, Camera, Expand, MapPin, UserCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { clientJourneys } from '@/data/journeys';

/**
 * Mobile horizontal swipeable carousel for a single journey milestone's photos.
 */
function MobilePhotoCarousel({ journey, onSelectPhoto }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef(null);
  const slideRefs = useRef([]);
  const photos = journey.photos ?? [];

  useEffect(() => {
    const root = trackRef.current;
    if (!root || photos.length <= 1) return undefined;

    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const rootRect = root.getBoundingClientRect();
      const rootCenter = rootRect.left + rootRect.width / 2;

      let closestIndex = 0;
      let closestDistance = Number.POSITIVE_INFINITY;

      slideRefs.current.forEach((slide, index) => {
        if (!slide) return;
        const rect = slide.getBoundingClientRect();
        const slideCenter = rect.left + rect.width / 2;
        const distance = Math.abs(slideCenter - rootCenter);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      });

      setActiveIndex((prev) => (prev === closestIndex ? prev : closestIndex));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateActive);
    };

    root.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateActive);
    updateActive();

    return () => {
      root.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateActive);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [photos.length]);

  const scrollToPhoto = (index) => {
    const root = trackRef.current;
    const slide = slideRefs.current[index];
    if (!root || !slide) return;
    const rootRect = root.getBoundingClientRect();
    const slideRect = slide.getBoundingClientRect();
    const offset = slideRect.left + slideRect.width / 2 - (rootRect.left + rootRect.width / 2);
    root.scrollTo({ left: root.scrollLeft + offset, behavior: 'smooth' });
    setActiveIndex(index);
  };

  return (
    <div className="md:hidden">
      <div
        ref={trackRef}
        className="scrollbar-hide -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2"
        aria-label={`Album foto ${journey.date}`}
      >
        {photos.map((photo, index) => (
          <button
            key={`${photo.src}-${index}`}
            type="button"
            ref={(node) => {
              slideRefs.current[index] = node;
            }}
            onClick={() => onSelectPhoto(journey, index)}
            className="group relative aspect-[4/3] w-[82vw] max-w-[360px] shrink-0 snap-center overflow-hidden rounded-md border border-[#302938] bg-[#0e0c13] text-left cursor-pointer"
            aria-label={`Buka foto ${index + 1} tanggal ${journey.date}`}
            data-testid={`button-journey-mobile-photo-${journey.id}-${index + 1}`}
          >
            <img
              src={photo.src}
              alt={photo.caption || `${journey.title} foto ${index + 1}`}
              style={photo.objectPosition ? { objectPosition: photo.objectPosition } : undefined}
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#100e16]/90 via-[#100e16]/15 to-transparent" />

            <span className="mono absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-sm border border-[#37313f] bg-[#100e16]/80 px-2 py-1 text-[9px] uppercase text-[#e4c8ef] backdrop-blur-sm">
              <Expand size={10} />
              {index + 1}/{photos.length}
            </span>

            {photo.caption && (
              <p className="absolute inset-x-3 bottom-3 line-clamp-2 text-xs leading-relaxed text-[#e9e5dd]">
                {photo.caption}
              </p>
            )}
          </button>
        ))}
      </div>

      {photos.length > 1 && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="mono text-[9px] uppercase tracking-[.14em] text-[#716a78]">
            Geser atau tap foto untuk zoom
          </span>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Album photo pagination">
            {photos.map((photo, index) => (
              <button
                key={`${photo.src}-dot-${index}`}
                type="button"
                role="tab"
                aria-selected={activeIndex === index}
                aria-label={`Foto ${index + 1}`}
                onClick={() => scrollToPhoto(index)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeIndex === index ? 'w-5 bg-[#b76cf4]' : 'w-1.5 bg-[#4a4354]'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Desktop collage grid that adapts cleanly for 1, 2, 3, or 4+ photos.
 */
function DesktopPhotoCollage({ journey, onSelectPhoto }) {
  const photos = journey.photos ?? [];
  const count = photos.length;
  const hasExplicitWide = photos.some((photo) => photo.wide);

  return (
    <div className="hidden md:grid md:grid-cols-2 md:gap-3">
      {photos.map((photo, index) => {
        // Use explicit `wide` flag when provided (e.g. a landscape photo below portrait pairs);
        // otherwise feature the first photo wide when count is odd so there are no awkward gaps.
        const isWide = hasExplicitWide
          ? Boolean(photo.wide)
          : (count === 1 || (count >= 3 && count % 2 === 1 && index === 0));

        return (
          <button
            key={`${photo.src}-${index}`}
            type="button"
            onClick={() => onSelectPhoto(journey, index)}
            className={`group relative overflow-hidden rounded-md border border-[#302938] bg-[#0e0c13] text-left cursor-pointer transition-colors hover:border-[#a65ee8]/70 ${
              isWide ? 'col-span-2 aspect-[16/9]' : 'aspect-[4/3]'
            }`}
            aria-label={`Perbesar foto ${index + 1} (${journey.date})`}
            data-testid={`button-journey-photo-${journey.id}-${index + 1}`}
          >
            <img
              src={photo.src}
              alt={photo.caption || `${journey.title} foto ${index + 1}`}
              style={photo.objectPosition ? { objectPosition: photo.objectPosition } : undefined}
              className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#100e16]/90 via-[#100e16]/15 to-transparent opacity-85 transition-opacity group-hover:opacity-95" />

            <span className="mono absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-sm border border-[#37313f] bg-[#100e16]/80 px-2.5 py-1 text-[9px] uppercase tracking-[.12em] text-[#e4c8ef] opacity-85 transition-all group-hover:border-[#b76cf4] group-hover:opacity-100">
              <Expand size={11} />
              Zoom
            </span>

            <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3">
              {photo.caption ? (
                <p className="line-clamp-2 text-xs leading-relaxed text-[#e9e5dd]">
                  {photo.caption}
                </p>
              ) : (
                <span />
              )}
              <span className="mono shrink-0 text-[9px] uppercase text-[#a65ee8]">
                0{index + 1}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Editorial timeline photo album section showcasing real-world client sessions and progress milestones.
 */
export function JourneySection({ onSelectPhoto }) {
  return (
    <section
      id="journey"
      className="border-b border-[#302938] bg-[#14111b]/60 px-6 py-24 md:px-10 md:py-36"
      aria-label="Client journey album"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mono text-[9px] uppercase tracking-[.28em] text-[#a65ee8]">Client Journey</p>
            <h2 className="mt-5 text-4xl font-semibold uppercase tracking-[-.06em] text-[#e9e5dd] md:text-6xl">
              Jejak &amp; Pengalaman.
            </h2>
          </div>
          <p className="max-w-[380px] text-[13px] leading-relaxed text-[#8c8591] md:text-right">
            Dokumentasi progres dan momen kolaborasi langsung bersama klien di lapangan—bukan sekadar baris kode di repositori.
          </p>
        </div>

        <div className="relative mt-14 space-y-12 md:mt-16">
          {/* Vertical timeline rail on desktop */}
          <div
            className="pointer-events-none absolute bottom-4 left-[15px] top-4 hidden w-px bg-gradient-to-b from-[#a65ee8]/70 via-[#302938] to-transparent lg:block"
            aria-hidden="true"
          />

          {clientJourneys.map((journey, index) => (
            <motion.article
              key={journey.id}
              className="relative lg:pl-12"
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: index * 0.08 }}
              data-testid={`card-journey-${journey.id}`}
            >
              {/* Timeline marker dot on desktop */}
              <span
                className="absolute left-[10px] top-7 hidden h-[11px] w-[11px] rounded-full border border-[#d7a0fa] bg-[#a65ee8] shadow-[0_0_14px_rgba(183,108,244,0.85)] lg:block"
                aria-hidden="true"
              />

              <div className="grid gap-8 rounded-md border border-[#302938] bg-[#14111b] p-5 md:p-8 lg:grid-cols-[0.9fr_1.15fr] lg:items-start lg:gap-10">
                {/* Left column: Date badge, context metadata, and story */}
                <div className="flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-2 border border-[#a65ee8]/60 bg-[#24132e]/80 px-3 py-1.5 text-[#e4c8ef]">
                        <Calendar size={12} className="text-[#b76cf4]" />
                        <span className="mono text-[10px] font-medium uppercase tracking-[.14em]">
                          {journey.date}
                        </span>
                      </span>
                      <span className="mono text-[10px] uppercase tracking-[.18em] text-[#716a78]">
                        {journey.number} / {journey.phase}
                      </span>
                    </div>

                    <h3 className="mt-6 text-2xl font-semibold uppercase leading-[1.02] tracking-[-.04em] text-[#eeeae4] md:text-3xl">
                      {journey.title}
                    </h3>

                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#97919e]">
                      {journey.client && (
                        <span className="inline-flex items-center gap-1.5">
                          <UserCheck size={13} className="text-[#a65ee8]" />
                          {journey.client}
                        </span>
                      )}
                      {journey.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={13} className="text-[#a65ee8]" />
                          {journey.location}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <Camera size={13} className="text-[#a65ee8]" />
                        {journey.photos.length} Foto
                      </span>
                    </div>

                    <p className="mt-5 text-sm leading-[1.8] text-[#8c8591]">
                      {journey.story}
                    </p>
                  </div>

                  {journey.highlights?.length > 0 && (
                    <div className="mt-7 flex flex-wrap gap-2 border-t border-[#302938] pt-5">
                      {journey.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="mono border border-[#302938] bg-[#1a1623] px-2.5 py-1 text-[9px] uppercase tracking-[.12em] text-[#c9c2d1]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right column: Responsive album (swipe carousel on mobile, collage grid on desktop) */}
                <div>
                  <MobilePhotoCarousel journey={journey} onSelectPhoto={onSelectPhoto} />
                  <DesktopPhotoCollage journey={journey} onSelectPhoto={onSelectPhoto} />
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
