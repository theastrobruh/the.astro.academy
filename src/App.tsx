import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { AdminPinModal } from './components/AdminPinModal';
import { AstroBrandLogo } from './components/AstroBrandLogo';
import { CheckoutModal } from './components/CheckoutModal';
import { CourseDetailModal } from './components/CourseDetailModal';
import { CoursesView } from './components/CoursesView';
import { ForumView } from './components/ForumView';
import { Navbar } from './components/Navbar';
import { ResourcesView } from './components/ResourcesView';
import { StarfieldBackground } from './components/StarfieldBackground';
import { StorefrontView } from './components/StorefrontView';
import { UserView } from './components/UserView';
import {
  ACHIEVEMENTS,
  DEFAULT_MEMBER_PROFILE,
  FORUM_USERBARS,
  INITIAL_AGENT_SKILLS,
  INITIAL_COURSES,
  INITIAL_FORUM_THREADS,
  INITIAL_GATEWAYS,
  INITIAL_MILESTONES,
  INITIAL_PROMPT_ALBUM,
  INITIAL_RESOURCES,
  INITIAL_SALES,
  MEMBERSHIP_MONTHLY_USD,
  POSTBIT_BANNERS,
  PROFILE_ACCENT_STYLES,
} from './data/academyData';
import {
  AchievementId,
  AgentSkillAccess,
  AgentSkillItem,
  CourseItem,
  DownloadableResource,
  ExecutionMilestone,
  ForumCategory,
  ForumMemberProfile,
  ForumReactionGifId,
  ForumThread,
  PaymentGatewayConfig,
  PaymentGatewayId,
  PostbitBannerId,
  ProfileAccentColor,
  PromptAlbumItem,
  SalesTransaction,
  UserbarId,
  ViewMode,
} from './types/academy';
import { clampText, sanitizeDataImageUrl, sanitizeExternalUrl } from './utils/sanitize';
import { playSwitch } from './utils/soundFx';

const STORAGE_KEY = 'astrolab_academy_state_v9';
const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface PersistedState {
  courses: CourseItem[];
  resources: DownloadableResource[];
  agentSkills: AgentSkillItem[];
  prompts: PromptAlbumItem[];
  threads: ForumThread[];
  gateways: PaymentGatewayConfig[];
  sales: SalesTransaction[];
  milestones: ExecutionMilestone[];
  memberProfile: ForumMemberProfile;
  unlockedAchievements: AchievementId[];
  purchasedItemIds: string[];
  isMemberPro: boolean;
}

const VALID_BANNERS = new Set<PostbitBannerId>(POSTBIT_BANNERS.map((b) => b.id));
const VALID_USERBARS = new Set<UserbarId>(FORUM_USERBARS.map((u) => u.id));
const VALID_ACCENTS = new Set<ProfileAccentColor>(PROFILE_ACCENT_STYLES.map((a) => a.id));
const VALID_ACHIEVEMENTS = new Set<AchievementId>(ACHIEVEMENTS.map((a) => a.id));
const INITIAL_COURSE_MAP = new Map(INITIAL_COURSES.map((c) => [c.id, c]));

function syncCoursesWithLatestAssets(courses: CourseItem[]): CourseItem[] {
  const existingIds = new Set(courses.map((c) => c.id));
  const missingDefaults = INITIAL_COURSES.filter((c) => !existingIds.has(c.id));
  const updatedExisting = courses.map((course) => {
    const seed = INITIAL_COURSE_MAP.get(course.id);
    if (seed) {
      return {
        ...course,
        imageUrl: seed.imageUrl,
        category: seed.category,
        featuredKit: seed.featuredKit,
        priceUsd: seed.priceUsd,
        pricingTier: seed.pricingTier ?? 'standard',
        includedInPro: seed.includedInPro,
      };
    }
    return course;
  });
  return [...missingDefaults, ...updatedExisting];
}

