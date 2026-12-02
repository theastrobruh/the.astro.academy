import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { MEMBERSHIP_MONTHLY_USD, STANDARD_COURSE_PRICE_USD } from '../data/academyData';
import { CourseItem } from '../types/academy';
import { playTap } from '../utils/soundFx';

interface CourseDetailModalProps {
  course: CourseItem | null;
  isMemberPro: boolean;
  isPurchased?: boolean;
  onClose: () => void;
  onBuyCourse: (course: CourseItem) => void;
  onSubscribePro: () => void;
}

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function CourseDetailModal({
  course,
  isMemberPro,
  isPurchased = false,
  onClose,
  onBuyCourse,
  onSubscribePro,
}: CourseDetailModalProps) {
  useEffect(() => {
    if (!course) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playTap();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [course, onClose]);

  const isSpecialized = course?.pricingTier === 'specialized';
  const unlocked = isSpecialized ? isPurchased : isMemberPro || isPurchased;
  const standalonePrice = course
    ? isSpecialized
      ? course.priceUsd
      : STANDARD_COURSE_PRICE_USD
    : STANDARD_COURSE_PRICE_USD;

  return (
    <AnimatePresence>
      {course && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-detail-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#050510]/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: SMOOTH_EASE }}
            className="astro-glass-elevated border border-white/15 rounded-xl w-full max-w-2xl max-h-[88vh] overflow-y-auto shadow-2xl"
          >
            <div className="sticky top-0 bg-[#0B0F22]/95 backdrop-blur-md border-b border-white/10 px-6 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#00F0FF]">
                  {course.category} · {course.totalHours} · {course.audience}
                </p>
                <h2 id="course-detail-title" className="font-display text-lg font-bold text-white truncate">
                  {course.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onClose();
                }}
                aria-label="Cerrar temario"
                className="p-1.5 text-slate-400 hover:text-white rounded-lg shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <p className="text-sm text-slate-300 leading-relaxed">{course.subtitle}</p>

              {course.n8nNodes && course.n8nNodes.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-200">Nodos e integraciones que dominarás:</p>
                  <p className="text-xs font-mono text-[#00F0FF] bg-[#050510]/80 border border-white/10 rounded-lg p-3">
                    {course.n8nNodes.join(' → ')}
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-white">Temario por Módulos</h3>
                <div className="border border-white/10 rounded-xl divide-y divide-white/10 bg-[#050510]/50">
                  {course.modules.map((mod) => (
                    <div key={mod.id} className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-white">{mod.title}</h4>
                        <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                          {mod.duration}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300">{mod.summary}</p>
                      <p className="text-xs font-medium text-[#00F0FF]">Entregable: {mod.deliverable}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-[#0B0F22]/95 backdrop-blur-md border-t border-white/10 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                {isSpecialized ? (
                  <>
                    <p className="font-display text-xl font-bold text-white tabular-nums">
                      ${standalonePrice} USD
                    </p>
                    <p className="text-xs text-[#FF007A]">
                      Programa especializado avanzado / adaptado por profesión
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-display text-xl font-bold text-white tabular-nums">
                      ${MEMBERSHIP_MONTHLY_USD} USD/mes{' '}
                      <span className="text-xs font-normal text-slate-400">
                        (vs ${STANDARD_COURSE_PRICE_USD} USD individual)
                      </span>
                    </p>
                    <p className="text-xs text-slate-400">
                      La membresía desbloquea todos los cursos base + Prompt Album + Skills
                    </p>
                  </>
                )}
              </div>

              {unlocked ? (
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    onClose();
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-400/40 rounded-lg transition-all whitespace-nowrap"
                >
                  {isMemberPro && !isSpecialized ? 'Incluido en Tu Plan' : 'Curso Desbloqueado'}
                </button>
              ) : isSpecialized ? (
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    onClose();
                    onBuyCourse(course);
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-lg transition-all whitespace-nowrap"
                >
                  Adquirir (${standalonePrice} USD)
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      onClose();
                      onBuyCourse({ ...course, priceUsd: STANDARD_COURSE_PRICE_USD });
                    }}
                    className="astro-btn-tactile px-3.5 py-2.5 text-xs font-semibold text-slate-200 border border-white/15 rounded-lg whitespace-nowrap"
                  >
                    Solo este (${STANDARD_COURSE_PRICE_USD})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      onClose();
                      onSubscribePro();
                    }}
                    className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-lg transition-all whitespace-nowrap"
                  >
                    Todos por ${MEMBERSHIP_MONTHLY_USD}/mes
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
