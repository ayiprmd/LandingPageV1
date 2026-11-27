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
    <div className="min-w-0 w-full max-w-full md:hidden">
      <div
        ref={trackRef}
        className="scrollbar-hide flex w-full max-w-full snap-x snap-mandatory gap-3 overflow-x-auto pb-2"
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
            className="group relative aspect-[4/3] w-[86%] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-md border border-[#302938] bg-[#0e0c13] text-left cursor-pointer"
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

            <span className="mono absolute right-3 top-3 inline-flex items-center gap-1.5 border border-[#37313f] bg-[#100e16]/85 px-2.5 py-1 text-[10px] uppercase text-[#e4c8ef] backdrop-blur-sm">
              <Expand size={10} />
              {index + 1}/{photos.length}
            </span>

            {photo.caption && (
              <p className="absolute inset-x-3 bottom-3 line-clamp-2 text-xs leading-relaxed text-[#eeeae4]">
                {photo.caption}
              </p>
            )}
          </button>
        ))}
      </div>

      {photos.length > 1 && (
        <div className="mt-2 flex min-w-0 flex-wrap items-center justify-between gap-2">
          <span className="mono text-[10px] uppercase tracking-[.14em] text-[#9e96a6]">
            Geser atau tap foto untuk zoom
          </span>
          <div className="flex items-center" role="tablist" aria-label="Album photo pagination">
            {photos.map((photo, index) => (
              <button
                key={`${photo.src}-dot-${index}`}
                type="button"
                role="tab"
                aria-selected={activeIndex === index}
                aria-label={`Foto ${index + 1}`}
                onClick={() => scrollToPhoto(index)}
                className="grid h-11 min-w-[24px] place-items-center px-1 cursor-pointer"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    activeIndex === index ? 'w-5 bg-[#b76cf4]' : 'w-1.5 bg-[#5a5266]'
                  }`}
                />
              </button>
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

            <span className="mono absolute right-3 top-3 inline-flex items-center gap-1.5 border border-[#37313f] bg-[#100e16]/85 px-2.5 py-1 text-[10px] uppercase tracking-[.12em] text-[#e4c8ef] opacity-90 transition-colors group-hover:border-[#b76cf4] group-hover:opacity-100">
              <Expand size={11} />
              Zoom
            </span>

            <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3">
              {photo.caption ? (
                <p className="line-clamp-2 text-xs leading-relaxed text-[#eeeae4]">
                  {photo.caption}
                </p>
              ) : (
                <span />
              )}
              <span className="mono shrink-0 text-[10px] uppercase text-[#c581ef]">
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
      <div className="mx-auto w-full min-w-0 max-w-[1440px]">
        <div className="flex min-w-0 flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="min-w-0">
            <p className="mono text-[11px] uppercase tracking-[.22em] text-[#b76cf4]">Client Journey</p>
            <h2 className="mt-4 break-words text-4xl font-semibold uppercase leading-[0.98] tracking-[-.04em] text-[#eeeae4] md:text-6xl">
              Jejak &amp; Pengalaman.
            </h2>
          </div>
          <p className="max-w-[400px] break-words text-sm leading-relaxed text-[#a8a0b0] md:text-right">
            Dokumentasi progres dan momen kolaborasi langsung bersama klien di lapangan—bukan sekadar baris kode di repositori.
          </p>
        </div>

        <div className="relative mt-14 min-w-0 w-full max-w-full space-y-12 md:mt-16">
          {/* Vertical timeline rail on desktop */}
          <div
            className="pointer-events-none absolute bottom-8 left-[15px] top-8 hidden w-px bg-gradient-to-b from-[#a65ee8]/70 via-[#302938] to-transparent lg:block"
            aria-hidden="true"
          />

          {clientJourneys.map((journey, index) => (
            <motion.article
              key={journey.id}
              className="relative min-w-0 w-full max-w-full lg:pl-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: [0.23, 1, 0.32, 1], delay: index * 0.08 }}
              data-testid={`card-journey-${journey.id}`}
            >
              {/* Timeline marker dot on desktop */}
              <span
                className="absolute left-[10px] top-7 hidden h-[11px] w-[11px] rounded-full border border-[#d7a0fa] bg-[#a65ee8] ring-4 ring-[#14111b] lg:block"
                aria-hidden="true"
              />

              <div className="grid w-full max-w-full min-w-0 grid-cols-1 gap-8 overflow-hidden rounded-md border border-[#302938] bg-[#14111b] p-5 md:p-8 lg:grid-cols-[0.9fr_1.15fr] lg:items-start lg:gap-10">
                {/* Left column: Date badge, context metadata, and story */}
                <div className="flex min-w-0 w-full max-w-full flex-col justify-between">
                  <div className="min-w-0 w-full">
                    <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:gap-3">
                      <span className="inline-flex max-w-full items-center gap-2 border border-[#a65ee8]/60 bg-[#24132e]/80 px-3 py-1.5 text-[#e4c8ef]">
                        <Calendar size={12} className="shrink-0 text-[#b76cf4]" />
                        <span className="mono text-[10px] font-medium uppercase tracking-[.14em]">
                          {journey.date}
                        </span>
                      </span>
                      <span className="mono min-w-0 break-words text-[11px] uppercase tracking-[.16em] text-[#a39bab]">
                        {journey.number} / {journey.phase}
                      </span>
                    </div>

                    <h3 className="mt-6 break-words text-2xl font-semibold uppercase leading-[1.06] tracking-[-.03em] text-[#eeeae4] md:text-3xl">
                      {journey.title}
                    </h3>

                    <div className="mt-4 flex min-w-0 flex-wrap gap-x-5 gap-y-2 text-xs text-[#a8a0b0]">
                      {journey.client && (
                        <span className="inline-flex min-w-0 items-center gap-1.5 break-words">
                          <UserCheck size={13} className="shrink-0 text-[#b76cf4]" />
                          <span>{journey.client}</span>
                        </span>
                      )}
                      {journey.location && (
                        <span className="inline-flex min-w-0 items-center gap-1.5 break-words">
                          <MapPin size={13} className="shrink-0 text-[#b76cf4]" />
                          <span>{journey.location}</span>
                        </span>
                      )}
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <Camera size={13} className="shrink-0 text-[#b76cf4]" />
                        <span>{journey.photos.length} Foto</span>
                      </span>
                    </div>

                    <p className="mt-5 break-words text-sm leading-[1.75] text-[#a8a0b0]">
                      {journey.story}
                    </p>
                  </div>

                  {journey.highlights?.length > 0 && (
                    <div className="mt-7 flex min-w-0 flex-wrap gap-2 border-t border-[#302938] pt-5">
                      {journey.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="mono max-w-full break-words border border-[#302938] bg-[#1a1623] px-2.5 py-1 text-[10px] uppercase tracking-[.12em] text-[#c9c2d1]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right column: Responsive album (swipe carousel on mobile, collage grid on desktop) */}
                <div className="min-w-0 w-full max-w-full">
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
