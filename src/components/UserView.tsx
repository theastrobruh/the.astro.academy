import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  FolderKanban,
  Github,
  ImagePlus,
  Lock,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  User,
  UserCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useRef, useState } from 'react';
import {
  ACHIEVEMENTS,
  FORUM_USERBARS,
  MEMBERSHIP_MONTHLY_USD,
  POSTBIT_BANNERS,
  PROFILE_ACCENT_STYLES,
} from '../data/academyData';
import {
  AchievementId,
  AgentSkillAccess,
  AgentSkillItem,
  CourseItem,
  DownloadableResource,
  ExecutionMilestone,
  ForumMemberProfile,
  PaymentGatewayConfig,
  PaymentGatewayId,
  PromptAlbumItem,
  SalesTransaction,
  UserbarId,
  ViewMode,
} from '../types/academy';
import { processSafeImageUpload } from '../utils/safeImageUpload';
import { clampText, sanitizeDataImageUrl, sanitizeExternalUrl } from '../utils/sanitize';
import { playSoftError, playSwitch, playTap, playUnlock } from '../utils/soundFx';
import { AdminView } from './AdminView';

interface UserViewProps {
  memberProfile: ForumMemberProfile;
  onUpdateProfile: (profile: ForumMemberProfile) => void;
  unlockedAchievements: AchievementId[];
  isMemberPro: boolean;
  isAdminUnlocked: boolean;
  onRequestAdminUnlock: () => void;
  onLockAdmin: () => void;
  onOpenSubscribe: () => void;
  onNavigate: (view: ViewMode) => void;
  courses: CourseItem[];
  resources: DownloadableResource[];
  agentSkills: AgentSkillItem[];
  prompts: PromptAlbumItem[];
  purchasedItemIds: string[];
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
}

