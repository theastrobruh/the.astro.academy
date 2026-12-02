import { Check, ExternalLink, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { GITHUB_PORTFOLIO_EVIDENCE } from '../data/academyData';
import { ExecutionMilestone } from '../types/academy';

interface RoadmapViewProps {
  milestones: ExecutionMilestone[];
  onToggleMilestone: (id: string) => void;
  onResetMilestones: () => void;
  onGoToAdmin: () => void;
  embedded?: boolean;
}

const TEACHING_STEPS = [
  {
    step: '01. Problema en 5 Minutos',
    detail: 'Empieza con el dolor que ya te consultaron ("me llegan mensajes de clientes y tardo horas en responder o pasarlos a Excel"). Nada de teoría abstracta.',
  },
  {
    step: '02. Demo Completa Funcionando',
    detail: 'Ejecuta el flujo n8n o tu app web ya terminada antes de explicar código. Ver el resultado en vivo genera confianza inmediata.',
  },
  {
    step: '03. Réplica Guiada (Tu ventaja dando inglés)',
    detail: 'Enseñar tecnología es igual que enseñar inglés: vocabulario mínimo + práctica guiada paso a paso. Arma 3 nodos clave y deja que el alumno los pruebe.',
  },
  {
    step: '04. Entregable Descargable + Q&A',
    detail: 'Entrega el archivo .json o código fuente al final y abre 15 min para adaptarlo al negocio de cada asistente. Eso justifica el precio sin esfuerzo.',
  },
];

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function RoadmapView({
  milestones,
  onToggleMilestone,
  onResetMilestones,
  onGoToAdmin,
  embedded = false,
}: RoadmapViewProps) {
  const [proSubscribers, setProSubscribers] = useState(45);
  const [proPrice, setProPrice] = useState(9);
  const [workshopsPerMonth, setWorkshopsPerMonth] = useState(1);
  const [workshopSeats, setWorkshopSeats] = useState(10);
  const [workshopPrice, setWorkshopPrice] = useState(29);
  const [mentoringSessions, setMentoringSessions] = useState(4);
  const [mentoringPrice, setMentoringPrice] = useState(40);

  const mrrSubs = proSubscribers * proPrice;
  const workshopRevenue = workshopsPerMonth * workshopSeats * workshopPrice;
  const mentoringRevenue = mentoringSessions * mentoringPrice;
  const grossMonthly = mrrSubs + workshopRevenue + mentoringRevenue;
  const estimatedFees = Math.round(grossMonthly * 0.055);
  const netMonthly = grossMonthly - estimatedFees;
  const netAnnual = netMonthly * 12;

  const completedCount = milestones.filter((m) => m.completed).length;
  const progressPct = Math.round((completedCount / milestones.length) * 100);

  return (
    <div className={embedded ? 'space-y-14 pb-12' : 'max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-16 pb-20'}>
      {/* Intro Header */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: SMOOTH_EASE }}
        className="space-y-4 border-b border-white/10 pb-8"
      >
        <p className="text-sm font-medium text-[#00F0FF]">
          Plan Maestro Personalizado · Basado en github.com/theastrobruh
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white max-w-3xl">
          Cómo convertir tu código actual y las consultas que ya recibes en un ingreso secundario realista y profesional
        </h1>
        <p className="text-base text-slate-300 max-w-3xl leading-relaxed">
          Analizamos tus 13 repositorios públicos y <span className="font-semibold text-white">the.astro.os</span>. Ya tienes el activo más difícil de construir: pruebas reales de ingeniería visual, integraciones multi-modelo de IA y sitios entregados a clientes. No necesitas inventar credenciales ni empezar como profesor académico; tu camino más corto es enseñar <span className="font-semibold text-white">implementación práctica</span>.
        </p>
      </motion.section>

      {/* 1. GITHUB AUDIT */}
      <section className="space-y-6">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#00F0FF]">01. Diagnóstico de Tus Activos Reales</p>
          <h2 className="font-display text-2xl font-bold text-white">
            Lo que tu GitHub ya demuestra (y por qué la gente ya te consulta)
          </h2>
        </div>

        <div className="astro-glass border border-white/15 rounded-xl divide-y divide-white/10">
          {GITHUB_PORTFOLIO_EVIDENCE.map((item) => (
            <div key={item.repoName} className="p-6 grid lg:grid-cols-12 gap-4 items-start hover:bg-white/[0.02] transition-colors">
              <div className="lg:col-span-4 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-lg font-bold text-white">{item.repoName}</h3>
                  {item.liveUrl && (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Abrir ${item.repoName}`}
                      className="text-[#00F0FF] hover:text-white transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                <p className="text-xs font-mono text-slate-400">{item.stack}</p>
              </div>
              <div className="lg:col-span-4 text-sm text-slate-300 leading-relaxed">
                <span className="block text-xs font-semibold text-slate-400 mb-0.5">Habilidad probada</span>
                {item.capabilityProven}
              </div>
              <div className="lg:col-span-4 text-sm text-slate-100 leading-relaxed">
                <span className="block text-xs font-semibold text-[#00F0FF] mb-0.5">Cómo se monetiza</span>
                {item.monetizationAngle}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. ADULTS VS YOUTH AUDIENCE STRATEGY */}
      <section className="space-y-6">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#00F0FF]">02. Decisión de Audiencia</p>
          <h2 className="font-display text-2xl font-bold text-white">
            ¿Adultos o Jóvenes? Por qué debes enfocarte en Adultos para cobrar y usar a Jóvenes para alcance
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="astro-glass-elevated border border-[#00F0FF]/45 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-white">Segmento Principal: Adultos (25–45 años)</h3>
              <span className="text-xs font-mono text-[#00F0FF]">Mayor Ticket</span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Freelancers, dueños de pequeños negocios (como tus clientes de <span className="text-white font-medium">dr_fisio3</span> o <span className="text-white font-medium">Counsel Advisory</span>), consultores y operadores que pierden tiempo en tareas manuales.
            </p>
            <ul className="space-y-2 text-sm text-slate-200 pt-2 border-t border-white/10">
              <li>• <span className="font-semibold text-white">Qué compran:</span> Talleres y cursos de n8n + IA ($24–$39), membresía ($9/mes) y mentoría 1:1 ($40).</li>
              <li>• <span className="font-semibold text-white">Capacidad de pago:</span> Accesible al inicio, con alta conversión hacia implementaciones privadas ($400+ si te contratan).</li>
              <li>• <span className="font-semibold text-white">Ventaja clave:</span> No buscan teoría de universidad; quieren ahorrar 5 horas semanales este mismo mes.</li>
            </ul>
          </div>

          <div className="astro-glass border border-white/15 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-white">Segmento Secundario: Jóvenes Devs (18–25 años)</h3>
              <span className="text-xs font-mono text-[#FF007A]">Motor de Alcance</span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Estudiantes y programadores junior atraídos por el diseño visual de <span className="font-medium text-white">the.astro.os</span>, <span className="font-medium text-white">CardGram</span> y <span className="font-medium text-white">Astro.Upscale</span>.
            </p>
            <ul className="space-y-2 text-sm text-slate-200 pt-2 border-t border-white/10">
              <li>• <span className="font-semibold text-white">Qué compran:</span> Membresía ($9/mes) para participar en el foro y kits TSX descargables ($7–$9).</li>
              <li>• <span className="font-semibold text-white">Capacidad de pago:</span> Media/Baja, pero comparten muchísimo tus proyectos en X, GitHub y TikTok/Reels.</li>
              <li>• <span className="font-semibold text-white">Rol estratégico:</span> Generan autoridad pública y recomiendan tu marca hacia empresas donde trabajan o hacen prácticas.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE REVENUE SIMULATOR */}
      <section className="space-y-6">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#00F0FF]">03. Simulador Realista de Ingresos Secundarios</p>
          <h2 className="font-display text-2xl font-bold text-white">
            Calcula cuánto puedes generar al mes sin dejar tu trabajo principal
          </h2>
        </div>

        <div className="astro-glass border border-white/15 rounded-xl p-6 sm:p-8 grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <label htmlFor="sim-subs" className="font-medium text-slate-200">
                  Miembros en Membresía Pro + Foro
                </label>
                <span className="font-mono font-semibold text-[#00F0FF] tabular-nums">
                  {proSubscribers} miembros × ${proPrice} USD
                </span>
              </div>
              <input
                id="sim-subs"
                type="range"
                min={0}
                max={120}
                step={5}
                value={proSubscribers}
                onChange={(e) => setProSubscribers(Number(e.target.value))}
                className="w-full accent-[#00F0FF]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <label htmlFor="sim-price" className="font-medium text-slate-200">
                  Precio mensual de la membresía
                </label>
                <span className="font-mono font-semibold text-[#00F0FF] tabular-nums">
                  ${proPrice} USD / mes
                </span>
              </div>
              <input
                id="sim-price"
                type="range"
                min={5}
                max={29}
                step={1}
                value={proPrice}
                onChange={(e) => setProPrice(Number(e.target.value))}
                className="w-full accent-[#00F0FF]"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-6 pt-2 border-t border-white/10">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="sim-workshops" className="font-medium text-slate-200">
                    Talleres en vivo al mes
                  </label>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {workshopsPerMonth} ({workshopSeats} cupos × ${workshopPrice})
                  </span>
                </div>
                <input
                  id="sim-workshops"
                  type="range"
                  min={0}
                  max={4}
                  step={1}
                  value={workshopsPerMonth}
                  onChange={(e) => setWorkshopsPerMonth(Number(e.target.value))}
                  className="w-full accent-[#00F0FF]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="sim-seats" className="font-medium text-slate-200">
                    Cupos por taller
                  </label>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {workshopSeats} alumnos
                  </span>
                </div>
                <input
                  id="sim-seats"
                  type="range"
                  min={4}
                  max={25}
                  step={1}
                  value={workshopSeats}
                  onChange={(e) => setWorkshopSeats(Number(e.target.value))}
                  className="w-full accent-[#00F0FF]"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="sim-mentoring" className="font-medium text-slate-200">
                    Mentorías 1:1 al mes
                  </label>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {mentoringSessions} sesiones
                  </span>
                </div>
                <input
                  id="sim-mentoring"
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={mentoringSessions}
                  onChange={(e) => setMentoringSessions(Number(e.target.value))}
                  className="w-full accent-[#FF007A]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="sim-mentoring-price" className="font-medium text-slate-200">
                    Tarifa sesión 1:1 (90 min)
                  </label>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    ${mentoringPrice} USD
                  </span>
                </div>
                <input
                  id="sim-mentoring-price"
                  type="range"
                  min={25}
                  max={120}
                  step={5}
                  value={mentoringPrice}
                  onChange={(e) => setMentoringPrice(Number(e.target.value))}
                  className="w-full accent-[#FF007A]"
                />
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-400 pt-2">
              <label htmlFor="sim-wprice" className="font-medium text-slate-300">
                Precio taller grupal:
              </label>
              <input
                id="sim-wprice"
                type="number"
                min={19}
                max={199}
                value={workshopPrice}
                onChange={(e) => setWorkshopPrice(Math.max(10, Number(e.target.value) || 0))}
                className="w-24 px-2.5 py-1 bg-[#050510]/80 border border-white/15 rounded-md font-mono text-white tabular-nums"
              />
              <span>USD por persona</span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#050510]/80 border border-white/10 rounded-xl p-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-slate-400">Ingreso Neto Estimado (tras comisiones ~5.5%)</p>
              <p className="font-display text-4xl font-bold text-[#00F0FF] mt-1 tabular-nums">
                ${netMonthly.toLocaleString('en-US')} <span className="text-base font-normal text-slate-400">USD / mes</span>
              </p>
              <p className="text-xs text-slate-300 mt-1 tabular-nums">
                Proyección anual neta: <span className="font-semibold text-white">${netAnnual.toLocaleString('en-US')} USD</span>
              </p>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-white/10 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Membresía recurrente (MRR)</span>
                <span className="font-mono font-medium text-white tabular-nums">${mrrSubs.toLocaleString('en-US')} USD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Talleres en vivo</span>
                <span className="font-mono font-medium text-white tabular-nums">${workshopRevenue.toLocaleString('en-US')} USD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Mentorías 1:1</span>
                <span className="font-mono font-medium text-white tabular-nums">${mentoringRevenue.toLocaleString('en-US')} USD</span>
              </div>
              <div className="flex justify-between text-slate-400 pt-2 border-t border-white/10">
                <span>Comisiones pasarela (~5.5%)</span>
                <span className="font-mono tabular-nums">-${estimatedFees.toLocaleString('en-US')} USD</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Dedicando 4–6 horas por semana (1 taller o Q&A + respuesta en el foro), este esquema es sostenible como ingreso secundario sin quemarte.
            </p>
          </div>
        </div>
      </section>

      {/* 4. TEACHING CONFIDENCE FRAMEWORK */}
      <section className="space-y-6">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#00F0FF]">04. Guion Anti-Bloqueo para Dar Clases</p>
          <h2 className="font-display text-2xl font-bold text-white">
            Cómo estructurar cualquier taller de 60 minutos aunque solo hayas dado clases de inglés
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TEACHING_STEPS.map((item) => (
            <div key={item.step} className="astro-glass border border-white/10 rounded-xl p-5 space-y-2">
              <h3 className="font-display text-base font-bold text-white">{item.step}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. INTERACTIVE 90-DAY EXECUTION CHECKLIST */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <p className="text-sm font-medium text-[#00F0FF]">05. Hoja de Ruta Ejecutable (90 Días)</p>
            <h2 className="font-display text-2xl font-bold text-white">
              Checklist paso a paso para lanzar sin sobre-construir
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm font-mono font-semibold text-white tabular-nums">
              {completedCount}/{milestones.length} completados ({progressPct}%)
            </span>
            <button
              type="button"
              onClick={onResetMilestones}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-white/5 border border-white/15 rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          </div>
        </div>

        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#FF007A] to-[#00F0FF] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="astro-glass border border-white/15 rounded-xl divide-y divide-white/10">
          {milestones.map((ms) => (
            <div
              key={ms.id}
              className={`p-5 sm:p-6 flex items-start gap-4 transition-colors ${
                ms.completed ? 'bg-white/[0.02]' : ''
              }`}
            >
              <button
                type="button"
                aria-pressed={ms.completed}
                onClick={() => onToggleMilestone(ms.id)}
                className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                  ms.completed
                    ? 'bg-[#00F0FF] border-[#00F0FF] text-[#050510]'
                    : 'bg-[#050510] border-white/25 text-transparent hover:border-[#00F0FF]'
                }`}
              >
                <Check className="w-4 h-4" />
              </button>

              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-mono font-medium text-[#00F0FF]">{ms.phase}</span>
                  <span aria-hidden="true">·</span>
                  <span>Entregable: {ms.deliverable}</span>
                </div>
                <h3
                  className={`font-display text-lg font-bold ${
                    ms.completed ? 'text-slate-500 line-through' : 'text-white'
                  }`}
                >
                  {ms.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">{ms.actionDetail}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onGoToAdmin}
            className="px-5 py-2.5 text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-lg transition-all"
          >
            Ir a Cursos y Recursos
          </button>
        </div>
      </section>
    </div>
  );
}
