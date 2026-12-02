import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  Github,
  Layers,
  MessageSquare,
  Play,
  User,
} from 'lucide-react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import {
  CREATOR_PORTRAIT_IMAGE,
  HERO_STUDIO_IMAGE,
  MEMBERSHIP_ANNUAL_USD,
  MEMBERSHIP_MONTHLY_USD,
  MENTORING_SESSION_USD,
  PARALLAX_UNIVERSE_IMAGE,
  PROMPT_PREVIEW_ART_IMAGE,
  STANDARD_COURSE_PRICE_USD,
} from '../data/academyData';
import { CourseItem, ViewMode } from '../types/academy';
import { playSwitch, playTap } from '../utils/soundFx';

interface StorefrontViewProps {
  courses: CourseItem[];
  resourcesCount: number;
  skillsCount: number;
  promptsCount: number;
  threadsCount: number;
  isMemberPro: boolean;
  onSelectCourse: (course: CourseItem) => void;
  onNavigate: (view: ViewMode) => void;
  onOpenCheckout: (
    itemTitle: string,
    amountUsd: number,
    type: 'Suscripción Pro' | 'Curso / Recurso' | 'Mentoría 1:1',
    itemId?: string
  ) => void;
}

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function StorefrontView({
  courses,
  resourcesCount,
  skillsCount,
  promptsCount,
  threadsCount,
  isMemberPro,
  onSelectCourse,
  onNavigate,
  onOpenCheckout,
}: StorefrontViewProps) {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [heroIndex, setHeroIndex] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const publishedCourses = courses.filter((c) => c.published);
  const heroSlides = publishedCourses.length > 0 ? publishedCourses : courses;

  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: parallaxRef,
    offset: ['start end', 'end start'],
  });
  const parallaxBgY = useTransform(scrollYProgress, [0, 1], [-45, 45]);
  const parallaxBgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1.12, 1.06]);
  const parallaxCardY = useTransform(scrollYProgress, [0, 1], [20, -20]);

  useEffect(() => {
    if (heroSlides.length <= 1 || isHeroPaused) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [heroSlides.length, isHeroPaused]);

  const safeHeroIndex = heroIndex % Math.max(1, heroSlides.length);
  const currentHeroCourse = heroSlides[safeHeroIndex];

  const heroBgSrc =
    currentHeroCourse?.imageUrl && !brokenImages[currentHeroCourse.id]
      ? currentHeroCourse.imageUrl
      : HERO_STUDIO_IMAGE;

  const proPrice = billingCycle === 'monthly' ? MEMBERSHIP_MONTHLY_USD : MEMBERSHIP_ANNUAL_USD;
  const proBillingLabel = billingCycle === 'monthly' ? '/ mes' : '/ año (-27%)';

  return (
    <div className="space-y-12 sm:space-y-20 pb-24 md:pb-20">
      {/* SLEEK COMPACT HERO CAROUSEL */}
      <section
        onMouseEnter={() => setIsHeroPaused(true)}
        onMouseLeave={() => setIsHeroPaused(false)}
        className="pt-4 sm:pt-8 px-3.5 sm:px-6 max-w-[1200px] mx-auto"
      >
        <div className="relative rounded-2xl overflow-hidden border border-white/12 bg-[#080B1D] min-h-[340px] sm:min-h-[470px] lg:min-h-[510px] flex flex-col justify-between shadow-[0_24px_56px_-28px_rgba(0,0,0,0.9)]">
          {/* Mobile-first Framed Hero Visual Stage (no cropping on narrow screens) */}
          <div className="md:hidden relative z-10 m-3 mb-0 rounded-xl overflow-hidden border border-white/12 bg-[#040714] aspect-[16/10]">
            <AnimatePresence mode="wait">
              <motion.div
                key={`mobile-${currentHeroCourse?.id ?? 'default-hero'}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                className="relative w-full h-full"
              >
                <img
                  src={heroBgSrc}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-40"
                />
                <img
                  src={heroBgSrc}
                  alt={currentHeroCourse?.title ?? 'the.astro.academy'}
                  referrerPolicy="no-referrer"
                  onError={() => {
                    if (currentHeroCourse) {
                      setBrokenImages((prev) => ({ ...prev, [currentHeroCourse.id]: true }));
                    }
                  }}
                  className="relative z-10 w-full h-full object-contain"
                />
              </motion.div>
            </AnimatePresence>
            <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#050510]/70 via-transparent to-transparent" />
          </div>

          {/* Desktop Full-Bleed Hero Background */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentHeroCourse?.id ?? 'default-hero'}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: SMOOTH_EASE }}
              className="hidden md:block absolute inset-0 z-0"
            >
              <img
                src={heroBgSrc}
                alt={currentHeroCourse?.title ?? 'the.astro.academy'}
                referrerPolicy="no-referrer"
                onError={() => {
                  if (currentHeroCourse) {
                    setBrokenImages((prev) => ({ ...prev, [currentHeroCourse.id]: true }));
                  }
                }}
                className="w-full h-full object-cover object-center opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#050510] via-[#050510]/88 to-[#050510]/35" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050510] via-[#050510]/30 to-[#050510]/45" />
            </motion.div>
          </AnimatePresence>

          {/* Hero Top Bar */}
          <div className="relative z-10 p-4 sm:p-9 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[11px] sm:text-xs font-mono text-[#00F0FF]">
              <span>Destacado</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-slate-300 tabular-nums">
                {safeHeroIndex + 1}/{heroSlides.length}
              </span>
              {currentHeroCourse?.featuredKit && (
                <>
                  <span aria-hidden="true" className="text-slate-500 hidden sm:inline">·</span>
                  <span className="text-emerald-400 hidden sm:inline">Incluido en Kit Miembros</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-label="Curso anterior"
                onClick={() => {
                  playSwitch();
                  setHeroIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
                }}
                className="astro-btn-tactile w-9 h-9 flex items-center justify-center rounded-xl border border-white/15 text-slate-200 hover:text-white"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Siguiente curso"
                onClick={() => {
                  playSwitch();
                  setHeroIndex((prev) => (prev + 1) % heroSlides.length);
                }}
                className="astro-btn-tactile w-9 h-9 flex items-center justify-center rounded-xl border border-white/15 text-slate-200 hover:text-white"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Hero Copy & CTAs */}
          <div className="relative z-10 px-4 sm:px-9 pb-5 sm:pb-9 pt-2 flex flex-col justify-end space-y-4 max-w-3xl">
            <AnimatePresence mode="wait">
              {currentHeroCourse && (
                <motion.div
                  key={currentHeroCourse.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.34, ease: SMOOTH_EASE }}
                  className="space-y-2 sm:space-y-3"
                >
                  <p className="text-[11px] sm:text-xs font-mono text-slate-300">
                    {currentHeroCourse.category} · {currentHeroCourse.totalHours} ·{' '}
                    {currentHeroCourse.pricingTier === 'specialized'
                      ? `$${currentHeroCourse.priceUsd} USD`
                      : `$${STANDARD_COURSE_PRICE_USD} c/u · Todos por $${MEMBERSHIP_MONTHLY_USD}/m`}
                  </p>
                  <h1 className="font-display text-xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.12]">
                    {currentHeroCourse.title}
                  </h1>
                  <p className="text-xs sm:text-base text-slate-200 leading-relaxed max-w-2xl line-clamp-2 sm:line-clamp-none">
                    {currentHeroCourse.subtitle}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
              {currentHeroCourse && (
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    onSelectCourse(currentHeroCourse);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[40px] text-xs sm:text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 active:scale-[0.98] rounded-xl transition-all whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  Ver Temario
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onNavigate('courses');
                }}
                className="astro-btn-tactile inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[40px] text-xs sm:text-sm font-semibold text-white border border-white/15 hover:border-[#00F0FF]/50 rounded-xl whitespace-nowrap shrink-0"
              >
                Todos los Cursos
                <ArrowRight className="w-3.5 h-3.5 text-[#00F0FF]" />
              </button>
            </div>

            {/* Lightweight Carousel Progress Dots / Titles */}
            <div className="grid grid-cols-4 gap-2 pt-3 border-t border-white/10">
              {heroSlides.slice(0, 4).map((slide, idx) => {
                const active = idx === safeHeroIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      playSwitch();
                      setHeroIndex(idx);
                    }}
                    className="text-left group space-y-1 py-0.5"
                    aria-label={`Ver ${slide.title}`}
                  >
                    <div className="h-[3px] w-full bg-white/15 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          active
                            ? 'w-full bg-[#00F0FF]'
                            : 'w-0 group-hover:w-1/2 bg-white/40'
                        }`}
                      />
                    </div>
                    <p
                      className={`hidden sm:block text-[11px] truncate transition-colors ${
                        active ? 'text-white font-semibold' : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    >
                      {slide.category}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Compact 2x2 / 4-col Value Strip */}
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 border border-white/10 rounded-2xl astro-glass divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          <div className="p-3.5 sm:p-5">
            <p className="text-sm sm:text-lg font-display font-bold text-white">Agentes & Tokens</p>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">Claude, Gemini, DeepSeek y MiMo</p>
          </div>
          <div className="p-3.5 sm:p-5">
            <p className="text-sm sm:text-lg font-display font-bold text-[#00F0FF]">Imágenes & Video IA</p>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">Nano Banana, Flux, Seedance, Veo</p>
          </div>
          <div className="p-3.5 sm:p-5">
            <p className="text-sm sm:text-lg font-display font-bold text-white">Prompt Album & Web</p>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">Prompts, Skills y Apps con IA</p>
          </div>
          <div className="p-3.5 sm:p-5">
            <p className="text-sm sm:text-lg font-display font-bold text-[#FF007A]">Usuario & Logros</p>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">Perfil propio, GIFs y recompensas</p>
          </div>
        </div>
      </section>

      {/* EXPLORE PLATFORM HUB */}
      <section className="px-3.5 sm:px-6 max-w-[1200px] mx-auto space-y-5 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1 max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#00F0FF]">Espacios de la Academia</p>
            <h2 className="font-display text-xl sm:text-3xl font-bold tracking-tight text-white">
              Todo ordenado por módulos claros y accesibles
            </h2>
          </div>
        </div>

        <div className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-3.5 px-3.5 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-6">
          <button
            type="button"
            onClick={() => {
              playTap();
              onNavigate('courses');
            }}
            className="min-w-[82vw] sm:min-w-0 snap-center shrink-0 text-left astro-glass astro-card-foil border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between group"
          >
            <div>
              <div className="aspect-[16/10] sm:aspect-[16/9] bg-[#06091A] overflow-hidden relative border-b border-white/10">
                <img
                  src={publishedCourses[0]?.imageUrl ?? HERO_STUDIO_IMAGE}
                  alt="Cursos de Imágenes, Video, Skills y n8n"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090D1E] via-transparent to-transparent" />
              </div>
              <div className="p-4 sm:p-5 space-y-1.5">
                <p className="text-[11px] font-mono text-[#00F0FF] inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  {publishedCourses.length} Cursos · ${STANDARD_COURSE_PRICE_USD} c/u
                </p>
                <h3 className="font-display text-base sm:text-xl font-bold text-white group-hover:text-[#00F0FF] transition-colors">
                  Cursos & Rutas Especializadas
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Agentes en el trabajo, Tokens, Prompting, Nano Banana/Flux, Seedance/Veo, Web Apps, YouTube/Reels y n8n.
                </p>
              </div>
            </div>
            <div className="px-4 sm:px-5 py-3 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-[#00F0FF]">
              <span>Explorar Cursos</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              onNavigate('resources');
            }}
            className="min-w-[82vw] sm:min-w-0 snap-center shrink-0 text-left astro-glass astro-card-foil border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between group"
          >
            <div>
              <div className="aspect-[16/10] sm:aspect-[16/9] bg-[#06091A] overflow-hidden relative border-b border-white/10">
                <img
                  src={PROMPT_PREVIEW_ART_IMAGE}
                  alt="Álbum de Prompts, Plantillas JSON y Skills IA"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090D1E] via-transparent to-transparent" />
              </div>
              <div className="p-4 sm:p-5 space-y-1.5">
                <p className="text-[11px] font-mono text-[#FF007A] inline-flex items-center gap-1.5">
                  <FolderKanban className="w-3.5 h-3.5" />
                  {promptsCount} Prompts · {skillsCount} Skills · {resourcesCount} Plantillas
                </p>
                <h3 className="font-display text-base sm:text-xl font-bold text-white group-hover:text-[#00F0FF] transition-colors">
                  Prompt Album & Recursos
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Prompts con preview para imágenes, videos, webs y slides, más archivos JSON y SKILL.md.
                </p>
              </div>
            </div>
            <div className="px-4 sm:px-5 py-3 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-[#00F0FF]">
              <span>Abrir Prompt Album</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playTap();
              onNavigate('forum');
            }}
            className="min-w-[82vw] sm:min-w-0 snap-center shrink-0 text-left astro-glass astro-card-foil border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between group sm:col-span-2 lg:col-span-1"
          >
            <div>
              <div className="aspect-[16/10] sm:aspect-[16/9] bg-[#06091A] overflow-hidden relative border-b border-white/10">
                <img
                  src={publishedCourses[2]?.imageUrl ?? HERO_STUDIO_IMAGE}
                  alt="Foro comunitario con perfiles personalizables"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090D1E] via-transparent to-transparent" />
              </div>
              <div className="p-4 sm:p-5 space-y-1.5">
                <p className="text-[11px] font-mono text-[#A78BFA] inline-flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" />
                  {threadsCount} Hilos Activos · Lectura Libre
                </p>
                <h3 className="font-display text-base sm:text-xl font-bold text-white group-hover:text-[#00F0FF] transition-colors">
                  Foro Clásico de Builders
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Consulta hilos gratis o personaliza tu cuenta con banners retro, userbars y firma propia.
                </p>
              </div>
            </div>
            <div className="px-4 sm:px-5 py-3 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-[#00F0FF]">
              <span>Visitar el Foro</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        </div>
      </section>

      {/* SCROLL-LINKED PARALLAX ECOSYSTEM SHOWCASE */}
      <section
        id="ecosistema-parallax"
        ref={parallaxRef}
        className="relative overflow-hidden border-y border-white/12 min-h-[360px] sm:min-h-[430px] flex items-center"
      >
        <motion.div
          style={{ y: parallaxBgY, scale: parallaxBgScale }}
          className="absolute inset-0 z-0 pointer-events-none"
        >
          <img
            src={PARALLAX_UNIVERSE_IMAGE}
            alt="Arquitectura dark studio de the.astro.os"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#050510] via-[#050510]/55 to-[#050510]" />
        </motion.div>

        <div className="relative z-10 max-w-[1200px] mx-auto px-3.5 sm:px-6 py-12 sm:py-18 w-full">
          <motion.div
            style={{ y: parallaxCardY }}
            className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-center"
          >
            <div className="lg:col-span-7 space-y-3 sm:space-y-4">
              <p className="text-[11px] font-mono text-[#00F0FF]">Proyectos Reales como Base</p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
                Aprende sobre el código vivo de the.astro.os, CardGram y flujos reales
              </h2>
              <p className="text-xs sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                Cada curso y recurso parte de software construido desde cero: sistemas multi-ventana, gráficos 3D, generación visual con IA y flujos n8n conectados a Gemini.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href="https://theastrobruh.github.io/the.astro.os/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-xl transition-all"
                >
                  Abrir the.astro.os
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://github.com/theastrobruh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="astro-btn-tactile inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold text-white border border-white/20 rounded-xl"
                >
                  <Github className="w-3.5 h-3.5 text-[#00F0FF]" />
                  Mi GitHub
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
              <div className="astro-glass-elevated border border-white/12 rounded-2xl p-4 space-y-1.5">
                <p className="text-[11px] font-mono text-[#00F0FF]">Kit Visual + IA</p>
                <h3 className="font-display text-sm sm:text-base font-bold text-white">Imágenes, Video y Prompts</h3>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  Cursos base y Álbum de Prompts incluidos automáticamente al unirte.
                </p>
              </div>
              <div className="astro-glass-elevated border border-white/12 rounded-2xl p-4 space-y-1.5">
                <p className="text-[11px] font-mono text-[#FF007A]">Cuenta Gratuita</p>
                <h3 className="font-display text-sm sm:text-base font-bold text-white">Crea tu Usuario</h3>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  Configura tu perfil, firma y badges sin pagar nada por adelantado.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ACCESSIBLE PRICING & SUBSCRIPTIONS */}
      <motion.section
        id="membresias"
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4, ease: SMOOTH_EASE }}
        className="px-3.5 sm:px-6 max-w-[1200px] mx-auto space-y-6 sm:space-y-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#00F0FF]">Opciones Claras</p>
            <h2 className="font-display text-xl sm:text-3xl font-bold tracking-tight text-white">
              Empieza gratis con tu usuario o desbloquea el Kit Completo
            </h2>
          </div>

          <div className="inline-flex items-center p-1 bg-[#050510]/65 border border-white/12 rounded-xl self-start md:self-auto">
            <button
              type="button"
              onClick={() => {
                playSwitch();
                setBillingCycle('monthly');
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                billingCycle === 'monthly' ? 'bg-[#00F0FF] text-[#050510]' : 'text-slate-300 hover:text-white'
              }`}
            >
              Mensual
            </button>
            <button
              type="button"
              onClick={() => {
                playSwitch();
                setBillingCycle('annual');
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                billingCycle === 'annual' ? 'bg-[#00F0FF] text-[#050510]' : 'text-slate-300 hover:text-white'
              }`}
            >
              Anual (-27%)
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="astro-glass border border-white/10 rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3.5">
              <div>
                <p className="text-xs font-medium text-slate-400">Sin pago ni tarjeta</p>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">Usuario Gratis</h3>
              </div>
              <p className="text-2xl sm:text-3xl font-display font-bold text-white tabular-nums">
                $0 <span className="text-xs font-normal text-slate-400">USD</span>
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#00F0FF] mt-0.5 shrink-0" />
                  <span>Crea tu perfil de usuario y personaliza firma y badges</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#00F0FF] mt-0.5 shrink-0" />
                  <span>Lectura libre del Foro y plantillas base gratuitas</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#00F0FF] mt-0.5 shrink-0" />
                  <span>Acceso al temario completo y vistas previas del álbum</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => {
                playTap();
                onNavigate('user');
              }}
              className="astro-btn-tactile w-full px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-white border border-white/15 rounded-xl inline-flex items-center justify-center gap-2"
            >
              <User className="w-4 h-4 text-[#00F0FF]" />
              Crear Mi Usuario Gratis
            </button>
          </div>

          <div className="astro-glass-elevated border border-[#00F0FF]/45 rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-5 relative overflow-hidden">
            <div className="space-y-3.5">
              <div>
                <p className="text-xs font-medium text-[#00F0FF]">
                  Los 8 cursos (${STANDARD_COURSE_PRICE_USD} c/u sueltos) + Comunidad
                </p>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">Miembro AstroLab</h3>
              </div>
              <p className="text-2xl sm:text-3xl font-display font-bold text-white tabular-nums">
                ${proPrice} <span className="text-xs font-normal text-slate-400">USD {proBillingLabel}</span>
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#00F0FF] mt-0.5 shrink-0" />
                  <span>Todos los cursos base incluidos (en lugar de ${STANDARD_COURSE_PRICE_USD} c/u)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#00F0FF] mt-0.5 shrink-0" />
                  <span>Acceso total al Prompt Album y packs JSON / SKILL.md</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#00F0FF] mt-0.5 shrink-0" />
                  <span>Avatar y banner propio (GIF/Imagen) + GIFs de reacción y Logros VIP en el Foro</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => {
                playTap();
                if (isMemberPro) {
                  onNavigate('resources');
                } else {
                  onOpenCheckout(
                    `Membresía Comunidad AstroLab (${billingCycle === 'monthly' ? 'Mensual' : 'Anual'})`,
                    proPrice,
                    'Suscripción Pro'
                  );
                }
              }}
              className="w-full px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-xl transition-all"
            >
              {isMemberPro ? 'Abrir Mi Prompt Album' : `Activar Membresía ($${proPrice} USD)`}
            </button>
          </div>

          <div className="astro-glass border border-white/10 rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3.5">
              <div>
                <p className="text-xs font-medium text-slate-400">Sesión práctica 1:1</p>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">Mentoría 1:1 Práctica</h3>
              </div>
              <p className="text-2xl sm:text-3xl font-display font-bold text-white tabular-nums">
                ${MENTORING_SESSION_USD} <span className="text-xs font-normal text-slate-400">USD / 75 min</span>
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#FF007A] mt-0.5 shrink-0" />
                  <span>Revisión en vivo de tus flujos n8n, skills o proyecto web</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#FF007A] mt-0.5 shrink-0" />
                  <span>Depuración de Webhooks, APIs y prompts Gemini</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#FF007A] mt-0.5 shrink-0" />
                  <span>Grabación + archivos listos para producción</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => {
                playTap();
                onOpenCheckout('Mentoría 1:1 Casos Reales (75 min)', MENTORING_SESSION_USD, 'Mentoría 1:1');
              }}
              className="astro-btn-tactile w-full px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-white border border-white/15 rounded-xl"
            >
              Reservar Sesión (${MENTORING_SESSION_USD} USD)
            </button>
          </div>
        </div>

        {/* Discreet link to Upcoming Profession / Advanced Courses */}
        <div className="astro-glass border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-slate-300">
            ¿Buscas formación avanzada o adaptada a tu profesión (Arquitectura, Legal, Salud, Ingeniería)?
          </p>
          <button
            type="button"
            onClick={() => {
              playTap();
              onNavigate('courses');
            }}
            className="text-xs font-semibold text-[#FF007A] hover:text-white transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            Ver próximos cursos especializados →
          </button>
        </div>
      </motion.section>

      {/* INSTRUCTOR PROFILE */}
      <section className="px-3.5 sm:px-6 max-w-[1200px] mx-auto">
        <div className="astro-glass border border-white/10 rounded-2xl p-5 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-8">
          <div className="w-24 h-24 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border border-[#00F0FF]/25 shadow-[0_0_24px_-8px_rgba(0,240,255,0.35)] bg-[#050510] shrink-0">
            <img
              src={CREATOR_PORTRAIT_IMAGE}
              alt="L. Eduardo R. (theAstroBruh)"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="space-y-3 text-center sm:text-left">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#00F0FF]">Instructor</p>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-white">
              L. Eduardo R. (theAstroBruh) — Creative Dev y Arquitecto de Sistemas
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              Creador de <strong className="text-white">the.astro.os</strong>, <strong className="text-white">CardGram</strong> y sistemas comerciales con n8n e IA. Todo el contenido está pensado para aplicarse desde el primer día.
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-1">
              <a
                href="https://github.com/theastrobruh"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#00F0FF] hover:underline"
              >
                <Github className="w-4 h-4" />
                github.com/theastrobruh
              </a>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <a
                href="https://theastrobruh.github.io/the.astro.os/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white hover:underline"
              >
                the.astro.os
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
