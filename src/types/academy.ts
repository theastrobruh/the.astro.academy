export type ViewMode = 'home' | 'courses' | 'resources' | 'forum' | 'user';

export type CourseCategory =
  | 'Agentes & Trabajo'
  | 'Tokens & Prompts'
  | 'Imágenes & Video IA'
  | 'Web & Automatización';

export interface CourseModule {
  id: string;
  title: string;
  duration: string;
  summary: string;
  deliverable: string;
}

export interface CourseItem {
  id: string;
  title: string;
  subtitle: string;
  category: CourseCategory;
  audience: 'Adultos y Pymes' | 'Jóvenes y Devs' | 'Todos los niveles';
  priceUsd: number;
  pricingTier?: 'standard' | 'specialized';
  includedInPro: boolean;
  featuredKit?: boolean;
  level: 'Inicial' | 'Intermedio' | 'Práctico' | 'Avanzado';
  totalHours: string;
  published: boolean;
  imageUrl?: string;
  modules: CourseModule[];
  n8nNodes?: string[];
}

export interface DownloadableResource {
  id: string;
  title: string;
  description: string;
  format: 'JSON (n8n)' | 'TSX / React' | 'Markdown';
  fileName: string;
  isFreeLeadMagnet: boolean;
  priceUsd: number;
  downloads: number;
  fileContent: string;
}

export type AgentSkillAccess = 'Gratis' | 'Recompensa Miembros' | 'Venta Directa';

export interface AgentSkillItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  compatibleWith: string;
  accessType: AgentSkillAccess;
  priceUsd: number;
  rewardNote?: string;
  fileName: string;
  skillMarkdown: string;
  downloads: number;
  published: boolean;
}

export type PromptCategory =
  | 'Imágenes'
  | 'Videos'
  | 'Texto & Copy'
  | 'Proyectos'
  | 'Diapositivas'
  | 'Páginas Web';

export type PromptPreviewStyle = 'photo' | 'cinema' | 'slides' | 'web' | 'project' | 'copy';

export interface PromptAlbumItem {
  id: string;
  title: string;
  category: PromptCategory;
  modelTarget: string;
  summary: string;
  promptText: string;
  usageTips: string;
  variables: string[];
  previewImageUrl?: string;
  previewStyle: PromptPreviewStyle;
  published: boolean;
  createdAt: string;
}

export type ForumCategory =
  | 'Todos'
  | 'Agentes IA'
  | 'Tokens & Prompts'
  | 'Imágenes & Video IA'
  | 'Web & Automatización';

export type PostbitBannerId = 'nebula' | 'cybergrid' | 'horizon' | 'matrix' | 'obsidian';

export type ProfileAccentColor = 'cyan' | 'magenta' | 'violet' | 'emerald' | 'amber';

export type UserbarId =
  | 'astro-creator'
  | 'agent-pilot'
  | 'prompt-alchemist'
  | 'media-director'
  | 'n8n-architect'
  | 'founding-26';

export type AchievementId =
  | 'account_created'
  | 'profile_styled'
  | 'prompt_explorer'
  | 'forum_participant'
  | 'gif_reactor'
  | 'upvoter'
  | 'member_pro'
  | 'kit_starter';

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  hint: string;
  tier: 'Comunidad' | 'Constructor' | 'VIP';
  points: number;
}

export type ForumReactionGifId =
  | 'six_fingers'
  | 'tokens_2am'
  | 'claude_rewrite'
  | 'nano_flux_win'
  | 'api_bill'
  | 'seedance_render';

export interface ForumMemberProfile {
  displayName: string;
  email?: string;
  accountCreated?: boolean;
  customTitle: string;
  bio?: string;
  bannerId: PostbitBannerId;
  accentColor?: ProfileAccentColor;
  animatedGlow?: boolean;
  avatarDataUrl?: string;
  customBannerDataUrl?: string;
  userbars: UserbarId[];
  signature: string;
  signatureLink?: string;
}

export interface ForumReply {
  id: string;
  author: string;
  role: 'Instructor' | 'Miembro Pro';
  authorRank?: string;
  authorPosts?: number;
  authorBanner?: PostbitBannerId;
  authorCustomBannerDataUrl?: string;
  authorAvatarDataUrl?: string;
  authorAccentColor?: ProfileAccentColor;
  authorAnimatedGlow?: boolean;
  authorUserbars?: UserbarId[];
  authorAchievements?: AchievementId[];
  authorSignature?: string;
  authorSignatureLink?: string;
  reactionGifId?: ForumReactionGifId;
  createdAt: string;
  content: string;
}

export interface ForumThread {
  id: string;
  title: string;
  category: Exclude<ForumCategory, 'Todos'>;
  author: string;
  authorRole: 'Instructor' | 'Miembro Pro';
  authorRank?: string;
  authorPosts?: number;
  authorJoined?: string;
  authorBanner?: PostbitBannerId;
  authorCustomBannerDataUrl?: string;
  authorAvatarDataUrl?: string;
  authorAccentColor?: ProfileAccentColor;
  authorAnimatedGlow?: boolean;
  authorUserbars?: UserbarId[];
  authorAchievements?: AchievementId[];
  authorSignature?: string;
  authorSignatureLink?: string;
  reactionGifId?: ForumReactionGifId;
  createdAt: string;
  body: string;
  upvotes: number;
  views?: number;
  pinned?: boolean;
  hasUpvoted?: boolean;
  solved: boolean;
  replies: ForumReply[];
}

export type PaymentGatewayId = 'stripe' | 'lemonsqueezy' | 'mercadopago';

export interface PaymentGatewayConfig {
  id: PaymentGatewayId;
  name: string;
  regionFocus: string;
  feeStructure: string;
  enabled: boolean;
  webhookUrl: string;
  mode: 'Sandbox' | 'Producción';
}

export interface SalesTransaction {
  id: string;
  customerName: string;
  customerEmail: string;
  itemTitle: string;
  amountUsd: number;
  gateway: PaymentGatewayId;
  type: 'Suscripción Pro' | 'Curso / Recurso' | 'Mentoría 1:1';
  status: 'Activo' | 'Completado' | 'Cancelado';
  date: string;
}

export interface ExecutionMilestone {
  id: string;
  phase: 'Fase 1 · Días 1–30' | 'Fase 2 · Días 31–60' | 'Fase 3 · Días 61–90';
  title: string;
  actionDetail: string;
  deliverable: string;
  completed: boolean;
}