type UserTab = 'profile' | 'achievements' | 'kit' | 'admin';
const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function getInitials(name: string) {
  return (
    name
      .replace(/\(.*\)/, '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'US'
  );
}

export function UserView({
  memberProfile,
  onUpdateProfile,
  unlockedAchievements,
  isMemberPro,
  isAdminUnlocked,
  onRequestAdminUnlock,
  onLockAdmin,
  onOpenSubscribe,
  onNavigate,
  courses,
  resources,
  agentSkills,
  prompts,
  purchasedItemIds,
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
}: UserViewProps) {
  const [activeTab, setActiveTab] = useState<UserTab>(isAdminUnlocked ? 'admin' : 'profile');
  const [draft, setDraft] = useState<ForumMemberProfile>(memberProfile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(
    null
  );
  const [isUploading, setIsUploading] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const bannerInputRef = useRef<HTMLInputElement | null>(null);

  const canUseMemberCosmetics = isMemberPro || isAdminUnlocked;

  const handleToggleUserbar = (barId: UserbarId) => {
    setDraft((prev) => {
      const exists = prev.userbars.includes(barId);
      if (exists) {
        return { ...prev, userbars: prev.userbars.filter((b) => b !== barId) };
      }
      if (prev.userbars.length >= 3) {
        return { ...prev, userbars: [...prev.userbars.slice(1), barId] };
      }
      return { ...prev, userbars: [...prev.userbars, barId] };
    });
  };

  const handleMediaUpload = async (
    file: File | undefined,
    kind: 'avatar' | 'banner'
  ) => {
    if (!file || !canUseMemberCosmetics) return;
    setIsUploading(true);
    setUploadStatus(null);
    const result = await processSafeImageUpload(file, kind);
    setIsUploading(false);

    if (!result.ok) {
      playSoftError();
      setUploadStatus({ kind: 'error', text: result.error });
      return;
    }

    playUnlock();
    setDraft((prev) => {
      const updated: ForumMemberProfile = {
        ...prev,
        avatarDataUrl: kind === 'avatar' ? result.dataUrl : prev.avatarDataUrl,
        customBannerDataUrl: kind === 'banner' ? result.dataUrl : prev.customBannerDataUrl,
      };
      onUpdateProfile({ ...updated, accountCreated: true });
      return updated;
    });

    setUploadStatus({
      kind: 'ok',
      text: `${kind === 'avatar' ? 'Avatar' : 'Banner'} cargado (${result.format} · ${result.sizeKb} KB).`,
    });
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    playUnlock();
    const cleaned: ForumMemberProfile = {
      displayName: clampText(draft.displayName, 50) || 'Miembro AstroLab',
      email: clampText(draft.email, 120) || undefined,
      accountCreated: true,
      customTitle: clampText(draft.customTitle, 70) || 'Estudiante · Builder',
      bio: clampText(draft.bio, 180) || undefined,
      bannerId: draft.bannerId,
      accentColor: draft.accentColor ?? 'cyan',
      animatedGlow: canUseMemberCosmetics ? Boolean(draft.animatedGlow) : false,
      avatarDataUrl: canUseMemberCosmetics
        ? sanitizeDataImageUrl(draft.avatarDataUrl) ?? undefined
        : undefined,
      customBannerDataUrl: canUseMemberCosmetics
        ? sanitizeDataImageUrl(draft.customBannerDataUrl) ?? undefined
        : undefined,
      userbars: draft.userbars,
      signature: clampText(draft.signature, 160),
      signatureLink: sanitizeExternalUrl(draft.signatureLink) ?? undefined,
    };
    onUpdateProfile(cleaned);
    setDraft(cleaned);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleSelectTab = (tab: UserTab) => {
    playSwitch();
    if (tab === 'admin' && !isAdminUnlocked) {
      onRequestAdminUnlock();
    }
    setActiveTab(tab);
  };

  const selectedBanner =
    POSTBIT_BANNERS.find((b) => b.id === draft.bannerId) ?? POSTBIT_BANNERS[0];
  const selectedAccent =
    PROFILE_ACCENT_STYLES.find((a) => a.id === (draft.accentColor ?? 'cyan')) ??
    PROFILE_ACCENT_STYLES[0];
  const headerAccentHex =
    PROFILE_ACCENT_STYLES.find((a) => a.id === (memberProfile.accentColor ?? 'cyan'))?.hex ??
    '#00F0FF';

  const unlockedCoursesCount = isMemberPro
    ? courses.filter((c) => c.published).length
    : purchasedItemIds.filter((id) => courses.some((c) => c.id === id)).length;

  const unlockedAchievementObjects = ACHIEVEMENTS.filter((a) =>
    unlockedAchievements.includes(a.id)
  );
  const totalAchievementPoints = unlockedAchievementObjects.reduce(
    (sum, item) => sum + item.points,
    0
  );

  return (
    <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 py-5 sm:py-10 pb-24 md:pb-20 space-y-6 sm:space-y-8">
      {/* User Identity Header */}
      <section className="astro-glass-elevated border border-white/12 rounded-2xl p-4 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div
              style={{
                borderColor: `${headerAccentHex}88`,
                boxShadow: memberProfile.animatedGlow
                  ? `0 0 20px -4px ${headerAccentHex}66`
                  : undefined,
              }}
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[#00F0FF]/25 to-[#FF007A]/20 border overflow-hidden flex items-center justify-center font-display text-base sm:text-lg font-bold text-white shrink-0"
            >
              {memberProfile.avatarDataUrl ? (
                <img
                  src={memberProfile.avatarDataUrl}
                  alt={memberProfile.displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                getInitials(memberProfile.displayName)
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-mono text-[#00F0FF] flex flex-wrap items-center gap-1.5">
                {memberProfile.accountCreated ? (
                  <span className="inline-flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5" />
                    Cuenta Registrada
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    Crea tu Usuario sin costo
                  </span>
                )}
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className={isMemberPro ? 'text-emerald-400' : 'text-slate-400'}>
                  {isMemberPro ? 'Miembro Pro Activo' : 'Plan Gratis'}
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="text-amber-300 tabular-nums">
                  {unlockedAchievements.length}/{ACHIEVEMENTS.length} Logros ({totalAchievementPoints} pts)
                </span>
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-white truncate">
                {memberProfile.displayName}
              </h1>
              <p style={{ color: headerAccentHex }} className="text-xs truncate">
                {memberProfile.customTitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="https://github.com/theastrobruh"
              target="_blank"
              rel="noopener noreferrer"
              className="astro-btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-white border border-white/15 rounded-xl"
            >
              <Github className="w-3.5 h-3.5 text-[#00F0FF]" />
              GitHub Oficial
            </a>

            {!isMemberPro && (
              <button
                type="button"
                onClick={onOpenSubscribe}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-medium text-[#00F0FF] bg-[#00F0FF]/10 border border-[#00F0FF]/35 hover:bg-[#00F0FF]/18 rounded-xl transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Activar Membresía (${MEMBERSHIP_MONTHLY_USD}/m)
              </button>
            )}
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <div className="pt-3 border-t border-white/10">
          <div className="flex items-center gap-1.5 p-1 bg-[#050510]/70 border border-white/10 rounded-xl overflow-x-auto no-scrollbar">
            {[
              { id: 'profile', label: 'Mi Perfil & Estudio', icon: User },
              {
                id: 'achievements',
                label: `Logros (${unlockedAchievements.length}/${ACHIEVEMENTS.length})`,
                icon: Trophy,
              },
              { id: 'kit', label: 'Mi Kit & Accesos', icon: FolderKanban },
              {
                id: 'admin',
                label: isAdminUnlocked ? 'Panel Admin (Abierto)' : 'Panel Admin',
                icon: isAdminUnlocked ? ShieldCheck : Lock,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id as UserTab)}
                  className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-[#050510]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="user-hub-tab"
                      transition={{ duration: 0.24, ease: SMOOTH_EASE }}
                      className="absolute inset-0 bg-[#00F0FF] rounded-lg -z-10"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* TAB 1: PROFILE + MEMBER-LOCKED COSMETIC STUDIO */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveAccount}
          className="astro-glass border border-white/12 rounded-2xl p-4 sm:p-7 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                Personaliza tu Usuario en the.astro.academy
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Crea tu perfil gratuito con banner, firma y userbars. Los miembros desbloquean subida de avatar/banner propios (imagen o GIF) y auras VIP.
              </p>
            </div>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/12 border border-emerald-400/35 px-3 py-1.5 rounded-lg self-start sm:self-auto">
                <Check className="w-3.5 h-3.5" />
                Usuario guardado
              </span>
            )}
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-5">
              {/* Basic Free Fields */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="u-name" className="block text-xs font-medium text-slate-300 mb-1">
                    Nombre o Handle
                  </label>
                  <input
                    id="u-name"
                    type="text"
                    required
                    maxLength={50}
                    value={draft.displayName}
                    onChange={(e) => setDraft((p) => ({ ...p, displayName: e.target.value }))}
                    placeholder="Ej. AlexDev_MX"
                    className="w-full px-3.5 py-2 text-sm bg-[#050510]/85 border border-white/15 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
                  />
                </div>
                <div>
                  <label htmlFor="u-email" className="block text-xs font-medium text-slate-300 mb-1">
                    Correo (opcional)
                  </label>
                  <input
                    id="u-email"
                    type="email"
                    maxLength={120}
                    value={draft.email ?? ''}
                    onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
                    placeholder="tu@correo.com"
                    className="w-full px-3.5 py-2 text-sm bg-[#050510]/85 border border-white/15 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="u-title" className="block text-xs font-medium text-slate-300 mb-1">
                    Rol o Especialidad
                  </label>
                  <input
                    id="u-title"
                    type="text"
                    maxLength={70}
                    value={draft.customTitle}
                    onChange={(e) => setDraft((p) => ({ ...p, customTitle: e.target.value }))}
                    placeholder="Ej. Prompts · Nano Banana · Claude"
                    className="w-full px-3.5 py-2 text-sm bg-[#050510]/85 border border-white/15 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
                  />
                </div>
                <div>
                  <label htmlFor="u-link" className="block text-xs font-medium text-slate-300 mb-1">
                    Enlace GitHub / Portafolio (https://)
                  </label>
                  <input
                    id="u-link"
                    type="url"
                    maxLength={300}
                    value={draft.signatureLink ?? ''}
                    onChange={(e) => setDraft((p) => ({ ...p, signatureLink: e.target.value }))}
                    placeholder="https://github.com/tuusuario"
                    className="w-full px-3.5 py-2 text-sm font-mono bg-[#050510]/85 border border-white/15 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="u-bio" className="block text-xs font-medium text-slate-300 mb-1">
                    Bio / En qué trabajas hoy
                  </label>
                  <input
                    id="u-bio"
                    type="text"
                    maxLength={180}
                    value={draft.bio ?? ''}
                    onChange={(e) => setDraft((p) => ({ ...p, bio: e.target.value }))}
                    placeholder="Ej. Automatizo contenido con Gemini y Higgsfield..."
                    className="w-full px-3.5 py-2 text-sm bg-[#050510]/85 border border-white/15 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
                  />
                </div>
                <div>
                  <label htmlFor="u-sig" className="block text-xs font-medium text-slate-300 mb-1">
                    Firma del Foro
                  </label>
                  <input
                    id="u-sig"
                    type="text"
                    maxLength={160}
                    value={draft.signature}
                    onChange={(e) => setDraft((p) => ({ ...p, signature: e.target.value }))}
                    placeholder="Tu lema o stack actual..."
                    className="w-full px-3.5 py-2 text-sm bg-[#050510]/85 border border-white/15 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
                  />
                </div>
              </div>

              {/* Preset Banners (Free) */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-300">Banner Base del Perfil</p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {POSTBIT_BANNERS.map((b) => {
                    const active = draft.bannerId === b.id && !draft.customBannerDataUrl;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          playTap();
                          setDraft((p) => ({
                            ...p,
                            bannerId: b.id,
                            customBannerDataUrl: undefined,
                          }));
                        }}
                        className={`rounded-xl overflow-hidden border text-left transition-all ${
                          active
                            ? 'border-[#00F0FF] ring-1 ring-[#00F0FF]'
                            : 'border-white/12 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <div style={{ background: b.cssBackground }} className="h-7 w-full" />
                        <p className="px-2 py-1 text-[11px] text-white bg-[#050510] truncate">
                          {b.name}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent Color Picker (2 free, 3 VIP member-only) */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-300">
                  Color de Identidad (3 tonos exclusivos para miembros)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {PROFILE_ACCENT_STYLES.map((acc) => {
                    const locked = acc.membersOnly && !canUseMemberCosmetics;
                    const active = (draft.accentColor ?? 'cyan') === acc.id;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        disabled={locked}
                        onClick={() => {
                          playTap();
                          setDraft((p) => ({ ...p, accentColor: acc.id }));
                        }}
                        className={`px-2.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                          locked
                            ? 'border-white/10 bg-[#050510]/40 opacity-55 cursor-not-allowed'
                            : active
                            ? 'border-[#00F0FF] bg-white/10'
                            : 'border-white/12 bg-[#050510]/60 hover:border-white/25'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 min-w-0">
                          <span
                            style={{ backgroundColor: acc.hex }}
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                          />
                          <span className="text-[11px] text-white truncate">{acc.label}</span>
                        </span>
                        {locked && <Lock className="w-3 h-3 text-slate-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Userbars */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-300">Insignias / Userbars (hasta 3)</p>
                <div className="grid sm:grid-cols-3 gap-2">
                  {FORUM_USERBARS.map((bar) => {
                    const equipped = draft.userbars.includes(bar.id);
                    return (
                      <button
                        key={bar.id}
                        type="button"
                        onClick={() => {
                          playTap();
                          handleToggleUserbar(bar.id);
                        }}
                        className={`p-2 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                          equipped
                            ? 'border-[#00F0FF] bg-[#00F0FF]/10'
                            : 'border-white/10 bg-[#050510]/60 hover:border-white/25'
                        }`}
                      >
                        <span
                          style={{
                            background: bar.gradient,
                            borderLeft: `3px solid ${bar.accentColor}`,
                          }}
                          className="px-2 py-1 text-[10px] font-mono font-bold text-white tracking-wider truncate rounded-sm"
                        >
                          {bar.label}
                        </span>
                        {equipped && <Check className="w-3.5 h-3.5 text-[#00F0FF] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* MEMBER-ONLY STUDIO: SAFE CUSTOM IMAGE / GIF UPLOADS + AURA */}
              <div className="rounded-2xl border border-[#00F0FF]/30 bg-[#050817]/85 p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="text-xs font-mono text-[#00F0FF] inline-flex items-center gap-1.5">
                      {canUseMemberCosmetics ? (
                        <Sparkles className="w-3.5 h-3.5" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-[#FF007A]" />
                      )}
                      Estudio Exclusivo Miembros · Imágenes y GIFs Propios
                    </p>
                    <p className="text-xs text-slate-400">
                      Formatos seguros: PNG, JPG, WebP o GIF animado (máx. 350 KB para GIFs, reescalado automático para proteger el rendimiento).
                    </p>
                  </div>

                  {!canUseMemberCosmetics && (
                    <button
                      type="button"
                      onClick={onOpenSubscribe}
                      className="text-xs font-semibold text-[#00F0FF] hover:text-white transition-colors whitespace-nowrap self-start sm:self-auto"
                    >
                      Desbloquear (${MEMBERSHIP_MONTHLY_USD}/m) →
                    </button>
                  )}
                </div>

                {uploadStatus && (
                  <p
                    className={`text-xs px-3 py-2 rounded-lg border ${
                      uploadStatus.kind === 'ok'
                        ? 'text-emerald-300 bg-emerald-500/10 border-emerald-400/30'
                        : 'text-[#FF007A] bg-[#FF007A]/10 border-[#FF007A]/35'
                    }`}
                  >
                    {uploadStatus.text}
                  </p>
                )}

                <div className="grid sm:grid-cols-2 gap-3">
                  {/* Avatar Upload */}
                  <div className="rounded-xl border border-white/10 bg-[#080C1F] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">Avatar Personalizado</span>
                      {draft.avatarDataUrl && canUseMemberCosmetics && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({ ...p, avatarDataUrl: undefined }))
                          }
                          className="text-[11px] text-slate-400 hover:text-[#FF007A] inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Quitar
                        </button>
                      )}
                    </div>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => {
                        void handleMediaUpload(e.target.files?.[0], 'avatar');
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      disabled={!canUseMemberCosmetics || isUploading}
                      onClick={() => avatarInputRef.current?.click()}
                      className={`w-full px-3 py-2 text-xs font-semibold rounded-xl border inline-flex items-center justify-center gap-2 transition-all ${
                        canUseMemberCosmetics
                          ? 'astro-btn-tactile text-white border-white/15'
                          : 'border-white/10 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {canUseMemberCosmetics ? (
                        <>
                          <ImagePlus className="w-3.5 h-3.5 text-[#00F0FF]" />
                          Subir Avatar (IMG / GIF)
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          Solo Miembros
                        </>
                      )}
                    </button>
                  </div>

                  {/* Custom Banner Upload */}
                  <div className="rounded-xl border border-white/10 bg-[#080C1F] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">Banner Propio</span>
                      {draft.customBannerDataUrl && canUseMemberCosmetics && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({ ...p, customBannerDataUrl: undefined }))
                          }
                          className="text-[11px] text-slate-400 hover:text-[#FF007A] inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Quitar
                        </button>
                      )}
                    </div>
                    <input
                      ref={bannerInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => {
                        void handleMediaUpload(e.target.files?.[0], 'banner');
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      disabled={!canUseMemberCosmetics || isUploading}
                      onClick={() => bannerInputRef.current?.click()}
                      className={`w-full px-3 py-2 text-xs font-semibold rounded-xl border inline-flex items-center justify-center gap-2 transition-all ${
                        canUseMemberCosmetics
                          ? 'astro-btn-tactile text-white border-white/15'
                          : 'border-white/10 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {canUseMemberCosmetics ? (
                        <>
                          <ImagePlus className="w-3.5 h-3.5 text-[#FF007A]" />
                          Subir Banner (IMG / GIF)
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          Solo Miembros
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Animated Aura Toggle */}
                <div className="flex items-center justify-between gap-3 pt-1">
                  <div>
                    <p className="text-xs font-medium text-white">Marco con Aura Luminosa en Foro</p>
                    <p className="text-[11px] text-slate-400">
                      Destaca tu avatar y tarjeta de postbit con el acento elegido.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canUseMemberCosmetics}
                    onClick={() => setDraft((p) => ({ ...p, animatedGlow: !p.animatedGlow }))}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                      !canUseMemberCosmetics
                        ? 'border-white/10 text-slate-500 cursor-not-allowed'
                        : draft.animatedGlow
                        ? 'bg-[#00F0FF]/15 border-[#00F0FF] text-[#00F0FF]'
                        : 'border-white/15 text-slate-300 hover:text-white'
                    }`}
                  >
                    {!canUseMemberCosmetics
                      ? 'Bloqueado'
                      : draft.animatedGlow
                      ? 'Aura Activa'
                      : 'Activar Aura'}
                  </button>
                </div>
              </div>
            </div>

            {/* Live Card Preview */}
            <div className="lg:col-span-4 space-y-2.5 lg:sticky lg:top-20">
              <p className="text-[11px] font-mono text-[#00F0FF]">Vista previa de tu tarjeta</p>
              <div
                style={{
                  borderColor: draft.animatedGlow ? `${selectedAccent.hex}77` : undefined,
                  boxShadow: draft.animatedGlow
                    ? `0 0 26px -10px ${selectedAccent.hex}66`
                    : undefined,
                }}
                className="border border-white/15 rounded-2xl overflow-hidden bg-[#080C1F]"
              >
                {draft.customBannerDataUrl ? (
                  <img
                    src={draft.customBannerDataUrl}
                    alt="Banner personalizado"
                    className="h-20 w-full object-cover"
                  />
                ) : (
                  <div style={{ background: selectedBanner.cssBackground }} className="h-20 w-full" />
                )}

                <div className="p-4 -mt-8 space-y-2.5">
                  <div
                    style={{
                      borderColor: selectedAccent.hex,
                      boxShadow: draft.animatedGlow ? `0 0 14px -2px ${selectedAccent.hex}` : undefined,
                    }}
                    className="w-13 h-13 rounded-xl border-2 bg-[#050510] overflow-hidden flex items-center justify-center font-display text-sm font-bold text-white"
                  >
                    {draft.avatarDataUrl ? (
                      <img
                        src={draft.avatarDataUrl}
                        alt={draft.displayName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      getInitials(draft.displayName)
                    )}
                  </div>

                  <div>
                    <p className="font-display font-bold text-white text-sm">{draft.displayName}</p>
                    <p style={{ color: selectedAccent.hex }} className="text-xs font-medium">
                      {draft.customTitle}
                    </p>
                    {draft.bio && (
                      <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{draft.bio}</p>
                    )}
                  </div>

                  <div className="space-y-1 pt-1">
                    {draft.userbars.map((uid) => {
                      const def = FORUM_USERBARS.find((u) => u.id === uid);
                      if (!def) return null;
                      return (
                        <div
                          key={uid}
                          style={{
                            background: def.gradient,
                            borderLeft: `3px solid ${def.accentColor}`,
                          }}
                          className="px-2 py-0.5 text-[10px] font-mono font-bold text-white tracking-wider"
                        >
                          {def.label}
                        </div>
                      );
                    })}
                  </div>

                  {unlockedAchievementObjects.length > 0 && (
                    <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-mono text-amber-300 inline-flex items-center gap-1">
                        <Trophy className="w-3 h-3" />
                        {unlockedAchievementObjects.length} logros
                      </span>
                    </div>
                  )}

                  <p className="pt-2 border-t border-white/10 text-[11px] font-mono text-slate-400">
                    {draft.signature}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
            <p className="text-xs text-slate-400">
              Tu usuario y cosméticos se guardan localmente y se reflejan de inmediato en el Foro.
            </p>
            <button
              type="submit"
              className="px-5 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-xl transition-all"
            >
              Guardar Mi Usuario
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: ACHIEVEMENTS SYSTEM */}
      {activeTab === 'achievements' && (
        <section className="space-y-5">
          <div className="astro-glass-elevated border border-white/12 rounded-2xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[11px] font-mono text-amber-300 inline-flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" />
                Progreso de Comunidad · {unlockedAchievements.length} de {ACHIEVEMENTS.length} desbloqueados
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Sistema de Logros AstroLab ({totalAchievementPoints} puntos)
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Desbloquea insignias reales explorando prompts, participando en el Foro con GIFs de reacción y personalizando tu perfil.
              </p>
            </div>

            <div className="w-full sm:w-56 space-y-1.5 shrink-0">
              <div className="flex justify-between text-xs font-mono text-slate-300 tabular-nums">
                <span>Avance</span>
                <span>{Math.round((unlockedAchievements.length / ACHIEVEMENTS.length) * 100)}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  style={{
                    width: `${Math.round((unlockedAchievements.length / ACHIEVEMENTS.length) * 100)}%`,
                  }}
                  className="h-full bg-gradient-to-r from-[#00F0FF] to-amber-300 transition-all duration-500"
                />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = unlockedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                    unlocked
                      ? 'astro-glass-elevated border-amber-300/45 shadow-[0_0_24px_-14px_rgba(251,191,36,0.45)]'
                      : 'astro-glass border-white/10 opacity-75'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className={unlocked ? 'text-amber-300 font-semibold' : 'text-slate-400'}>
                        {ach.tier} · +{ach.points} pts
                      </span>
                      {unlocked ? (
                        <Award className="w-4 h-4 text-amber-300 shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      )}
                    </div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-white">
                      {ach.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{ach.description}</p>
                  </div>

                  <p className="pt-2.5 border-t border-white/10 text-[11px] font-mono text-slate-400">
                    {unlocked ? '✓ Desbloqueado' : `Cómo lograrlo: ${ach.hint}`}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: STUDENT KIT & UNLOCKED ITEMS */}
      {activeTab === 'kit' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          <div className="astro-glass border border-white/12 rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[11px] font-mono text-[#00F0FF] inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Cursos Desbloqueados
              </p>
              <h3 className="font-display text-lg font-bold text-white tabular-nums">
                {unlockedCoursesCount} / {courses.filter((c) => c.published).length} Programas
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                {isMemberPro
                  ? 'Tienes acceso completo a Agentes, Tokens, Prompting, Nano Banana/Flux, Seedance/Veo, Web Apps y Reels.'
                  : 'Activa tu membresía para acceder a todos los cursos, Prompt Album y personalización GIF.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="astro-btn-tactile inline-flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-white border border-white/15 rounded-xl"
            >
              <span>Ir a Mis Cursos</span>
              <ArrowRight className="w-4 h-4 text-[#00F0FF]" />
            </button>
          </div>

          <div className="astro-glass border border-white/12 rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[11px] font-mono text-[#FF007A] inline-flex items-center gap-1.5">
                <FolderKanban className="w-3.5 h-3.5" />
                Prompt Album & Skills IA
              </p>
              <h3 className="font-display text-lg font-bold text-white tabular-nums">
                {prompts.filter((p) => p.published).length} Prompts · {agentSkills.filter((s) => s.published).length} Skills
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                {isMemberPro
                  ? 'Tu Álbum de Prompts y recompensas SKILL.md están habilitados para copiar y descargar.'
                  : 'Explora los previews del Prompt Album y descarga las guías y Skills gratuitas.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('resources')}
              className="astro-btn-tactile inline-flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-white border border-white/15 rounded-xl"
            >
              <span>Abrir Prompt Album</span>
              <ArrowRight className="w-4 h-4 text-[#00F0FF]" />
            </button>
          </div>

          <div className="astro-glass border border-white/12 rounded-2xl p-5 flex flex-col justify-between gap-4 sm:col-span-2 lg:col-span-1">
            <div className="space-y-2">
              <p className="text-[11px] font-mono text-emerald-400">Descargas Libres</p>
              <h3 className="font-display text-lg font-bold text-white tabular-nums">
                {resources.filter((r) => r.isFreeLeadMagnet).length} Recursos Abiertos
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Guía de optimización de tokens, plantilla multi-modelo y Skill Token Budget listos hoy.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('resources')}
              className="astro-btn-tactile inline-flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-white border border-white/15 rounded-xl"
            >
              <span>Descargar Recursos</span>
              <ArrowRight className="w-4 h-4 text-[#00F0FF]" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: EMBEDDED PIN-PROTECTED ADMIN PANEL */}
      {activeTab === 'admin' && (
        <div>
          {!isAdminUnlocked ? (
            <div className="astro-glass-elevated border border-white/15 rounded-2xl p-8 text-center max-w-lg mx-auto space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FF007A]/12 border border-[#FF007A]/35 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5 text-[#FF007A]" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-bold text-white">
                  Área de Administración Protegida
                </h2>
                <p className="text-xs sm:text-sm text-slate-300">
                  Gestiona tu Plan Maestro, cursos, Prompt Album, Skills IA, ventas y pasarelas ingresando tu PIN privado de creador.
                </p>
              </div>
              <button
                type="button"
                onClick={onRequestAdminUnlock}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-xl"
              >
                <ShieldCheck className="w-4 h-4" />
                Desbloquear Panel Admin
              </button>
            </div>
          ) : (
            <AdminView
              courses={courses}
              resources={resources}
              agentSkills={agentSkills}
              prompts={prompts}
              sales={sales}
              gateways={gateways}
              milestones={milestones}
              onToggleMilestone={onToggleMilestone}
              onResetMilestones={onResetMilestones}
              onAddCourse={onAddCourse}
              onToggleCoursePublished={onToggleCoursePublished}
              onUpdateCoursePrice={onUpdateCoursePrice}
              onDeleteCourse={onDeleteCourse}
              onAddResource={onAddResource}
              onAddSkill={onAddSkill}
              onToggleSkillPublished={onToggleSkillPublished}
              onUpdateSkillAccess={onUpdateSkillAccess}
              onUpdateSkillPrice={onUpdateSkillPrice}
              onDeleteSkill={onDeleteSkill}
              onAddPrompt={onAddPrompt}
              onTogglePromptPublished={onTogglePromptPublished}
              onDeletePrompt={onDeletePrompt}
              onToggleGateway={onToggleGateway}
              onToggleGatewayMode={onToggleGatewayMode}
              onSimulateWebhook={onSimulateWebhook}
              onUpdateSaleStatus={onUpdateSaleStatus}
              onLockAdmin={onLockAdmin}
            />
          )}
        </div>
      )}
    </div>
  );
}
