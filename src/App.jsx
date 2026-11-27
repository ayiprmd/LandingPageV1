import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Expand, Menu, MoveRight, X } from 'lucide-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CertificateLightbox } from '@/components/CertificateLightbox';
import { ErrorBoundary } from '@/components/error-boundary';
import { JourneyLightbox } from '@/components/JourneyLightbox';
import { JourneySection } from '@/components/JourneySection';
import { ProjectPreviewModal } from '@/components/ProjectPreviewModal';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const projects = [
  {
    id: 1,
    number: '01',
    label: 'VClass Tracker',
    title: 'VClass Tracker',
    description: 'Dashboard pelacak dan pengingat deadline tugas mahasiswa.',
    cover: '/Project 1 - VclassTracker/CoverProject1.jpeg',
    images: [
      '/Project 1 - VclassTracker/CoverProject1.jpeg',
      '/Project 1 - VclassTracker/WhatsApp Image 2026-11-13 at 20.10.26.jpeg',
      '/Project 1 - VclassTracker/WhatsApp Image 2026-11-13 at 20.10.58.jpeg',
      '/Project 1 - VclassTracker/WhatsApp Image 2026-11-13 at 20.11.15.jpeg',
      '/Project 1 - VclassTracker/WhatsApp Image 2026-11-13 at 20.11.36.jpeg',
    ],
    github: 'https://github.com/ayiprmd/VClassTracker',
    demo: null,
    featured: true,
    testId: 'card-project-1',
  },
  {
    id: 2,
    number: '02',
    label: 'TaniKarbon',
    title: 'TaniKarbon',
    description: 'Platform MRV karbon berbasis GIS dan Smart Escrow untuk petani agroforestri.',
    cover: '/Project/portfolio/CoverProject2.jpeg',
    images: [
      '/Project/portfolio/CoverProject2.jpeg',
      '/Project/portfolio/PreviewProject2.jpeg',
      '/Project/portfolio/PreviewProject2-1.jpeg',
      '/Project/portfolio/PreviewProject2-2.jpeg',
      '/Project/portfolio/PreviewProject2-3.jpeg',
      '/Project/portfolio/PreviewProject2-4.jpeg',
    ],
    github: 'https://github.com/ayiprmd/TaniKarbon',
    demo: null,
    featured: false,
    testId: 'card-project-2',
  },
  {
    id: 3,
    number: '03',
    label: 'Lokasi',
    title: 'Lokasi',
    description: 'LOKASI adalah direktori titik colokan di lingkungan Vokasi Universitas Indonesia.',
    cover: '/Project Lokasi/1.png',
    images: [
      '/Project Lokasi/1.png',
      '/Project Lokasi/2.png',
      '/Project Lokasi/3.png',
      '/Project Lokasi/4.png',
      '/Project Lokasi/5.png',
    ],
    github: null,
    demo: 'https://lokasivokasi.web.id/',
    featured: false,
    testId: 'card-project-3',
  },
];

const certificates = [
  {
    id: 1,
    number: '01',
    title: 'Education Games',
    issuer: 'Gramedia / Internal Course',
    image: '/Project/Sertifikat1.jpeg',
  },
  {
    id: 2,
    number: '02',
    title: 'Internship Program',
    issuer: 'Diginusa',
    image: '/Project/Sertifikat2.jpeg',
  },
  {
    id: 3,
    number: '03',
    title: 'Web Development (GTNIC 2026)',
    issuer: 'Garda Tech',
    image: '/Sertifikat/SertifWeb.jpg',
  },
];

const queryClient = new QueryClient();

