import {
  AchievementDefinition,
  AgentSkillItem,
  CourseItem,
  DownloadableResource,
  ExecutionMilestone,
  ForumMemberProfile,
  ForumReactionGifId,
  ForumThread,
  PaymentGatewayConfig,
  PostbitBannerId,
  ProfileAccentColor,
  PromptAlbumItem,
  SalesTransaction,
  UserbarId,
} from '../types/academy';

const BASE_URL = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;
const assetUrl = (relativePath: string) => `${BASE_URL}${relativePath}`;

export const HERO_STUDIO_IMAGE = assetUrl('src/assets/images/hero_engineering_studio_1796198952639.jpg');
export const IMAGE_GEN_COURSE_IMAGE = assetUrl('src/assets/images/course_image_gen_studio_1796199778616.jpg');
export const VIDEO_GEN_COURSE_IMAGE = assetUrl('src/assets/images/course_video_ai_cinema_1796199778524.jpg');
export const AI_SKILLS_COURSE_IMAGE = assetUrl('src/assets/images/course_ai_skills_workshop_1796199779590.jpg');
export const N8N_COURSE_IMAGE = assetUrl('src/assets/images/course_n8n_workflow_desk_1796198953040.jpg');
export const AI_AGENTS_COURSE_IMAGE = assetUrl('src/assets/images/course_ai_agents_lab_1796198952002.jpg');
export const CREATIVE_DEV_IMAGE = assetUrl('src/assets/images/course_creative_dev_studio_1796198951885.jpg');
export const CONSULTING_WORKSHOP_IMAGE = assetUrl('src/assets/images/course_client_consulting_workshop_1796198952346.jpg');
export const PARALLAX_UNIVERSE_IMAGE = assetUrl('src/assets/images/parallax_dark_architecture_hub_1796198952703.jpg');
export const PROMPT_PREVIEW_ART_IMAGE = assetUrl('src/assets/images/prompt_preview_editorial_art_1796199778903.jpg');
export const PROMPT_PREVIEW_MOTION_IMAGE = assetUrl('src/assets/images/prompt_preview_motion_scene_1796199780794.jpg');
export const CREATOR_PORTRAIT_IMAGE = assetUrl('src/assets/images/creator_eduardo_portrait_1796195487558.jpg');

export const STANDARD_COURSE_PRICE_USD = 20;
export const MEMBERSHIP_MONTHLY_USD = 9;
export const MEMBERSHIP_ANNUAL_USD = 79;
export const MENTORING_SESSION_USD = 40;

export interface FutureSpecializedTrack {
  id: string;
  title: string;
  professionFocus: string;
  difficulty: 'Avanzado' | 'A Medida por Profesión';
  priceUsd: number;
  etaLabel: string;
  deliverables: string;
}

export const FUTURE_SPECIALIZED_TRACKS: FutureSpecializedTrack[] = [
  {
    id: 'spec-architecture-renders',
    title: 'Pipeline Visual IA para Arquitectura, Interiorismo y Bienes Raíces',
    professionFocus: 'Arquitectos · Diseñadores · Inmobiliarias',
    difficulty: 'A Medida por Profesión',
    priceUsd: 89,
    etaLabel: 'Próximo Lanzamiento',
    deliverables: 'Consistencia de planos a render fotorrealista + recorridos Seedance/Veo listos para clientes.',
  },
  {
    id: 'spec-legal-ops-rag',
    title: 'Agentes Auditores de Contratos, Documentos y Flujos Privados',
    professionFocus: 'Abogados · Consultores · Operaciones',
    difficulty: 'A Medida por Profesión',
    priceUsd: 119,
    etaLabel: 'Lista Prioritaria',
    deliverables: 'Lectura estructurada sin alucinaciones, plantillas de cláusulas y control estricto de privacidad.',
  },
  {
    id: 'spec-health-clinic-automation',
    title: 'Recepción Inteligente, Triaje y Seguimiento para Clínicas y Salud',
    professionFocus: 'Médicos · Fisioterapeutas · Clínicas',
    difficulty: 'A Medida por Profesión',
    priceUsd: 99,
    etaLabel: 'Próximo Lanzamiento',
    deliverables: 'Agentes de agenda en n8n + resúmenes post-consulta basados en casos reales como dr_fisio3.',
  },
  {
    id: 'spec-multiagent-engineering',
    title: 'Arquitectura Multi-Agente, WebGPU y Micro-SaaS Rentables',
    professionFocus: 'Desarrolladores · Builders Técnicos',
    difficulty: 'Avanzado',
    priceUsd: 139,
    etaLabel: 'Nivel Senior',
    deliverables: 'Orquestación Claude + Gemini + DeepSeek en producción, pagos reales y Skills personalizadas.',
  },
];

export interface UserbarDefinition {
  id: UserbarId;
  label: string;
  gradient: string;
  accentColor: string;
}

export const FORUM_USERBARS: UserbarDefinition[] = [
  {
    id: 'astro-creator',
    label: 'ASTRO.OS ARCHITECT',
    gradient: 'linear-gradient(135deg, #2A0826 0%, #091B3A 100%)',
    accentColor: '#FF007A',
  },
  {
    id: 'agent-pilot',
    label: 'CLAUDE · GEMINI PILOT',
    gradient: 'linear-gradient(135deg, #06283D 0%, #0A1128 100%)',
    accentColor: '#00F0FF',
  },
  {
    id: 'prompt-alchemist',
    label: 'TOKEN & PROMPT PRO',
    gradient: 'linear-gradient(135deg, #1E1348 0%, #090D24 100%)',
    accentColor: '#A78BFA',
  },
  {
    id: 'media-director',
    label: 'NANO · FLUX · VEO',
    gradient: 'linear-gradient(135deg, #350B1C 0%, #101223 100%)',
    accentColor: '#FB7185',
  },
  {
    id: 'n8n-architect',
    label: 'WEB & N8N BUILDER',
    gradient: 'linear-gradient(135deg, #062E26 0%, #091322 100%)',
    accentColor: '#34D399',
  },
  {
    id: 'founding-26',
    label: 'MIEMBRO FUNDADOR 26',
    gradient: 'linear-gradient(135deg, #332004 0%, #110F1E 100%)',
    accentColor: '#FBBF24',
  },
];

export interface ProfileAccentOption {
  id: ProfileAccentColor;
  label: string;
  hex: string;
  membersOnly: boolean;
}

export const PROFILE_ACCENT_STYLES: ProfileAccentOption[] = [
  { id: 'cyan', label: 'Cian Astro', hex: '#00F0FF', membersOnly: false },
  { id: 'violet', label: 'Violeta Órbita', hex: '#A78BFA', membersOnly: false },
  { id: 'magenta', label: 'Magenta Neon', hex: '#FF007A', membersOnly: true },
  { id: 'emerald', label: 'Esmeralda Pro', hex: '#34D399', membersOnly: true },
  { id: 'amber', label: 'Oro Fundador', hex: '#FBBF24', membersOnly: true },
];

export interface PostbitBannerOption {
  id: PostbitBannerId;
  name: string;
  cssBackground: string;
  borderAccent: string;
}