function sanitizeMemberProfile(raw: unknown): ForumMemberProfile {
  if (!raw || typeof raw !== 'object') return DEFAULT_MEMBER_PROFILE;
  const obj = raw as Partial<ForumMemberProfile>;
  const bannerId =
    typeof obj.bannerId === 'string' && VALID_BANNERS.has(obj.bannerId as PostbitBannerId)
      ? (obj.bannerId as PostbitBannerId)
      : DEFAULT_MEMBER_PROFILE.bannerId;
  const accentColor =
    typeof obj.accentColor === 'string' && VALID_ACCENTS.has(obj.accentColor as ProfileAccentColor)
      ? (obj.accentColor as ProfileAccentColor)
      : DEFAULT_MEMBER_PROFILE.accentColor;
  const userbars = Array.isArray(obj.userbars)
    ? obj.userbars
        .filter((id): id is UserbarId => typeof id === 'string' && VALID_USERBARS.has(id as UserbarId))
        .slice(0, 3)
    : DEFAULT_MEMBER_PROFILE.userbars;

  const isUncreatedLegacyCreator =
    !obj.accountCreated &&
    typeof obj.displayName === 'string' &&
    obj.displayName.includes('theAstroBruh');

  if (isUncreatedLegacyCreator) {
    return DEFAULT_MEMBER_PROFILE;
  }

  return {
    displayName:
      clampText(obj.displayName, 50, DEFAULT_MEMBER_PROFILE.displayName) ||
      DEFAULT_MEMBER_PROFILE.displayName,
    email: clampText(obj.email, 120) || undefined,
    accountCreated: Boolean(obj.accountCreated),
    customTitle:
      clampText(obj.customTitle, 70, DEFAULT_MEMBER_PROFILE.customTitle) ||
      DEFAULT_MEMBER_PROFILE.customTitle,
    bio: clampText(obj.bio, 180) || undefined,
    bannerId,
    accentColor,
    animatedGlow: Boolean(obj.animatedGlow),
    avatarDataUrl: sanitizeDataImageUrl(obj.avatarDataUrl) ?? undefined,
    customBannerDataUrl: sanitizeDataImageUrl(obj.customBannerDataUrl) ?? undefined,
    userbars,
    signature: clampText(obj.signature, 160, DEFAULT_MEMBER_PROFILE.signature),
    signatureLink: sanitizeExternalUrl(obj.signatureLink) ?? undefined,
  };
}

function sanitizeAchievementList(raw: unknown): AchievementId[] {
  if (!Array.isArray(raw)) return [];
  const unique = new Set<AchievementId>();
  for (const item of raw) {
    if (typeof item === 'string' && VALID_ACHIEVEMENTS.has(item as AchievementId)) {
      unique.add(item as AchievementId);
    }
  }
  return Array.from(unique);
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && typeof parsed === 'object') {
        return {
          courses: Array.isArray(parsed.courses)
            ? syncCoursesWithLatestAssets(parsed.courses)
            : INITIAL_COURSES,
          resources: Array.isArray(parsed.resources) ? parsed.resources : INITIAL_RESOURCES,
          agentSkills: Array.isArray(parsed.agentSkills)
            ? parsed.agentSkills
            : INITIAL_AGENT_SKILLS,
          prompts: Array.isArray(parsed.prompts) ? parsed.prompts : INITIAL_PROMPT_ALBUM,
          threads: Array.isArray(parsed.threads) ? parsed.threads : INITIAL_FORUM_THREADS,
          gateways: Array.isArray(parsed.gateways) ? parsed.gateways : INITIAL_GATEWAYS,
          sales: Array.isArray(parsed.sales) ? parsed.sales : INITIAL_SALES,
          milestones: Array.isArray(parsed.milestones)
            ? parsed.milestones
            : INITIAL_MILESTONES,
          memberProfile: sanitizeMemberProfile(parsed.memberProfile),
          unlockedAchievements: sanitizeAchievementList(parsed.unlockedAchievements),
          purchasedItemIds: Array.isArray(parsed.purchasedItemIds)
            ? parsed.purchasedItemIds.filter((id): id is string => typeof id === 'string')
            : [],
          isMemberPro: Boolean(parsed.isMemberPro),
        };
      }
    }
  } catch {
    // Fallback to initial seeded state if localStorage is unavailable or corrupted
  }
  return {
    courses: INITIAL_COURSES,
    resources: INITIAL_RESOURCES,
    agentSkills: INITIAL_AGENT_SKILLS,
    prompts: INITIAL_PROMPT_ALBUM,
    threads: INITIAL_FORUM_THREADS,
    gateways: INITIAL_GATEWAYS,
    sales: INITIAL_SALES,
    milestones: INITIAL_MILESTONES,
    memberProfile: DEFAULT_MEMBER_PROFILE,
    unlockedAchievements: [],
    purchasedItemIds: [],
    isMemberPro: false,
  };
}

