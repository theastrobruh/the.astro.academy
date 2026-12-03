import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  FolderKanban,
  Github,
  Layers,
  MessageSquare,
  Play,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import {
  CREATOR_PORTRAIT_IMAGE,
  HERO_STUDIO_IMAGE,
  MEMBERSHIP_ANNUAL_USD,
  MEMBERSHIP_MONTHLY_USD,
  MENTORING_SESSION_USD,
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

type HomeTab = 'courses' | 'resources' | 'forum' | 'plans';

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
  const [activeTab, setActiveTab] = useState<HomeTab>('courses');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [heroIndex, setHeroIndex] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const publishedCourses = courses.filter((c) => c.published);
  const heroSlides = publishedCourses.length > 0 ? publishedCourses : courses;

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

  const homeTabs: Array<{
    id: HomeTab;
    label: string;
    badge?: string;
    icon: typeof BookOpen;
  }> = [
    {
      id: 'courses',
      label: 'Cursos',
      badge: `${publishedCourses.length}`,
      icon: BookOpen,
    },
    {
      id: 'resources',
      label: 'Prompts & Skills',
      badge: `${promptsCount + skillsCount + resourcesCount}`,
      icon: FolderKanban,
    },
    {
      id: 'forum',
      label: 'Foro',
      badge: `${threadsCount}`,
      icon: MessageSquare,
    },
    {
      id: 'plans',
      label: 'Planes y Mentoría',
      icon: Layers,
    },
  ];

  return (
    <div className="space-y-8 sm:space-y-12 pb-24 md:pb-16">
      {/* COMPACT SPLIT HERO: CLEAR ORIENTATION WITHOUT ENDLESS SCROLL */}
      <section className="pt-4 sm:pt-7 px-3.5 sm:px-6 max-w-[1200px] mx-auto">
        <div className="astro-glass border border-white/12 rounded-2xl p-5 sm:p-7 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center shadow-[0_24px_56px_-28px_rgba(0,0,0,0.85)]">
          {/* Left: Clear Value Prop + Immediate Wayfinding */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00F0FF]/10 border border-[#00F0FF]/25 text-[11px] font-mono text-[#00F0FF]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Aprende IA práctica, paso a paso y sin rodeos</span>
            </div>

            <div className="space-y-2.5">
              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white leading-[1.15]">
                Domina la IA y automatización{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00F0FF] to-[#A78BFA]">
                  construyendo proyectos reales
                </span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Elige tu camino en segundos: cursos cortos al grano, bóveda de prompts listos para copiar y una comunidad donde resolver dudas reales.
              </p>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onNavigate('courses');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 transition-all shadow-[0_0_24px_-6px_rgba(0,240,255,0.5)]"
              >
                <Compass className="w-4 h-4" />
                <span>Explorar Cursos</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  playTap();
                  onNavigate('forum');
                }}
                className="astro-btn-tactile inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-white border border-white/15 hover:border-white/30"
              >
                <MessageSquare className="w-4 h-4 text-[#A78BFA]" />
                <span>Ir al Foro ({threadsCount})</span>
              </button>
            </div>

            {/* Quick-Jump Pills: "What are you looking for?" */}
            <div className="pt-2 border-t border-white/10">
              <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
                Acceso rápido: ¿Qué necesitas hoy?
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Ver todos los cursos', tab: 'courses' as HomeTab },
                  { label: 'Prompts y Skills', tab: 'resources' as HomeTab },
                  { label: 'Preguntar en comunidad', tab: 'forum' as HomeTab },
                  { label: 'Planes y Mentoría', tab: 'plans' as HomeTab },
                ].map((quick) => (
                  <button
                    key={quick.tab}
                    type="button"
                    onClick={() => {
                      playSwitch();
                      setActiveTab(quick.tab);
                      document.getElementById('home-hub')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      activeTab === quick.tab
                        ? 'bg-[#00F0FF]/15 border-[#00F0FF]/40 text-[#00F0FF]'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:border-white/25'
                    }`}
                  >
                    {quick.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Interactive Featured Course Preview Card */}
          <div
            onMouseEnter={() => setIsHeroPaused(true)}
            onMouseLeave={() => setIsHeroPaused(false)}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl overflow-hidden border border-white/12 bg-[#06091A] shadow-xl">
              <div className="relative aspect-[16/10] bg-[#040714] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentHeroCourse?.id ?? 'default-hero'}
                    src={heroBgSrc}
                    alt={currentHeroCourse?.title ?? 'Curso destacado'}
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: SMOOTH_EASE }}
                    onError={() => {
                      if (currentHeroCourse) {
                        setBrokenImages((prev) => ({ ...prev, [currentHeroCourse.id]: true }));
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-[#06091A] via-[#06091A]/20 to-transparent" />

                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#050510]/80 backdrop-blur-md border border-white/15 text-[11px] font-mono text-[#00F0FF]">
                  Destacado · {safeHeroIndex + 1}/{heroSlides.length}
                </div>

                {heroSlides.length > 1 && (
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        playSwitch();
                        setHeroIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
                      }}
                      aria-label="Curso anterior"
                      className="p-1.5 rounded-lg bg-[#050510]/80 backdrop-blur-md border border-white/15 text-slate-200 hover:text-white hover:border-[#00F0FF]/50 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSwitch();
                        setHeroIndex((prev) => (prev + 1) % heroSlides.length);
                      }}
                      aria-label="Siguiente curso"
                      className="p-1.5 rounded-lg bg-[#050510]/80 backdrop-blur-md border border-white/15 text-slate-200 hover:text-white hover:border-[#00F0FF]/50 transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {currentHeroCourse && (
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                    <span>{currentHeroCourse.category}</span>
                    <span className="text-[#00F0FF] font-semibold">${currentHeroCourse.priceUsd} USD</span>
                  </div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-white line-clamp-1">
                    {currentHeroCourse.title}
                  </h2>
                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {currentHeroCourse.subtitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      onSelectCourse(currentHeroCourse);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-white/10 hover:bg-[#00F0FF]/20 border border-white/15 hover:border-[#00F0FF]/50 transition-all"
                  >
                    <Play className="w-3.5 h-3.5 text-[#00F0FF]" />
                    <span>Ver temario del curso</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE TABBED HUB: ALL CORE AREAS IN ONE PLACE (NO ENDLESS SCROLLING) */}
      <section id="home-hub" className="px-3.5 sm:px-6 max-w-[1200px] mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#00F0FF]">
              Navegación directa
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Todo lo que necesitas, en un solo vistazo
            </h2>
          </div>

          {/* Clean Segmented Tab Bar */}
          <div
            role="tablist"
            aria-label="Secciones de la academia"
            className="flex items-center gap-1.5 p-1 rounded-xl bg-[#070B1A] border border-white/10 overflow-x-auto no-scrollbar"
          >
            {homeTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => {
                    playSwitch();
                    setActiveTab(tab.id);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/35 shadow-sm'
                      : 'text-slate-300 hover:text-white border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-[10px] font-mono text-slate-200">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content Panel */}
        <AnimatePresence mode="wait">
          {activeTab === 'courses' && (
            <motion.div
              key="tab-courses"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: SMOOTH_EASE }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {publishedCourses.slice(0, 3).map((course) => (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => {
                      playTap();
                      onSelectCourse(course);
                    }}
                    className="text-left astro-glass astro-card-foil border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between group"
                  >
                    <div>
                      <div className="aspect-[16/9] bg-[#06091A] overflow-hidden relative border-b border-white/10">
                        <img
                          src={course.imageUrl}
                          alt={course.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#00F0FF]">
                          <span>{course.category}</span>
                          <span>${course.priceUsd} USD</span>
                        </div>
                        <h3 className="font-display text-base font-bold text-white group-hover:text-[#00F0FF] transition-colors line-clamp-1">
                          {course.title}
                        </h3>
                        <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                          {course.subtitle}
                        </p>
                      </div>
                    </div>
                    <div className="px-4 py-2.5 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-[#00F0FF]">
                      <span>Ver curso</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    onNavigate('courses');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-[#00F0FF] bg-[#00F0FF]/10 border border-[#00F0FF]/30 hover:bg-[#00F0FF]/20 transition-colors"
                >
                  <span>Ver catálogo completo ({publishedCourses.length} cursos)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'resources' && (
            <motion.div
              key="tab-resources"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: SMOOTH_EASE }}
              className="astro-glass border border-white/10 rounded-2xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
            >
              <div className="md:col-span-5 aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#06091A]">
                <img
                  src={PROMPT_PREVIEW_ART_IMAGE}
                  alt="Álbum de Prompts y Recursos"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="md:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-[#FF007A]">
                  <FolderKanban className="w-4 h-4" />
                  <span>{promptsCount} Prompts · {skillsCount} Skills · {resourcesCount} Plantillas</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Prompt Album & Bóveda de Recursos
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Prompts probados con vista previa visual para imágenes, video, diseño web y presentaciones, además de archivos <code className="text-[#00F0FF]">JSON</code> para n8n y <code className="text-[#00F0FF]">SKILL.md</code> listos para descargar.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    onNavigate('resources');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 transition-all"
                >
                  <span>Abrir Bóveda de Recursos</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'forum' && (
            <motion.div
              key="tab-forum"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: SMOOTH_EASE }}
              className="astro-glass border border-white/10 rounded-2xl p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#A78BFA]">
                    {threadsCount} Hilos Activos · Lectura Libre
                  </p>
                  <h3 className="font-display text-xl font-bold text-white">
                    Foro Clásico de Builders
                  </h3>
                  <p className="text-sm text-slate-300">
                    Resuelve dudas técnicas, comparte flujos y personaliza tu perfil con banners, userbars y firma propia.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    onNavigate('forum');
                  }}
                  className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#A78BFA]/20 border border-[#A78BFA]/45 hover:bg-[#A78BFA]/30 transition-all"
                >
                  <span>Entrar al Foro</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { name: 'Agentes IA', desc: 'Claude, Gemini y flujos guiados' },
                  { name: 'Tokens & Prompts', desc: 'Ahorro de contexto y prompting' },
                  { name: 'Imágenes & Video IA', desc: 'Flux, Veo, Seedance y Reels' },
                  { name: 'Web & Automatización', desc: 'React, Tailwind y n8n' },
                ].map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => {
                      playTap();
                      onNavigate('forum');
                    }}
                    className="text-left p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-[#A78BFA]/45 transition-colors"
                  >
                    <p className="text-xs font-semibold text-white">{cat.name}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{cat.desc}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'plans' && (
            <motion.div
              key="tab-plans"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: SMOOTH_EASE }}
              className="space-y-4"
            >
              <div className="flex items-center justify-end">
                <div className="inline-flex items-center p-1 rounded-xl bg-[#070B1A] border border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      playSwitch();
                      setBillingCycle('monthly');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      billingCycle === 'monthly'
                        ? 'bg-[#00F0FF]/15 text-[#00F0FF]'
                        : 'text-slate-400 hover:text-white'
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
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      billingCycle === 'annual'
                        ? 'bg-[#00F0FF]/15 text-[#00F0FF]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Anual (-27%)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                {/* Course Single */}
                <div className="astro-glass border border-white/10 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs text-slate-400">Pago único</p>
                    <h3 className="font-display text-lg font-bold text-white">Curso Individual</h3>
                    <p className="text-2xl font-display font-bold text-white tabular-nums">
                      ${STANDARD_COURSE_PRICE_USD} <span className="text-xs font-normal text-slate-400">USD / curso</span>
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-300 pt-2">
                      <li className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#00F0FF] mt-0.5 shrink-0" />
                        <span>Acceso permanente al curso elegido</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#00F0FF] mt-0.5 shrink-0" />
                        <span>Archivos descargables y plantillas</span>
                      </li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      onNavigate('courses');
                    }}
                    className="astro-btn-tactile w-full px-4 py-2.5 text-xs font-semibold text-white border border-white/15 rounded-xl"
                  >
                    Elegir Curso
                  </button>
                </div>

                {/* Pro Membership */}
                <div className="astro-glass border border-[#00F0FF]/40 rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-[0_0_28px_-12px_rgba(0,240,255,0.35)]">
                  <div className="space-y-2">
                    <p className="text-xs font-mono text-[#00F0FF]">Recomendado</p>
                    <h3 className="font-display text-lg font-bold text-white">Membresía AstroLab</h3>
                    <p className="text-2xl font-display font-bold text-white tabular-nums">
                      ${proPrice} <span className="text-xs font-normal text-slate-400">USD {billingCycle === 'monthly' ? '/ mes' : '/ año'}</span>
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-300 pt-2">
                      <li className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#00F0FF] mt-0.5 shrink-0" />
                        <span>Acceso total al Prompt Album y packs JSON / SKILL.md</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#00F0FF] mt-0.5 shrink-0" />
                        <span>Avatar, banner propio y GIFs de reacción en el Foro</span>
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
                    className="w-full px-4 py-2.5 text-xs font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-xl transition-all"
                  >
                    {isMemberPro ? 'Abrir Mi Prompt Album' : `Activar Membresía ($${proPrice} USD)`}
                  </button>
                </div>

                {/* 1:1 Mentoring */}
                <div className="astro-glass border border-white/10 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs text-slate-400">Sesión práctica 1:1</p>
                    <h3 className="font-display text-lg font-bold text-white">Mentoría 1:1</h3>
                    <p className="text-2xl font-display font-bold text-white tabular-nums">
                      ${MENTORING_SESSION_USD} <span className="text-xs font-normal text-slate-400">USD / 75 min</span>
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-300 pt-2">
                      <li className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#FF007A] mt-0.5 shrink-0" />
                        <span>Revisión en vivo de tus flujos n8n, skills o web</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#FF007A] mt-0.5 shrink-0" />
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
                    className="astro-btn-tactile w-full px-4 py-2.5 text-xs font-semibold text-white border border-white/15 rounded-xl"
                  >
                    Reservar Sesión (${MENTORING_SESSION_USD} USD)
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* COMPACT INSTRUCTOR BAR */}
      <section className="px-3.5 sm:px-6 max-w-[1200px] mx-auto">
        <div className="astro-glass border border-white/10 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row">
            <img
              src={CREATOR_PORTRAIT_IMAGE}
              alt="L. Eduardo R. (theAstroBruh)"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-xl object-cover object-top border border-[#00F0FF]/30 shrink-0"
            />
            <div className="space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#00F0FF]">Instructor</p>
              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                L. Eduardo R. (theAstroBruh)
              </h2>
              <p className="text-xs text-slate-300 max-w-xl">
                Creative Dev y Arquitecto de Sistemas. Creador de <strong className="text-white">the.astro.os</strong> y sistemas comerciales con n8n e IA.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="https://github.com/theastrobruh"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-[#00F0FF] hover:border-[#00F0FF]/40 transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>
            <a
              href="https://theastrobruh.github.io/the.astro.os/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-200 hover:text-white hover:border-white/25 transition-colors"
            >
              <span>the.astro.os</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
