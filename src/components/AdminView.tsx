import {
  Bot,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Plus,
  Search,
  Trash2,
  Webhook,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { STANDARD_COURSE_PRICE_USD } from '../data/academyData';
import {
  AgentSkillAccess,
  AgentSkillItem,
  CourseCategory,
  CourseItem,
  DownloadableResource,
  ExecutionMilestone,
  PaymentGatewayConfig,
  PaymentGatewayId,
  PromptAlbumItem,
  PromptCategory,
  PromptPreviewStyle,
  SalesTransaction,
} from '../types/academy';
import { triggerFileDownload } from '../utils/download';
import { playSwitch, playTap, playUnlock } from '../utils/soundFx';
import { RoadmapView } from './RoadmapView';

interface AdminViewProps {
  courses: CourseItem[];
  resources: DownloadableResource[];
  agentSkills: AgentSkillItem[];
  prompts: PromptAlbumItem[];
  sales: SalesTransaction[];
  gateways: PaymentGatewayConfig[];
  milestones: ExecutionMilestone[];
  onToggleMilestone: (id: string) => void;
  onResetMilestones: () => void;
  onAddCourse: (course: Omit<CourseItem, 'id'>) => void;
  onToggleCoursePublished: (id: string) => void;
  onUpdateCoursePrice: (id: string, priceUsd: number) => void;
  onDeleteCourse: (id: string) => void;
  onAddResource: (resource: Omit<DownloadableResource, 'id' | 'downloads'>) => void;
  onAddSkill: (skill: Omit<AgentSkillItem, 'id' | 'downloads'>) => void;
  onToggleSkillPublished: (id: string) => void;
  onUpdateSkillAccess: (id: string, accessType: AgentSkillAccess) => void;
  onUpdateSkillPrice: (id: string, priceUsd: number) => void;
  onDeleteSkill: (id: string) => void;
  onAddPrompt: (prompt: Omit<PromptAlbumItem, 'id' | 'createdAt'>) => void;
  onTogglePromptPublished: (id: string) => void;
  onDeletePrompt: (id: string) => void;
  onToggleGateway: (id: PaymentGatewayId) => void;
  onToggleGatewayMode: (id: PaymentGatewayId) => void;
  onSimulateWebhook: (gatewayId: PaymentGatewayId) => void;
  onUpdateSaleStatus: (saleId: string, status: SalesTransaction['status']) => void;
  onLockAdmin: () => void;
}

type AdminTab = 'overview' | 'roadmap' | 'catalog' | 'sales' | 'gateways';
const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

export function AdminView({
  courses,
  resources,
  agentSkills,
  prompts,
  sales,
  gateways,
  milestones,
  onToggleMilestone,
  onResetMilestones,
  onAddCourse,
  onToggleCoursePublished,
  onUpdateCoursePrice,
  onDeleteCourse,
  onAddResource,
  onAddSkill,
  onToggleSkillPublished,
  onUpdateSkillAccess,
  onUpdateSkillPrice,
  onDeleteSkill,
  onAddPrompt,
  onTogglePromptPublished,
  onDeletePrompt,
  onToggleGateway,
  onToggleGatewayMode,
  onSimulateWebhook,
  onUpdateSaleStatus,
  onLockAdmin,
}: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [salesSearch, setSalesSearch] = useState('');
  const [salesStatusFilter, setSalesStatusFilter] = useState<'Todos' | SalesTransaction['status']>('Todos');
  const [webhookFeedback, setWebhookFeedback] = useState<string | null>(null);
  const webhookTimerRef = useRef<number | null>(null);

  const [showCourseForm, setShowCourseForm] = useState(false);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseSubtitle, setCourseSubtitle] = useState('');
  const [courseCategory, setCourseCategory] = useState<CourseCategory>('Agentes & Trabajo');
  const [courseAudience, setCourseAudience] = useState<CourseItem['audience']>('Todos los niveles');
  const [coursePricingTier, setCoursePricingTier] = useState<'standard' | 'specialized'>('standard');
  const [coursePrice, setCoursePrice] = useState(STANDARD_COURSE_PRICE_USD);
  const [courseHours, setCourseHours] = useState('4h 30m');

  const [showResourceForm, setShowResourceForm] = useState(false);
  const [resTitle, setResTitle] = useState('');
  const [resDesc, setResDesc] = useState('');
  const [resFormat, setResFormat] = useState<DownloadableResource['format']>('JSON (n8n)');
  const [resFileName, setResFileName] = useState('nuevo-workflow-n8n.json');
  const [resPrice, setResPrice] = useState(0);

  const [showSkillForm, setShowSkillForm] = useState(false);
  const [skillName, setSkillName] = useState('');
  const [skillSlug, setSkillSlug] = useState('');
  const [skillCompatible, setSkillCompatible] = useState('n8n AI Agent · Gemini CLI · Cursor');
  const [skillAccess, setSkillAccess] = useState<AgentSkillAccess>('Recompensa Miembros');
  const [skillPrice, setSkillPrice] = useState(8);
  const [skillDesc, setSkillDesc] = useState('');
  const [skillMarkdown, setSkillMarkdown] = useState('');

  const [showPromptForm, setShowPromptForm] = useState(false);
  const [promptTitle, setPromptTitle] = useState('');
  const [promptCategory, setPromptCategory] = useState<PromptCategory>('Imágenes');
  const [promptModel, setPromptModel] = useState('Gemini Image / Midjourney');
  const [promptSummary, setPromptSummary] = useState('');
  const [promptText, setPromptText] = useState('');
  const [promptTips, setPromptTips] = useState('');
  const [promptVars, setPromptVars] = useState('[TEMA], [ESTILO]');

  useEffect(() => {
    return () => {
      if (webhookTimerRef.current !== null) {
        window.clearTimeout(webhookTimerRef.current);
      }
    };
  }, []);

  const totalRevenue = sales
    .filter((s) => s.status !== 'Cancelado')
    .reduce((acc, s) => acc + s.amountUsd, 0);

  const activeSubscriptions = sales.filter(
    (s) => s.type === 'Suscripción Pro' && s.status === 'Activo'
  ).length;

  const publishedCoursesCount = courses.filter((c) => c.published).length;
  const totalDownloads = resources.reduce((acc, r) => acc + r.downloads, 0);

  const filteredSales = sales.filter((s) => {
    const matchesStatus = salesStatusFilter === 'Todos' || s.status === salesStatusFilter;
    const q = salesSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      s.customerName.toLowerCase().includes(q) ||
      s.customerEmail.toLowerCase().includes(q) ||
      s.itemTitle.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q);
    return matchesStatus && matchesQ;
  });

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim() || !courseSubtitle.trim()) return;
    playUnlock();
    onAddCourse({
      title: courseTitle.trim(),
      subtitle: courseSubtitle.trim(),
      category: courseCategory,
      audience: courseAudience,
      priceUsd: coursePricingTier === 'specialized' ? Math.max(25, Number(coursePrice) || 89) : STANDARD_COURSE_PRICE_USD,
      pricingTier: coursePricingTier,
      includedInPro: coursePricingTier === 'standard',
      featuredKit: coursePricingTier === 'standard',
      level: coursePricingTier === 'specialized' ? 'Avanzado' : 'Práctico',
      totalHours: courseHours.trim() || '4h 00m',
      published: true,
      modules: [
        {
          id: `m-${Date.now()}`,
          title: '01. Configuración inicial y caso práctico',
          duration: '50 min',
          summary: 'Implementación guiada paso a paso con archivos descargables.',
          deliverable: 'Plantilla base lista para producción.',
        },
      ],
    });
    setCourseTitle('');
    setCourseSubtitle('');
    setCoursePricingTier('standard');
    setCoursePrice(STANDARD_COURSE_PRICE_USD);
    setShowCourseForm(false);
  };

  const handleCreateResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle.trim() || !resDesc.trim()) return;
    onAddResource({
      title: resTitle.trim(),
      description: resDesc.trim(),
      format: resFormat,
      fileName: resFileName.trim() || 'recurso-astrolab.json',
      isFreeLeadMagnet: Number(resPrice) === 0,
      priceUsd: Number(resPrice) || 0,
      fileContent:
        resFormat === 'JSON (n8n)'
          ? JSON.stringify({ name: resTitle.trim(), nodes: [], connections: {} }, null, 2)
          : `# ${resTitle.trim()}\n\n${resDesc.trim()}\n`,
    });
    setResTitle('');
    setResDesc('');
    setShowResourceForm(false);
  };

  const handleCreateSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim() || !skillDesc.trim()) return;
    const cleanSlug = (skillSlug.trim() || skillName.trim())
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'custom-skill';
    const finalPrice = skillAccess === 'Gratis' ? 0 : Math.max(0, Number(skillPrice) || 0);
    onAddSkill({
      slug: cleanSlug,
      name: skillName.trim().slice(0, 100),
      description: skillDesc.trim().slice(0, 300),
      compatibleWith: skillCompatible.trim().slice(0, 100) || 'Gemini · Cursor · Claude',
      accessType: skillAccess,
      priceUsd: finalPrice,
      rewardNote:
        skillAccess === 'Recompensa Miembros'
          ? 'Incluida como recompensa para miembros activos'
          : undefined,
      fileName: `${cleanSlug}.SKILL.md`,
      skillMarkdown:
        skillMarkdown.trim() ||
        `---\nname: ${cleanSlug}\ndescription: ${skillDesc.trim()}\n---\n\n## Instrucciones del Agente\n1. Aplica buenas prácticas verificadas de AstroLab.\n`,
      published: true,
    });
    setSkillName('');
    setSkillSlug('');
    setSkillDesc('');
    setSkillMarkdown('');
    setShowSkillForm(false);
  };

  const handleCreatePrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptTitle.trim() || !promptText.trim()) return;
    const styleByCat: Record<PromptCategory, PromptPreviewStyle> = {
      Imágenes: 'photo',
      Videos: 'cinema',
      'Páginas Web': 'web',
      Diapositivas: 'slides',
      Proyectos: 'project',
      'Texto & Copy': 'copy',
    };
    const parsedVars = promptVars
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    onAddPrompt({
      title: promptTitle.trim().slice(0, 110),
      category: promptCategory,
      modelTarget: promptModel.trim().slice(0, 60) || 'Gemini',
      summary: promptSummary.trim().slice(0, 220) || 'Prompt curado listo para usar.',
      promptText: promptText.trim(),
      usageTips: promptTips.trim() || 'Personaliza las variables entre corchetes según tu caso.',
      variables: parsedVars.length > 0 ? parsedVars : ['[TEMA]'],
      previewStyle: styleByCat[promptCategory],
      published: true,
    });
    setPromptTitle('');
    setPromptSummary('');
    setPromptText('');
    setPromptTips('');
    setShowPromptForm(false);
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Fecha', 'Cliente', 'Email', 'Producto', 'Tipo', 'Pasarela', 'Monto USD', 'Estado'];
    const rows = filteredSales.map((s) =>
      [
        escapeCsvCell(s.id),
        escapeCsvCell(s.date),
        escapeCsvCell(s.customerName),
        escapeCsvCell(s.customerEmail),
        escapeCsvCell(s.itemTitle),
        escapeCsvCell(s.type),
        escapeCsvCell(s.gateway),
        escapeCsvCell(s.amountUsd),
        escapeCsvCell(s.status),
      ].join(',')
    );
    triggerFileDownload('astrolab-ventas.csv', [headers.join(','), ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  const handleWebhookTest = (gatewayId: PaymentGatewayId) => {
    onSimulateWebhook(gatewayId);
    setWebhookFeedback(
      `Evento checkout.session.completed procesado vía ${gatewayId}. Nueva suscripción agregada al libro de ventas.`
    );
    if (webhookTimerRef.current !== null) {
      window.clearTimeout(webhookTimerRef.current);
    }
    webhookTimerRef.current = window.setTimeout(() => setWebhookFeedback(null), 4000);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8 pb-20">
      {/* Admin Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#00F0FF]">Consola de Gestión · theAstroBruh</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">
            Panel Administrativo de Contenido, Ventas y Pasarelas
          </h1>
          <p className="text-sm text-slate-300">
            Administra tu Plan Maestro privado, cursos, skills IA, ventas y webhooks conectados en vivo con Home.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
          <div className="flex items-center gap-1 p-1 bg-white/5 border border-white/10 rounded-xl overflow-x-auto no-scrollbar max-w-full">
            {[
              { id: 'overview', label: 'Resumen' },
              { id: 'roadmap', label: 'Plan Maestro' },
              { id: 'catalog', label: 'Catálogo, Skills y Prompts' },
              { id: 'sales', label: 'Ventas' },
              { id: 'gateways', label: 'Pasarelas' },
            ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playSwitch();
                    setActiveTab(tab.id as AdminTab);
                  }}
                  className={`relative px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.id ? 'text-[#050510]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {activeTab === tab.id && (
                    <motion.span
                      layoutId="admin-tab-bg"
                      transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                      className="absolute inset-0 bg-[#00F0FF] rounded-md -z-10"
                    />
                  )}
                  {tab.label}
                </button>
              ))}
          </div>

          <button
            type="button"
            onClick={() => {
              playTap();
              onLockAdmin();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Lock className="w-3.5 h-3.5 text-[#FF007A]" />
            Bloquear
          </button>
        </div>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: SMOOTH_EASE }}
          className="space-y-8"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-white/15 rounded-xl astro-glass divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            <div className="p-6">
              <p className="text-xs font-medium text-slate-400">Ingresos Registrados</p>
              <p className="font-display text-3xl font-bold text-[#00F0FF] mt-1 tabular-nums">
                ${totalRevenue.toLocaleString('en-US')} USD
              </p>
              <p className="text-xs text-slate-400 mt-1 tabular-nums">{sales.length} operaciones totales</p>
            </div>
            <div className="p-6">
              <p className="text-xs font-medium text-slate-400">Suscripciones Pro Activas</p>
              <p className="font-display text-3xl font-bold text-white mt-1 tabular-nums">
                {activeSubscriptions}
              </p>
              <p className="text-xs text-slate-400 mt-1">Renovación automática</p>
            </div>
            <div className="p-6">
              <p className="text-xs font-medium text-slate-400">Cursos Publicados</p>
              <p className="font-display text-3xl font-bold text-white mt-1 tabular-nums">
                {publishedCoursesCount} / {courses.length}
              </p>
              <p className="text-xs text-slate-400 mt-1">Visibles en Home</p>
            </div>
            <div className="p-6">
              <p className="text-xs font-medium text-slate-400">Descargas de Recursos</p>
              <p className="font-display text-3xl font-bold text-[#FF007A] mt-1 tabular-nums">
                {totalDownloads}
              </p>
              <p className="text-xs text-slate-400 mt-1 tabular-nums">{resources.length} archivos activos</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="astro-glass border border-white/15 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-white">Últimas Ventas y Suscripciones</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('sales')}
                  className="text-xs font-semibold text-[#00F0FF] hover:underline"
                >
                  Ver todas
                </button>
              </div>
              <div className="divide-y divide-white/10">
                {sales.slice(0, 4).map((s) => (
                  <div key={s.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-white truncate">{s.customerName}</p>
                      <p className="text-xs text-slate-400 truncate">{s.itemTitle}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono font-semibold text-[#00F0FF] tabular-nums">${s.amountUsd} USD</p>
                      <p className="text-xs text-slate-400">{s.gateway}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="astro-glass border border-white/15 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-white">Estado de Pasarelas Conectadas</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('gateways')}
                  className="text-xs font-semibold text-[#00F0FF] hover:underline"
                >
                  Configurar Webhooks
                </button>
              </div>
              <div className="divide-y divide-white/10">
                {gateways.map((gw) => (
                  <div key={gw.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                    <div>
                      <p className="font-medium text-white">{gw.name}</p>
                      <p className="text-xs text-slate-400">{gw.feeStructure}</p>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        gw.enabled ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    >
                      {gw.enabled ? `Activo · ${gw.mode}` : 'Desactivado'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB: PLAN MAESTRO */}
      {activeTab === 'roadmap' && (
        <RoadmapView
          milestones={milestones}
          onToggleMilestone={onToggleMilestone}
          onResetMilestones={onResetMilestones}
          onGoToAdmin={() => setActiveTab('catalog')}
          embedded
        />
      )}

      {/* TAB 2: CATALOG CRUD */}
      {activeTab === 'catalog' && (
        <div className="space-y-10">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#00F0FF]" />
                Cursos y Talleres ({courses.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowCourseForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#050510] bg-[#00F0FF] hover:brightness-110 rounded-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                {showCourseForm ? 'Cerrar Formulario' : 'Nuevo Curso'}
              </button>
            </div>

            {showCourseForm && (
              <form onSubmit={handleCreateCourse} className="astro-glass-elevated border border-[#00F0FF]/40 rounded-xl p-6 space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Título del curso</label>
                    <input
                      type="text"
                      required
                      value={courseTitle}
                      onChange={(e) => setCourseTitle(e.target.value)}
                      placeholder="Ej. Automatización n8n para Clínicas y Consultorios"
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Categoría</label>
                    <select
                      value={courseCategory}
                      onChange={(e) => setCourseCategory(e.target.value as CourseCategory)}
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    >
                      <option value="Agentes & Trabajo">Agentes & Trabajo</option>
                      <option value="Tokens & Prompts">Tokens & Prompts</option>
                      <option value="Imágenes & Video IA">Imágenes & Video IA</option>
                      <option value="Web & Automatización">Web & Automatización</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Descripción orientada a resultado</label>
                  <input
                    type="text"
                    required
                    value={courseSubtitle}
                    onChange={(e) => setCourseSubtitle(e.target.value)}
                    placeholder="Qué aprenderá a construir o cobrar el alumno al terminar..."
                    className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                  />
                </div>

                <div className="grid sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Nivel / Tarifa</label>
                    <select
                      value={coursePricingTier}
                      onChange={(e) => {
                        const tier = e.target.value as 'standard' | 'specialized';
                        setCoursePricingTier(tier);
                        setCoursePrice(tier === 'specialized' ? 89 : STANDARD_COURSE_PRICE_USD);
                      }}
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    >
                      <option value="standard">Base ($20 / Plan $9)</option>
                      <option value="specialized">Especializado / Profesión</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Audiencia</label>
                    <select
                      value={courseAudience}
                      onChange={(e) => setCourseAudience(e.target.value as CourseItem['audience'])}
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    >
                      <option value="Adultos y Pymes">Adultos y Pymes</option>
                      <option value="Jóvenes y Devs">Jóvenes y Devs</option>
                      <option value="Todos los niveles">Todos los niveles</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Precio individual (USD)</label>
                    <input
                      type="number"
                      min={0}
                      disabled={coursePricingTier === 'standard'}
                      value={coursePricingTier === 'standard' ? STANDARD_COURSE_PRICE_USD : coursePrice}
                      onChange={(e) => setCoursePrice(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg font-mono text-white tabular-nums disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Duración total</label>
                    <input
                      type="text"
                      value={courseHours}
                      onChange={(e) => setCourseHours(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-semibold text-[#050510] bg-[#00F0FF] hover:brightness-110 rounded-lg"
                  >
                    Publicar Curso Ahora
                  </button>
                </div>
              </form>
            )}

            <div className="astro-glass border border-white/15 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/15 text-xs font-semibold text-slate-300 bg-white/5">
                    <th className="py-3 px-4">Curso</th>
                    <th className="py-3 px-4">Audiencia</th>
                    <th className="py-3 px-4">Precio (USD)</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  {courses.map((course) => (
                    <tr key={course.id} className="hover:bg-white/[0.03]">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-white">{course.title}</p>
                        <p className="text-xs text-slate-400">
                          {course.category} · {course.totalHours} ·{' '}
                          <span className={course.pricingTier === 'specialized' ? 'text-[#FF007A]' : 'text-[#00F0FF]'}>
                            {course.pricingTier === 'specialized' ? 'Especializado' : 'Base ($20 / Plan $9)'}
                          </span>
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap">{course.audience}</td>
                      <td className="py-3.5 px-4">
                        <input
                          type="number"
                          min={0}
                          aria-label={`Precio de ${course.title}`}
                          value={course.priceUsd}
                          onChange={(e) => onUpdateCoursePrice(course.id, Number(e.target.value) || 0)}
                          className="w-20 px-2 py-1 text-sm font-mono bg-[#050510] border border-white/15 rounded-md text-white tabular-nums"
                        />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={course.published ? 'text-emerald-400 font-medium' : 'text-slate-500'}>
                          {course.published ? 'Publicado' : 'Borrador'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleCoursePublished(course.id)}
                            className="p-1.5 text-slate-300 hover:text-white border border-white/15 rounded-md"
                            title={course.published ? 'Ocultar de tienda' : 'Publicar en tienda'}
                          >
                            {course.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCourse(course.id)}
                            className="p-1.5 text-[#FF007A] hover:bg-[#FF007A]/10 border border-white/15 rounded-md"
                            title="Eliminar curso"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                Recursos Descargables ({resources.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowResourceForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-white/10 border border-white/15 hover:bg-white/15 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                {showResourceForm ? 'Cerrar Formulario' : 'Agregar Plantilla'}
              </button>
            </div>

            {showResourceForm && (
              <form onSubmit={handleCreateResource} className="astro-glass-elevated border border-[#00F0FF]/40 rounded-xl p-6 space-y-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-300 mb-1">Nombre del recurso</label>
                    <input
                      type="text"
                      required
                      value={resTitle}
                      onChange={(e) => setResTitle(e.target.value)}
                      placeholder="Ej. Flujo n8n: Recordatorio de Citas por WhatsApp"
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Formato</label>
                    <select
                      value={resFormat}
                      onChange={(e) => setResFormat(e.target.value as DownloadableResource['format'])}
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    >
                      <option value="JSON (n8n)">JSON (n8n)</option>
                      <option value="TSX / React">TSX / React</option>
                      <option value="Markdown">Markdown</option>
                    </select>
                  </div>
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-300 mb-1">Descripción</label>
                    <input
                      type="text"
                      required
                      value={resDesc}
                      onChange={(e) => setResDesc(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Precio USD (0 = Gratis)</label>
                    <input
                      type="number"
                      min={0}
                      value={resPrice}
                      onChange={(e) => setResPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg font-mono text-white tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Nombre del archivo</label>
                  <input
                    type="text"
                    value={resFileName}
                    onChange={(e) => setResFileName(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-semibold text-[#050510] bg-[#00F0FF] hover:brightness-110 rounded-lg"
                  >
                    Guardar Recurso
                  </button>
                </div>
              </form>
            )}

            <div className="astro-glass border border-white/15 rounded-xl divide-y divide-white/10">
              {resources.map((r) => (
                <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-semibold text-white">{r.title}</p>
                    <p className="text-xs font-mono text-slate-400">
                      {r.format} · {r.fileName} · {r.downloads} descargas
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-[#00F0FF] tabular-nums">
                    {r.isFreeLeadMagnet ? 'Lead Magnet ($0)' : `$${r.priceUsd} USD`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* AGENT SKILLS MANAGEMENT */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                <Bot className="w-5 h-5 text-[#FF007A]" />
                Skills Exclusivas para Agentes IA ({agentSkills.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowSkillForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#050510] bg-[#00F0FF] hover:brightness-110 rounded-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                {showSkillForm ? 'Cerrar Formulario' : 'Nueva Skill IA'}
              </button>
            </div>

            {showSkillForm && (
              <form onSubmit={handleCreateSkill} className="astro-glass-elevated border border-[#00F0FF]/40 rounded-xl p-6 space-y-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="skill-name" className="block text-xs font-medium text-slate-300 mb-1">
                      Nombre de la Skill
                    </label>
                    <input
                      id="skill-name"
                      type="text"
                      required
                      maxLength={100}
                      value={skillName}
                      onChange={(e) => setSkillName(e.target.value)}
                      placeholder="Ej. MercadoPago Webhook Auditor"
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="skill-slug" className="block text-xs font-medium text-slate-300 mb-1">
                      Slug (nombre de archivo)
                    </label>
                    <input
                      id="skill-slug"
                      type="text"
                      maxLength={60}
                      value={skillSlug}
                      onChange={(e) => setSkillSlug(e.target.value)}
                      placeholder="mercadopago-webhook-auditor"
                      className="w-full px-3 py-2 text-sm font-mono bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="skill-compat" className="block text-xs font-medium text-slate-300 mb-1">
                      Agentes Compatibles
                    </label>
                    <input
                      id="skill-compat"
                      type="text"
                      maxLength={100}
                      value={skillCompatible}
                      onChange={(e) => setSkillCompatible(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="skill-desc" className="block text-xs font-medium text-slate-300 mb-1">
                      Descripción
                    </label>
                    <input
                      id="skill-desc"
                      type="text"
                      required
                      maxLength={280}
                      value={skillDesc}
                      onChange={(e) => setSkillDesc(e.target.value)}
                      placeholder="Qué problema resuelve esta skill cuando se instala en el agente..."
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="skill-access" className="block text-xs font-medium text-slate-300 mb-1">
                        Modelo
                      </label>
                      <select
                        id="skill-access"
                        value={skillAccess}
                        onChange={(e) => setSkillAccess(e.target.value as AgentSkillAccess)}
                        className="w-full px-2.5 py-2 text-xs bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                      >
                        <option value="Gratis">Gratis</option>
                        <option value="Recompensa Miembros">Recompensa Miembros</option>
                        <option value="Venta Directa">Venta Directa</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="skill-price" className="block text-xs font-medium text-slate-300 mb-1">
                        Precio USD
                      </label>
                      <input
                        id="skill-price"
                        type="number"
                        min={0}
                        value={skillAccess === 'Gratis' ? 0 : skillPrice}
                        disabled={skillAccess === 'Gratis'}
                        onChange={(e) => setSkillPrice(Number(e.target.value))}
                        className="w-full px-2.5 py-2 text-sm font-mono bg-[#050510]/80 border border-white/15 rounded-lg text-white tabular-nums disabled:opacity-40"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="skill-md" className="block text-xs font-medium text-slate-300 mb-1">
                    Contenido SKILL.md (Markdown)
                  </label>
                  <textarea
                    id="skill-md"
                    rows={4}
                    maxLength={8000}
                    value={skillMarkdown}
                    onChange={(e) => setSkillMarkdown(e.target.value)}
                    placeholder="---&#10;name: mi-skill&#10;---&#10;## Reglas..."
                    className="w-full px-3 py-2 text-xs font-mono bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-semibold text-[#050510] bg-[#00F0FF] hover:brightness-110 rounded-lg"
                  >
                    Publicar Skill
                  </button>
                </div>
              </form>
            )}

            <div className="astro-glass border border-white/15 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/15 text-xs font-semibold text-slate-300 bg-white/5">
                    <th className="py-3 px-4">Skill</th>
                    <th className="py-3 px-4">Modelo de Acceso</th>
                    <th className="py-3 px-4">Precio (USD)</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  {agentSkills.map((skill) => (
                    <tr key={skill.id} className="hover:bg-white/[0.03]">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-white">{skill.name}</p>
                        <p className="text-xs font-mono text-slate-400">
                          {skill.fileName} · {skill.downloads} descargas
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Modelo de acceso de ${skill.name}`}
                          value={skill.accessType}
                          onChange={(e) =>
                            onUpdateSkillAccess(skill.id, e.target.value as AgentSkillAccess)
                          }
                          className="text-xs font-medium px-2.5 py-1 border border-white/15 rounded-md bg-[#050510] text-white"
                        >
                          <option value="Gratis">Gratis</option>
                          <option value="Recompensa Miembros">Recompensa Miembros</option>
                          <option value="Venta Directa">Venta Directa</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4">
                        <input
                          type="number"
                          min={0}
                          aria-label={`Precio de ${skill.name}`}
                          value={skill.accessType === 'Gratis' ? 0 : skill.priceUsd}
                          disabled={skill.accessType === 'Gratis'}
                          onChange={(e) => onUpdateSkillPrice(skill.id, Number(e.target.value) || 0)}
                          className="w-20 px-2 py-1 text-sm font-mono bg-[#050510] border border-white/15 rounded-md text-white tabular-nums disabled:opacity-40"
                        />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={skill.published ? 'text-emerald-400 font-medium' : 'text-slate-500'}>
                          {skill.published ? 'Publicada' : 'Oculta'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleSkillPublished(skill.id)}
                            className="p-1.5 text-slate-300 hover:text-white border border-white/15 rounded-md"
                            title={skill.published ? 'Ocultar de tienda' : 'Publicar en tienda'}
                          >
                            {skill.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSkill(skill.id)}
                            className="p-1.5 text-[#FF007A] hover:bg-[#FF007A]/10 border border-white/15 rounded-md"
                            title="Eliminar skill"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* PROMPT ALBUM MANAGEMENT */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#00F0FF]" />
                Prompt Album Exclusivo ({prompts.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowPromptForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#050510] bg-[#00F0FF] hover:brightness-110 rounded-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                {showPromptForm ? 'Cerrar Formulario' : 'Nuevo Prompt'}
              </button>
            </div>

            {showPromptForm && (
              <form onSubmit={handleCreatePrompt} className="astro-glass-elevated border border-[#00F0FF]/40 rounded-xl p-5 sm:p-6 space-y-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-medium text-slate-300 mb-1">Título del Prompt</label>
                    <input
                      type="text"
                      required
                      value={promptTitle}
                      onChange={(e) => setPromptTitle(e.target.value)}
                      placeholder="Ej. Retrato Editorial Minimalista"
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Categoría</label>
                    <select
                      value={promptCategory}
                      onChange={(e) => setPromptCategory(e.target.value as PromptCategory)}
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    >
                      <option value="Imágenes">Imágenes</option>
                      <option value="Videos">Videos</option>
                      <option value="Páginas Web">Páginas Web</option>
                      <option value="Diapositivas">Diapositivas</option>
                      <option value="Proyectos">Proyectos</option>
                      <option value="Texto & Copy">Texto & Copy</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Modelo / Herramienta</label>
                    <input
                      type="text"
                      value={promptModel}
                      onChange={(e) => setPromptModel(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Resumen corto</label>
                    <input
                      type="text"
                      required
                      value={promptSummary}
                      onChange={(e) => setPromptSummary(e.target.value)}
                      placeholder="Para qué sirve y qué resultado produce..."
                      className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Variables (separadas por coma)</label>
                    <input
                      type="text"
                      value={promptVars}
                      onChange={(e) => setPromptVars(e.target.value)}
                      placeholder="[SUJETO], [PALETA], [LUZ]"
                      className="w-full px-3 py-2 text-sm font-mono bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Texto completo del Prompt</label>
                  <textarea
                    rows={3}
                    required
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    placeholder="Escribe el prompt maestro listo para copiar por los miembros..."
                    className="w-full px-3 py-2 text-xs font-mono bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Consejos de uso</label>
                  <input
                    type="text"
                    value={promptTips}
                    onChange={(e) => setPromptTips(e.target.value)}
                    placeholder="Sugerencia rápida de formato, aspect ratio o parámetros..."
                    className="w-full px-3 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-semibold text-[#050510] bg-[#00F0FF] hover:brightness-110 rounded-lg"
                  >
                    Agregar al Álbum
                  </button>
                </div>
              </form>
            )}

            <div className="astro-glass border border-white/15 rounded-xl divide-y divide-white/10">
              {prompts.map((p) => (
                <div key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-white truncate">{p.title}</p>
                    <p className="text-xs font-mono text-slate-400">
                      {p.category} · {p.modelTarget} · {p.published ? 'Visible en Álbum' : 'Oculto'}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => onTogglePromptPublished(p.id)}
                      className="p-1.5 text-slate-300 hover:text-white border border-white/15 rounded-md"
                      title={p.published ? 'Ocultar prompt' : 'Publicar prompt'}
                    >
                      {p.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePrompt(p.id)}
                      className="p-1.5 text-[#FF007A] hover:bg-[#FF007A]/10 border border-white/15 rounded-md"
                      title="Eliminar prompt"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SALES & SUBSCRIPTIONS */}
      {activeTab === 'sales' && (
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={salesSearch}
                  onChange={(e) => setSalesSearch(e.target.value)}
                  placeholder="Buscar cliente, correo o ID..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#080B1A] border border-white/15 rounded-lg text-white placeholder:text-slate-500"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-white/5 border border-white/10 rounded-lg">
                {(['Todos', 'Activo', 'Completado', 'Cancelado'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setSalesStatusFilter(status)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      salesStatusFilter === status ? 'bg-[#00F0FF] text-[#050510]' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-white/10 border border-white/15 hover:bg-white/15 rounded-lg self-start md:self-auto"
            >
              <Download className="w-3.5 h-3.5 text-[#00F0FF]" />
              Exportar CSV
            </button>
          </div>

          <div className="astro-glass border border-white/15 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/15 text-xs font-semibold text-slate-300 bg-white/5">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Producto / Plan</th>
                  <th className="py-3 px-4">Pasarela</th>
                  <th className="py-3 px-4 text-right">Monto</th>
                  <th className="py-3 px-4">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {filteredSales.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No hay transacciones para este filtro.
                    </td>
                  </tr>
                ) : (
                  filteredSales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-white/[0.03]">
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-400 whitespace-nowrap">
                        {sale.id}
                        <span className="block text-[11px]">{sale.date}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-white">{sale.customerName}</p>
                        <p className="text-xs text-slate-400">{sale.customerEmail}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-slate-100">{sale.itemTitle}</p>
                        <p className="text-xs text-slate-400">{sale.type}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-300">{sale.gateway}</td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#00F0FF] tabular-nums whitespace-nowrap">
                        ${sale.amountUsd} USD
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Estado de ${sale.id}`}
                          value={sale.status}
                          onChange={(e) =>
                            onUpdateSaleStatus(sale.id, e.target.value as SalesTransaction['status'])
                          }
                          className="text-xs font-medium px-2 py-1 border border-white/15 rounded-md bg-[#050510] text-white"
                        >
                          <option value="Activo">Activo</option>
                          <option value="Completado">Completado</option>
                          <option value="Cancelado">Cancelado</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PAYMENT GATEWAYS & WEBHOOK AUTOMATION */}
      {activeTab === 'gateways' && (
        <div className="space-y-6">
          <div className="astro-glass-elevated border border-[#00F0FF]/35 rounded-xl p-6 space-y-2">
            <p className="text-xs font-mono text-[#FF007A]">Automatización de Acceso sin Trabajo Manual</p>
            <h2 className="font-display text-xl font-bold text-white">
              Pasarelas recomendadas para cobrar suscripciones globales desde Latinoamérica
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
              Cuando un cliente paga en <span className="text-white font-medium">Lemon Squeezy</span> o <span className="text-white font-medium">Stripe</span>, la pasarela dispara un Webhook (<span className="font-mono text-xs text-[#00F0FF]">checkout.session.completed</span>). Puedes recibir ese mismo Webhook en tu propio servidor <span className="text-white font-medium">n8n</span> para crear la cuenta del alumno, enviarle el enlace al foro y registrar la venta automáticamente.
            </p>
          </div>

          {webhookFeedback && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-sm text-emerald-300 font-medium">
              {webhookFeedback}
            </div>
          )}

          <div className="grid gap-5">
            {gateways.map((gw) => (
              <div
                key={gw.id}
                className="astro-glass border border-white/15 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-[#00F0FF]" />
                    <h3 className="font-display text-lg font-bold text-white">{gw.name}</h3>
                    <span className="text-xs font-mono text-slate-400">
                      {gw.enabled ? `Habilitado · ${gw.mode}` : 'Deshabilitado'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300">
                    {gw.regionFocus} · Comisiones: <span className="font-medium text-white">{gw.feeStructure}</span>
                  </p>
                  <p className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                    <Webhook className="w-3.5 h-3.5 text-[#00F0FF]" />
                    Endpoint Webhook: {gw.webhookUrl}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleGatewayMode(gw.id)}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-white/10 hover:bg-white/15 rounded-lg transition-colors"
                  >
                    Cambiar a {gw.mode === 'Sandbox' ? 'Producción' : 'Sandbox'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleGateway(gw.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                      gw.enabled
                        ? 'border-white/20 text-slate-200 hover:bg-white/5'
                        : 'border-[#00F0FF] bg-[#00F0FF] text-[#050510]'
                    }`}
                  >
                    {gw.enabled ? 'Desactivar' : 'Activar Pasarela'}
                  </button>
                  <button
                    type="button"
                    disabled={!gw.enabled}
                    onClick={() => handleWebhookTest(gw.id)}
                    className="px-3.5 py-2 text-xs font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 disabled:opacity-40 rounded-lg transition-all"
                  >
                    Simular Webhook de Compra
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