export const POSTBIT_BANNERS: PostbitBannerOption[] = [
  {
    id: 'nebula',
    name: 'Nebulosa Cósmica',
    cssBackground:
      'radial-gradient(circle at 20% 30%, rgba(255,0,122,0.55), transparent 55%), radial-gradient(circle at 80% 70%, rgba(0,240,255,0.45), transparent 55%), linear-gradient(135deg, #090C1E 0%, #140B29 100%)',
    borderAccent: '#00F0FF',
  },
  {
    id: 'cybergrid',
    name: 'Retícula 2000s',
    cssBackground:
      'repeating-linear-gradient(90deg, rgba(0,240,255,0.12) 0 1px, transparent 1px 16px), repeating-linear-gradient(0deg, rgba(0,240,255,0.12) 0 1px, transparent 1px 16px), linear-gradient(180deg, #061326 0%, #080B1A 100%)',
    borderAccent: '#38BDF8',
  },
  {
    id: 'horizon',
    name: 'Horizonte Synth',
    cssBackground:
      'linear-gradient(180deg, #1F082A 0%, #581145 55%, #090D1F 100%)',
    borderAccent: '#FF007A',
  },
  {
    id: 'matrix',
    name: 'Consola Terminal',
    cssBackground:
      'repeating-linear-gradient(0deg, rgba(52,211,153,0.10) 0 2px, transparent 2px 6px), linear-gradient(135deg, #031B15 0%, #070E1A 100%)',
    borderAccent: '#34D399',
  },
  {
    id: 'obsidian',
    name: 'Obsidiana Pura',
    cssBackground:
      'linear-gradient(135deg, #11162B 0%, #050510 100%)',
    borderAccent: '#94A3B8',
  },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'account_created',
    title: 'Identidad Registrada',
    description: 'Creaste tu usuario gratuito en the.astro.academy.',
    hint: 'Guarda tu nombre o handle en la pestaña Usuario.',
    tier: 'Comunidad',
    points: 25,
  },
  {
    id: 'profile_styled',
    title: 'Estilo 2000s',
    description: 'Personalizaste tu firma, bio, banner o userbars.',
    hint: 'Guarda tu firma y al menos una insignia en Usuario.',
    tier: 'Comunidad',
    points: 40,
  },
  {
    id: 'prompt_explorer',
    title: 'Cazador de Prompts',
    description: 'Consultaste o copiaste un prompt del Prompt Album.',
    hint: 'Abre o copia cualquier prompt dentro de Recursos.',
    tier: 'Constructor',
    points: 50,
  },
  {
    id: 'upvoter',
    title: 'Buen Criterio',
    description: 'Votaste un tema útil dentro del Foro.',
    hint: 'Haz clic en "Útil" dentro de cualquier hilo del Foro.',
    tier: 'Comunidad',
    points: 30,
  },
  {
    id: 'forum_participant',
    title: 'Voz en el Tablero',
    description: 'Publicaste un hilo o respuesta real en el Foro.',
    hint: 'Comparte una respuesta o abre un nuevo tema.',
    tier: 'Constructor',
    points: 75,
  },
  {
    id: 'gif_reactor',
    title: 'Rey del GIF Reacción',
    description: 'Publicaste un mensaje con GIF animado de reacción.',
    hint: 'Adjunta un GIF de reacción al comentar o abrir tema.',
    tier: 'Constructor',
    points: 60,
  },
  {
    id: 'member_pro',
    title: 'Miembro AstroLab',
    description: 'Activaste el Kit completo y cosméticos exclusivos.',
    hint: 'Activa tu membresía mensual o anual.',
    tier: 'VIP',
    points: 150,
  },
  {
    id: 'kit_starter',
    title: 'Estudio Personalizado',
    description: 'Subiste tu propio avatar o banner personalizado.',
    hint: 'Sube una imagen o GIF propio desde Usuario (Miembros).',
    tier: 'VIP',
    points: 120,
  },
];

export interface ForumReactionGifMeta {
  id: ForumReactionGifId;
  shortLabel: string;
  caption: string;
  tag: string;
}

export const FORUM_REACTION_GIFS: ForumReactionGifMeta[] = [
  {
    id: 'six_fingers',
    shortLabel: '6 Dedos IA',
    caption: 'Prompt de 60 líneas... e igual salió con 6 dedos',
    tag: 'IMAGE GEN',
  },
  {
    id: 'tokens_2am',
    shortLabel: 'Sin Tokens 2AM',
    caption: 'Justo cuando el agente estaba a punto de terminar...',
    tag: 'RATE LIMIT',
  },
  {
    id: 'claude_rewrite',
    shortLabel: 'Reescribió Todo',
    caption: '"Cambia este botón" → *modifica 7 archivos y el CSS*',
    tag: 'AGENTES IA',
  },
  {
    id: 'nano_flux_win',
    shortLabel: 'Render Perfecto',
    caption: 'Cuando Nano Banana + Flux clavan el lighting a la primera',
    tag: 'A LA PRIMERA',
  },
  {
    id: 'api_bill',
    shortLabel: 'Loop Infinito',
    caption: 'Revisando el consumo de tokens después de dejar un loop vivo',
    tag: 'TOKENS $$$',
  },
  {
    id: 'seedance_render',
    shortLabel: 'Esperando Video',
    caption: '99% renderizando en Seedance / Veo desde hace 4 minutos',
    tag: 'VIDEO IA',
  },
];

export const DEFAULT_MEMBER_PROFILE: ForumMemberProfile = {
  displayName: 'Student',
  customTitle: 'Estudiante · Builder',
  bio: 'Aprendiendo agentes IA, optimización de tokens, generación visual y desarrollo web.',
  bannerId: 'nebula',
  accentColor: 'cyan',
  animatedGlow: false,
  userbars: ['agent-pilot'],
  signature: 'Aprendiendo y construyendo proyectos reales paso a paso.',
};

export interface GithubEvidenceItem {
  repoName: string;
  liveUrl?: string;
  stack: string;
  capabilityProven: string;
  monetizationAngle: string;
}

export const GITHUB_PORTFOLIO_EVIDENCE: GithubEvidenceItem[] = [
  {
    repoName: 'the.astro.os',
    liveUrl: 'https://theastrobruh.github.io/the.astro.os/',
    stack: 'React 19 · TypeScript · Tailwind v4 · SAT Physics · Web Audio',
    capabilityProven: 'Arquitectura de apps complejas sin dependencias pesadas, manejo de estado multi-ventana y físicas 2D.',
    monetizationAngle: 'Imán de autoridad visual: demuestra en 5 segundos que construyes software real y no diapositivas genéricas.',
  },
  {
    repoName: 'CardGram & Inkra',
    liveUrl: 'https://theastrobruh.github.io/CardGram/',
    stack: 'Three.js · WebGL · Canvas · Generación de video',
    capabilityProven: 'Gráficos 3D interactivos y herramientas de nicho listas para comunidades de coleccionistas.',
    monetizationAngle: 'Atrae a jóvenes creadores/devs para cursos de Web creativa y templates descargables.',
  },
  {
    repoName: 'Astro.Upscale · Astro.Studio · Pressmark',
    stack: 'WebGPU · TypeScript · Procesamiento de imagen',
    capabilityProven: 'Construcción de micro-herramientas utilitarias rápidas que resuelven problemas concretos de media.',
    monetizationAngle: 'Base perfecta para talleres prácticos de "Construye tus propias herramientas IA sin pagar SaaS caros".',
  },
  {
    repoName: 'astroverse_WebUI',
    stack: 'Multi-Agent AI (Gemini + DeepSeek + MiMo) · Web UI',
    capabilityProven: 'Orquestación práctica de múltiples modelos de IA y diseño de interfaces para flujos generativos.',
    monetizationAngle: 'Puente directo hacia cursos y mentorías multi-modelo aplicadas a trabajo y contenido real.',
  },
  {
    repoName: 'dr_fisio3 · Counsel-Advisory · Boost & Launch',
    stack: 'HTML/JS · Sitios comerciales para clientes reales',
    capabilityProven: 'Ya entregaste sitios para negocios reales (clínica de fisioterapia, firma legal, agencia).',
    monetizationAngle: 'Prueba social directa para vender desarrollo web asistido por IA + automatización a profesionales y pymes.',
  },
];

