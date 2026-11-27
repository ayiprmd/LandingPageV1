import { Calendar } from 'lucide-react';
import { FullscreenLightbox } from '@/components/FullscreenLightbox';

/**
 * Full-screen photo lightbox for client journey moments with keyboard and touch-swipe navigation.
 */
export function JourneyLightbox({ selection, onClose }) {
  const journey = selection?.journey ?? null;
  const items = (journey?.photos ?? []).map((photo, index) => ({
    src: photo.src,
    alt: photo.caption || `${journey.title} (${journey.date}) foto ${index + 1}`,
    caption: photo.caption,
  }));

  return (
    <FullscreenLightbox
      isOpen={Boolean(journey && items.length > 0)}
      items={items}
      initialIndex={selection?.photoIndex ?? 0}
      onClose={onClose}
      eyebrowIcon={<Calendar size={12} />}
      eyebrowText={journey?.date ?? ''}
      title={journey?.title ?? ''}
      titleId="journey-lightbox-title"
      testIds={{
        dialog: 'journey-lightbox',
        backdrop: 'journey-lightbox-backdrop',
        close: 'button-close-journey-lightbox',
        prev: 'button-journey-lightbox-prev',
        next: 'button-journey-lightbox-next',
      }}
    />
  );
}
