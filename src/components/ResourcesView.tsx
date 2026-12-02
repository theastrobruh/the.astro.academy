import {
  Bot,
  Copy,
  Download,
  Eye,
  FileCode2,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  Lock,
  Search,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { MEMBERSHIP_MONTHLY_USD } from '../data/academyData';
import {
  AgentSkillAccess,
  AgentSkillItem,
  DownloadableResource,
  PromptAlbumItem,
  PromptCategory,
  PromptPreviewStyle,
} from '../types/academy';
import { triggerFileDownload } from '../utils/download';
import { playSwitch, playTap, playUnlock } from '../utils/soundFx';

interface ResourcesViewProps {
  resources: DownloadableResource[];
  agentSkills: AgentSkillItem[];
  prompts: PromptAlbumItem[];
  isMemberPro: boolean;
  isAdminUnlocked: boolean;
  purchasedItemIds: string[];
  onOpenCheckout: (
    itemTitle: string,
    amountUsd: number,
    type: 'Suscripción Pro' | 'Curso / Recurso' | 'Mentoría 1:1',
    itemId?: string
  ) => void;
  onDownloadResource: (resourceId: string) => void;
  onDownloadSkill: (skillId: string) => void;
  onGoToForum: () => void;
  onRecordPromptView?: () => void;
}

type ResourceTab = 'prompts' | 'templates' | 'skills' | 'all';
const PROMPT_CATEGORIES: Array<'Todos' | PromptCategory> = [
  'Todos',
  'Imágenes',
  'Videos',
  'Páginas Web',
  'Diapositivas',
  'Proyectos',
  'Texto & Copy',
];
const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function PromptVisualPreview({
  item,
  broken,
  onImageError,
}: {
  item: PromptAlbumItem;
  broken: boolean;
  onImageError: () => void;
}) {
  if (item.previewImageUrl && !broken) {
    return (
      <div className="aspect-[16/10] bg-[#050816] overflow-hidden relative border-b border-white/10">
        <img
          src={item.previewImageUrl}
          alt={item.title}
          referrerPolicy="no-referrer"
          onError={onImageError}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090D1E] via-transparent to-transparent opacity-85" />
        <div className="absolute bottom-2.5 left-3.5 flex items-center gap-2 text-[11px] font-mono text-[#00F0FF]">
          {item.category === 'Videos' ? (
            <Video className="w-3.5 h-3.5" />
          ) : (
            <ImageIcon className="w-3.5 h-3.5" />
          )}
          <span>{item.modelTarget}</span>
        </div>
      </div>
    );
  }

  const styleMap: Record<
    PromptPreviewStyle,
    { label: string; accent: string; lines: string[]; gridType: 'web' | 'slides' | 'project' | 'copy' }
  > = {
    photo: {
      label: 'Preview Fotográfico',
      accent: '#00F0FF',
      lines: ['Leica 50mm · F/2.0', 'Studio Rim Light'],
      gridType: 'copy',
    },
    cinema: {
      label: 'Storyboard Video',
      accent: '#FF007A',
      lines: ['24fps Anamorphic', 'Slow Dolly-In 6s'],
      gridType: 'slides',
    },
    web: {
      label: 'Arquitectura UI Dark',
      accent: '#00F0FF',
      lines: ['Header · Hero · Grid 2x2', 'Mobile Dock #050510'],
      gridType: 'web',
    },
    slides: {
      label: 'Estructura 10 Slides',
      accent: '#A78BFA',
      lines: ['01. Dolor Real', '02. Demo en Vivo'],
      gridType: 'slides',
    },
    project: {
      label: 'Blueprint n8n + IA',
      accent: '#34D399',
      lines: ['Webhook → Gemini → CRM', 'Setup + Retainer'],
      gridType: 'project',
    },
    copy: {
      label: 'Copywriting Claro',
      accent: '#FBBF24',
      lines: ['Hook Honesto', 'Alcance + CTA Sereno'],
      gridType: 'copy',
    },
  };

  const cfg = styleMap[item.previewStyle];

  return (
    <div className="aspect-[16/10] bg-gradient-to-br from-[#0B122B] via-[#060919] to-[#050510] relative overflow-hidden border-b border-white/10 p-4 flex flex-col justify-between">
      {/* Decorative architectural wireframe preview */}
      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span style={{ color: cfg.accent }}>{cfg.label}</span>
        <span className="truncate max-w-[140px]">{item.modelTarget}</span>
      </div>

      {cfg.gridType === 'web' && (
        <div className="my-auto space-y-2 opacity-90">
          <div className="h-2.5 w-full rounded bg-white/10 flex items-center px-2 gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00F0FF]" />
            <span className="w-8 h-1 rounded bg-white/25" />
          </div>
          <div className="grid grid-cols-12 gap-2 h-14">
            <div className="col-span-7 rounded-md bg-white/[0.06] border border-white/10 p-2 flex flex-col justify-end gap-1">
              <div className="h-1.5 w-3/4 rounded bg-[#00F0FF]/60" />
              <div className="h-1 w-1/2 rounded bg-white/25" />
            </div>
            <div className="col-span-5 rounded-md bg-gradient-to-br from-[#00F0FF]/15 to-[#FF007A]/10 border border-white/10" />
          </div>
        </div>
      )}

      {cfg.gridType === 'slides' && (
        <div className="my-auto grid grid-cols-3 gap-2 opacity-90">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="aspect-[4/3] rounded-md bg-white/[0.05] border border-white/12 p-1.5 flex flex-col justify-between"
            >
              <span className="text-[9px] font-mono text-[#A78BFA]">0{n}</span>
              <div className="space-y-1">
                <div className="h-1 w-full rounded bg-white/30" />
                <div className="h-1 w-2/3 rounded bg-white/15" />
              </div>
            </div>
          ))}
        </div>
      )}

      {cfg.gridType === 'project' && (
        <div className="my-auto flex items-center justify-between gap-1.5 px-1 opacity-90">
          {['Trigger', 'Gemini IA', 'CRM / PDF'].map((node, i) => (
            <div key={node} className="flex items-center gap-1.5 flex-1">
              <div className="w-full rounded-md bg-white/[0.06] border border-emerald-400/25 px-2 py-2 text-center">
                <span className="text-[9px] font-mono text-emerald-300 block truncate">{node}</span>
              </div>
              {i < 2 && <span className="text-slate-500 text-xs shrink-0">→</span>}
            </div>
          ))}
        </div>
      )}

      {cfg.gridType === 'copy' && (
        <div className="my-auto rounded-lg bg-white/[0.04] border border-white/10 p-3 space-y-1.5">
          <div className="h-1.5 w-1/2 rounded bg-amber-300/60" />
          <div className="h-1 w-full rounded bg-white/20" />
          <div className="h-1 w-5/6 rounded bg-white/15" />
        </div>
      )}

      <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
        {cfg.lines.map((l) => (
          <span key={l} className="truncate">
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ResourcesView({
  resources,
  agentSkills,
  prompts,
  isMemberPro,
  isAdminUnlocked,
  purchasedItemIds,
  onOpenCheckout,
  onDownloadResource,
  onDownloadSkill,
  onGoToForum,
  onRecordPromptView,
}: ResourcesViewProps) {
  const [activeSection, setActiveSection] = useState<ResourceTab>('prompts');
  const [promptCategory, setPromptCategory] = useState<'Todos' | PromptCategory>('Todos');
  const [promptSearch, setPromptSearch] = useState('');
  const [selectedPrompt, setSelectedPrompt] = useState<PromptAlbumItem | null>(null);
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const [skillFilter, setSkillFilter] = useState<'Todas' | AgentSkillAccess>('Todas');
  const [previewSkill, setPreviewSkill] = useState<AgentSkillItem | null>(null);
  const [copiedSkillId, setCopiedSkillId] = useState<string | null>(null);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const hasMemberKitAccess = isMemberPro || isAdminUnlocked;

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!previewSkill && !selectedPrompt) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewSkill(null);
        setSelectedPrompt(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [previewSkill, selectedPrompt]);

  const publishedPrompts = prompts.filter((p) => p.published);
  const filteredPrompts = publishedPrompts.filter((p) => {
    const matchesCat = promptCategory === 'Todos' || p.category === promptCategory;
    const q = promptSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.modelTarget.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const publishedSkills = agentSkills.filter((s) => s.published);
  const filteredSkills =
    skillFilter === 'Todas'
      ? publishedSkills
      : publishedSkills.filter((s) => s.accessType === skillFilter);

  const showToast = (msg: string) => {
    setDownloadToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setDownloadToast(null);
    }, 3200);
  };

  const isSkillUnlocked = (skill: AgentSkillItem): boolean => {
    if (skill.accessType === 'Gratis') return true;
    if (purchasedItemIds.includes(skill.id)) return true;
    if (skill.accessType === 'Recompensa Miembros' && hasMemberKitAccess) return true;
    return false;
  };

  const handleResourceAction = (res: DownloadableResource) => {
    const canDownload = res.isFreeLeadMagnet || hasMemberKitAccess || purchasedItemIds.includes(res.id);
    if (!canDownload) {
      playTap();
      onOpenCheckout(res.title, res.priceUsd, 'Curso / Recurso', res.id);
      return;
    }
    playUnlock();
    triggerFileDownload(res.fileName, res.fileContent);
    onDownloadResource(res.id);
    showToast(`Descargado: ${res.fileName}`);
  };

  const handleSkillAction = (skill: AgentSkillItem) => {
    if (!isSkillUnlocked(skill)) {
      playTap();
      onOpenCheckout(`Skill Agente IA: ${skill.name}`, skill.priceUsd, 'Curso / Recurso', skill.id);
      return;
    }
    playUnlock();
    triggerFileDownload(skill.fileName, skill.skillMarkdown, 'text/markdown;charset=utf-8');
    onDownloadSkill(skill.id);
    showToast(`Skill descargada: ${skill.fileName}`);
  };

  const handleCopySkill = async (skill: AgentSkillItem) => {
    if (!isSkillUnlocked(skill) || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(skill.skillMarkdown);
      playUnlock();
      setCopiedSkillId(skill.id);
      window.setTimeout(() => setCopiedSkillId(null), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleCopyPrompt = async (prompt: PromptAlbumItem) => {
    if (!hasMemberKitAccess || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(prompt.promptText);
      playUnlock();
      setCopiedPromptId(prompt.id);
      onRecordPromptView?.();
      window.setTimeout(() => setCopiedPromptId(null), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 py-5 sm:py-10 pb-24 md:pb-20 space-y-8 sm:space-y-12">
      {/* Page Header + Segmented Section Tabs */}
      <section className="astro-glass-elevated border border-white/12 rounded-2xl p-4 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[#00F0FF] inline-flex items-center gap-1.5">
              <FolderKanban className="w-3.5 h-3.5" />
              Bóveda de Recursos · {publishedPrompts.length} prompts · {resources.length} plantillas · {publishedSkills.length} skills
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
              Álbum de Prompts, Plantillas y Skills para tus Agentes
            </h1>
            <p className="text-[13px] sm:text-base text-slate-300 leading-relaxed">
              Explora prompts curados con vista previa para imágenes, video, webs y diapositivas, además de flujos JSON y módulos <code className="font-mono text-[#00F0FF]">SKILL.md</code>.
            </p>
          </div>

          {downloadToast && (
            <div className="text-xs font-medium text-emerald-300 bg-emerald-500/12 border border-emerald-400/35 px-3.5 py-2 rounded-xl self-start lg:self-auto">
              {downloadToast}
            </div>
          )}
        </div>

        {/* Single-line Horizontal Scrollable Section Tabs */}
        <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 bg-[#050510]/70 border border-white/10 rounded-xl overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'prompts', label: `Prompt Album (${publishedPrompts.length})` },
                { id: 'skills', label: `Skills IA (${publishedSkills.length})` },
                { id: 'templates', label: `Plantillas JSON/TSX (${resources.length})` },
                { id: 'all', label: 'Ver Todo' },
              ] as const
            ).map((tab) => {
              const active = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playSwitch();
                    setActiveSection(tab.id);
                  }}
                  className={`relative px-3.5 py-2 min-h-[36px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-[#050510]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="resources-section-tab"
                      transition={{ duration: 0.24, ease: SMOOTH_EASE }}
                      className="absolute inset-0 bg-[#00F0FF] rounded-lg shadow-[0_0_14px_rgba(0,240,255,0.35)] -z-10"
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>

          {!hasMemberKitAccess && (
            <button
              type="button"
              onClick={() =>
                onOpenCheckout(
                  'Membresía AstroLab Pro (Mensual)',
                  MEMBERSHIP_MONTHLY_USD,
                  'Suscripción Pro'
                )
              }
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00F0FF] hover:text-white transition-colors self-start sm:self-auto shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Desbloquear Prompt Album (${MEMBERSHIP_MONTHLY_USD}/mes)
            </button>
          )}
        </div>
      </section>

      {/* SECTION 1: PROMPT ALBUM (EXCLUSIVO PARA MIEMBROS) */}
      {(activeSection === 'prompts' || activeSection === 'all') && (
        <section className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-4">
            <div className="space-y-1">
              <p className="text-[11px] font-mono text-[#00F0FF] inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Prompt Album · Herramienta de Estudio para Miembros
              </p>
              <h2 className="font-display text-xl sm:text-3xl font-bold text-white">
                Biblioteca Estructurada de Prompts con Previews
              </h2>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={promptSearch}
                onChange={(e) => setPromptSearch(e.target.value)}
                placeholder="Buscar prompt, modelo o uso..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#06091A] border border-white/15 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
              />
            </div>
          </div>

          {/* Prompt Category Scroller */}
          <div className="flex items-center gap-1.5 p-1 bg-[#050510]/70 border border-white/10 rounded-xl overflow-x-auto no-scrollbar">
            {PROMPT_CATEGORIES.map((cat) => {
              const active = promptCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playSwitch();
                    setPromptCategory(cat);
                  }}
                  className={`relative px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-[#050510]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="prompt-cat-pill"
                      transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                      className="absolute inset-0 bg-[#00F0FF] rounded-lg -z-10"
                    />
                  )}
                  {cat}
                </button>
              );
            })}
          </div>

          {filteredPrompts.length === 0 ? (
            <div className="astro-glass border border-white/10 rounded-2xl p-8 text-center text-sm text-slate-400">
              No hay prompts que coincidan con tu búsqueda actual.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {filteredPrompts.map((item) => (
                <article
                  key={item.id}
                  className="group astro-glass astro-card-foil border border-white/10 rounded-2xl flex flex-col justify-between"
                >
                  <div>
                    <PromptVisualPreview
                      item={item}
                      broken={Boolean(brokenImages[item.id])}
                      onImageError={() =>
                        setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                    />

                    <div className="p-4 sm:p-5 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                        <span className="text-[#00F0FF] font-semibold">{item.category}</span>
                        <span>{item.variables.length} variable{item.variables.length === 1 ? '' : 's'}</span>
                      </div>

                      <h3 className="font-display text-base sm:text-lg font-bold text-white leading-snug group-hover:text-[#00F0FF] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 sm:px-5 py-3 border-t border-white/10 flex items-center justify-between gap-3 bg-[#070B19]/55">
                    <span className="text-[11px] font-mono text-slate-400 truncate">
                      {hasMemberKitAccess ? 'Listo para copiar' : 'Exclusivo miembros'}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        setSelectedPrompt(item);
                        onRecordPromptView?.();
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] text-xs font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 ${
                        hasMemberKitAccess
                          ? 'bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] text-[#050510] hover:brightness-110'
                          : 'astro-btn-tactile text-white border border-white/15'
                      }`}
                    >
                      {hasMemberKitAccess ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          Abrir Prompt
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5 text-[#00F0FF]" />
                          Ver Preview
                        </>
                      )}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SECTION 2: AGENT SKILLS VAULT */}
      {(activeSection === 'skills' || activeSection === 'all') && (
        <section className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-4">
            <div className="space-y-1 max-w-2xl">
              <p className="text-[11px] font-mono text-[#FF007A]">Skills para Agentes IA</p>
              <h2 className="font-display text-xl sm:text-3xl font-bold text-white">
                Módulos SKILL.md listos para instalar en tu agente
              </h2>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-[#050510]/70 border border-white/10 rounded-xl overflow-x-auto no-scrollbar self-start lg:self-auto max-w-full">
              {(['Todas', 'Gratis', 'Recompensa Miembros', 'Venta Directa'] as const).map((filter) => {
                const active = skillFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => {
                      playSwitch();
                      setSkillFilter(filter);
                    }}
                    className={`relative px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      active ? 'text-[#050510]' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="resources-skill-filter"
                        transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                        className="absolute inset-0 bg-[#00F0FF] rounded-lg -z-10"
                      />
                    )}
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
            {filteredSkills.map((skill) => {
              const unlocked = isSkillUnlocked(skill);
              return (
                <article
                  key={skill.id}
                  className="astro-glass astro-card-foil border border-white/10 rounded-2xl p-4 sm:p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                      <span
                        className={`font-semibold ${
                          skill.accessType === 'Gratis'
                            ? 'text-emerald-400'
                            : skill.accessType === 'Recompensa Miembros'
                            ? 'text-[#00F0FF]'
                            : 'text-[#FF007A]'
                        }`}
                      >
                        {skill.accessType}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{skill.compatibleWith}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{skill.downloads} inst.</span>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/30 flex items-center justify-center shrink-0 mt-0.5">
                        <Bot className="w-4 h-4 text-[#00F0FF]" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                          {skill.name}
                        </h3>
                        <p className="text-[11px] font-mono text-slate-400 mt-0.5 truncate">
                          {skill.fileName}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{skill.description}</p>
                    {skill.rewardNote && (
                      <p className="text-[11px] text-[#00F0FF]/90 font-medium">{skill.rewardNote}</p>
                    )}
                  </div>

                  <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="text-sm sm:text-base font-display font-bold text-white tabular-nums">
                      {skill.accessType === 'Gratis'
                        ? 'Gratis'
                        : skill.accessType === 'Recompensa Miembros' && hasMemberKitAccess
                        ? 'Desbloqueada ($0)'
                        : `$${skill.priceUsd} USD`}
                    </span>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewSkill(skill)}
                        className="astro-btn-tactile inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-semibold text-slate-100 border border-white/15 rounded-xl whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#00F0FF]" />
                        Ver .md
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSkillAction(skill)}
                        className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
                          unlocked
                            ? 'bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] text-[#050510] hover:brightness-110'
                            : 'astro-btn-tactile text-white border border-white/15'
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <Download className="w-3.5 h-3.5" />
                            Descargar
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            ${skill.priceUsd}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 3: TEMPLATES (JSON / TSX / MD) */}
      {(activeSection === 'templates' || activeSection === 'all') && (
        <section className="space-y-5">
          <div className="border-b border-white/10 pb-4">
            <p className="text-[11px] font-mono text-[#00F0FF] inline-flex items-center gap-1.5">
              <FileCode2 className="w-3.5 h-3.5" />
              Archivos Reutilizables
            </p>
            <h2 className="font-display text-xl sm:text-3xl font-bold text-white mt-1">
              Flujos n8n en JSON, componentes React y guías prácticas
            </h2>
          </div>

          <div className="astro-glass border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
            {resources.map((res) => {
              const unlocked =
                res.isFreeLeadMagnet || hasMemberKitAccess || purchasedItemIds.includes(res.id);
              return (
                <div
                  key={res.id}
                  className="p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-3.5 hover:bg-white/[0.025] transition-colors"
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                      <span className="font-mono font-semibold text-[#00F0FF]">{res.format}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono break-all">{res.fileName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{res.downloads} descargas</span>
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-semibold text-white">
                      {res.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{res.description}</p>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-white/10">
                    <span className="text-sm font-display font-bold text-white tabular-nums">
                      {res.isFreeLeadMagnet ? 'Gratis' : `$${res.priceUsd} USD`}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleResourceAction(res)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 ${
                        unlocked
                          ? 'bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] text-[#050510] hover:brightness-110'
                          : 'astro-btn-tactile text-white border border-white/15'
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          Descargar
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          Desbloquear (${res.priceUsd})
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="astro-glass border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-slate-300">
              ¿Aportaste un workflow o solución en el Foro? Gana acceso extra a skills y recursos de recompensa.
            </p>
            <button
              type="button"
              onClick={onGoToForum}
              className="astro-btn-tactile px-4 py-2 min-h-[38px] text-xs font-semibold text-[#00F0FF] border border-[#00F0FF]/35 rounded-xl whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              Ir al Foro →
            </button>
          </div>
        </section>
      )}

      {/* PROMPT ALBUM INSPECTOR MODAL */}
      <AnimatePresence>
        {selectedPrompt && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="prompt-modal-title"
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
              transition={{ duration: 0.25, ease: SMOOTH_EASE }}
              className="astro-glass-elevated border border-white/15 rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
            >
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-[#00F0FF]">
                    {selectedPrompt.category} · {selectedPrompt.modelTarget}
                  </p>
                  <h2 id="prompt-modal-title" className="font-display text-base sm:text-lg font-bold text-white truncate">
                    {selectedPrompt.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPrompt(null)}
                  aria-label="Cerrar detalle del prompt"
                  className="p-2 text-slate-400 hover:text-white rounded-lg shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-4">
                {selectedPrompt.previewImageUrl && (
                  <div className="aspect-[16/9] rounded-xl overflow-hidden border border-white/12 bg-[#050510]">
                    <img
                      src={selectedPrompt.previewImageUrl}
                      alt={selectedPrompt.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {selectedPrompt.summary}
                </p>

                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-white">Variables a personalizar:</p>
                  <p className="font-mono text-[#00F0FF]">
                    {selectedPrompt.variables.join(' · ')}
                  </p>
                </div>

                {hasMemberKitAccess ? (
                  <div className="space-y-3">
                    <div className="p-4 rounded-xl bg-[#050510] border border-white/12 font-mono text-xs text-emerald-300 leading-relaxed whitespace-pre-wrap">
                      {selectedPrompt.promptText}
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300">
                      <span className="font-semibold text-white">Nota práctica: </span>
                      {selectedPrompt.usageTips}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#050510]/85 border border-white/10 space-y-3">
                    <p className="text-xs font-mono text-slate-400">
                      Vista parcial del Prompt (Kit Exclusivo Miembros):
                    </p>
                    <p className="font-mono text-xs text-slate-300 whitespace-pre-wrap">
                      {selectedPrompt.promptText.slice(0, 125)}... [Contenido completo y notas técnicas desbloqueados con tu membresía]
                    </p>
                  </div>
                )}
              </div>

              <div className="px-5 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#0B0F22]/90">
                <span className="text-[11px] font-mono text-slate-400">
                  Actualizado · {selectedPrompt.createdAt}
                </span>
                <div className="flex items-center gap-2">
                  {hasMemberKitAccess ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(selectedPrompt)}
                        className="astro-btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-white border border-white/15 rounded-xl"
                      >
                        <Copy className="w-3.5 h-3.5 text-[#00F0FF]" />
                        {copiedPromptId === selectedPrompt.id ? 'Copiado' : 'Copiar Prompt'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          triggerFileDownload(
                            `${selectedPrompt.id}.txt`,
                            `${selectedPrompt.title}\nModelo: ${selectedPrompt.modelTarget}\n\n${selectedPrompt.promptText}\n\nNotas:\n${selectedPrompt.usageTips}`,
                            'text/plain;charset=utf-8'
                          );
                          showToast('Prompt guardado como .txt');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] rounded-xl"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Guardar .txt
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPrompt(null);
                        onOpenCheckout(
                          'Membresía AstroLab Pro (Mensual)',
                          MEMBERSHIP_MONTHLY_USD,
                          'Suscripción Pro'
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] rounded-xl"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Desbloquear Kit (${MEMBERSHIP_MONTHLY_USD}/mes)
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SKILL.MD PREVIEW MODAL */}
      <AnimatePresence>
        {previewSkill && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="skill-preview-title"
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
              transition={{ duration: 0.25, ease: SMOOTH_EASE }}
              className="astro-glass-elevated border border-white/15 rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
            >
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-[#00F0FF]">
                    {previewSkill.accessType} · {previewSkill.compatibleWith}
                  </p>
                  <h2 id="skill-preview-title" className="font-display text-base sm:text-lg font-bold text-white truncate">
                    {previewSkill.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewSkill(null)}
                  aria-label="Cerrar vista previa de skill"
                  className="p-2 text-slate-400 hover:text-white rounded-lg shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-4">
                <p className="text-xs sm:text-sm text-slate-300">{previewSkill.description}</p>
                {isSkillUnlocked(previewSkill) ? (
                  <pre className="p-4 rounded-xl bg-[#050510] border border-white/10 font-mono text-xs text-emerald-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                    {previewSkill.skillMarkdown}
                  </pre>
                ) : (
                  <div className="p-4 rounded-xl bg-[#050510]/80 border border-white/10 space-y-3">
                    <p className="text-xs font-mono text-slate-400">
                      Vista parcial ({previewSkill.fileName}):
                    </p>
                    <pre className="font-mono text-xs text-slate-300 whitespace-pre-wrap">
                      {previewSkill.skillMarkdown.split('\n').slice(0, 6).join('\n')}
                      {'\n\n... [Contenido completo disponible al desbloquear]'}
                    </pre>
                  </div>
                )}
              </div>

              <div className="px-5 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#0B0F22]/90">
                <span className="text-[11px] font-mono text-slate-400">{previewSkill.fileName}</span>
                <div className="flex items-center gap-2">
                  {isSkillUnlocked(previewSkill) && (
                    <button
                      type="button"
                      onClick={() => handleCopySkill(previewSkill)}
                      className="astro-btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-slate-100 border border-white/15 rounded-xl"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#00F0FF]" />
                      {copiedSkillId === previewSkill.id ? 'Copiado' : 'Copiar Markdown'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const target = previewSkill;
                      setPreviewSkill(null);
                      handleSkillAction(target);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-xl"
                  >
                    {isSkillUnlocked(previewSkill) ? (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        Descargar Archivo
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        Desbloquear (${previewSkill.priceUsd} USD)
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