export const INITIAL_COURSES: CourseItem[] = [
  {
    id: 'course-agents-daily-work',
    title: 'Cómo trabajar con Agentes (Claude, Gemini, DeepSeek) en tu día a día, adaptado a tu carrera y puesto de trabajo',
    subtitle: 'Integra agentes reales en tu rutina laboral sin jerga innecesaria: delega investigación, reportes, código y tareas operativas según tu profesión.',
    category: 'Agentes & Trabajo',
    audience: 'Todos los niveles',
    priceUsd: STANDARD_COURSE_PRICE_USD,
    pricingTier: 'standard',
    includedInPro: true,
    featuredKit: true,
    level: 'Inicial',
    totalHours: '4h 30m',
    published: true,
    imageUrl: AI_AGENTS_COURSE_IMAGE,
    modules: [
      {
        id: 'ag1',
        title: '01. Mapa Práctico: Claude vs Gemini vs DeepSeek en el Trabajo Diario',
        duration: '1h 05m',
        summary: 'Cuándo elegir cada modelo según tu puesto (operaciones, marketing, desarrollo, análisis o consultoría) y cómo estructurar contexto limpio.',
        deliverable: 'Matriz de selección de agente por puesto y plantilla de contexto.',
      },
      {
        id: 'ag2',
        title: '02. Rutinas Asistidas y Revisión Humana sin Alucinaciones',
        duration: '1h 25m',
        summary: 'Flujos diarios para resumir reuniones, preparar entregables, redactar documentación y auditar archivos con checkpoints claros.',
        deliverable: 'Pack de 10 flujos de trabajo diario listos para adaptar.',
      },
    ],
  },
  {
    id: 'course-tokens-optimization',
    title: 'Curso y guía sobre los Tokens: qué son y cómo utilizarlos de manera inteligente y optimizada',
    subtitle: 'Entiende cómo cobran y procesan información los LLMs, reduce hasta 60% tu consumo innecesario y evita que tu agente pierda memoria a mitad de tarea.',
    category: 'Tokens & Prompts',
    audience: 'Todos los niveles',
    priceUsd: STANDARD_COURSE_PRICE_USD,
    pricingTier: 'standard',
    includedInPro: true,
    featuredKit: true,
    level: 'Inicial',
    totalHours: '3h 15m',
    published: true,
    imageUrl: AI_SKILLS_COURSE_IMAGE,
    modules: [
      {
        id: 'tk1',
        title: '01. Anatomía del Token, Ventana de Contexto y Caché',
        duration: '55 min',
        summary: 'Cómo se dividen las palabras, código e imágenes en tokens, por qué sube el costo en conversaciones largas y cómo leer métricas reales.',
        deliverable: 'Calculadora práctica de consumo por tarea y modelo.',
      },
      {
        id: 'tk2',
        title: '02. Compresión de Contexto y Estrategias de Ahorro Inteligente',
        duration: '1h 10m',
        summary: 'Técnicas concretas para resumir hilos largos, usar formatos compactos (JSON/Markdown) y combinar modelos económicos + avanzados.',
        deliverable: 'Guía rápida de optimización de tokens para equipos y freelancers.',
      },
    ],
  },
  {
    id: 'course-prompt-engineering-models',
    title: 'Prompt Engineering: Comunicación con distintos modelos de IA (Gemini, GPT, Claude, DeepSeek) y su rendimiento por área',
    subtitle: 'Deja de usar el mismo prompt genérico en todos lados. Aprende cómo responde cada modelo en razonamiento, código, análisis y redacción.',
    category: 'Tokens & Prompts',
    audience: 'Todos los niveles',
    priceUsd: STANDARD_COURSE_PRICE_USD,
    pricingTier: 'standard',
    includedInPro: true,
    featuredKit: true,
    level: 'Práctico',
    totalHours: '4h 45m',
    published: true,
    imageUrl: CONSULTING_WORKSHOP_IMAGE,
    modules: [
      {
        id: 'pe1',
        title: '01. Cómo Lee Cada Modelo: Claude, Gemini, GPT y DeepSeek',
        duration: '1h 15m',
        summary: 'Diferencias reales en seguimiento de reglas XML/Markdown, pensamiento paso a paso, salida estricta y manejo de archivos extensos.',
        deliverable: 'Tabla comparativa de rendimiento por tarea y formato.',
      },
      {
        id: 'pe2',
        title: '02. Plantillas Profesionales por Área de Trabajo',
        duration: '1h 30m',
        summary: 'Construye prompts modulares con variables, ejemplos de contraste y criterios de verificación listos para tu industria.',
        deliverable: 'Biblioteca modular conectada con el Prompt Album.',
      },
    ],
  },
  {
    id: 'course-image-gen-models',
    title: 'Generación de Imágenes con modelos como Nano Banana, Flux, GPT, etc.',
    subtitle: 'Domina dirección de arte, iluminación física, consistencia de personaje/producto y cuándo usar Nano Banana, Flux o GPT Image. Incluido en el Kit de Miembros.',
    category: 'Imágenes & Video IA',
    audience: 'Todos los niveles',
    priceUsd: STANDARD_COURSE_PRICE_USD,
    pricingTier: 'standard',
    includedInPro: true,
    featuredKit: true,
    level: 'Inicial',
    totalHours: '4h 20m',
    published: true,
    imageUrl: IMAGE_GEN_COURSE_IMAGE,
    modules: [
      {
        id: 'im1',
        title: '01. Nano Banana vs Flux vs GPT Image: Fortalezas Reales',
        duration: '1h 00m',
        summary: 'Qué modelo brilla en texto dentro de imagen, realismo fotográfico, edición puntual y producto comercial sin estética plástica.',
        deliverable: 'Guía visual comparativa con parámetros replicables.',
      },
      {
        id: 'im2',
        title: '02. Dirección de Luz, Lentes y Consistencia Editorial',
        duration: '1h 25m',
        summary: 'Controla ángulo de cámara, materiales, tipografía integrada y crea sets completos coherentes para marcas o contenido.',
        deliverable: 'Acceso a fórmulas curadas dentro del Prompt Album.',
      },
    ],
  },
  {
    id: 'course-video-gen-cinema',
    title: 'Generación de Video con Seedance, Veo, Higgsfield Genjutsu, etc.',
    subtitle: 'Dirige movimiento de cámara, continuidad visual y escenas cinematográficas realistas con Seedance, Veo y Higgsfield Genjutsu. Incluido en el Kit.',
    category: 'Imágenes & Video IA',
    audience: 'Todos los niveles',
    priceUsd: STANDARD_COURSE_PRICE_USD,
    pricingTier: 'standard',
    includedInPro: true,
    featuredKit: true,
    level: 'Inicial',
    totalHours: '4h 50m',
    published: true,
    imageUrl: VIDEO_GEN_COURSE_IMAGE,
    modules: [
      {
        id: 'vd1',
        title: '01. Lenguaje de Cámara en Seedance, Veo y Higgsfield Genjutsu',
        duration: '1h 10m',
        summary: 'Cómo describir dolly-in, tracking, física de telas/agua y evitar deformaciones en planos de 5 a 10 segundos.',
        deliverable: 'Glosario de cámara y prompts base para clips estables.',
      },
      {
        id: 'vd2',
        title: '02. Image-to-Video, Keyframes y Continuidad Entre Escenas',
        duration: '1h 30m',
        summary: 'Conecta imágenes generadas en Nano Banana/Flux con clips dinámicos manteniendo identidad y colorimetría.',
        deliverable: 'Plantilla de storyboard multi-escena lista para producir.',
      },
    ],
  },
  {
    id: 'course-web-apps-agents',
    title: 'Creación de Aplicaciones Web y Páginas Web con Agentes e IA',
    subtitle: 'El método real detrás de the.astro.os y CardGram: planifica arquitectura, dirige agentes en React/TypeScript/Tailwind y publica webs profesionales.',
    category: 'Web & Automatización',
    audience: 'Jóvenes y Devs',
    priceUsd: STANDARD_COURSE_PRICE_USD,
    pricingTier: 'standard',
    includedInPro: true,
    featuredKit: true,
    level: 'Práctico',
    totalHours: '6h 15m',
    published: true,
    imageUrl: CREATIVE_DEV_IMAGE,
    modules: [
      {
        id: 'wb1',
        title: '01. De Idea a Especificación Limpia Antes de Generar Código',
        duration: '1h 15m',
        summary: 'Evita pantallas genéricas: define paleta, tipografía, arquitectura de estado y reglas de seguridad desde el primer prompt.',
        deliverable: 'Archivo de especificaciones y Skill base para tu agente.',
      },
      {
        id: 'wb2',
        title: '02. Iteración Guiada, Responsive Móvil y Despliegue Real',
        duration: '1h 50m',
        summary: 'Cómo depurar layout, animaciones fluidas a 60fps y publicar tu aplicación web lista para mostrar o cobrar a clientes.',
        deliverable: 'Starter kit React + TypeScript + checklist pre-lanzamiento.',
      },
    ],
  },
  {
    id: 'course-youtube-reels-automated',
    title: 'Creación de Videos para YouTube y Reels, automatizados con Agentes Gratuitos y de Pago (Gemini, DeepSeek, MiMo, Claude, GPT, Higgsfield Katana)',
    subtitle: 'Pipeline completo de producción audiovisual: investigación, guion retentivo, visuales, ritmo y publicación optimizando costo entre capas gratuitas y pro.',
    category: 'Imágenes & Video IA',
    audience: 'Todos los niveles',
    priceUsd: STANDARD_COURSE_PRICE_USD,
    pricingTier: 'standard',
    includedInPro: true,
    featuredKit: true,
    level: 'Práctico',
    totalHours: '5h 20m',
    published: true,
    imageUrl: HERO_STUDIO_IMAGE,
    modules: [
      {
        id: 'yt1',
        title: '01. Stack Híbrido: Gemini, DeepSeek y MiMo para Guion y Hooks',
        duration: '1h 15m',
        summary: 'Divide investigación, estructura de retención para YouTube largo y adaptación vertical a Reels sin quemar tu cuota de pago.',
        deliverable: 'Cadena de prompts Guion Largo → 4 Reels verticales.',
      },
      {
        id: 'yt2',
        title: '02. Ensamble Visual con Claude, GPT e Higgsfield Katana',
        duration: '1h 35m',
        summary: 'Genera escenas dinámicas en Higgsfield Katana, automatiza subtítulos, miniaturas y calendario semanal constante.',
        deliverable: 'Pipeline semanal reproducible de 0 a video publicado.',
      },
    ],
  },
  {
    id: 'course-n8n-ai-agents',
    title: 'Agentes IA en n8n con DeepSeek, Gemini o Claude',
    subtitle: 'Conecta tus agentes con herramientas reales: recibe mensajes, consulta datos, responde en JSON estricto y automatiza seguimiento sin código pesado.',
    category: 'Web & Automatización',
    audience: 'Adultos y Pymes',
    priceUsd: STANDARD_COURSE_PRICE_USD,
    pricingTier: 'standard',
    includedInPro: true,
    featuredKit: true,
    level: 'Práctico',
    totalHours: '5h 00m',
    published: true,
    imageUrl: N8N_COURSE_IMAGE,
    n8nNodes: ['Webhook Trigger', 'AI Agent Node', 'DeepSeek / Gemini / Claude', 'Structured Output Parser', 'CRM / Error Workflow'],
    modules: [
      {
        id: 'n1',
        title: '01. Nodo AI Agent en n8n + Enrutamiento Multi-Modelo',
        duration: '1h 15m',
        summary: 'Conecta DeepSeek para volumen económico, Gemini para multimodalidad y Claude para redacción precisa dentro de un mismo flujo.',
        deliverable: 'Workflow JSON descargable listo para importar.',
      },
      {
        id: 'n2',
        title: '02. Salidas JSON Confiables y Control de Errores',
        duration: '1h 20m',
        summary: 'Valida respuestas del modelo, evita duplicados y configura alertas limpias si falla una API externa.',
        deliverable: 'Sub-workflow estándar de validación y respaldo.',
      },
    ],
  },
];

