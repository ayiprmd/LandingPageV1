import { Award } from 'lucide-react';
import { FullscreenLightbox } from '@/components/FullscreenLightbox';

/**
 * Full-screen certificate lightbox with keyboard focus trapping, Escape close,
 * and Prev/Next navigation across certificates.
 */
export function CertificateLightbox({ certificates, selectedIndex, onClose }) {
  const isOpen = selectedIndex !== null && selectedIndex >= 0;
  const items = (certificates ?? []).map((cert) => ({
    src: cert.image,
    alt: `${cert.title} — ${cert.issuer}`,
    title: cert.title,
    eyebrow: `Sertifikat ${cert.number}`,
    caption: `Diterbitkan oleh ${cert.issuer}`,
  }));

  return (
    <FullscreenLightbox
      isOpen={isOpen}
      items={items}
      initialIndex={selectedIndex ?? 0}
      onClose={onClose}
      eyebrowIcon={<Award size={13} />}
      eyebrowText="Sertifikat"
      titleId="certificate-lightbox-title"
      testIds={{
        dialog: 'certificate-lightbox',
        backdrop: 'certificate-lightbox-backdrop',
        close: 'button-close-certificate-lightbox',
        prev: 'button-certificate-lightbox-prev',
        next: 'button-certificate-lightbox-next',
      }}
    />
  );
}
