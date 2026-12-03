import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  Clock,
  Download,
  Play,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import {
  FUTURE_SPECIALIZED_TRACKS,
  MEMBERSHIP_MONTHLY_USD,
  STANDARD_COURSE_PRICE_USD,
} from '../data/academyData';
import { CourseCategory, CourseItem, DownloadableResource } from '../types/academy';
import { triggerFileDownload } from '../utils/download';
import { playSwitch, playTap, playUnlock } from '../utils/soundFx';

interface CoursesViewProps {
  courses: CourseItem[];
  resources: DownloadableResource[];
  isMemberPro: boolean;
  purchasedItemIds: string[];
  onSelectCourse: (course: CourseItem) => void;
  onOpenCheckout: (
    itemTitle: string,
    amountUsd: number,
    type: 'Suscripción Pro' | 'Curso / Recurso' | 'Mentoría 1:1',
    itemId?: string
  ) => void;
  onDownloadResource: (resourceId: string) => void;
  onGoToResources: () => void;
  onGoToForum: () => void;
}

const CATEGORIES: Array<'Todos' | CourseCategory> = [
  'Todos',
  'Agentes & Trabajo',
  'Tokens & Prompts',
  'Imágenes & Video IA',
  'Web & Automatización',
];

const LIVE_AGENT_PIPELINE_STEPS = [
  {
    node: '01 · Contexto & Tokens Optimizados',
    detail: 'Comprime la tarea en un briefing mínimo antes de invocar al agente.',
    payload: '{ "agente": "DeepSeek / Gemini Flash", "tokens_entrada": 420, "ahorro": "62%" }',
  },
  {
    node: '02 · Orquestación Multi-Modelo',
    detail: 'Claude edita archivos críticos; Nano Banana, Flux o Seedance producen media.',
    payload: '{ "arquitectura": "Claude", "media": "Flux + Seedance", "estado": "Consistente" }',
  },
  {
    node: '03 · Automatización Web / n8n / YouTube',
    detail: 'Publica tu web app o conecta webhook n8n con salida JSON validada.',
    payload: '{ "status": "200 OK", "salida": "JSON verificado", "latencia": "1.1s" }',
  },
];

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function CoursesView({
  courses,
  resources,
  isMemberPro,
  purchasedItemIds,
  onSelectCourse,
  onOpenCheckout,
  onDownloadResource,
  onGoToResources,
  onGoToForum,
}: CoursesViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | CourseCategory>('Todos');
  const [activePipelineIndex, setActivePipelineIndex] = useState(0);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [showSpecializedModal, setShowSpecializedModal] = useState(false);
  const [customProfessionInput, setCustomProfessionInput] = useState('');
  const [reservedTrackIds, setReservedTrackIds] = useState<string[]>([]);
  const [customRequestSent, setCustomRequestSent] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!showSpecializedModal) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playTap();
        setShowSpecializedModal(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showSpecializedModal]);

  const publishedCourses = courses.filter((c) => c.published);
  const standardCoursesCount = publishedCourses.filter((c) => c.pricingTier !== 'specialized').length;
  const filteredCourses =
    selectedCategory === 'Todos'
      ? publishedCourses
      : publishedCourses.filter((c) => c.category === selectedCategory);

  const handleDownloadFreeLead = () => {
    const leadMagnet = resources.find((r) => r.isFreeLeadMagnet);
    if (!leadMagnet) return;
    playUnlock();
    triggerFileDownload(leadMagnet.fileName, leadMagnet.fileContent);
    onDownloadResource(leadMagnet.id);
    setToast(`Descargado: ${leadMagnet.fileName}`);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  const handleReserveSpecialized = (trackId: string) => {
    playUnlock();
    setReservedTrackIds((prev) => (prev.includes(trackId) ? prev : [...prev, trackId]));
  };

  const handleSubmitCustomProfession = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customProfessionInput.trim();
    if (!clean) return;
    playUnlock();
    setCustomRequestSent(clean);
    setCustomProfessionInput('');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 py-5 sm:py-10 pb-24 md:pb-20 space-y-8 sm:space-y-12">
      {/* Compact Header + Clear $20 vs $9/m Value Proposition */}
      <section className="astro-glass-elevated border border-white/12 rounded-2xl p-4 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[#00F0FF] inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              Formación Práctica · {publishedCourses.length} cursos activos
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
              De Agentes Diarios y Tokens hasta Media IA, Web Apps y Automatización
            </h1>
            <p className="text-[13px] sm:text-base text-slate-300 leading-relaxed">
              Domina Claude, Gemini, DeepSeek y MiMo en tu puesto de trabajo, optimiza tokens, produce imágenes/video con Nano Banana, Flux, Seedance, Veo y Katana, y crea aplicaciones reales.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              playTap();
              onGoToResources();
            }}
            className="astro-btn-tactile inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] text-xs font-semibold text-white border border-white/15 rounded-xl whitespace-nowrap self-start lg:self-auto"
          >
            Abrir Prompt Album & Skills
            <ArrowRight className="w-3.5 h-3.5 text-[#00F0FF]" />
          </button>
        </div>

        {/* Unified Value Banner: $20 individual vs $9/mes all-access */}
        <div className="rounded-xl bg-[#050816]/75 border border-[#00F0FF]/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#00F0FF] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              ${STANDARD_COURSE_PRICE_USD} USD c/u individual · Todos por ${MEMBERSHIP_MONTHLY_USD}/mes en Membresía
            </p>
            <p className="text-xs sm:text-[13px] text-slate-300">
              Cada curso base cuesta <strong className="text-white">${STANDARD_COURSE_PRICE_USD} USD por separado</strong>, pero con la membresía mensual de <strong className="text-white">${MEMBERSHIP_MONTHLY_USD} USD</strong> desbloqueas los {standardCoursesCount} cursos juntos + Prompt Album + Skills.
            </p>
          </div>
          {isMemberPro ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 shrink-0">
              <Check className="w-4 h-4" />
              Todos Desbloqueados
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                playTap();
                onOpenCheckout(
                  'Membresía AstroLab Pro (Mensual)',
                  MEMBERSHIP_MONTHLY_USD,
                  'Suscripción Pro'
                );
              }}
              className="text-xs font-semibold text-[#00F0FF] hover:text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              Activar por ${MEMBERSHIP_MONTHLY_USD}/mes →
            </button>
          )}
        </div>

        {/* Single-Line Horizontal Scrollable Filter Bar on Mobile */}
        <div className="pt-2 border-t border-white/10">
          <div className="flex items-center gap-1.5 p-1 bg-[#050510]/70 border border-white/10 rounded-xl overflow-x-auto no-scrollbar">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    playSwitch();
                    setSelectedCategory(category);
                  }}
                  className={`relative px-3.5 py-2 min-h-[36px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-[#050510]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="courses-page-filter"
                      transition={{ duration: 0.24, ease: SMOOTH_EASE }}
                      className="absolute inset-0 bg-[#00F0FF] rounded-lg shadow-[0_0_14px_rgba(0,240,255,0.35)] -z-10"
                    />
                  )}
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Courses Grid */}
      <section className="grid sm:grid-cols-2 gap-4 sm:gap-6">
        {filteredCourses.map((course, idx) => {
          const isSpecialized = course.pricingTier === 'specialized';
          const isOwned = isSpecialized
            ? purchasedItemIds.includes(course.id)
            : isMemberPro || purchasedItemIds.includes(course.id);
          const showFallback = !course.imageUrl || brokenImages[course.id];
          const displayPrice = isSpecialized ? course.priceUsd : STANDARD_COURSE_PRICE_USD;

          return (
            <motion.article
              key={course.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.04, ease: SMOOTH_EASE }}
              className="group astro-glass astro-card-foil border border-white/10 rounded-2xl flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] sm:aspect-[16/9] bg-[#06091A] overflow-hidden relative border-b border-white/10">
                  {!showFallback ? (
                    <img
                      src={course.imageUrl}
                      alt={course.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [course.id]: true }))
                      }
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0E1636] to-[#050510] text-slate-300 px-6 text-center">
                      <BookOpen className="w-6 h-6 text-[#00F0FF]" />
                      <span className="font-mono text-xs text-slate-300">{course.category}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090D1E] via-[#090D1E]/25 to-transparent opacity-90" />

                  <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-[#00F0FF] font-semibold drop-shadow">
                      {course.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-200 tabular-nums drop-shadow">
                      <Clock className="w-3 h-3 text-[#00F0FF]" />
                      {course.totalHours}
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-6 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs text-slate-400">
                    <span>{course.audience}</span>
                    <span aria-hidden="true">·</span>
                    <span>Nivel {course.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className={isSpecialized ? 'text-[#FF007A] font-medium' : 'text-emerald-400 font-medium'}>
                      {isSpecialized ? 'Especializado' : 'Incluido en Plan $9/m'}
                    </span>
                  </div>

                  <h2 className="font-display text-base sm:text-xl font-bold text-white leading-snug group-hover:text-[#00F0FF] transition-colors">
                    {course.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3 sm:line-clamp-none">
                    {course.subtitle}
                  </p>
                </div>
              </div>

              <div className="px-4 sm:px-6 py-3.5 border-t border-white/10 flex items-center justify-between gap-3 bg-[#070B19]/55">
                <div className="min-w-0">
                  {isSpecialized ? (
                    <>
                      <span className="text-base sm:text-lg font-display font-bold text-white tabular-nums">
                        ${displayPrice} USD
                      </span>
                      <p className="text-[11px] text-[#FF007A] truncate">
                        Ruta avanzada / por profesión
                      </p>
                    </>
                  ) : (
                    <>
                      <span className="text-base sm:text-lg font-display font-bold text-white tabular-nums">
                        ${course.priceUsd} USD{' '}
                        <span className="text-xs font-normal text-slate-400">pago único</span>
                      </span>
                      <p className={`text-[11px] truncate ${course.includedInPro ? 'text-emerald-400' : 'text-amber-300/90'}`}>
                        {course.includedInPro
                          ? 'Incluido en tu Membresía AstroLab'
                          : 'Especialización avanzada · No incluida en membresía'}
                      </p>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      onSelectCourse(course);
                    }}
                    className="astro-btn-tactile inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-semibold text-slate-100 border border-white/15 rounded-xl whitespace-nowrap"
                  >
                    <Play className="w-3 h-3 text-[#00F0FF]" />
                    Temario
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      if (isSpecialized) {
                        onOpenCheckout(course.title, displayPrice, 'Curso / Recurso', course.id);
                      } else {
                        onOpenCheckout(
                          'Membresía AstroLab Pro (Mensual)',
                          MEMBERSHIP_MONTHLY_USD,
                          'Suscripción Pro'
                        );
                      }
                    }}
                    disabled={isOwned}
                    className={`inline-flex items-center justify-center px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
                      isOwned
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/35'
                        : 'text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110'
                    }`}
                  >
                    {isOwned
                      ? isMemberPro && !isSpecialized
                        ? 'Incluido'
                        : 'Adquirido'
                      : isSpecialized
                      ? 'Adquirir'
                      : `Plan $${MEMBERSHIP_MONTHLY_USD}/m`}
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </section>

      {/* CTA SECTION FOR FUTURE SPECIALIZED & PROFESSION-SPECIFIC COURSES */}
      <section className="rounded-2xl astro-glass-elevated border border-[#FF007A]/35 p-5 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#FF007A] inline-flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5" />
            Próximos Programas de Nivel Avanzado y por Profesión
          </p>
          <h2 className="font-display text-lg sm:text-2xl font-bold text-white">
            ¿Buscas un curso de mayor dificultad o adaptado a tu carrera específica?
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Además de los {standardCoursesCount} cursos base (${STANDARD_COURSE_PRICE_USD} c/u o ${MEMBERSHIP_MONTHLY_USD}/mes), estamos preparando rutas especializadas para Arquitectura, Legal, Salud e Ingeniería Multi-Agente con tarifa independiente según profundidad técnica.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playTap();
            setShowSpecializedModal(true);
          }}
          className="astro-btn-tactile inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-xs sm:text-sm font-semibold text-white border border-[#FF007A]/55 bg-[#FF007A]/14 hover:bg-[#FF007A]/22 rounded-xl whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          Explorar Cursos Especializados
          <ArrowRight className="w-4 h-4 text-[#FF007A]" />
        </button>
      </section>

      {/* Interactive Multi-Model Workflow Inspector */}
      <section className="rounded-2xl astro-glass-elevated border border-white/12 p-4 sm:p-8 relative overflow-hidden space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <p className="text-[11px] font-mono text-[#FF007A]">Laboratorio Interactivo · Flujo Multi-Modelo</p>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-white mt-1">
              Así combinamos Tokens, Agentes (Claude/Gemini/DeepSeek) y Media IA
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            {toast && (
              <span className="text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 px-3 py-2 rounded-lg">
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={handleDownloadFreeLead}
              className="astro-btn-tactile inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-white border border-white/15 rounded-xl whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#00F0FF]" />
              Descargar recurso gratis
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 flex flex-col gap-2">
            {LIVE_AGENT_PIPELINE_STEPS.map((step, idx) => {
              const active = activePipelineIndex === idx;
              return (
                <button
                  key={step.node}
                  type="button"
                  onClick={() => {
                    playSwitch();
                    setActivePipelineIndex(idx);
                  }}
                  className={`relative overflow-hidden text-left p-3.5 sm:p-4 rounded-xl border transition-all duration-200 ${
                    active
                      ? 'bg-[#00F0FF]/12 border-[#00F0FF]/65 text-white'
                      : 'bg-[#050510]/65 border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-0 h-[1px] w-1/2 bg-gradient-to-r from-transparent via-[#00F0FF] to-transparent animate-flow-beam"
                    />
                  )}
                  <p className="font-mono text-[11px] text-[#00F0FF]">{step.node}</p>
                  <p className="text-xs sm:text-sm mt-1 text-slate-200">{step.detail}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 rounded-xl bg-[#050510]/90 border border-white/10 p-4 sm:p-5 font-mono text-xs overflow-x-auto">
            <div className="flex items-center justify-between text-slate-400 pb-3 mb-3 border-b border-white/10">
              <span className="inline-flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-[#00F0FF]" />
                Estado del Flujo
              </span>
              <span>JSON Payload</span>
            </div>
            <motion.pre
              key={activePipelineIndex}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: SMOOTH_EASE }}
              className="text-emerald-300 leading-relaxed whitespace-pre-wrap"
            >
              {LIVE_AGENT_PIPELINE_STEPS[activePipelineIndex].payload}
            </motion.pre>
            <div className="mt-4 pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-sans">
              <p className="text-slate-400 text-xs">
                ¿Dudas comparando modelos o prompts? Pregunta en la comunidad.
              </p>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onGoToForum();
                }}
                className="text-xs font-semibold text-[#00F0FF] hover:underline whitespace-nowrap self-start sm:self-auto"
              >
                Abrir el Foro →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FUTURE SPECIALIZED & CAREER-SPECIFIC COURSES MODAL */}
      <AnimatePresence>
        {showSpecializedModal && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="specialized-tracks-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#050510]/82 backdrop-blur-md flex items-center justify-center p-3.5 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.24, ease: SMOOTH_EASE }}
              className="astro-glass-elevated border border-white/15 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            >
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-[#FF007A]">
                    Catálogo Avanzado y por Profesión · Acceso Independiente
                  </p>
                  <h2 id="specialized-tracks-title" className="font-display text-lg font-bold text-white truncate">
                    Próximos Cursos Especializados & Rutas a Medida
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setShowSpecializedModal(false);
                  }}
                  aria-label="Cerrar cursos especializados"
                  className="p-2 text-slate-400 hover:text-white rounded-lg shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-5">
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Estos programas tienen tarifa superior al plan mensual base porque incluyen arquitectura de casos reales por industria, flujos privados y nivel técnico avanzado.
                </p>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  {FUTURE_SPECIALIZED_TRACKS.map((track) => {
                    const isReserved = reservedTrackIds.includes(track.id);
                    return (
                      <div
                        key={track.id}
                        className="rounded-xl border border-white/12 bg-[#050817]/80 p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="text-[#FF007A]">{track.difficulty}</span>
                            <span className="text-slate-400">{track.etaLabel}</span>
                          </div>
                          <h3 className="font-display text-sm sm:text-base font-bold text-white leading-snug">
                            {track.title}
                          </h3>
                          <p className="text-[11px] font-mono text-[#00F0FF]">
                            {track.professionFocus}
                          </p>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {track.deliverables}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                          <span className="font-display text-base font-bold text-white tabular-nums">
                            ${track.priceUsd} USD
                          </span>
                          <button
                            type="button"
                            onClick={() => handleReserveSpecialized(track.id)}
                            disabled={isReserved}
                            className={`px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                              isReserved
                                ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-300'
                                : 'astro-btn-tactile border border-white/15 text-white hover:border-[#00F0FF]'
                            }`}
                          >
                            {isReserved ? 'En Lista Prioritaria ✓' : 'Notificarme'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Custom Profession Request */}
                <form
                  onSubmit={handleSubmitCustomProfession}
                  className="rounded-xl border border-[#00F0FF]/30 bg-[#050510]/85 p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <label htmlFor="custom-profession-input" className="text-xs font-semibold text-white">
                      ¿Tu profesión o sector no está en la lista? Solicita un temario adaptado
                    </label>
                    <span className="text-[11px] font-mono text-[#00F0FF]">Respuesta directa</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      id="custom-profession-input"
                      type="text"
                      maxLength={120}
                      value={customProfessionInput}
                      onChange={(e) => setCustomProfessionInput(e.target.value)}
                      placeholder="Ej. Contabilidad fiscal, Estudio musical, E-commerce..."
                      className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-[#080C1F] border border-white/15 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 min-h-[38px] text-xs font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-xl whitespace-nowrap"
                    >
                      Proponer Ruta
                    </button>
                  </div>
                  {customRequestSent && (
                    <p className="text-xs text-emerald-300">
                      ✓ Solicitud registrada para <strong className="text-white">{customRequestSent}</strong>. Si necesitas implementación inmediata, también puedes agendar una Mentoría 1:1 en Home.
                    </p>
                  )}
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