export const INITIAL_RESOURCES: DownloadableResource[] = [
  {
    id: 'res-n8n-lead-router',
    title: 'Plantilla n8n: Agente Multi-Modelo (Gemini / DeepSeek) para Leads',
    description: 'Archivo .json listo para importar en n8n. Recibe datos por Webhook, clasifica intención y guarda en hoja de cálculo.',
    format: 'JSON (n8n)',
    fileName: 'astrolab-n8n-lead-qualifier.json',
    isFreeLeadMagnet: true,
    priceUsd: 0,
    downloads: 184,
    fileContent: JSON.stringify(
      {
        name: 'AstroLab - Agente Multi-Modelo de Leads',
        nodes: [
          {
            id: 'webhook-trigger',
            name: 'Webhook Formulario Web',
            type: 'n8n-nodes-base.webhook',
            position: [240, 300],
            parameters: { httpMethod: 'POST', path: 'astrolab-leads', responseMode: 'onReceived' },
          },
          {
            id: 'ai-classifier',
            name: 'Agente Clasificador (Gemini / DeepSeek)',
            type: '@n8n/n8n-nodes-langchain.lmChatGoogleGemini',
            position: [520, 300],
            parameters: {
              prompt: 'Clasifica el lead en: [ALTA_PRIORIDAD, CONSULTA_GENERAL, SOPORTE] y resume necesidad en 2 líneas.',
            },
          },
          {
            id: 'sheets-append',
            name: 'Registrar en CRM Sheets',
            type: 'n8n-nodes-base.googleSheets',
            position: [800, 300],
            parameters: { operation: 'append', sheetName: 'Leads_Calificados' },
          },
        ],
        connections: {
          'Webhook Formulario Web': { main: [[{ node: 'Agente Clasificador (Gemini / DeepSeek)', type: 'main', index: 0 }]] },
          'Agente Clasificador (Gemini / DeepSeek)': { main: [[{ node: 'Registrar en CRM Sheets', type: 'main', index: 0 }]] },
        },
      },
      null,
      2
    ),
  },
  {
    id: 'res-tokens-cheatsheet',
    title: 'Guía Práctica: Optimización de Tokens y Contexto Multi-Modelo',
    description: 'Checklist accionable para ahorrar tokens en Claude, Gemini, GPT y DeepSeek sin perder calidad de respuesta.',
    format: 'Markdown',
    fileName: 'astrolab-guia-tokens.md',
    isFreeLeadMagnet: true,
    priceUsd: 0,
    downloads: 152,
    fileContent: `# Guía de Optimización de Tokens — AstroLab

## 1. Limpia el Contexto Antes de Cada Tarea Nueva
Evita arrastrar chats de 40 mensajes. Resume en 5 bullets el estado actual y abre un hilo nuevo.

## 2. Usa Formatos Compactos
Markdown estructurado y JSON plano consumen menos ruido que párrafos repetitivos.

## 3. Enruta por Complejidad
- DeepSeek / Gemini Flash / MiMo: extracción, borradores, resúmenes rápidos.
- Claude / Gemini Pro / GPT: arquitectura, revisión fina y decisiones complejas.`,
  },
  {
    id: 'res-react-window-kit',
    title: 'Kit TypeScript: Sistema de Ventanas Modular estilo the.astro.os',
    description: 'Componente limpio en React 19 + TypeScript para construir aplicaciones web interactivas y portfolios memorables.',
    format: 'TSX / React',
    fileName: 'WindowFrameStarter.tsx',
    isFreeLeadMagnet: false,
    priceUsd: 9,
    downloads: 64,
    fileContent: `import React, { useState } from 'react';

export function WindowFrameStarter({ title, children }: { title: string; children: React.ReactNode }) {
  const [pos, setPos] = useState({ x: 40, y: 40 });
  return (
    <section
      style={{ transform: \`translate3d(\${pos.x}px, \${pos.y}px, 0)\` }}
      className="w-[460px] rounded-xl border border-white/15 bg-[#0B0F22] text-white shadow-xl overflow-hidden"
    >
      <header className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-[#050510]">
        <span className="text-sm font-semibold">{title}</span>
        <button onClick={() => setPos({ x: 40, y: 40 })} className="text-xs text-slate-400 hover:text-white">
          Centrar
        </button>
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}`,
  },
  {
    id: 'res-n8n-stripe-sync',
    title: 'Pack n8n: Agente + Webhooks de Suscripciones y Accesos',
    description: 'Workflow completo que escucha eventos de pago y actualiza accesos de comunidad automáticamente.',
    format: 'JSON (n8n)',
    fileName: 'astrolab-stripe-membership-sync.json',
    isFreeLeadMagnet: false,
    priceUsd: 7,
    downloads: 72,
    fileContent: JSON.stringify(
      {
        name: 'AstroLab - Sincronización Pagos Stripe',
        nodes: [
          { id: 'stripe-trigger', name: 'Stripe Trigger', type: 'n8n-nodes-base.stripeTrigger', parameters: { events: ['checkout.session.completed', 'customer.subscription.deleted'] } },
          { id: 'switch-event', name: 'Switch Estado Suscripción', type: 'n8n-nodes-base.switch' },
          { id: 'grant-access', name: 'Activar Acceso Comunidad', type: 'n8n-nodes-base.httpRequest' },
        ],
      },
      null,
      2
    ),
  },
];

