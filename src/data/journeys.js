/**
 * Data album perjalanan & pengalaman langsung bersama klien.
 *
 * Cara menambah atau mengubah entry:
 * 1. Taruh foto asli ke folder `public/Journey/<YYYY-MM-DD>/` (misal `.jpeg`, `.jpg`, `.png`, `.webp`).
 * 2. Ganti path `src` di array `photos` di bawah sesuai nama file kamu.
 * 3. Untuk menambah tanggal baru, duplikasi objek di `clientJourneys` dan ubah `id`, `number`, `date`, `title`, dst.
 */
export const clientJourneys = [
  {
    id: '2026-11-24',
    number: '01',
    phase: 'Client Session',
    date: '24 November 2026',
    title: 'Meeting, Demo & Deploy Proyek LOKASI',
    client: 'Tim Klien LOKASI Vokasi UI',
    location: 'Sekitar Vokasi UI & Zoom',
    role: 'Fullstack Developer',
    story:
      'Sesi pertemuan langsung bersama klien untuk membedah kebutuhan pengguna di lapangan, mendemokan platform LOKASI secara langsung di hadapan tim, hingga mendampingi proses deployment dan konfigurasi domain secara daring melalui Zoom.',
    highlights: ['Requirement Gathering', 'Demo LOKASI', 'Setup & Deploy Vercel'],
    photos: [
      {
        src: '/Journey/2026-11-24/PenjelasanClient.jpeg',
        caption: 'Diskusi langsung dan pemaparan alur fitur platform LOKASI bersama tim klien.',
        objectPosition: '50% 58%',
      },
      {
        src: '/Journey/2026-11-24/meet1.jpeg',
        caption: 'Sesi foto dan showcase halaman utama web LOKASI Vokasi UI bersama seluruh tim.',
        objectPosition: '50% 70%',
      },
      {
        src: '/Journey/2026-11-24/meet2.jpeg',
        caption: 'Validasi tampilan pencarian titik colokan dan fitur direktori gedung pada laptop demo.',
        objectPosition: '50% 70%',
      },
      {
        src: '/Journey/2026-11-24/meet3.jpeg',
        caption: 'Momen apresiasi bersama klien setelah demo fitur berjalan sesuai target.',
        objectPosition: '50% 68%',
      },
      {
        src: '/Journey/2026-11-24/ZoomMeeting.PNG',
        caption: 'Sesi lanjutan via Zoom untuk pendampingan setup akun Vercel dan konfigurasi deployment LOKASI.',
        wide: true,
        objectPosition: '50% 50%',
      },
    ],
  },
];
