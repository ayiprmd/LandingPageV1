import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useDialogFocus } from '@/hooks/use-dialog-focus';

export function ProjectPreviewModal({ project, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [mounted, setMounted] = useState(false);
  const modalRef = useRef(null);
  const expandedRef = useRef(null);

  const images = project?.images ?? [];
  const hasMultiple = images.length > 1;
  const isExpanded = expandedIndex !== null && Boolean(images[expandedIndex]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!project) return undefined;

    setCurrentIndex(0);
    setExpandedIndex(null);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [project]);

  useDialogFocus(Boolean(mounted && project && !isExpanded), modalRef);
  useDialogFocus(Boolean(mounted && project && isExpanded), expandedRef);

  useEffect(() => {
    if (!project) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (isExpanded) {
          setExpandedIndex(null);
          return;
        }
        onClose();
        return;
      }

      if (!hasMultiple) return;

      if (event.key === 'ArrowLeft') {
        if (isExpanded) {
          setExpandedIndex((index) => (index - 1 + images.length) % images.length);
        } else {
          setCurrentIndex((index) => (index - 1 + images.length) % images.length);
        }
      }
      if (event.key === 'ArrowRight') {
        if (isExpanded) {
          setExpandedIndex((index) => (index + 1) % images.length);
        } else {
          setCurrentIndex((index) => (index + 1) % images.length);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose, hasMultiple, images.length, isExpanded]);

  if (!mounted || !project) return null;

  const goPrev = (event) => {
    event.stopPropagation();
    setCurrentIndex((index) => (index - 1 + images.length) % images.length);
  };

  const goNext = (event) => {
    event.stopPropagation();
    setCurrentIndex((index) => (index + 1) % images.length);
  };

  const goExpandedPrev = (event) => {
    event.stopPropagation();
    setExpandedIndex((index) => (index - 1 + images.length) % images.length);
  };

  const goExpandedNext = (event) => {
    event.stopPropagation();
    setExpandedIndex((index) => (index + 1) % images.length);
  };

  const closeLightbox = () => setExpandedIndex(null);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-preview-title"
      data-testid="project-preview-modal"
    >
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm cursor-pointer"
        aria-hidden="true"
        onClick={onClose}
        data-testid="project-preview-backdrop"
      />

      <div
        ref={modalRef}
        tabIndex={-1}
        className="relative z-10 flex w-full max-w-4xl max-h-[85vh] flex-col overflow-hidden rounded-md border border-[#302938] bg-[#14111b] shadow-2xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#302938] px-5 py-4 md:px-6">
          <div className="min-w-0">
            <p className="mono text-[11px] uppercase tracking-[.2em] text-[#b76cf4]">
              {project.number} / {project.label}
            </p>
            <h3
              id="project-preview-title"
              className="mt-2 text-xl font-semibold uppercase tracking-[-.03em] text-[#eeeae4] md:text-2xl"
            >
              {project.title}
            </h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#a39bab]">
              {project.description}
            </p>
          </div>

          <button
            type="button"
            data-autofocus
            onClick={onClose}
            className="grid h-11 w-11 shrink-0 place-items-center border border-[#37313f] text-[#eeeae4] transition-colors hover:border-[#b76cf4] hover:text-[#b76cf4] cursor-pointer"
            aria-label="Tutup modal proyek"
            data-testid="button-close-project-preview"
          >
            <X size={18} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 md:px-6">
          {/* Mobile carousel */}
          <div className="md:hidden">
            {images.length > 0 ? (
              <div className="relative overflow-hidden rounded-md border border-[#302938] bg-[#0e0c13]">
                <button
                  type="button"
                  onClick={() => setExpandedIndex(currentIndex)}
                  className="group block w-full cursor-pointer"
                  aria-label={`Perbesar pratinjau ${project.title} ${currentIndex + 1}`}
                >
                  <img
                    src={images[currentIndex]}
                    alt={`${project.title} preview ${currentIndex + 1}`}
                    className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.02] group-hover:brightness-110"
                  />
                </button>

                {hasMultiple && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] backdrop-blur-sm cursor-pointer"
                      aria-label="Gambar sebelumnya"
                      data-testid="button-carousel-prev"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] backdrop-blur-sm cursor-pointer"
                      aria-label="Gambar berikutnya"
                      data-testid="button-carousel-next"
                    >
                      <ChevronRight size={18} />
                    </button>
                    <span className="mono pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 border border-[#302938] bg-[#100e16]/85 px-2.5 py-1 text-[10px] uppercase tracking-[.14em] text-[#e9e5dd]">
                      {currentIndex + 1} / {images.length}
                    </span>
                  </>
                )}
              </div>
            ) : (
              <div className="grid aspect-[16/10] place-items-center rounded-md border border-[#302938] bg-[#0e0c13] text-sm text-[#9e96a6]">
                Pratinjau belum tersedia
              </div>
            )}
          </div>

          {/* Desktop grid with internal scroll via parent */}
          <div className="hidden md:grid md:grid-cols-2 md:gap-3">
            {images.length > 0 ? (
              images.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  onClick={() => setExpandedIndex(index)}
                  className="group overflow-hidden rounded-md border border-[#302938] bg-[#0e0c13] cursor-pointer text-left transition-colors hover:border-[#a65ee8]/70"
                  aria-label={`Perbesar pratinjau ${project.title} ${index + 1}`}
                >
                  <img
                    src={src}
                    alt={`${project.title} preview ${index + 1}`}
                    className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.03] group-hover:brightness-110"
                  />
                </button>
              ))
            ) : (
              <div className="col-span-2 grid aspect-[16/10] place-items-center rounded-md border border-[#302938] bg-[#0e0c13] text-sm text-[#9e96a6]">
                Pratinjau belum tersedia
              </div>
            )}
          </div>
        </div>

        {(project.github || project.demo) && (
          <div className="flex shrink-0 flex-wrap gap-3 border-t border-[#302938] px-5 py-4 md:px-6">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 border border-[#a65ee8] px-4 py-2.5 text-[11px] uppercase tracking-[.14em] text-[#d7a0fa] transition-colors hover:bg-[#a65ee8] hover:text-[#100e16]"
                data-testid="link-project-github"
              >
                Lihat di GitHub
                <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 border border-[#a65ee8] px-4 py-2.5 text-[11px] uppercase tracking-[.14em] text-[#d7a0fa] transition-colors hover:bg-[#a65ee8] hover:text-[#100e16]"
                data-testid="link-project-demo"
              >
                Lihat Website
                <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
          </div>
        )}
      </div>

      {isExpanded && (
        <div
          ref={expandedRef}
          tabIndex={-1}
          className="fixed inset-0 z-[60] flex flex-col justify-between bg-black/92 p-4 backdrop-blur-md md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Gambar proyek ${project.title} ${expandedIndex + 1} dari ${images.length}`}
          data-testid="project-image-lightbox"
        >
          <div
            className="absolute inset-0 cursor-pointer"
            aria-hidden="true"
            onClick={closeLightbox}
            data-testid="lightbox-backdrop"
          />

          <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
            <span className="mono text-[11px] uppercase tracking-[.18em] text-[#c581ef]">
              {project.title} • {expandedIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              data-autofocus
              onClick={closeLightbox}
              className="grid h-11 w-11 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] transition-colors hover:border-[#b76cf4] hover:text-[#b76cf4] cursor-pointer"
              aria-label="Tutup gambar penuh"
              data-testid="button-close-lightbox"
            >
              <X size={18} />
            </button>
          </div>

          <div className="relative z-10 mx-auto my-4 flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center">
            {hasMultiple && (
              <button
                type="button"
                onClick={goExpandedPrev}
                className="absolute left-0 z-20 hidden h-11 w-11 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] transition-colors hover:border-[#b76cf4] hover:text-[#b76cf4] md:grid cursor-pointer"
                aria-label="Gambar proyek sebelumnya"
              >
                <ChevronLeft size={18} />
              </button>
            )}

            <img
              src={images[expandedIndex]}
              alt={`${project.title} full preview ${expandedIndex + 1}`}
              className="max-h-full max-w-full rounded-md border border-[#302938] bg-[#0e0c13] object-contain shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            />

            {hasMultiple && (
              <button
                type="button"
                onClick={goExpandedNext}
                className="absolute right-0 z-20 hidden h-11 w-11 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] transition-colors hover:border-[#b76cf4] hover:text-[#b76cf4] md:grid cursor-pointer"
                aria-label="Gambar proyek berikutnya"
              >
                <ChevronRight size={18} />
              </button>
            )}
          </div>

          {hasMultiple && (
            <div className="relative z-10 flex items-center justify-center gap-3 md:hidden">
              <button
                type="button"
                onClick={goExpandedPrev}
                className="grid h-11 w-11 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] cursor-pointer"
                aria-label="Gambar proyek sebelumnya"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="mono text-[11px] uppercase tracking-[.16em] text-[#a8a0b0]">
                {expandedIndex + 1} / {images.length}
              </span>
              <button
                type="button"
                onClick={goExpandedNext}
                className="grid h-11 w-11 place-items-center border border-[#37313f] bg-[#14111b]/90 text-[#eeeae4] cursor-pointer"
                aria-label="Gambar proyek berikutnya"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>,
    document.body,
  );
}