export const INITIAL_AGENT_SKILLS: AgentSkillItem[] = [
  {
    id: 'skill-gemini-triage',
    slug: 'token-budget-architect',
    name: 'Token Budget & Multi-Model Router',
    description: 'Instruye a tu agente para dividir subtareas entre Claude, Gemini, DeepSeek y MiMo reduciendo gasto innecesario de tokens.',
    compatibleWith: 'Claude Code · Gemini CLI · Cursor · n8n',
    accessType: 'Gratis',
    priceUsd: 0,
    fileName: 'token-budget-architect.SKILL.md',
    downloads: 168,
    published: true,
    skillMarkdown: `---
name: token-budget-architect
description: Optimiza prompts, contexto y selección de modelo según costo y complejidad.
---

## Reglas del Agente
1. Resume archivos largos antes de reenviarlos en bucle.
2. Enruta tareas mecánicas a modelos ligeros (DeepSeek / Gemini Flash / MiMo).
3. Reserva Claude o Gemini Pro para arquitectura, auditoría y decisiones críticas.`,
  },
  {
    id: 'skill-media-director',
    slug: 'nano-flux-veo-director',
    name: 'Nano Banana · Flux · Seedance Art Director',
    description: 'Skill especializada para transformar ideas simples en prompts estructurados de imagen y video cinematográfico sin artefactos.',
    compatibleWith: 'Claude · Gemini · GPT · Cursor',
    accessType: 'Recompensa Miembros',
    priceUsd: 8,
    rewardNote: 'Desbloqueada gratis con Membresía ($9/mes)',
    fileName: 'nano-flux-veo-director.SKILL.md',
    downloads: 94,
    published: true,
    skillMarkdown: `---
name: nano-flux-veo-director
description: Redacta prompts visuales de estudio para Nano Banana, Flux, Seedance, Veo y Higgsfield.
---

## Reglas Visuales
1. Define sujeto, material, lente físico e iluminación direccional antes del estilo.
2. Para video (Seedance / Veo / Genjutsu), especifica UN solo movimiento de cámara por clip.`,
  },
  {
    id: 'skill-n8n-webhook-hardening',
    slug: 'n8n-agent-hardening',
    name: 'n8n AI Agent Guardrails & JSON Parser',
    description: 'Skill para blindar agentes en n8n (DeepSeek/Gemini/Claude) con validación JSON estricta y alertas limpias.',
    compatibleWith: 'n8n · Claude Code · Cursor',
    accessType: 'Recompensa Miembros',
    priceUsd: 8,
    rewardNote: 'Recompensa exclusiva para miembros activos',
    fileName: 'n8n-agent-hardening.SKILL.md',
    downloads: 73,
    published: true,
    skillMarkdown: `---
name: n8n-agent-hardening
description: Protege flujos con AI Agent en n8n evitando respuestas rotas o bucles costosos.
---

## Checklist Obligatorio
1. Limita max_tokens e iteraciones del agente.
2. Valida salidas con Structured Output Parser antes de escribir en CRM.`,
  },
  {
    id: 'skill-astro-cosmic-ui',
    slug: 'astro-cosmic-ui-architect',
    name: 'Astro Cosmic UI & Web App Architect',
    description: 'Mi sistema personal de diseño oscuro, glassmorphism y arquitectura React + TypeScript inspirado en the.astro.os para tus agentes web.',
    compatibleWith: 'Cursor · Claude Code · Gemini CLI · v0',
    accessType: 'Venta Directa',
    priceUsd: 12,
    fileName: 'astro-cosmic-ui-architect.SKILL.md',
    downloads: 54,
    published: true,
    skillMarkdown: `---
name: astro-cosmic-ui-architect
description: Directrices de diseño oscuro cósmico, contraste WCAG AA y animación GPU a 60 FPS.
---

## Principios Visuales
1. Lienzo base #050510 con superficies astro-glass translúcidas y bordes hairline white/10.
2. Máximo 10% de presupuesto en acentos (#00F0FF cian / #FF007A magenta) reservados a CTAs y estados activos.
3. Animar únicamente transform y opacity con easing [0.16, 1, 0.3, 1].`,
  },
];

