import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useDialogFocus } from '@/hooks/use-dialog-focus';

/**
 * Shared accessible full-screen lightbox for photo albums and certificates.
 * Supports keyboard navigation (Escape, ArrowLeft, ArrowRight), Tab focus trapping,
 * touch swipes, and 44px mobile controls.
 */
export function FullscreenLightbox({
  isOpen,
  items,
  initialIndex = 0,
  onClose,
  eyebrowIcon,
  eyebrowText,
  title,
  titleId,
  testIds = {},
}) {
  const [mounted, setMounted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const dialogRef = useRef(null);
  const touchStartX = useRef(null);

  const safeItems = items ?? [];
  const hasMultiple = safeItems.length > 1;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    setCurrentIndex(initialIndex);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, initialIndex]);

  useDialogFocus(isOpen && mounted && safeItems.length > 0, dialogRef);

  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (!hasMultiple) return;

      if (event.key === 'ArrowLeft') {
        setCurrentIndex((prev) => (prev - 1 + safeItems.length) % safeItems.length);
      } else if (event.key === 'ArrowRight') {
        setCurrentIndex((prev) => (prev + 1) % safeItems.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, hasMultiple, safeItems.length]);

  if (!mounted || !isOpen || safeItems.length === 0) return null;

  const activeItem = safeItems[currentIndex] ?? safeItems[0];

  const goPrev = (event) => {
    event?.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + safeItems.length) % safeItems.length);
  };

  const goNext = (event) => {
    event?.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % safeItems.length);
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

  const displayTitle = activeItem.title ?? title;

  return createPortal(
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="fixed inset-0 z-[60] flex flex-col justify-between bg-black/92 p-4 backdrop-blur-md md:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-testid={testIds.dialog}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="absolute inset-0 cursor-pointer"
        aria-hidden="true"
        onClick={onClose}
        data-testid={testIds.backdrop}
      />

      {/* Top bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[#c581ef]">
            {eyebrowIcon}
            <span className="mono text-[11px] uppercase tracking-[.18em]">
              {activeItem.eyebrow ?? eyebrowText}
            </span>
            <span className="text-[#5e5668]">•</span>
            <span className="mono text-[11px] uppercase tracking-[.16em] text-[#a8a0b0]">
              {currentIndex + 1} / {safeItems.length}
            </span>
          </div>
          <h3
            id={titleId}
            className="mt-1.5 truncate text-base font-semibold uppercase tracking-[-.02em] text-[#eeeae4] md:text-lg"
          >
            {displayTitle}
          </h3>
        </div>

        <button
          type="button"
          data-autofocus
          onClick={onClose}
          className="grid h-11 w-11 shrink-0 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] transition-colors hover:border-[#b76cf4] hover:text-[#b76cf4] cursor-pointer"
          aria-label="Tutup pratinjau"
          data-testid={testIds.close}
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
            className="absolute left-0 z-20 hidden h-11 w-11 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] backdrop-blur-sm transition-colors hover:border-[#b76cf4] hover:text-[#b76cf4] md:grid cursor-pointer"
            aria-label="Gambar sebelumnya"
            data-testid={testIds.prev}
          >
            <ChevronLeft size={18} />
          </button>
        )}

        <img
          src={activeItem.src}
          alt={activeItem.alt || displayTitle}
          className="max-h-full max-w-full rounded-md border border-[#302938] bg-[#0e0c13] object-contain shadow-2xl"
        />

        {hasMultiple && (
          <button
            type="button"
            onClick={goNext}
            className="absolute right-0 z-20 hidden h-11 w-11 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] backdrop-blur-sm transition-colors hover:border-[#b76cf4] hover:text-[#b76cf4] md:grid cursor-pointer"
            aria-label="Gambar berikutnya"
            data-testid={testIds.next}
          >
            <ChevronRight size={18} />
          </button>
        )}
      </div>

      {/* Caption & mobile controls */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center gap-3 text-center">
        {activeItem.caption && (
          <p className="max-w-2xl text-xs leading-relaxed text-[#d9cedd] md:text-sm">
            {activeItem.caption}
          </p>
        )}

        {hasMultiple && (
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={goPrev}
              className="grid h-11 w-11 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] cursor-pointer"
              aria-label="Gambar sebelumnya"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="flex items-center">
              {safeItems.map((item, index) => (
                <button
                  key={`${item.src}-${index}`}
                  type="button"
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Tampilkan gambar ${index + 1}`}
                  className="grid h-11 min-w-[28px] place-items-center px-1 cursor-pointer"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all ${
                      index === currentIndex ? 'w-5 bg-[#b76cf4]' : 'w-1.5 bg-[#5a5266]'
                    }`}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={goNext}
              className="grid h-11 w-11 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] cursor-pointer"
              aria-label="Gambar berikutnya"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