function withUnlockedAchievements(
  current: AchievementId[],
  additions: AchievementId[]
): AchievementId[] {
  const next = new Set(current);
  let changed = false;
  for (const id of additions) {
    if (VALID_ACHIEVEMENTS.has(id) && !next.has(id)) {
      next.add(id);
      changed = true;
    }
  }
  return changed ? Array.from(next) : current;
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeView, setActiveView] = useState<ViewMode>('home');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);

  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);
  const [checkoutTarget, setCheckoutTarget] = useState<{
    isOpen: boolean;
    itemId?: string;
    itemTitle: string;
    amountUsd: number;
    type: 'Suscripción Pro' | 'Curso / Recurso' | 'Mentoría 1:1';
  }>({
    isOpen: false,
    itemTitle: 'Membresía AstroLab Pro (Mensual)',
    amountUsd: MEMBERSHIP_MONTHLY_USD,
    type: 'Suscripción Pro',
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues safely
    }
  }, [state]);

  const handleOpenCheckout = (
    itemTitle: string,
    amountUsd: number,
    type: 'Suscripción Pro' | 'Curso / Recurso' | 'Mentoría 1:1',
    itemId?: string
  ) => {
    setCheckoutTarget({ isOpen: true, itemId, itemTitle, amountUsd, type });
  };

  const handleConfirmPayment = (details: {
    customerName: string;
    customerEmail: string;
    gateway: PaymentGatewayId;
    itemId?: string;
    itemTitle: string;
    amountUsd: number;
    type: 'Suscripción Pro' | 'Curso / Recurso' | 'Mentoría 1:1';
  }) => {
    const today = new Date().toISOString().slice(0, 10);
    const newTx: SalesTransaction = {
      id: `TX-${Math.floor(9050 + Math.random() * 900)}`,
      customerName: details.customerName,
      customerEmail: details.customerEmail,
      itemTitle: details.itemTitle,
      amountUsd: details.amountUsd,
      gateway: details.gateway,
      type: details.type,
      status: details.type === 'Suscripción Pro' ? 'Activo' : 'Completado',
      date: today,
    };

    const becomingPro = details.type === 'Suscripción Pro';
    setState((prev) => ({
      ...prev,
      sales: [newTx, ...prev.sales],
      purchasedItemIds:
        details.itemId && !prev.purchasedItemIds.includes(details.itemId)
          ? [...prev.purchasedItemIds, details.itemId]
          : prev.purchasedItemIds,
      isMemberPro: prev.isMemberPro || becomingPro,
      unlockedAchievements: becomingPro
        ? withUnlockedAchievements(prev.unlockedAchievements, ['member_pro'])
        : prev.unlockedAchievements,
    }));
  };

  const handleDownloadResource = (resourceId: string) => {
    setState((prev) => ({
      ...prev,
      resources: prev.resources.map((r) =>
        r.id === resourceId ? { ...r, downloads: r.downloads + 1 } : r
      ),
    }));
  };

  const handleDownloadSkill = (skillId: string) => {
    setState((prev) => ({
      ...prev,
      agentSkills: prev.agentSkills.map((s) =>
        s.id === skillId ? { ...s, downloads: s.downloads + 1 } : s
      ),
    }));
  };

  const handleRecordPromptView = () => {
    setState((prev) => ({
      ...prev,
      unlockedAchievements: withUnlockedAchievements(prev.unlockedAchievements, [
        'prompt_explorer',
      ]),
    }));
  };

  const handleUpdateProfile = (profile: ForumMemberProfile) => {
    const safeProfile = sanitizeMemberProfile(profile);
    const earned: AchievementId[] = [];
    if (safeProfile.accountCreated) earned.push('account_created');
    if (safeProfile.signature.trim() || safeProfile.userbars.length > 0 || safeProfile.bio) {
      earned.push('profile_styled');
    }
    if (safeProfile.avatarDataUrl || safeProfile.customBannerDataUrl) {
      earned.push('kit_starter');
    }

    setState((prev) => ({
      ...prev,
      memberProfile: safeProfile,
      unlockedAchievements: withUnlockedAchievements(prev.unlockedAchievements, earned),
    }));
  };

  const handleToggleUpvote = (threadId: string) => {
    setState((prev) => ({
      ...prev,
      unlockedAchievements: withUnlockedAchievements(prev.unlockedAchievements, ['upvoter']),
      threads: prev.threads.map((t) =>
        t.id === threadId
          ? {
              ...t,
              upvotes: t.hasUpvoted ? t.upvotes - 1 : t.upvotes + 1,
              hasUpvoted: !t.hasUpvoted,
            }
          : t
      ),
    }));
  };

  const handleToggleSolved = (threadId: string) => {
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) =>
        t.id === threadId ? { ...t, solved: !t.solved } : t
      ),
    }));
  };

  const handleAddReply = (
    threadId: string,
    content: string,
    profile: ForumMemberProfile,
    reactionGifId?: ForumReactionGifId
  ) => {
    const cleanContent = clampText(content, 4000);
    if (!cleanContent) return;
    const safeProfile = sanitizeMemberProfile(profile);
    const isCreator = safeProfile.displayName.toLowerCase().includes('theastrobruh');
    const earned: AchievementId[] = ['forum_participant'];
    if (reactionGifId) earned.push('gif_reactor');

    setState((prev) => {
      const nextAchievements = withUnlockedAchievements(prev.unlockedAchievements, earned);
      return {
        ...prev,
        unlockedAchievements: nextAchievements,
        threads: prev.threads.map((t) =>
          t.id === threadId
            ? {
                ...t,
                replies: [
                  ...t.replies,
                  {
                    id: `rep-${Date.now()}`,
                    author: safeProfile.displayName,
                    role: isCreator ? 'Instructor' : 'Miembro Pro',
                    authorRank: safeProfile.customTitle,
                    authorPosts: isCreator ? 249 : 14,
                    authorBanner: safeProfile.bannerId,
                    authorCustomBannerDataUrl: safeProfile.customBannerDataUrl,
                    authorAvatarDataUrl: safeProfile.avatarDataUrl,
                    authorAccentColor: safeProfile.accentColor,
                    authorAnimatedGlow: safeProfile.animatedGlow,
                    authorUserbars: safeProfile.userbars,
                    authorAchievements: nextAchievements,
                    authorSignature: safeProfile.signature,
                    authorSignatureLink: safeProfile.signatureLink,
                    reactionGifId,
                    createdAt: 'Ahora mismo',
                    content: cleanContent,
                  },
                ],
              }
            : t
        ),
      };
    });
  };

  const handleCreateThread = (
    title: string,
    category: Exclude<ForumCategory, 'Todos'>,
    body: string,
    profile: ForumMemberProfile,
    reactionGifId?: ForumReactionGifId
  ) => {
    const cleanTitle = clampText(title, 140);
    const cleanBody = clampText(body, 4000);
    if (!cleanTitle || !cleanBody) return;
    const safeProfile = sanitizeMemberProfile(profile);
    const isCreator = safeProfile.displayName.toLowerCase().includes('theastrobruh');
    const earned: AchievementId[] = ['forum_participant'];
    if (reactionGifId) earned.push('gif_reactor');

    setState((prev) => {
      const nextAchievements = withUnlockedAchievements(prev.unlockedAchievements, earned);
      const newThread: ForumThread = {
        id: `th-${Date.now()}`,
        title: cleanTitle,
        category,
        author: safeProfile.displayName,
        authorRole: isCreator ? 'Instructor' : 'Miembro Pro',
        authorRank: safeProfile.customTitle,
        authorPosts: isCreator ? 249 : 14,
        authorJoined: 'Mar 2026',
        authorBanner: safeProfile.bannerId,
        authorCustomBannerDataUrl: safeProfile.customBannerDataUrl,
        authorAvatarDataUrl: safeProfile.avatarDataUrl,
        authorAccentColor: safeProfile.accentColor,
        authorAnimatedGlow: safeProfile.animatedGlow,
        authorUserbars: safeProfile.userbars,
        authorAchievements: nextAchievements,
        authorSignature: safeProfile.signature,
        authorSignatureLink: safeProfile.signatureLink,
        reactionGifId,
        createdAt: 'Ahora mismo',
        body: cleanBody,
        upvotes: 1,
        views: 1,
        hasUpvoted: true,
        solved: false,
        replies: [],
      };
      return {
        ...prev,
        unlockedAchievements: nextAchievements,
        threads: [newThread, ...prev.threads],
      };
    });
  };

  const handleToggleMilestone = (id: string) => {
    setState((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) =>
        m.id === id ? { ...m, completed: !m.completed } : m
      ),
    }));
  };

  const handleResetMilestones = () => {
    setState((prev) => ({
      ...prev,
      milestones: INITIAL_MILESTONES,
    }));
  };

  const handleAddCourse = (course: Omit<CourseItem, 'id'>) => {
    const newCourse: CourseItem = {
      ...course,
      id: `course-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      courses: [newCourse, ...prev.courses],
    }));
  };

  const handleToggleCoursePublished = (id: string) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === id ? { ...c, published: !c.published } : c
      ),
    }));
  };

  const handleUpdateCoursePrice = (id: string, priceUsd: number) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === id ? { ...c, priceUsd: Math.max(0, priceUsd) } : c
      ),
    }));
  };

  const handleDeleteCourse = (id: string) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
    }));
  };

  const handleAddResource = (resource: Omit<DownloadableResource, 'id' | 'downloads'>) => {
    const newRes: DownloadableResource = {
      ...resource,
      id: `res-${Date.now()}`,
      downloads: 0,
    };
    setState((prev) => ({
      ...prev,
      resources: [newRes, ...prev.resources],
    }));
  };

  const handleAddSkill = (skill: Omit<AgentSkillItem, 'id' | 'downloads'>) => {
    const newSkill: AgentSkillItem = {
      ...skill,
      id: `skill-${Date.now()}`,
      downloads: 0,
    };
    setState((prev) => ({
      ...prev,
      agentSkills: [newSkill, ...prev.agentSkills],
    }));
  };

  const handleToggleSkillPublished = (id: string) => {
    setState((prev) => ({
      ...prev,
      agentSkills: prev.agentSkills.map((s) =>
        s.id === id ? { ...s, published: !s.published } : s
      ),
    }));
  };

  const handleUpdateSkillAccess = (id: string, accessType: AgentSkillAccess) => {
    setState((prev) => ({
      ...prev,
      agentSkills: prev.agentSkills.map((s) =>
        s.id === id
          ? {
              ...s,
              accessType,
              priceUsd: accessType === 'Gratis' ? 0 : s.priceUsd || 8,
            }
          : s
      ),
    }));
  };

  const handleUpdateSkillPrice = (id: string, priceUsd: number) => {
    setState((prev) => ({
      ...prev,
      agentSkills: prev.agentSkills.map((s) =>
        s.id === id ? { ...s, priceUsd: Math.max(0, priceUsd) } : s
      ),
    }));
  };

  const handleDeleteSkill = (id: string) => {
    setState((prev) => ({
      ...prev,
      agentSkills: prev.agentSkills.filter((s) => s.id !== id),
    }));
  };

  const handleAddPrompt = (prompt: Omit<PromptAlbumItem, 'id' | 'createdAt'>) => {
    const newPrompt: PromptAlbumItem = {
      ...prompt,
      id: `prompt-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      prompts: [newPrompt, ...prev.prompts],
    }));
  };

  const handleTogglePromptPublished = (id: string) => {
    setState((prev) => ({
      ...prev,
      prompts: prev.prompts.map((p) =>
        p.id === id ? { ...p, published: !p.published } : p
      ),
    }));
  };

  const handleDeletePrompt = (id: string) => {
    setState((prev) => ({
      ...prev,
      prompts: prev.prompts.filter((p) => p.id !== id),
    }));
  };

  const handleToggleGateway = (id: PaymentGatewayId) => {
    setState((prev) => ({
      ...prev,
      gateways: prev.gateways.map((g) => (g.id === id ? { ...g, enabled: !g.enabled } : g)),
    }));
  };

  const handleToggleGatewayMode = (id: PaymentGatewayId) => {
    setState((prev) => ({
      ...prev,
      gateways: prev.gateways.map((g) =>
        g.id === id
          ? { ...g, mode: g.mode === 'Sandbox' ? 'Producción' : 'Sandbox' }
          : g
      ),
    }));
  };

  const handleSimulateWebhook = (gatewayId: PaymentGatewayId) => {
    const today = new Date().toISOString().slice(0, 10);
    const simulatedTx: SalesTransaction = {
      id: `WH-${Math.floor(1000 + Math.random() * 8999)}`,
      customerName: 'Nuevo Miembro (Webhook)',
      customerEmail: 'suscriptor@cliente.com',
      itemTitle: 'Membresía AstroLab Pro (Mensual)',
      amountUsd: MEMBERSHIP_MONTHLY_USD,
      gateway: gatewayId,
      type: 'Suscripción Pro',
      status: 'Activo',
      date: today,
    };
    setState((prev) => ({
      ...prev,
      sales: [simulatedTx, ...prev.sales],
      isMemberPro: true,
      unlockedAchievements: withUnlockedAchievements(prev.unlockedAchievements, ['member_pro']),
    }));
  };

  const handleUpdateSaleStatus = (saleId: string, status: SalesTransaction['status']) => {
    setState((prev) => ({
      ...prev,
      sales: prev.sales.map((s) => (s.id === saleId ? { ...s, status } : s)),
    }));
  };

  const handleSelectView = (view: ViewMode) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminUnlockSuccess = () => {
    setIsAdminUnlocked(true);
    setShowAdminPinModal(false);
    setActiveView('user');
  };

  const handleLockAdmin = () => {
    setIsAdminUnlocked(false);
  };

  return (
    <div id="top" className="relative min-h-screen flex flex-col bg-[#050510] text-slate-100">
      <StarfieldBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar
          activeView={activeView}
          onSelectView={handleSelectView}
          isMemberPro={state.isMemberPro}
          isAdminUnlocked={isAdminUnlocked}
          hasCustomUser={Boolean(state.memberProfile.accountCreated)}
          onOpenSubscribe={() =>
            handleOpenCheckout(
              'Membresía AstroLab Pro (Mensual)',
              MEMBERSHIP_MONTHLY_USD,
              'Suscripción Pro'
            )
          }
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: SMOOTH_EASE }}
            >
              {activeView === 'home' && (
                <StorefrontView
                  courses={state.courses}
                  resourcesCount={state.resources.length}
                  skillsCount={state.agentSkills.filter((s) => s.published).length}
                  promptsCount={state.prompts.filter((p) => p.published).length}
                  threadsCount={state.threads.length}
                  isMemberPro={state.isMemberPro}
                  onSelectCourse={setSelectedCourse}
                  onNavigate={handleSelectView}
                  onOpenCheckout={handleOpenCheckout}
                />
              )}

              {activeView === 'courses' && (
                <CoursesView
                  courses={state.courses}
                  resources={state.resources}
                  isMemberPro={state.isMemberPro}
                  purchasedItemIds={state.purchasedItemIds}
                  onSelectCourse={setSelectedCourse}
                  onOpenCheckout={handleOpenCheckout}
                  onDownloadResource={handleDownloadResource}
                  onGoToResources={() => handleSelectView('resources')}
                  onGoToForum={() => handleSelectView('forum')}
                />
              )}

              {activeView === 'resources' && (
                <ResourcesView
                  resources={state.resources}
                  agentSkills={state.agentSkills}
                  prompts={state.prompts}
                  isMemberPro={state.isMemberPro}
                  isAdminUnlocked={isAdminUnlocked}
                  purchasedItemIds={state.purchasedItemIds}
                  onOpenCheckout={handleOpenCheckout}
                  onDownloadResource={handleDownloadResource}
                  onDownloadSkill={handleDownloadSkill}
                  onGoToForum={() => handleSelectView('forum')}
                  onRecordPromptView={handleRecordPromptView}
                />
              )}

              {activeView === 'forum' && (
                <div className="pb-20 md:pb-0">
                  <ForumView
                    threads={state.threads}
                    isMemberPro={state.isMemberPro}
                    isModerator={isAdminUnlocked}
                    memberProfile={state.memberProfile}
                    unlockedAchievements={state.unlockedAchievements}
                    onUpdateProfile={handleUpdateProfile}
                    onUnlockPro={() =>
                      handleOpenCheckout(
                        'Membresía AstroLab Pro (Mensual)',
                        MEMBERSHIP_MONTHLY_USD,
                        'Suscripción Pro'
                      )
                    }
                    onGoToUserStudio={() => handleSelectView('user')}
                    onToggleUpvote={handleToggleUpvote}
                    onToggleSolved={handleToggleSolved}
                    onAddReply={handleAddReply}
                    onCreateThread={handleCreateThread}
                  />
                </div>
              )}

              {activeView === 'user' && (
                <UserView
                  memberProfile={state.memberProfile}
                  onUpdateProfile={handleUpdateProfile}
                  unlockedAchievements={state.unlockedAchievements}
                  isMemberPro={state.isMemberPro}
                  isAdminUnlocked={isAdminUnlocked}
                  onRequestAdminUnlock={() => setShowAdminPinModal(true)}
                  onLockAdmin={handleLockAdmin}
                  onOpenSubscribe={() =>
                    handleOpenCheckout(
                      'Membresía AstroLab Pro (Mensual)',
                      MEMBERSHIP_MONTHLY_USD,
                      'Suscripción Pro'
                    )
                  }
                  onNavigate={handleSelectView}
                  courses={state.courses}
                  resources={state.resources}
                  agentSkills={state.agentSkills}
                  prompts={state.prompts}
                  purchasedItemIds={state.purchasedItemIds}
                  sales={state.sales}
                  gateways={state.gateways}
                  milestones={state.milestones}
                  onToggleMilestone={handleToggleMilestone}
                  onResetMilestones={handleResetMilestones}
                  onAddCourse={handleAddCourse}
                  onToggleCoursePublished={handleToggleCoursePublished}
                  onUpdateCoursePrice={handleUpdateCoursePrice}
                  onDeleteCourse={handleDeleteCourse}
                  onAddResource={handleAddResource}
                  onAddSkill={handleAddSkill}
                  onToggleSkillPublished={handleToggleSkillPublished}
                  onUpdateSkillAccess={handleUpdateSkillAccess}
                  onUpdateSkillPrice={handleUpdateSkillPrice}
                  onDeleteSkill={handleDeleteSkill}
                  onAddPrompt={handleAddPrompt}
                  onTogglePromptPublished={handleTogglePromptPublished}
                  onDeletePrompt={handleDeletePrompt}
                  onToggleGateway={handleToggleGateway}
                  onToggleGatewayMode={handleToggleGatewayMode}
                  onSimulateWebhook={handleSimulateWebhook}
                  onUpdateSaleStatus={handleUpdateSaleStatus}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="border-t border-white/10 bg-[#050510]/85 backdrop-blur-md pb-22 md:pb-8">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 text-xs text-slate-400">
            <div className="space-y-1.5">
              <AstroBrandLogo compact />
              <p>Ecosistema educativo de L. Eduardo R. (theAstroBruh) · Agentes, Tokens, Media IA y Web</p>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-5">
              <button type="button" onClick={() => { playSwitch(); handleSelectView('home'); }} className="hover:text-[#00F0FF] transition-colors">
                Home
              </button>
              <button type="button" onClick={() => { playSwitch(); handleSelectView('courses'); }} className="hover:text-[#00F0FF] transition-colors">
                Cursos
              </button>
              <button type="button" onClick={() => { playSwitch(); handleSelectView('resources'); }} className="hover:text-[#00F0FF] transition-colors">
                Recursos
              </button>
              <button type="button" onClick={() => { playSwitch(); handleSelectView('forum'); }} className="hover:text-[#00F0FF] transition-colors">
                Foro
              </button>
              <button type="button" onClick={() => { playSwitch(); handleSelectView('user'); }} className="hover:text-[#00F0FF] transition-colors">
                Usuario
              </button>
              <a
                href="https://theastrobruh.github.io/the.astro.os/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#00F0FF] transition-colors"
              >
                the.astro.os
              </a>
              <a
                href="https://github.com/theastrobruh"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#00F0FF] transition-colors"
              >
                GitHub
              </a>
            </div>
          </div>
        </footer>
      </div>

      <AdminPinModal
        isOpen={showAdminPinModal}
        onClose={() => setShowAdminPinModal(false)}
        onSuccess={handleAdminUnlockSuccess}
      />

      <CourseDetailModal
        course={selectedCourse}
        isMemberPro={state.isMemberPro}
        isPurchased={selectedCourse ? state.purchasedItemIds.includes(selectedCourse.id) : false}
        onClose={() => setSelectedCourse(null)}
        onBuyCourse={(course) =>
          handleOpenCheckout(course.title, course.priceUsd, 'Curso / Recurso', course.id)
        }
        onSubscribePro={() =>
          handleOpenCheckout(
            'Membresía AstroLab Pro (Mensual)',
            MEMBERSHIP_MONTHLY_USD,
            'Suscripción Pro'
          )
        }
      />

      <CheckoutModal
        isOpen={checkoutTarget.isOpen}
        itemId={checkoutTarget.itemId}
        itemTitle={checkoutTarget.itemTitle}
        amountUsd={checkoutTarget.amountUsd}
        type={checkoutTarget.type}
        gateways={state.gateways}
        onClose={() => setCheckoutTarget((prev) => ({ ...prev, isOpen: false }))}
        onConfirmPayment={handleConfirmPayment}
      />
    </div>
  );
}