export const INITIAL_FORUM_THREADS: ForumThread[] = [
  {
    id: 'th-0',
    title: '[FIJADO] Bienvenido al Foro AstroLab · Agentes, Tokens, Media IA, Web y GIFs de Reacción',
    category: 'Agentes IA',
    author: 'L. Eduardo R. (theAstroBruh)',
    authorRole: 'Instructor',
    authorRank: 'Admin · Arquitecto the.astro.os',
    authorPosts: 248,
    authorJoined: 'Jun 2025',
    authorBanner: 'nebula',
    authorAccentColor: 'cyan',
    authorAnimatedGlow: true,
    authorUserbars: ['astro-creator', 'agent-pilot', 'founding-26'],
    authorAchievements: ['account_created', 'profile_styled', 'member_pro', 'kit_starter'],
    authorSignature: 'Construyendo apps, agentes y sistemas visuales sin relleno corporativo.',
    authorSignatureLink: 'https://github.com/theastrobruh',
    reactionGifId: 'nano_flux_win',
    createdAt: 'Fijado · Hoy',
    body: 'Bienvenidos al foro oficial. Aquí cualquier visitante puede leer prompts, comparativas de modelos y soluciones reales.\n\nSi quieres personalizar tu perfil (subir avatar/banner animado GIF si eres miembro, equipar userbars y desbloquear logros) o publicar hilos con GIFs de reacción, entra a la pestaña Usuario.\n\nComparte qué modelo estás usando hoy (Claude, Gemini, DeepSeek, Nano Banana, Flux, Seedance, Veo o Katana) y en qué parte del flujo te trabaste.',
    upvotes: 46,
    views: 720,
    pinned: true,
    solved: true,
    replies: [
      {
        id: 'rep-0',
        author: 'Valeria Rojas',
        role: 'Miembro Pro',
        authorRank: 'Directora Media IA · CDMX',
        authorPosts: 41,
        authorBanner: 'horizon',
        authorAccentColor: 'magenta',
        authorUserbars: ['media-director', 'prompt-alchemist'],
        authorAchievements: ['account_created', 'gif_reactor', 'member_pro'],
        authorSignature: 'Nano Banana + Seedance para campañas sin cámara física.',
        authorSignatureLink: 'https://theastrobruh.github.io/the.astro.os/',
        reactionGifId: 'claude_rewrite',
        createdAt: 'Hace 4 horas',
        content: 'Los GIFs de reacción y poder subir banner propio en Usuario le dan mil veces más vida que cualquier Discord saturado.',
      },
    ],
  },
  {
    id: 'th-1',
    title: 'Claude vs Gemini vs DeepSeek en el trabajo diario: ¿cómo los están repartiendo?',
    category: 'Agentes IA',
    author: 'Diego Navarro',
    authorRole: 'Miembro Pro',
    authorRank: 'Product Analyst · Madrid',
    authorPosts: 23,
    authorJoined: 'Oct 2026',
    authorBanner: 'matrix',
    authorAccentColor: 'emerald',
    authorUserbars: ['agent-pilot', 'prompt-alchemist'],
    authorAchievements: ['account_created', 'forum_participant', 'upvoter'],
    authorSignature: 'Menos juntas eternas, más agentes bien dirigidos.',
    reactionGifId: 'claude_rewrite',
    createdAt: 'Hace 2 horas',
    body: 'Antes hacía todo en un solo chat largo hasta que se volvía torpe. Desde el curso 1 estoy usando DeepSeek para borradores rápidos, Gemini para analizar PDFs y capturas largas, y Claude para editar código o documentos delicados.\n\n¿Qué combinación les ha funcionado mejor en su puesto?',
    upvotes: 22,
    views: 310,
    solved: true,
    replies: [
      {
        id: 'rep-1',
        author: 'L. Eduardo R. (theAstroBruh)',
        role: 'Instructor',
        authorRank: 'Admin · Arquitecto the.astro.os',
        authorPosts: 248,
        authorBanner: 'nebula',
        authorAccentColor: 'cyan',
        authorAnimatedGlow: true,
        authorUserbars: ['astro-creator', 'agent-pilot', 'founding-26'],
        authorAchievements: ['account_created', 'profile_styled', 'member_pro'],
        authorSignature: 'Construyendo apps, agentes y sistemas visuales sin relleno corporativo.',
        authorSignatureLink: 'https://github.com/theastrobruh',
        createdAt: 'Hace 1 hora',
        content: 'Exactamente esa división te ahorra frustración y dinero. Tip extra: cuando cambies de agente, pásale un resumen limpio de 5 líneas en Markdown en lugar de copiar toda la conversación anterior.',
      },
    ],
  },
  {
    id: 'th-2',
    title: 'Bajé 58% mi gasto de tokens evitando bucles largos con Claude y DeepSeek',
    category: 'Tokens & Prompts',
    author: 'Mateo Silva',
    authorRole: 'Miembro Pro',
    authorRank: 'Builder & Prompt Engineer',
    authorPosts: 64,
    authorJoined: 'Sep 2026',
    authorBanner: 'obsidian',
    authorAccentColor: 'amber',
    authorUserbars: ['prompt-alchemist', 'founding-26'],
    authorAchievements: ['account_created', 'prompt_explorer', 'gif_reactor'],
    authorSignature: 'Cada token cuenta cuando iteras 40 veces al día.',
    reactionGifId: 'tokens_2am',
    createdAt: 'Hace 5 horas',
    body: 'Me pasaba literal lo del GIF a las 2 de la mañana: dejaba hilos de 80 turnos abiertos y quemaba la cuota en 20 minutos.\n\nAhora corto el hilo apenas termino un módulo, compacto las reglas en un archivo `.md` de 30 líneas y solo inyecto los archivos necesarios.',
    upvotes: 31,
    views: 445,
    solved: true,
    replies: [
      {
        id: 'rep-2',
        author: 'Carlos Mendoza',
        role: 'Miembro Pro',
        authorRank: 'Consultor Operaciones',
        authorPosts: 19,
        authorBanner: 'cybergrid',
        authorUserbars: ['agent-pilot'],
        authorSignature: 'Automatizando reportes sin gastar de más.',
        reactionGifId: 'api_bill',
        createdAt: 'Hace 3 horas',
        content: 'Yo antes pegaba archivos CSV completos en el chat pensando que no pasaba nada hasta ver la factura de tokens.',
      },
    ],
  },
  {
    id: 'th-3',
    title: 'Comparativa real: Nano Banana + Flux vs GPT Image para producto dark editorial',
    category: 'Imágenes & Video IA',
    author: 'Valeria Rojas',
    authorRole: 'Miembro Pro',
    authorRank: 'Directora Media IA · CDMX',
    authorPosts: 41,
    authorJoined: 'Sep 2026',
    authorBanner: 'horizon',
    authorAccentColor: 'magenta',
    authorUserbars: ['media-director', 'prompt-alchemist'],
    authorAchievements: ['account_created', 'gif_reactor', 'member_pro'],
    authorSignature: 'Nano Banana + Seedance para campañas sin cámara física.',
    reactionGifId: 'six_fingers',
    createdAt: 'Ayer · 20:15',
    body: 'Estuve probando el mismo prompt de estudio oscuro en tres modelos. GPT Image respeta mejor texto impreso en empaques, Flux clava texturas de vidrio/piedra con luz lateral y Nano Banana logra ediciones puntuales sin rehacer toda la escena.\n\nEso sí... cuando no especifico posición de manos, todavía me regalan dedos extra.',
    upvotes: 28,
    views: 392,
    solved: false,
    replies: [
      {
        id: 'rep-3',
        author: 'Sofía Paredes',
        role: 'Miembro Pro',
        authorRank: 'Visual & Web Designer',
        authorPosts: 29,
        authorBanner: 'cybergrid',
        authorUserbars: ['media-director', 'astro-creator'],
        authorSignature: 'Three.js, Flux y composición cinematográfica.',
        reactionGifId: 'nano_flux_win',
        createdAt: 'Ayer · 21:05',
        content: 'A mí me funcionó sacar primero la toma limpia en Flux, retocar el detalle con Nano Banana y animar ese keyframe directo en Seedance.',
      },
    ],
  },
  {
    id: 'th-4',
    title: 'Pipeline YouTube + Reels automatizado con Gemini, MiMo y Higgsfield Katana',
    category: 'Imágenes & Video IA',
    author: 'Andrés Salgado',
    authorRole: 'Miembro Pro',
    authorRank: 'Creador Audiovisual IA',
    authorPosts: 17,
    authorJoined: 'Nov 2026',
    authorBanner: 'nebula',
    authorUserbars: ['media-director', 'agent-pilot'],
    authorAchievements: ['account_created', 'prompt_explorer'],
    authorSignature: 'De 1 guion a 4 Reels en una tarde.',
    reactionGifId: 'seedance_render',
    createdAt: 'Hace 2 días',
    body: 'Combinando capas gratuitas de Gemini + MiMo para estructurar el guion y hooks, y pasando solo las tomas hero por Veo / Higgsfield Katana, logré bajar el costo casi a cero manteniendo buen ritmo.\n\n¿Qué duración de clip recomiendan en Seedance / Genjutsu para evitar cortes raros en Reels?',
    upvotes: 19,
    views: 265,
    solved: true,
    replies: [
      {
        id: 'rep-4',
        author: 'L. Eduardo R. (theAstroBruh)',
        role: 'Instructor',
        authorRank: 'Admin · Arquitecto the.astro.os',
        authorPosts: 248,
        authorBanner: 'nebula',
        authorAccentColor: 'cyan',
        authorUserbars: ['astro-creator', 'agent-pilot', 'founding-26'],
        authorSignature: 'Construyendo apps, agentes y sistemas visuales sin relleno corporativo.',
        createdAt: 'Hace 1 día',
        content: 'Clips cortos de 3.5 a 5 segundos con un único movimiento de cámara (`slow dolly-in` o `subtle pan`) se ven muchísimo más estables que intentar meter 3 acciones en un solo render largo.',
      },
    ],
  },
  {
    id: 'th-5',
    title: 'Web App en React + Agente IA en n8n con DeepSeek sin complicarse la vida',
    category: 'Web & Automatización',
    author: 'Sofía Paredes',
    authorRole: 'Miembro Pro',
    authorRank: 'Creative Dev · Web Apps IA',
    authorPosts: 29,
    authorJoined: 'Ago 2026',
    authorBanner: 'cybergrid',
    authorAccentColor: 'cyan',
    authorUserbars: ['astro-creator', 'n8n-architect'],
    authorAchievements: ['account_created', 'profile_styled', 'upvoter'],
    authorSignature: 'Apps web rápidas en React + agentes ligeros.',
    reactionGifId: 'nano_flux_win',
    createdAt: 'Hace 4 días',
    body: 'Construí una web app pequeña con ayuda de Claude y solo le conecté un webhook en n8n con DeepSeek para clasificar consultas en JSON y mandar resumen al correo. Todo en una tarde.',
    upvotes: 24,
    views: 308,
    solved: true,
    replies: [
      {
        id: 'rep-5',
        author: 'Mateo Silva',
        role: 'Miembro Pro',
        authorRank: 'Builder & Prompt Engineer',
        authorPosts: 64,
        authorBanner: 'obsidian',
        authorUserbars: ['n8n-architect', 'prompt-alchemist'],
        authorSignature: 'Cada token cuenta cuando iteras 40 veces al día.',
        createdAt: 'Hace 3 días',
        content: 'Esa es la clave: usar n8n justo donde aporta (conectar el webhook al agente) sin intentar meter toda la app dentro de nodos.',
      },
    ],
  },
];

