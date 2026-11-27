import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';

/**
 * Full-screen photo lightbox for client journey moments with keyboard and touch-swipe navigation.
 */
export function JourneyLightbox({ selection, onClose }) {
  const [mounted, setMounted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartX = useRef(null);

  const journey = selection?.journey ?? null;
  const photos = journey?.photos ?? [];
  const hasMultiple = photos.length > 1;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!selection) return undefined;

    setCurrentIndex(selection.photoIndex ?? 0);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selection]);

  useEffect(() => {
    if (!selection) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (!hasMultiple) return;

      if (event.key === 'ArrowLeft') {
        setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
      } else if (event.key === 'ArrowRight') {
        setCurrentIndex((prev) => (prev + 1) % photos.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selection, onClose, hasMultiple, photos.length]);

  if (!mounted || !journey || photos.length === 0) return null;

  const activePhoto = photos[currentIndex] ?? photos[0];

  const goPrev = (event) => {
    event?.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const goNext = (event) => {
    event?.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % photos.length);
  };

  const handleTouchStart = (event) => {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    if (!hasMultiple || touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX;
    if (typeof endX !== 'number') return;

    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(deltaX) < 40) return;
    if (deltaX > 0) {
      goPrev();
    } else {
      goNext();
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex flex-col justify-between bg-black/92 p-4 backdrop-blur-md md:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="journey-lightbox-title"
      data-testid="journey-lightbox"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <button
        type="button"
        className="absolute inset-0 cursor-pointer"
        aria-label="Close photo lightbox"
        onClick={onClose}
        data-testid="journey-lightbox-backdrop"
      />

      {/* Top bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[#c581ef]">
            <Calendar size={12} />
            <span className="mono text-[10px] uppercase tracking-[.2em]">{journey.date}</span>
            <span className="text-[#4a4354]">•</span>
            <span className="mono text-[10px] uppercase tracking-[.16em] text-[#97919e]">
              {currentIndex + 1} / {photos.length}
            </span>
          </div>
          <h3
            id="journey-lightbox-title"
            className="mt-1.5 truncate text-base font-semibold uppercase tracking-[-.02em] text-[#eeeae4] md:text-lg"
          >
            {journey.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="grid h-10 w-10 shrink-0 place-items-center border border-[#37313f] bg-[#14111b]/85 text-[#eeeae4] transition-colors hover:border-[#b76cf4] hover:text-[#b76cf4] cursor-pointer"
          aria-label="Close lightbox"
          data-testid="button-close-journey-lightbox"
        >
          <X size={18} />
        </button>
      </div>

      {/* Main image stage */}
      <div className="relative z-10 mx-auto my-4 flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center">
        {hasMultiple && (
          <button
            type="button"
            onClick={goPrev}
            className="absolute left-0 z-20 hidden h-11 w-11 place-items-center border border-[#37313f] bg-[#14111b]/85 text-[#eeeae4] backdrop-blur-sm transition-colors hover:border-[#b76cf4] hover:text-[#b76cf4] md:grid cursor-pointer"
            aria-label="Previous photo"
            data-testid="button-journey-lightbox-prev"
          >
            <ChevronLeft size={18} />
          </button>
        )}

        <img
          src={activePhoto.src}
          alt={activePhoto.caption || `${journey.title} (${journey.date})`}
          className="max-h-full max-w-full rounded-md border border-[#302938] bg-[#0e0c13] object-contain shadow-2xl"
        />

        {hasMultiple && (
          <button
            type="button"
            onClick={goNext}
            className="absolute right-0 z-20 hidden h-11 w-11 place-items-center border border-[#37313f] bg-[#14111b]/85 text-[#eeeae4] backdrop-blur-sm transition-colors hover:border-[#b76cf4] hover:text-[#b76cf4] md:grid cursor-pointer"
            aria-label="Next photo"
            data-testid="button-journey-lightbox-next"
          >
            <ChevronRight size={18} />
          </button>
        )}
      </div>

      {/* Caption & mobile controls */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center gap-3 text-center">
        {activePhoto.caption && (
          <p className="max-w-2xl text-xs leading-relaxed text-[#d9cedd] md:text-sm">
            {activePhoto.caption}
          </p>
        )}

        {hasMultiple && (
          <div className="flex items-center gap-3 md:hidden">
            <button
              type="button"
              onClick={goPrev}
              className="grid h-9 w-9 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] cursor-pointer"
              aria-label="Previous photo"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="flex items-center gap-1.5">
              {photos.map((photo, index) => (
                <button
                  key={`${photo.src}-${index}`}
                  type="button"
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Show photo ${index + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    index === currentIndex ? 'w-5 bg-[#b76cf4]' : 'w-1.5 bg-[#4a4354]'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={goNext}
              className="grid h-9 w-9 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] cursor-pointer"
              aria-label="Next photo"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