const navItems = [
  { label: 'Vision', href: '#vision' },
  { label: 'About Me', href: '#concept' },
  { label: 'Journey', href: '#journey' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
];

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactNotified, setContactNotified] = useState(false);
  const [activeProject, setActiveProject] = useState(null);
  const [activeJourneySelection, setActiveJourneySelection] = useState(null);
  const [activeCertIndex, setActiveCertIndex] = useState(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const carouselRef = useRef(null);
  const slideRefs = useRef([]);

  const scrollTo = (href) => {
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  const handleNavClick = (event, href) => {
    event.preventDefault();
    scrollTo(href);
  };

  const handleWhatsAppClick = () => {
    setContactNotified(true);
    window.setTimeout(() => setContactNotified(false), 4200);
  };

  const scrollToContact = () => scrollTo('#contact');
  const scrollToProjects = () => scrollTo('#projects');
  const featuredProject = projects.find((project) => project.featured);
  const sideProjects = projects.filter((project) => !project.featured);
  const whatsappMessage = 'Halo Alif, saya tertarik untuk bekerja sama dengan Anda.';
  const whatsappUrl = `https://wa.me/6285129793776?text=${encodeURIComponent(whatsappMessage)}`;

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    const root = carouselRef.current;
    if (!root) return undefined;

    let rafId = 0;

    const updateActiveSlide = () => {
      rafId = 0;
      const rootRect = root.getBoundingClientRect();
      const rootCenter = rootRect.left + rootRect.width / 2;

      let closestIndex = 0;
      let closestDistance = Number.POSITIVE_INFINITY;

      slideRefs.current.forEach((slide, index) => {
        if (!slide) return;
        const slideRect = slide.getBoundingClientRect();
        const slideCenter = slideRect.left + slideRect.width / 2;
        const distance = Math.abs(slideCenter - rootCenter);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      });

      setActiveSlide((prev) => (prev === closestIndex ? prev : closestIndex));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateActiveSlide);
    };

    root.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateActiveSlide);
    updateActiveSlide();

    return () => {
      root.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateActiveSlide);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToSlide = (index) => {
    const root = carouselRef.current;
    const slide = slideRefs.current[index];
    if (!root || !slide) return;
    const rootRect = root.getBoundingClientRect();
    const slideRect = slide.getBoundingClientRect();
    const rootCenter = rootRect.left + rootRect.width / 2;
    const slideCenter = slideRect.left + slideRect.width / 2;
    root.scrollTo({
      left: root.scrollLeft + (slideCenter - rootCenter),
      behavior: 'smooth',
    });
    setActiveSlide(index);
  };

  return (
    <main className="page-shell grain min-h-[100dvh] overflow-x-clip">
      <div className="relative z-30">
        <header className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-6 py-6 md:px-10 md:py-8">
          <button
            type="button"
            onClick={() => scrollTo('#top')}
            className="group flex min-w-0 items-center gap-2.5 text-left cursor-pointer"
            data-testid="button-brand-home"
            aria-label="Portfolio home"
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center border border-[#a65ee8] text-[11px] font-bold text-[#b76cf4] transition-colors group-hover:bg-[#a65ee8] group-hover:text-[#100e16]">
              A
            </span>
            <span className="mono truncate text-[11px] font-medium uppercase tracking-[.14em] text-[#eeeae4] md:tracking-[.2em]">
              Muhammad Alif Ramadhan
            </span>
          </button>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(event) => handleNavClick(event, item.href)}
                className="mono relative py-1 text-[11px] uppercase tracking-[.12em] text-[#a39bab] transition-colors duration-200 hover:text-[#eeeae4] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-[#b76cf4] after:transition-transform after:duration-200 after:ease-out hover:after:scale-x-100"
                data-testid={`link-nav-${item.label.toLowerCase()}`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={scrollToContact}
            className="hidden shrink-0 border border-[#8b8493] px-4 py-2 text-[11px] uppercase tracking-[.12em] text-[#eeeae4] transition-colors hover:border-[#b76cf4] hover:bg-[#b76cf4] hover:text-[#100e16] md:block cursor-pointer"
            data-testid="button-contact-header"
          >
            Hubungi Saya
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            className="grid h-11 w-11 shrink-0 place-items-center border border-[#37313f] text-[#eeeae4] transition-colors hover:border-[#b76cf4] md:hidden cursor-pointer"
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={menuOpen}
            data-testid="button-mobile-menu"
          >
            <AnimatePresence mode="wait" initial={false}>
              {menuOpen ? (
                <motion.span
                  key="close-icon"
                  initial={{ opacity: 0, rotate: -90 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0, rotate: 90 }}
                  transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
                  className="grid place-items-center"
                >
                  <X size={18} />
                </motion.span>
              ) : (
                <motion.span
                  key="menu-icon"
                  initial={{ opacity: 0, rotate: 90 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0, rotate: -90 }}
                  transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
                  className="grid place-items-center"
                >
                  <Menu size={18} />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </header>

        <AnimatePresence>
          {menuOpen && (
            <>
              <motion.div
                key="mobile-nav-backdrop"
                className="fixed inset-0 z-20 bg-black/45 backdrop-blur-[2px] md:hidden"
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                onClick={() => setMenuOpen(false)}
              />

              <motion.div
                key="mobile-nav-drawer"
                className="absolute inset-x-0 top-full z-30 mx-6 origin-top border-y border-[#302938] bg-[#16121e]/95 px-5 py-5 shadow-2xl shadow-black/60 backdrop-blur-md md:hidden"
                data-testid="mobile-navigation"
                initial={{ opacity: 0, y: -12, scaleY: 0.96 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scaleY: 1,
                  transition: { duration: 0.24, ease: [0.23, 1, 0.32, 1] },
                }}
                exit={{
                  opacity: 0,
                  y: -10,
                  scaleY: 0.96,
                  transition: { duration: 0.16, ease: [0.4, 0, 1, 1] },
                }}
              >
                <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
                  {navItems.map((item, index) => (
                    <motion.a
                      key={item.href}
                      href={item.href}
                      onClick={(event) => handleNavClick(event, item.href)}
                      className="flex min-h-[44px] items-center justify-between text-left text-sm uppercase tracking-[.14em] text-[#d6cfe0] transition-colors hover:text-[#eeeae4]"
                      data-testid={`link-mobile-${item.label.toLowerCase()}`}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        transition: {
                          duration: 0.2,
                          delay: 0.04 + index * 0.03,
                          ease: [0.23, 1, 0.32, 1],
                        },
                      }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    >
                      <span>
                        <span className="mono mr-3 text-[11px] text-[#b76cf4]">0{index + 1}</span>
                        {item.label}
                      </span>
                      <ArrowUpRight size={15} className="text-[#a39bab]" />
                    </motion.a>
                  ))}
                  <motion.button
                    type="button"
                    onClick={scrollToContact}
                    className="mt-3 w-full border border-[#a65ee8] px-4 py-3 text-left text-[11px] uppercase tracking-[.15em] text-[#d7a0fa] transition-colors hover:bg-[#a65ee8] hover:text-[#100e16] cursor-pointer"
                    data-testid="button-contact-mobile"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.2, delay: 0.18, ease: [0.23, 1, 0.32, 1] },
                    }}
                    exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  >
                    Hubungi Saya
                  </motion.button>
                </nav>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Hero Section */}
      <section
        id="top"
        className="relative mx-auto flex max-w-[1440px] flex-col justify-between px-6 pb-16 pt-6 md:min-h-[calc(100dvh-96px)] md:px-10 md:pb-12 md:pt-8"
        aria-label="hero section"
      >
        <div className="pointer-events-none absolute left-1/2 top-[7%] h-[560px] w-[min(92vw,960px)] -translate-x-1/2 rounded-full bg-[#6c2c8b]/10 blur-[100px]" />

        {/* Desktop editorial backdrop name + Mobile stacked display headline (zero collision) */}
        <div className="pointer-events-none select-none text-center md:absolute md:inset-x-0 md:top-[4%] md:z-0 md:px-10">
          <h1 className="display-title flex flex-col items-center uppercase text-white/90 md:text-white/25">
            <span className="block text-[clamp(2.5rem,13vw,9.25rem)] tracking-[0.02em] md:tracking-[0.08em]">
              MUHAMMAD
            </span>
            <span className="mt-1 block text-[clamp(2.5rem,13vw,9.25rem)] tracking-[0.02em] md:mt-2 md:tracking-[0.08em]">
              ALIF
            </span>
            <span className="mt-1 block text-[clamp(2.5rem,13vw,9.25rem)] tracking-[0.02em] md:mt-2 md:tracking-[0.08em]">
              RAMADHAN
            </span>
          </h1>
        </div>

        {/* Hero foreground grid */}
        <div className="relative z-10 mt-10 flex min-w-0 flex-col gap-8 md:mt-0 md:grid md:flex-1 md:grid-cols-[1fr_0.9fr_1fr] md:items-end md:pb-14 md:pt-[22vh]">
          <motion.div
            className="order-1 flex min-w-0 w-full max-w-full flex-col gap-4 md:self-end"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          >
            <p className="mono text-[11px] uppercase tracking-[.18em] text-[#eeeae4]">Programmer.</p>
            <h2 className="script max-w-[420px] break-words -rotate-2 text-5xl leading-[.95] text-[#b76cf4] sm:text-6xl md:text-[72px] md:leading-[.86]">
              Fullstack Developer
            </h2>
            <div className="mt-2 max-w-md border-l border-[#a65ee8] pl-4 md:mt-5 md:max-w-[280px]">
              <p className="mono text-[11px] uppercase leading-[1.6] tracking-[.12em] text-[#d6cfe0]">
                VISI MISI
              </p>
              <p className="mt-1.5 break-words text-sm leading-relaxed text-[#c9c2d1]">
                Membuat website Digital yang Responsif dan berfokus pada pengalaman pengguna.
              </p>
            </div>
          </motion.div>

          <div className="hidden md:block md:order-2" />

          {/* Latest project highlight card */}
          <motion.aside
            className="order-2 min-w-0 w-full max-w-full rounded-md border border-[#302938] bg-[#17131f]/90 p-5 backdrop-blur-sm md:order-3 md:ml-auto md:w-[260px]"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1], delay: 0.08 }}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="h-2 w-2 rounded-full bg-[#b76cf4]" aria-hidden="true" />
              <span className="mono text-[11px] uppercase tracking-[.12em] text-[#a39bab]">
                September 2026
              </span>
            </div>
            <h3 className="text-lg font-semibold uppercase leading-[1.05] tracking-[-.02em] text-[#eeeae4]">
              Proyek Terakhir
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#a8a0b0]">
              Anda bisa melihat proyek terbaru saya di bagian PROJECT, tempat membangun web dengan menerapkan keahlian Fullstack Web Developer.
            </p>
            <button
              type="button"
              onClick={scrollToProjects}
              className="group mt-5 inline-flex items-center gap-2 text-[11px] uppercase tracking-[.12em] text-[#d7a0fa] transition-colors hover:text-[#eeeae4] cursor-pointer"
              data-testid="button-project-card"
            >
              Cek Proyek{' '}
              <ArrowUpRight
                size={14}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </button>
          </motion.aside>
        </div>

        {/* Scroll cue in normal flow below grid so it never overlaps */}
        <motion.div
          className="relative z-10 mt-6 hidden justify-center md:flex"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1], delay: 0.15 }}
        >
          <button
            type="button"
            onClick={() => scrollTo('#vision')}
            className="flex flex-col items-center gap-2 text-[#9e96a6] transition-colors hover:text-[#b76cf4] cursor-pointer"
            data-testid="button-scroll-vision"
          >
            <span className="mono text-[11px] uppercase tracking-[.2em]">Scroll to enter</span>
            <ArrowDown size={15} strokeWidth={1.25} />
          </button>
        </motion.div>
      </section>

      {/* Vision Section */}
      <section id="vision" className="mx-auto max-w-[1440px] px-6 py-24 md:px-10 md:py-32">
        <div className="hairline mb-12" />
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[.85fr_1.35fr] md:items-end">
          <div className="min-w-0">
            <p className="mono text-[11px] uppercase tracking-[.22em] text-[#b76cf4]">Tujuan Saya</p>
            <h2 className="mt-4 break-words text-4xl font-semibold uppercase leading-[0.98] tracking-[-.04em] text-[#eeeae4] md:text-6xl lg:text-7xl">
              Membangun
              <br />
              Solusi Fullstack
            </h2>
          </div>

          <p className="min-w-0 max-w-[54ch] break-words text-sm leading-[1.8] text-[#a8a0b0] md:justify-self-end">
            Membangun produk digital secara end-to-end—dari antarmuka yang responsif hingga logika server, API, dan pengelolaan data.
            Saya fokus pada arsitektur yang bersih, alur yang andal, dan pengalaman pengguna yang tetap nyaman.
            Passion saya sebagai fullstack developer adalah menghubungkan desain, fungsionalitas, dan performa dalam satu sistem yang utuh.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 border-y border-[#302938] md:mt-20 md:grid-cols-3">
          {[
            [
              '01',
              'antarmuka',
              'Merancang tampilan yang jelas dan responsif agar pengguna langsung paham cara berinteraksi dengan produk.',
            ],
            [
              '02',
              'logika & api',
              'Membangun alur backend, endpoint, dan proses bisnis yang stabil agar setiap fitur berjalan konsisten.',
            ],
            [
              '03',
              'data & sistem',
              'Mengelola data dan arsitektur sistem agar aplikasi tetap skalabel, aman, dan mudah dikembangkan.',
            ],
          ].map(([number, title, copy]) => (
            <article
              className="group min-w-0 border-b border-[#302938] py-8 last:border-b-0 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0"
              key={number}
              data-testid={`card-feature-${number}`}
            >
              <span className="mono text-[13px] text-[#b76cf4]">{number}</span>
              <h3 className="mt-8 break-words text-xl font-medium uppercase tracking-[-.02em] text-[#eeeae4] transition-colors group-hover:text-[#d7a0fa]">
                {title}
              </h3>
              <p className="mt-3 max-w-[34ch] break-words text-sm leading-relaxed text-[#9e96a6]">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      {/* About Me Section */}
      <section id="concept" className="border-y border-[#302938] bg-[#14111b] px-6 py-24 md:px-10 md:py-32">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 md:grid-cols-[1fr_1fr] md:items-center md:gap-14">
          <div className="relative min-h-[320px] min-w-0 w-full overflow-hidden rounded-md border border-[#302938] bg-[#0e0c13] p-6 md:min-h-[470px]">
            <span className="mono relative z-10 inline-block border border-[#302938] bg-[#100e16]/85 px-3 py-1.5 text-[11px] uppercase tracking-[.14em] text-[#eeeae4] backdrop-blur-sm">
              Tentang Saya / Alif
            </span>
            <img
              src="/aboutMe.jpeg"
              alt="Foto profil Muhammad Alif Ramadhan"
              className="absolute inset-0 h-full w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0e0c13]/55 via-transparent to-[#0e0c13]/90" />
          </div>

          <div className="min-w-0 w-full">
            <p className="mono text-[11px] uppercase tracking-[.22em] text-[#b76cf4]">Perkenalan</p>
            <h2 className="mt-4 break-words text-3xl font-semibold uppercase leading-[1.04] tracking-[-.03em] text-[#eeeae4] md:text-5xl">
              Memiliki passion di bidang coding selama 2 tahun.
            </h2>
            <p className="mt-6 max-w-[54ch] break-words text-sm leading-[1.8] text-[#a8a0b0]">
              Keterlibatan saya di dunia Ilmu Komputer sudah dimulai sejak SMK hingga studi perguruan tinggi saat ini.
              Perjalanan saya mencakup pengalaman kerja di Gramedia sebagai Web Designer dan Scratch Game Developer,
              tempat saya mengasah keterampilan desain visual serta logika pemrograman.
              Beradaptasi dengan cepat dan terus belajar, saya selalu antusias mengeksplorasi teknologi baru untuk membangun produk digital yang intuitif.
            </p>
            <button
              type="button"
              onClick={() => scrollTo('#journey')}
              className="group mt-8 inline-flex items-center gap-3 border-b border-[#61576b] pb-2 text-[11px] uppercase tracking-[.16em] text-[#d6cfe0] transition-colors hover:border-[#b76cf4] hover:text-[#b76cf4] cursor-pointer"
              data-testid="button-read-concept"
            >
              Lihat Pengalaman Saya{' '}
              <MoveRight size={15} className="transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </section>

      {/* Journey Section */}
      <JourneySection
        onSelectPhoto={(journey, photoIndex) =>
          setActiveJourneySelection({ journey, photoIndex })
        }
      />

      {/* Projects & Certificates Section */}
      <section id="projects" className="mx-auto max-w-[1440px] px-6 py-24 md:px-10 md:py-32">
        <div className="flex min-w-0 flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="min-w-0">
            <p className="mono text-[11px] uppercase tracking-[.22em] text-[#b76cf4]">2026</p>
            <h2 className="mt-4 break-words text-4xl font-semibold uppercase leading-[0.98] tracking-[-.04em] text-[#eeeae4] md:text-6xl">
              Proyek.
            </h2>
          </div>
          <p className="text-xs uppercase tracking-[.12em] text-[#9e96a6]">
            Beberapa proyek yang terakhir dibuat.
          </p>
        </div>

        {/* Mobile & tablet: clean snap-center horizontal carousel */}
        <div className="mt-12 min-w-0 w-full max-w-full lg:hidden">
          <div
            ref={carouselRef}
            className="scrollbar-hide -mx-6 flex snap-x snap-mandatory scroll-smooth gap-4 overflow-x-auto px-6 py-4 md:-mx-10 md:px-10"
            aria-label="Project cards carousel"
          >
            {projects.map((project, index) => {
              const isActive = activeSlide === index;
              return (
                <button
                  key={project.id}
                  type="button"
                  ref={(node) => {
                    slideRefs.current[index] = node;
                  }}
                  data-slide-index={index}
                  onClick={() => setActiveProject(project)}
                  className={`group relative block aspect-video w-[86vw] max-w-[560px] shrink-0 snap-center overflow-hidden rounded-md border border-[#302938] bg-[#17131f] text-left cursor-pointer transition-opacity duration-300 md:w-[76vw] md:max-w-[680px] ${
                    isActive ? 'opacity-100 shadow-2xl shadow-black/50' : 'opacity-65'
                  }`}
                  data-testid={project.testId}
                >
                  <div className="absolute inset-0 overflow-hidden bg-[#1a1620]">
                    <img
                      src={project.cover}
                      alt={`${project.title} project preview`}
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#100e16]/95 via-[#100e16]/50 to-[#100e16]/25" />
                  <div className="absolute inset-0 z-10 flex min-w-0 flex-col justify-between p-5">
                    <span className="mono truncate text-[10px] uppercase tracking-[.14em] text-[#e4c8ef]">
                      {project.number} / {project.label}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xl font-semibold tracking-[-.03em] text-[#eeeae4] md:text-2xl">
                        {project.title}
                      </p>
                      <p className="mt-1.5 line-clamp-2 max-w-[300px] text-xs leading-relaxed text-[#d9cedd]">
                        {project.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div
            className="mt-3 flex flex-wrap items-center justify-center"
            role="tablist"
            aria-label="Project carousel pagination"
          >
            {projects.map((project, index) => {
              const isActive = activeSlide === index;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-label={`Tampilkan proyek ${index + 1}: ${project.title}`}
                  aria-selected={isActive}
                  onClick={() => scrollToSlide(index)}
                  className="grid h-11 min-w-[28px] place-items-center px-1 cursor-pointer"
                  data-testid={`button-project-dot-${index + 1}`}
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      isActive ? 'w-5 bg-[#b76cf4]' : 'w-1.5 bg-[#5a5266] hover:bg-[#9e96a6]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop: height-balanced editorial grid */}
        <div className="mt-14 hidden gap-4 lg:grid lg:grid-cols-[1.25fr_.75fr]">
          <motion.button
            type="button"
            onClick={() => setActiveProject(featuredProject)}
            className="group relative block h-full min-h-[380px] w-full overflow-hidden rounded-md border border-[#302938] bg-[#17131f] text-left cursor-pointer transition-colors hover:border-[#a65ee8]/70"
            data-testid={featuredProject.testId}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="absolute inset-0 overflow-hidden bg-[#1a1620]">
              <img
                src={featuredProject.cover}
                alt={`${featuredProject.title} project preview`}
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#100e16]/95 via-[#100e16]/45 to-[#100e16]/20" />
            <div className="absolute inset-0 z-10 flex flex-col justify-between p-7">
              <span className="mono text-[11px] uppercase tracking-[.16em] text-[#e4c8ef]">
                {featuredProject.number} / {featuredProject.label}
              </span>
              <div className="transition-transform duration-300 group-hover:-translate-y-1">
                <p className="text-3xl font-semibold tracking-[-.03em] text-[#eeeae4]">
                  {featuredProject.title}
                </p>
                <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-[#e4dbe8]">
                  {featuredProject.description}
                </p>
              </div>
            </div>
          </motion.button>

          <div className="grid gap-4">
            {sideProjects.map((project, index) => (
              <motion.button
                key={project.id}
                type="button"
                onClick={() => setActiveProject(project)}
                className="group relative block aspect-video w-full overflow-hidden rounded-md border border-[#302938] bg-[#17131f] text-left cursor-pointer transition-colors hover:border-[#a65ee8]/70"
                data-testid={project.testId}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1], delay: index * 0.08 }}
              >
                <div className="absolute inset-0 overflow-hidden bg-[#17131f]">
                  <img
                    src={project.cover}
                    alt={`${project.title} project preview`}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#100e16]/95 via-[#100e16]/50 to-[#100e16]/25" />
                <div className="absolute inset-0 z-10 flex flex-col justify-between p-6">
                  <span className="mono text-[11px] uppercase tracking-[.16em] text-[#e4c8ef]">
                    {project.number} / {project.label}
                  </span>
                  <div className="transition-transform duration-300 group-hover:-translate-y-1">
                    <p className="text-2xl font-semibold tracking-[-.03em] text-[#eeeae4]">
                      {project.title}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#d9cedd]">
                      {project.description}
                    </p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Certificates Grid */}
        <div className="mt-20 min-w-0 w-full">
          <p className="mono text-[11px] uppercase tracking-[.22em] text-[#b76cf4]">Sertifikasi</p>
          <h2 className="mt-4 break-words text-4xl font-semibold uppercase leading-[0.98] tracking-[-.04em] text-[#eeeae4] md:text-6xl">
            Sertifikat.
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {certificates.map((cert, index) => (
              <motion.button
                key={cert.id}
                type="button"
                onClick={() => setActiveCertIndex(index)}
                className="group relative flex aspect-[4/3] min-w-0 w-full flex-col justify-between overflow-hidden rounded-md border border-[#302938] bg-[#17131f] p-4 text-left cursor-pointer transition-colors hover:border-[#a65ee8]/70"
                aria-label={`Perbesar sertifikat ${cert.title} dari ${cert.issuer}`}
                data-testid={`card-certificate-${cert.id}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1], delay: index * 0.06 }}
              >
                <img
                  src={cert.image}
                  alt={cert.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#100e16]/95 via-[#100e16]/45 to-[#100e16]/20" />

                <span className="mono relative z-10 ml-auto inline-flex items-center gap-1.5 border border-[#37313f] bg-[#100e16]/85 px-2.5 py-1 text-[10px] uppercase tracking-[.12em] text-[#e4c8ef] backdrop-blur-sm transition-colors group-hover:border-[#b76cf4]">
                  <Expand size={11} />
                  Zoom
                </span>

                <div className="relative z-10 min-w-0 w-full text-left">
                  <p className="break-words text-base font-semibold uppercase tracking-[-.01em] text-[#eeeae4]">
                    {cert.title}
                  </p>
                  <p className="mt-0.5 break-words text-xs text-[#d6cfe0]">{cert.issuer}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="border-t border-[#302938] px-6 py-20 md:px-10 md:py-28">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-10 md:flex-row md:items-center">
          <div className="min-w-0 w-full">
            <p className="mono text-[11px] uppercase tracking-[.22em] text-[#b76cf4]">TERSEDIA BEKERJA</p>
            <h2 className="mt-4 max-w-[700px] break-words text-4xl font-semibold uppercase leading-[0.95] tracking-[-.04em] text-[#eeeae4] md:text-7xl">
              Mari bekerja sama.
              <br />
              Hubungi Saya
            </h2>
          </div>
          <div className="min-w-0 w-full max-w-[300px]">
            <p className="break-words text-sm leading-relaxed text-[#a8a0b0]">
              Jangan ragu untuk menghubungi saya jika ada pertanyaan atau peluang kerja sama.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleWhatsAppClick}
              className="group mt-7 inline-flex items-center gap-3 border border-[#a65ee8] px-5 py-3 text-[11px] uppercase tracking-[.14em] text-[#d7a0fa] transition-colors hover:bg-[#a65ee8] hover:text-[#100e16]"
              data-testid="button-contact-submit"
            >
              Hubungi via WhatsApp
              <ArrowUpRight
                size={14}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto flex max-w-[1440px] flex-col gap-6 border-t border-[#302938] px-6 py-8 md:flex-row md:items-center md:justify-between md:px-10">
        <span className="mono text-[11px] uppercase tracking-[.16em] text-[#9e96a6]">
          Muhammad Alif Ramadhan © 2026
        </span>
        <div className="flex flex-wrap items-center gap-6">
          <a
            href="https://instagram.com/ayiprmd_"
            target="_blank"
            rel="noopener noreferrer"
            className="mono py-1 text-[11px] uppercase tracking-[.14em] text-[#9e96a6] transition-colors hover:text-[#eeeae4]"
            data-testid="link-instagram"
          >
            Instagram
          </a>
          <a
            href="mailto:ayipramadhan24@gmail.com"
            className="mono py-1 text-[11px] uppercase tracking-[.14em] text-[#9e96a6] transition-colors hover:text-[#eeeae4]"
            data-testid="link-contact"
          >
            Contact
          </a>
        </div>
        <button
          type="button"
          onClick={() => scrollTo('#top')}
          className="mono flex items-center gap-2 self-start py-1 text-[11px] uppercase tracking-[.14em] text-[#9e96a6] transition-colors hover:text-[#eeeae4] md:self-auto cursor-pointer"
          data-testid="button-back-top"
        >
          Back to top <ArrowDown size={13} className="rotate-180" />
        </button>
      </footer>

      {contactNotified && (
        <div
          className="fixed bottom-6 left-1/2 z-40 flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 items-center gap-3 border border-[#71428a] bg-[#24132e] px-5 py-3 text-xs text-[#eeeae4] shadow-2xl"
          role="status"
          data-testid="status-contact-success"
        >
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#a65ee8] text-[#100e16]">
            <Check size={13} />
          </span>
          Membuka WhatsApp — silakan lanjutkan pesan Anda di tab baru.
        </div>
      )}

      <ProjectPreviewModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />

      <JourneyLightbox
        selection={activeJourneySelection}
        onClose={() => setActiveJourneySelection(null)}
      />

      <CertificateLightbox
        certificates={certificates}
        selectedIndex={activeCertIndex}
        onClose={() => setActiveCertIndex(null)}
      />
    </main>
  );
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </MotionConfig>
  );
}

export default App;