export const INITIAL_GATEWAYS: PaymentGatewayConfig[] = [
  {
    id: 'stripe',
    name: 'Stripe Billing',
    regionFocus: 'Global · Tarjetas, Apple Pay, Link',
    feeStructure: '2.9% + $0.30 USD por transacción',
    enabled: true,
    webhookUrl: 'https://api.astrolab.academy/webhooks/stripe',
    mode: 'Sandbox',
  },
  {
    id: 'lemonsqueezy',
    name: 'Lemon Squeezy (Merchant of Record)',
    regionFocus: 'Global · Gestiona impuestos/IVA automáticamente',
    feeStructure: '5% + $0.50 USD (sin dolores fiscales al iniciar)',
    enabled: true,
    webhookUrl: 'https://api.astrolab.academy/webhooks/lemonsqueezy',
    mode: 'Sandbox',
  },
  {
    id: 'mercadopago',
    name: 'Mercado Pago Suscripciones',
    regionFocus: 'México y LATAM · Tarjetas locales y SPEI/OXXO',
    feeStructure: '3.49% + IVA',
    enabled: false,
    webhookUrl: 'https://api.astrolab.academy/webhooks/mercadopago',
    mode: 'Sandbox',
  },
];

export const INITIAL_SALES: SalesTransaction[] = [
  {
    id: 'TX-9042',
    customerName: 'Valeria Rojas',
    customerEmail: 'valeria.rojas@estudio.mx',
    itemTitle: 'Membresía Comunidad AstroLab (Mensual)',
    amountUsd: 9,
    gateway: 'stripe',
    type: 'Suscripción Pro',
    status: 'Activo',
    date: '2026-12-01',
  },
  {
    id: 'TX-9041',
    customerName: 'Carlos Mendoza',
    customerEmail: 'cmendoza@clinicanorte.com',
    itemTitle: 'Mentoría 1:1 — Flujo Agentes + Trabajo Diario',
    amountUsd: 40,
    gateway: 'lemonsqueezy',
    type: 'Mentoría 1:1',
    status: 'Completado',
    date: '2026-11-30',
  },
  {
    id: 'TX-9039',
    customerName: 'Diego Navarro',
    customerEmail: 'diego.dev@correo.es',
    itemTitle: 'Membresía Comunidad AstroLab (Anual)',
    amountUsd: 79,
    gateway: 'stripe',
    type: 'Suscripción Pro',
    status: 'Activo',
    date: '2026-11-28',
  },
  {
    id: 'TX-9035',
    customerName: 'Sofía Paredes',
    customerEmail: 'sofia.p@creative.co',
    itemTitle: 'Creación de Aplicaciones Web y Páginas Web con Agentes e IA',
    amountUsd: STANDARD_COURSE_PRICE_USD,
    gateway: 'lemonsqueezy',
    type: 'Curso / Recurso',
    status: 'Completado',
    date: '2026-11-25',
  },
  {
    id: 'TX-9031',
    customerName: 'Andrés Salgado',
    customerEmail: 'asalgado@consultores.cl',
    itemTitle: 'Generación de Video con Seedance, Veo, Higgsfield Genjutsu',
    amountUsd: STANDARD_COURSE_PRICE_USD,
    gateway: 'stripe',
    type: 'Curso / Recurso',
    status: 'Completado',
    date: '2026-11-22',
  },
];

export const INITIAL_MILESTONES: ExecutionMilestone[] = [
  {
    id: 'ms-1',
    phase: 'Fase 1 · Días 1–30',
    title: 'Empaquetar 1 Guía + Prompt Pack gratuito basado en preguntas reales',
    actionDetail: 'Toma la duda que más te repiten (cómo trabajar con Claude/Gemini/DeepSeek y ahorrar tokens) y publícala como recurso abierto para captar suscriptores.',
    deliverable: 'Link público en BioHub / the.astro.os captando primeros 30 correos.',
    completed: true,
  },
  {
    id: 'ms-2',
    phase: 'Fase 1 · Días 1–30',
    title: 'Validar 3 sesiones piloto pagadas (Mentoría 1:1 de casos reales)',
    actionDetail: 'Ofrece a quienes ya te consultan una sesión de 75 min "Trae tu flujo de trabajo, app o video y lo armamos en vivo" a precio accesible ($40 USD).',
    deliverable: '3 casos documentados y primeros testimonios reales.',
    completed: false,
  },
  {
    id: 'ms-3',
    phase: 'Fase 2 · Días 31–60',
    title: 'Lanzar Primer Taller Práctico de Media IA + Web Apps con Agentes',
    actionDetail: 'Usa una demo en vivo (Nano Banana/Flux + Prompt Album o Web App en React) y convierte la grabación en módulo del Kit.',
    deliverable: 'Curso grabado #1 + $290–$390 USD en ventas iniciales.',
    completed: false,
  },
  {
    id: 'ms-4',
    phase: 'Fase 2 · Días 31–60',
    title: 'Conectar Lemon Squeezy o Stripe + Automatización de accesos',
    actionDetail: 'Usa webhooks sencillos en n8n o backend para automatizar el alta de miembros, entrega de Skills y acceso al Prompt Album.',
    deliverable: 'Sistema de cobro recurrente funcionando 24/7 sin gestión manual.',
    completed: false,
  },
  {
    id: 'ms-5',
    phase: 'Fase 3 · Días 61–90',
    title: 'Escalar Membresía ($9/mes) con Prompt Album, Logros y Foro Clásico',
    actionDetail: 'Todos pueden crear usuario gratis y leer el foro; quien quiera prompts completos, cursos de media IA y cosméticos propios del perfil activa membresía.',
    deliverable: 'Meta inicial realista: 50–90 miembros recurrentes ($450–$810 USD/mes secundarios).',
    completed: false,
  },
];

export const INITIAL_PROMPT_ALBUM: PromptAlbumItem[] = [
  {
    id: 'prompt-img-product-noir',
    title: 'Fotografía Comercial de Producto Dark Editorial (Nano Banana / Flux)',
    category: 'Imágenes',
    modelTarget: 'Nano Banana · Flux · GPT Image',
    summary: 'Estética minimalista sobre piedra volcánica húmeda con luz lateral suave y reflejos cian sutiles.',
    promptText:
      'Minimalist commercial studio photography of [PRODUCTO_O_BOTELLA] resting on dark wet basalt stone next to a smoked glass prism, single crisp diffused side rim light, subtle cool cyan atmospheric mist reflection, ultra-sharp material texture, Leica 50mm f/2 lens, dark charcoal backdrop #050510, editorial luxury grade, 8k photorealistic.',
    usageTips: 'Sustituye [PRODUCTO_O_BOTELLA] por tu producto físico. En Flux da acabados metálicos muy reales; en Nano Banana úsalo para iterar etiquetas.',
    variables: ['[PRODUCTO_O_BOTELLA]'],
    previewImageUrl: PROMPT_PREVIEW_ART_IMAGE,
    previewStyle: 'photo',
    published: true,
    createdAt: '2026-12-01',
  },
  {
    id: 'prompt-vid-cinema-architectural',
    title: 'Plano Cinematográfico con Dolly-In (Seedance / Veo / Genjutsu)',
    category: 'Videos',
    modelTarget: 'Seedance · Veo · Higgsfield Genjutsu',
    summary: 'Secuencia anamórfica estable de 5 segundos con lluvia ligera, reflejos en asfalto y desplazamiento lento de cámara.',
    promptText:
      'Cinematic wide-angle shot inside a brutalist concrete courtyard during blue hour right after rain. [SUJETO_PRINCIPAL] centered in frame. Slow smooth dolly-in camera movement over 5 seconds, subtle cool cyan reflections shimmering on wet asphalt, gentle mist drift, natural anamorphic 35mm film grain, steady exposure, realistic shadows.',
    usageTips: 'Úsalo primero como Image-to-Video cargando tu keyframe inicial; mantén una sola acción de cámara por clip para evitar saltos.',
    variables: ['[SUJETO_PRINCIPAL]'],
    previewImageUrl: PROMPT_PREVIEW_MOTION_IMAGE,
    previewStyle: 'cinema',
    published: true,
    createdAt: '2026-12-01',
  },
  {
    id: 'prompt-web-cosmic-landing',
    title: 'Arquitecto de Landing Pages Dark Mode con Agentes (React + Tailwind)',
    category: 'Páginas Web',
    modelTarget: 'Claude · Gemini · Cursor',
    summary: 'Genera interfaces React + Tailwind v4 con glassmorphism oscuro, jerarquía clara y responsive móvil limpio.',
    promptText:
      'Actúa como Senior Product Designer y Frontend Engineer. Construye una landing page en React + TypeScript + Tailwind v4 para [NOMBRE_PROYECTO] enfocada en [OBJETIVO_CONVERSION]. Paleta obligatoria: fondo base #050510, superficies translúcidas con borde superior biselado rgba(255,255,255,0.12), acento cian #00F0FF reservado al 10% para acciones primarias. Optimiza la vista móvil (<430px) con navegación en barra inferior y targets táctiles >=44px.',
    usageTips: 'Pega este prompt antes de pedir componentes a Claude o Gemini; te ahorrará iteraciones de corrección en móvil.',
    variables: ['[NOMBRE_PROYECTO]', '[OBJETIVO_CONVERSION]'],
    previewStyle: 'web',
    published: true,
    createdAt: '2026-11-30',
  },
  {
    id: 'prompt-slides-pitch-deck',
    title: 'Guion de Video YouTube + 4 Reels Automatizados (Multi-Modelo)',
    category: 'Diapositivas',
    modelTarget: 'Gemini · DeepSeek · MiMo · Katana',
    summary: 'Convierte un tema complejo en 1 guion largo estructurado para YouTube y 4 cortes verticales listos para Higgsfield Katana.',
    promptText:
      'Eres director de contenido técnico en YouTube y Reels. Toma este tema: "[TEMA_DEL_VIDEO]". Entrega: 1) Hook visual de 12 segundos sin rodeos, 2) Estructura de 5 bloques para video YouTube de 8 min con indicaciones de B-roll para Higgsfield Katana, 3) 4 guiones verticales de 35 segundos listos para Reels/Shorts con texto en pantalla.',
    usageTips: 'Genera el borrador con DeepSeek o MiMo y pule el gancho inicial con Claude o Gemini.',
    variables: ['[TEMA_DEL_VIDEO]'],
    previewStyle: 'slides',
    published: true,
    createdAt: '2026-11-29',
  },
  {
    id: 'prompt-project-n8n-blueprint',
    title: 'Optimizador de Contexto & Tokens para Agentes de Trabajo',
    category: 'Proyectos',
    modelTarget: 'Claude · Gemini · DeepSeek',
    summary: 'Compacta documentos extensos o especificaciones de proyecto en un briefing mínimo de alto rendimiento.',
    promptText:
      'Actúa como Arquitecto de Contexto LLM. Lee el siguiente material sobre "[NOMBRE_TAREA]" y comprímelo en un briefing reutilizable de máximo 25 líneas: 1) Objetivo exacto, 2) Restricciones no negociables, 3) Formato de salida esperado, 4) Lista mínima de archivos/datos necesarios. Elimina repeticiones y relleno.',
    usageTips: 'Ejecútalo al abrir una nueva sesión para trabajar más rápido gastando menos de la mitad de tokens.',
    variables: ['[NOMBRE_TAREA]'],
    previewStyle: 'project',
    published: true,
    createdAt: '2026-11-28',
  },
  {
    id: 'prompt-copy-offer-natural',
    title: 'Redactor de Oferta Clara y Humana (Sin Lenguaje Agresivo)',
    category: 'Texto & Copy',
    modelTarget: 'Gemini · ChatGPT · Claude',
    summary: 'Transforma tus proyectos técnicos en mensajes honestos, concretos y profesionales para web, hilos o redes.',
    promptText:
      'Redacta la descripción pública para [PRODUCTO_O_TALLER] dirigida a [TIPO_DE_PUBLICO]. Tono: directo, cercano, profesional y sin exageraciones de marketing ("revolucionario", "10x", "últimos lugares"). Estructura: 1) Qué problema real resuelve en 2 líneas, 2) Qué incluye exactamente en archivos o práctica, 3) Para quién SÍ es y para quién NO es, 4) Llamado a la acción tranquilo y transparente.',
    usageTips: 'Úsalo para redactar descripciones de cursos, posts de lanzamiento en LinkedIn o hilos fijados en comunidades.',
    variables: ['[PRODUCTO_O_TALLER]', '[TIPO_DE_PUBLICO]'],
    previewStyle: 'copy',
    published: true,
    createdAt: '2026-11-27',
  },
];
