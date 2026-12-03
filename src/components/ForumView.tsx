import {
  ArrowLeft,
  ArrowUp,
  Bold,
  Check,
  CheckCircle2,
  Code2,
  ExternalLink,
  Flame,
  FolderOpen,
  Italic,
  MessageSquare,
  Pin,
  Plus,
  Quote,
  Search,
  Send,
  SlidersHorizontal,
  SmilePlus,
  Star,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import {
  ACHIEVEMENTS,
  FORUM_REACTION_GIFS,
  FORUM_USERBARS,
  MEMBERSHIP_MONTHLY_USD,
  POSTBIT_BANNERS,
  PROFILE_ACCENT_STYLES,
} from '../data/academyData';
import {
  AchievementId,
  ForumCategory,
  ForumMemberProfile,
  ForumReactionGifId,
  ForumThread,
  PostbitBannerId,
  ProfileAccentColor,
  UserbarId,
} from '../types/academy';
import { clampText, sanitizeExternalUrl } from '../utils/sanitize';
import { playSwitch, playTap, playUnlock } from '../utils/soundFx';
import { ForumReactionGif } from './ForumReactionGif';

interface ForumViewProps {
  threads: ForumThread[];
  isMemberPro: boolean;
  isModerator?: boolean;
  memberProfile: ForumMemberProfile;
  unlockedAchievements?: AchievementId[];
  onUpdateProfile: (profile: ForumMemberProfile) => void;
  onUnlockPro: () => void;
  onGoToUserStudio?: () => void;
  onToggleUpvote: (threadId: string) => void;
  onToggleSolved: (threadId: string) => void;
  onAddReply: (
    threadId: string,
    content: string,
    profile: ForumMemberProfile,
    reactionGifId?: ForumReactionGifId
  ) => void;
  onCreateThread: (
    title: string,
    category: Exclude<ForumCategory, 'Todos'>,
    body: string,
    profile: ForumMemberProfile,
    reactionGifId?: ForumReactionGifId
  ) => void;
}

const SUBFORUMS: Array<{
  id: Exclude<ForumCategory, 'Todos'>;
  description: string;
}> = [
  {
    id: 'Agentes IA',
    description: 'Claude, Gemini y DeepSeek en el día a día laboral y flujos guiados.',
  },
  {
    id: 'Tokens & Prompts',
    description: 'Ahorro de tokens, ventana de contexto y comparativas de Prompt Engineering.',
  },
  {
    id: 'Imágenes & Video IA',
    description: 'Nano Banana, Flux, GPT Image, Seedance, Veo, Genjutsu y Reels/YouTube.',
  },
  {
    id: 'Web & Automatización',
    description: 'Apps web con IA, páginas en React/Tailwind y agentes en n8n.',
  },
];

const FORUM_CATEGORIES: ForumCategory[] = [
  'Todos',
  'Agentes IA',
  'Tokens & Prompts',
  'Imágenes & Video IA',
  'Web & Automatización',
];

const TOPIC_PREFIXES = ['[AGENTES IA]', '[TOKENS / PROMPT]', '[MEDIA IA]', '[WEB / N8N]'];
const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function FormattedPostContent({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-2.5 text-sm sm:text-[15px] text-slate-200 leading-relaxed">
      {lines.map((line, idx) => {
        if (line.startsWith('> ')) {
          return (
            <blockquote
              key={idx}
              className="px-3.5 py-2.5 rounded-lg bg-[#050510]/85 border border-white/10 text-xs sm:text-sm text-slate-300 italic"
            >
              {line.slice(2)}
            </blockquote>
          );
        }
        if (line.trim() === '') {
          return <div key={idx} className="h-1" />;
        }
        const parts = line.split(/(`[^`]+`)/g);
        return (
          <p key={idx}>
            {parts.map((part, pIdx) =>
              part.startsWith('`') && part.endsWith('`') ? (
                <code
                  key={pIdx}
                  className="px-1.5 py-0.5 mx-0.5 rounded bg-[#050510] border border-white/15 font-mono text-xs text-[#00F0FF]"
                >
                  {part.slice(1, -1)}
                </code>
              ) : (
                <span key={pIdx}>{part}</span>
              )
            )}
          </p>
        );
      })}
    </div>
  );
}

function getInitials(name: string) {
  return name
    .replace(/\(.*\)/, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

function getAccentHex(color?: ProfileAccentColor): string {
  return PROFILE_ACCENT_STYLES.find((a) => a.id === color)?.hex ?? '#00F0FF';
}

function RankStars({ posts }: { posts: number }) {
  const stars = posts >= 200 ? 5 : posts >= 50 ? 4 : posts >= 20 ? 3 : 2;
  return (
    <div className="flex items-center gap-0.5" aria-label={`Nivel ${stars} de 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-3 h-3 ${i < stars ? 'fill-[#00F0FF] text-[#00F0FF]' : 'text-white/15'}`}
        />
      ))}
    </div>
  );
}

// Classic 2000s Forum Rectangular Userbar
function ClassicUserbar({ id }: { id: UserbarId }) {
  const def = FORUM_USERBARS.find((b) => b.id === id);
  if (!def) return null;
  return (
    <div
      style={{
        background: def.gradient,
        borderColor: `${def.accentColor}55`,
      }}
      className="relative w-full max-w-[168px] h-[20px] border rounded-[2px] overflow-hidden flex items-center justify-between px-2 select-none"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1/2 bg-white/[0.09] pointer-events-none"
      />
      <span className="w-1.5 h-1.5 shrink-0" style={{ backgroundColor: def.accentColor }} />
      <span className="font-mono text-[9px] font-bold tracking-[0.12em] text-white truncate">
        {def.label}
      </span>
    </div>
  );
}

function PostbitBannerHeader({
  bannerId,
  customBannerDataUrl,
}: {
  bannerId?: PostbitBannerId;
  customBannerDataUrl?: string;
}) {
  const banner = POSTBIT_BANNERS.find((b) => b.id === bannerId) ?? POSTBIT_BANNERS[0];
  if (customBannerDataUrl) {
    return (
      <div className="h-16 w-full border-b border-white/10 relative overflow-hidden bg-[#050510]">
        <img
          src={customBannerDataUrl}
          alt="Banner de usuario"
          className="w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#080C1F]/70 via-transparent to-transparent"
        />
      </div>
    );
  }
  return (
    <div
      style={{ background: banner.cssBackground }}
      className="h-14 w-full border-b border-white/10 relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[1px]"
        style={{ backgroundColor: `${banner.borderAccent}66` }}
      />
    </div>
  );
}

function ReactionGifPicker({
  selected,
  onSelect,
}: {
  selected?: ForumReactionGifId;
  onSelect: (id?: ForumReactionGifId) => void;
}) {
  return (
    <div className="space-y-2 rounded-xl bg-[#050510]/65 border border-white/10 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono text-[#00F0FF] inline-flex items-center gap-1.5">
          <SmilePlus className="w-3.5 h-3.5" />
          Adjuntar GIF de Reacción (opcional)
        </span>
        {selected && (
          <button
            type="button"
            onClick={() => onSelect(undefined)}
            className="text-[11px] text-slate-400 hover:text-white"
          >
            Quitar GIF
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {FORUM_REACTION_GIFS.map((gif) => {
          const active = selected === gif.id;
          return (
            <button
              key={gif.id}
              type="button"
              onClick={() => onSelect(active ? undefined : gif.id)}
              className={`px-2.5 py-1.5 text-[11px] font-medium rounded-lg border whitespace-nowrap shrink-0 transition-all ${
                active
                  ? 'bg-[#00F0FF]/18 border-[#00F0FF] text-white'
                  : 'bg-white/[0.04] border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              {gif.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ForumView({
  threads,
  isMemberPro,
  isModerator = false,
  memberProfile,
  unlockedAchievements = [],
  onUpdateProfile,
  onUnlockPro,
  onGoToUserStudio,
  onToggleUpvote,
  onToggleSolved,
  onAddReply,
  onCreateThread,
}: ForumViewProps) {
  const canParticipate = isMemberPro || isModerator;
  const [selectedCategory, setSelectedCategory] = useState<ForumCategory>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [boardMode, setBoardMode] = useState<'index' | 'thread'>('index');
  const [selectedThreadId, setSelectedThreadId] = useState<string>(threads[0]?.id ?? '');
  const [replyText, setReplyText] = useState('');
  const [replyGifId, setReplyGifId] = useState<ForumReactionGifId | undefined>(undefined);
  const [isComposingNew, setIsComposingNew] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Draft profile editor state
  const [draftProfile, setDraftProfile] = useState<ForumMemberProfile>(memberProfile);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<ForumCategory, 'Todos'>>('Agentes IA');
  const [newBody, setNewBody] = useState('');
  const [newThreadGifId, setNewThreadGifId] = useState<ForumReactionGifId | undefined>(undefined);
  const replyInputRef = useRef<HTMLTextAreaElement | null>(null);

  const filteredThreads = threads
    .filter((t) => {
      const matchesCat = selectedCategory === 'Todos' || t.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.body.toLowerCase().includes(q) ||
        t.author.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    })
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  const activeThread =
    threads.find((t) => t.id === selectedThreadId) ?? filteredThreads[0] ?? null;

  const openThread = (id: string) => {
    playTap();
    setSelectedThreadId(id);
    setReplyText('');
    setReplyGifId(undefined);
    setBoardMode('thread');
  };

  const insertFormatting = (snippet: string) => {
    playTap();
    setReplyText((prev) => (prev ? `${prev}\n${snippet}` : snippet));
    replyInputRef.current?.focus();
  };

  const handleQuotePost = (author: string, body: string) => {
    const firstLine = body.split('\n')[0].slice(0, 140);
    insertFormatting(`> Cita de ${author}: "${firstLine}..."`);
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    playUnlock();
    onAddReply(activeThread.id, replyText.trim(), memberProfile, replyGifId);
    setReplyText('');
    setReplyGifId(undefined);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    playUnlock();
    onCreateThread(newTitle.trim(), newCategory, newBody.trim(), memberProfile, newThreadGifId);
    setNewTitle('');
    setNewBody('');
    setNewThreadGifId(undefined);
    setIsComposingNew(false);
    setBoardMode('index');
  };

  const handleToggleDraftUserbar = (barId: UserbarId) => {
    setDraftProfile((prev) => {
      const exists = prev.userbars.includes(barId);
      if (exists) {
        return { ...prev, userbars: prev.userbars.filter((id) => id !== barId) };
      }
      if (prev.userbars.length >= 3) {
        return { ...prev, userbars: [...prev.userbars.slice(1), barId] };
      }
      return { ...prev, userbars: [...prev.userbars, barId] };
    });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const safeLink = sanitizeExternalUrl(draftProfile.signatureLink);
    const cleaned: ForumMemberProfile = {
      ...memberProfile,
      displayName: clampText(draftProfile.displayName, 50, 'Miembro AstroLab') || 'Miembro AstroLab',
      customTitle: clampText(draftProfile.customTitle, 70, 'Miembro Verificado') || 'Miembro Verificado',
      bannerId: draftProfile.bannerId,
      userbars: draftProfile.userbars.slice(0, 3),
      signature: clampText(draftProfile.signature, 160),
      signatureLink: safeLink ?? undefined,
    };
    onUpdateProfile(cleaned);
    setDraftProfile(cleaned);
    setIsEditingProfile(false);
  };

  const totalReplies = threads.reduce((acc, t) => acc + t.replies.length, 0);

  return (
    <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 py-5 sm:py-10 space-y-5 sm:space-y-6 pb-20">
      {/* Welcoming Forum Header */}
      <div className="astro-glass-elevated border border-white/12 rounded-2xl p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#00F0FF]">
            Foro Clásico AstroLab · Lectura abierta para la comunidad
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Foro de Agentes, Tokens, Media IA y Desarrollo Web
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Comparte comparativas entre Claude, Gemini, DeepSeek, Nano Banana, Flux, Seedance o Veo. Reacciona con GIFs y luce tu banner, userbars y logros en cada mensaje.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {canParticipate ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setDraftProfile(memberProfile);
                  setIsEditingProfile((v) => !v);
                  setIsComposingNew(false);
                }}
                className="astro-btn-tactile inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white border border-white/15 rounded-xl transition-colors whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#00F0FF]" />
                {isEditingProfile ? 'Cerrar Editor' : 'Editar Firma'}
              </button>
              {onGoToUserStudio && (
                <button
                  type="button"
                  onClick={onGoToUserStudio}
                  className="astro-btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-300 border border-amber-300/30 rounded-xl whitespace-nowrap"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  Avatar/GIF & Logros ({unlockedAchievements.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsComposingNew((v) => !v);
                  setIsEditingProfile(false);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-xl transition-all whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                {isComposingNew ? 'Cerrar Borrador' : 'Abrir Nuevo Tema'}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onUnlockPro}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-xl transition-all whitespace-nowrap"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Participar (${MEMBERSHIP_MONTHLY_USD}/mes)
            </button>
          )}
        </div>
      </div>

      {/* QUICK PROFILE CUSTOMIZATION STUDIO */}
      <AnimatePresence>
        {isEditingProfile && canParticipate && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: SMOOTH_EASE }}
            onSubmit={handleSaveProfile}
            className="astro-glass-elevated border border-[#00F0FF]/45 rounded-xl p-6 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Edición Rápida de Postbit en el Foro
                </h2>
                <p className="text-xs text-slate-400">
                  Para subir tu propio Avatar o Banner GIF ve a la pestaña Usuario.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Cancelar
              </button>
            </div>

            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="profile-display-name" className="block text-xs font-medium text-slate-300 mb-1">
                      Nombre o Handle en el Foro
                    </label>
                    <input
                      id="profile-display-name"
                      type="text"
                      required
                      maxLength={50}
                      value={draftProfile.displayName}
                      onChange={(e) =>
                        setDraftProfile((p) => ({ ...p, displayName: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 text-sm bg-[#050510]/85 border border-white/15 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-custom-title" className="block text-xs font-medium text-slate-300 mb-1">
                      Título Personalizado
                    </label>
                    <input
                      id="profile-custom-title"
                      type="text"
                      required
                      maxLength={70}
                      value={draftProfile.customTitle}
                      onChange={(e) =>
                        setDraftProfile((p) => ({ ...p, customTitle: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 text-sm bg-[#050510]/85 border border-white/15 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
                    />
                  </div>
                </div>

                {/* Banner Selector */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-300">Banner de Cabecera</p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {POSTBIT_BANNERS.map((b) => {
                      const active = draftProfile.bannerId === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setDraftProfile((p) => ({ ...p, bannerId: b.id }))}
                          className={`rounded-lg overflow-hidden border text-left transition-all ${
                            active ? 'border-[#00F0FF] ring-1 ring-[#00F0FF]' : 'border-white/15 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <div style={{ background: b.cssBackground }} className="h-9 w-full" />
                          <p className="px-2 py-1.5 text-[11px] font-medium text-white bg-[#050510] truncate">
                            {b.name}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Userbars Selector (up to 3) */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-300">
                    Insignias / Userbars Clásicos (elige hasta 3)
                  </p>
                  <div className="grid sm:grid-cols-3 gap-2.5">
                    {FORUM_USERBARS.map((bar) => {
                      const equipped = draftProfile.userbars.includes(bar.id);
                      return (
                        <button
                          key={bar.id}
                          type="button"
                          onClick={() => handleToggleDraftUserbar(bar.id)}
                          className={`p-2 rounded-lg border flex items-center justify-between gap-2 transition-all ${
                            equipped
                              ? 'border-[#00F0FF] bg-[#00F0FF]/10'
                              : 'border-white/10 bg-[#050510]/60 hover:border-white/25'
                          }`}
                        >
                          <ClassicUserbar id={bar.id} />
                          {equipped && <Check className="w-3.5 h-3.5 text-[#00F0FF] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Signature */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="profile-signature" className="block text-xs font-medium text-slate-300 mb-1">
                      Firma al pie de tus posts
                    </label>
                    <input
                      id="profile-signature"
                      type="text"
                      maxLength={160}
                      value={draftProfile.signature}
                      onChange={(e) =>
                        setDraftProfile((p) => ({ ...p, signature: e.target.value }))
                      }
                      placeholder="Tu lema o stack favorito..."
                      className="w-full px-3.5 py-2 text-sm bg-[#050510]/85 border border-white/15 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-signature-link" className="block text-xs font-medium text-slate-300 mb-1">
                      Enlace de Portafolio / GitHub (https://)
                    </label>
                    <input
                      id="profile-signature-link"
                      type="url"
                      maxLength={300}
                      value={draftProfile.signatureLink ?? ''}
                      onChange={(e) =>
                        setDraftProfile((p) => ({ ...p, signatureLink: e.target.value }))
                      }
                      placeholder="https://github.com/tuusuario"
                      className="w-full px-3.5 py-2 text-sm font-mono bg-[#050510]/85 border border-white/15 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
                    />
                  </div>
                </div>
              </div>

              {/* Live Postbit Preview */}
              <div className="lg:col-span-4 space-y-2">
                <p className="text-xs font-mono text-[#00F0FF]">Vista previa en vivo</p>
                <div className="border border-white/15 rounded-xl overflow-hidden bg-[#080C1F]">
                  <PostbitBannerHeader
                    bannerId={draftProfile.bannerId}
                    customBannerDataUrl={draftProfile.customBannerDataUrl}
                  />
                  <div className="p-4 -mt-7 space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FF007A] to-[#00F0FF] p-[1px] overflow-hidden">
                      {draftProfile.avatarDataUrl ? (
                        <img
                          src={draftProfile.avatarDataUrl}
                          alt={draftProfile.displayName}
                          className="w-full h-full rounded-[11px] object-cover"
                        />
                      ) : (
                        <div className="w-full h-full rounded-[11px] bg-[#050510] flex items-center justify-center font-display text-sm font-bold text-white">
                          {getInitials(draftProfile.displayName || 'AM')}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="font-display font-bold text-white text-sm">
                        {draftProfile.displayName}
                      </p>
                      <p className="text-xs text-[#00F0FF]">{draftProfile.customTitle}</p>
                      <RankStars posts={248} />
                    </div>
                    <div className="space-y-1.5 pt-1">
                      {draftProfile.userbars.map((barId) => (
                        <ClassicUserbar key={barId} id={barId} />
                      ))}
                    </div>
                    <div className="pt-2 border-t border-white/10 text-[11px] font-mono text-slate-400">
                      <p>{draftProfile.signature}</p>
                      {draftProfile.signatureLink && (
                        <p className="text-[#00F0FF] truncate mt-0.5">{draftProfile.signatureLink}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-white/10">
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-lg transition-all"
              >
                Guardar Personalización
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* New Thread Form */}
      {isComposingNew && canParticipate && (
        <motion.form
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: SMOOTH_EASE }}
          onSubmit={handleCreateSubmit}
          className="astro-glass-elevated border border-[#00F0FF]/40 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="font-display text-lg font-bold text-white">Crear Nuevo Tema en el Tablero</h2>
            <button
              type="button"
              onClick={() => setIsComposingNew(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Cancelar
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400">Prefijo rápido:</span>
            {TOPIC_PREFIXES.map((prefix) => (
              <button
                key={prefix}
                type="button"
                onClick={() =>
                  setNewTitle((prev) => (prev.startsWith('[') ? prev : `${prefix} ${prev}`))
                }
                className="px-2.5 py-1 text-[11px] font-mono text-[#00F0FF] bg-white/5 hover:bg-white/10 border border-white/10 rounded-md transition-colors"
              >
                {prefix}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="forum-title" className="block text-xs font-medium text-slate-300 mb-1">
                Asunto del tema
              </label>
              <input
                id="forum-title"
                type="text"
                required
                maxLength={140}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ej. [MEDIA IA] Prompt para iluminación de producto en Flux + Nano Banana"
                className="w-full px-3.5 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
              />
            </div>
            <div>
              <label htmlFor="forum-cat" className="block text-xs font-medium text-slate-300 mb-1">
                Subforo
              </label>
              <select
                id="forum-cat"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as Exclude<ForumCategory, 'Todos'>)}
                className="w-full px-3.5 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
              >
                <option value="Agentes IA">Agentes IA</option>
                <option value="Tokens & Prompts">Tokens & Prompts</option>
                <option value="Imágenes & Video IA">Imágenes & Video IA</option>
                <option value="Web & Automatización">Web & Automatización</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="forum-body" className="block text-xs font-medium text-slate-300 mb-1">
              Mensaje (usa `comillas invertidas` para comandos, modelos o prompts)
            </label>
            <textarea
              id="forum-body"
              rows={4}
              required
              maxLength={4000}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Comparte tu prompt, duda sobre Claude/Gemini/DeepSeek, flujo de video o proyecto web..."
              className="w-full px-3.5 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
            />
          </div>

          <ReactionGifPicker selected={newThreadGifId} onSelect={setNewThreadGifId} />

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-[#050510] bg-[#00F0FF] hover:brightness-110 rounded-lg transition-all"
            >
              Publicar en el Foro
            </button>
          </div>
        </motion.form>
      )}

      {/* Structured Subforums Directory Grid */}
      {boardMode === 'index' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {SUBFORUMS.map((sub, idx) => {
            const subThreads = threads.filter((t) => t.category === sub.id);
            const subReplies = subThreads.reduce((acc, t) => acc + t.replies.length, 0);
            const isSelected = selectedCategory === sub.id;
            const accentStyles = [
              { bar: 'from-[#00F0FF] to-[#38BDF8]', text: 'text-[#00F0FF]', ring: 'border-[#00F0FF] bg-[#00F0FF]/10' },
              { bar: 'from-[#A78BFA] to-[#818CF8]', text: 'text-[#A78BFA]', ring: 'border-[#A78BFA] bg-[#A78BFA]/10' },
              { bar: 'from-[#FF007A] to-[#F472B6]', text: 'text-[#FF007A]', ring: 'border-[#FF007A] bg-[#FF007A]/10' },
              { bar: 'from-[#34D399] to-[#2DD4BF]', text: 'text-[#34D399]', ring: 'border-[#34D399] bg-[#34D399]/10' },
            ][idx % 4];

            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => {
                  playSwitch();
                  setSelectedCategory(isSelected ? 'Todos' : sub.id);
                }}
                className={`relative overflow-hidden text-left p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between gap-3 ${
                  isSelected
                    ? `astro-glass-elevated ${accentStyles.ring}`
                    : 'astro-glass border-white/10 hover:border-white/25 hover:bg-white/[0.04]'
                }`}
              >
                <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${accentStyles.bar} opacity-80`} />
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-white">{sub.id}</span>
                    <FolderOpen
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? accentStyles.text : 'text-slate-400'
                      }`}
                    />
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{sub.description}</p>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 tabular-nums pt-2.5 border-t border-white/10">
                  <span className={accentStyles.text}>{subThreads.length} temas</span>
                  <span className="text-slate-400">{subReplies} respuestas</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Breadcrumb + Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {boardMode === 'thread' && activeThread ? (
            <button
              type="button"
              onClick={() => {
                playSwitch();
                setBoardMode('index');
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#00F0FF] bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver al Índice del Foro
            </button>
          ) : (
            <div className="flex items-center gap-1 p-1 bg-white/5 border border-white/10 rounded-xl overflow-x-auto no-scrollbar max-w-full">
              {FORUM_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playSwitch();
                    setSelectedCategory(cat);
                  }}
                  className={`relative px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat ? 'text-[#050510]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {selectedCategory === cat && (
                    <motion.span
                      layoutId="forum-cat-bg"
                      transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                      className="absolute inset-0 bg-[#00F0FF] rounded-lg -z-10"
                    />
                  )}
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (boardMode === 'thread') setBoardMode('index');
            }}
            placeholder="Buscar modelos, prompts o temas..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#080B1A] border border-white/15 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
          />
        </div>
      </div>

      {/* MODE 1: CLASSIC BOARD INDEX TABLE */}
      {boardMode === 'index' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: SMOOTH_EASE }}
          className="astro-glass border border-white/15 rounded-xl overflow-hidden"
        >
          <div className="grid grid-cols-12 gap-4 px-5 py-3 bg-gradient-to-r from-[#0E1535] to-[#1A102B] border-b border-white/15 text-xs font-mono font-semibold text-slate-300">
            <div className="col-span-12 md:col-span-7">Tema / Autor</div>
            <div className="hidden md:block md:col-span-2 text-center">Respuestas · Vistas</div>
            <div className="hidden md:block md:col-span-3 text-right">Último Mensaje</div>
          </div>

          <div className="divide-y divide-white/10">
            {filteredThreads.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-400">
                No hay temas que coincidan con tu búsqueda.
              </div>
            ) : (
              filteredThreads.map((thread) => {
                const lastReply = thread.replies[thread.replies.length - 1];
                const lastAuthor = lastReply ? lastReply.author : thread.author;
                const lastTime = lastReply ? lastReply.createdAt : thread.createdAt;
                const isHot = thread.upvotes >= 22 || thread.replies.length >= 2;

                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => openThread(thread.id)}
                    className={`group w-full text-left grid grid-cols-12 gap-4 px-4 sm:px-5 py-4 items-center transition-all duration-150 hover:bg-white/[0.05] ${
                      thread.pinned ? 'bg-[#00F0FF]/[0.04]' : ''
                    }`}
                  >
                    <div className="col-span-12 md:col-span-7 flex items-start gap-3.5 min-w-0">
                      <div
                        className={`mt-0.5 w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                          thread.pinned
                            ? 'bg-[#00F0FF]/15 border-[#00F0FF]/45 text-[#00F0FF]'
                            : isHot
                            ? 'bg-[#FF007A]/15 border-[#FF007A]/45 text-[#FF007A]'
                            : 'bg-white/5 border-white/10 text-slate-300'
                        }`}
                      >
                        {thread.pinned ? (
                          <Pin className="w-4 h-4" />
                        ) : isHot ? (
                          <Flame className="w-4 h-4" />
                        ) : (
                          <MessageSquare className="w-4 h-4" />
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span className="font-medium text-[#00F0FF]">{thread.category}</span>
                          {thread.reactionGifId && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#FF007A] font-mono text-[11px]">Con GIF</span>
                            </>
                          )}
                          {thread.solved && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-400 font-medium inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Resuelto
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="font-display text-sm sm:text-base font-semibold text-white group-hover:text-[#00F0FF] transition-colors leading-snug">
                          {thread.title}
                        </h3>

                        <p className="text-xs text-slate-400">
                          Iniciado por <span className="text-slate-200 font-medium">{thread.author}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{thread.createdAt}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="tabular-nums">{thread.upvotes} votos</span>
                        </p>
                      </div>
                    </div>

                    <div className="hidden md:flex md:col-span-2 flex-col items-center justify-center text-xs font-mono tabular-nums">
                      <span className="text-sm font-semibold text-white">{thread.replies.length} resp.</span>
                      <span className="text-slate-400">{thread.views ?? 120} vistas</span>
                    </div>

                    <div className="hidden md:flex md:col-span-3 flex-col items-end text-right text-xs min-w-0">
                      <span className="font-medium text-slate-200 truncate max-w-full">{lastAuthor}</span>
                      <span className="text-slate-400">{lastTime}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </motion.div>
      )}

      {/* MODE 2: CLASSIC 2000s POSTBIT THREAD VIEW */}
      {boardMode === 'thread' && activeThread && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: SMOOTH_EASE }}
          className="space-y-5"
        >
          <div className="astro-glass-elevated border border-white/15 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="font-mono text-[#00F0FF]">{activeThread.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{activeThread.views ?? 180} lecturas</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{activeThread.replies.length + 1} mensajes en este hilo</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                {activeThread.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
              {canParticipate && (
                <button
                  type="button"
                  onClick={() => onToggleSolved(activeThread.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                    activeThread.solved
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                      : 'bg-white/5 border-white/15 text-slate-300 hover:text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {activeThread.solved ? 'Resuelto' : 'Marcar Resuelto'}
                </button>
              )}

              <motion.button
                type="button"
                whileTap={{ scale: 0.93 }}
                onClick={() => {
                  playTap();
                  onToggleUpvote(activeThread.id);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all tabular-nums ${
                  activeThread.hasUpvoted
                    ? 'bg-[#00F0FF] text-[#050510] border-[#00F0FF]'
                    : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/10'
                }`}
              >
                <ArrowUp className="w-3.5 h-3.5" />
                Útil ({activeThread.upvotes})
              </motion.button>
            </div>
          </div>

          {/* Post #1 (OP) */}
          {(() => {
            const opAccent = getAccentHex(activeThread.authorAccentColor);
            const opAchievementTitles = (activeThread.authorAchievements ?? [])
              .map((aid) => ACHIEVEMENTS.find((a) => a.id === aid)?.title)
              .filter(Boolean);

            return (
              <article className="astro-glass border border-white/15 rounded-xl overflow-hidden grid md:grid-cols-12">
                <aside className="md:col-span-3 bg-[#080C1F]/90 border-b md:border-b-0 md:border-r border-white/10 flex flex-col">
                  <PostbitBannerHeader
                    bannerId={activeThread.authorBanner}
                    customBannerDataUrl={activeThread.authorCustomBannerDataUrl}
                  />
                  <div className="p-5 -mt-8 flex md:flex-col items-start gap-3">
                    <div
                      style={{
                        borderColor: opAccent,
                        boxShadow: activeThread.authorAnimatedGlow
                          ? `0 0 16px -3px ${opAccent}88`
                          : undefined,
                      }}
                      className="w-14 h-14 rounded-xl border-2 bg-[#050510] overflow-hidden shrink-0 shadow-lg flex items-center justify-center font-display text-lg font-bold text-white"
                    >
                      {activeThread.authorAvatarDataUrl ? (
                        <img
                          src={activeThread.authorAvatarDataUrl}
                          alt={activeThread.author}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        getInitials(activeThread.author)
                      )}
                    </div>

                    <div className="space-y-1.5 min-w-0 w-full">
                      <p className="font-display font-bold text-white text-base leading-tight">
                        {activeThread.author}
                      </p>
                      <p style={{ color: opAccent }} className="text-xs font-medium">
                        {activeThread.authorRank ?? activeThread.authorRole}
                      </p>
                      <RankStars posts={activeThread.authorPosts ?? 14} />

                      {activeThread.authorUserbars && activeThread.authorUserbars.length > 0 && (
                        <div className="space-y-1 pt-2">
                          {activeThread.authorUserbars.map((barId) => (
                            <ClassicUserbar key={barId} id={barId} />
                          ))}
                        </div>
                      )}

                      {opAchievementTitles.length > 0 && (
                        <p
                          title={opAchievementTitles.join(' · ')}
                          className="pt-1 text-[11px] font-mono text-amber-300 inline-flex items-center gap-1"
                        >
                          <Trophy className="w-3 h-3 shrink-0" />
                          {opAchievementTitles.length} logros
                        </p>
                      )}

                      <div className="pt-1.5 text-[11px] font-mono text-slate-400 space-y-0.5 tabular-nums">
                        <p>Mensajes: {activeThread.authorPosts ?? 14}</p>
                        <p>Registro: {activeThread.authorJoined ?? 'Nov 2026'}</p>
                      </div>
                    </div>
                  </div>
                </aside>

                <div className="md:col-span-9 p-5 sm:p-6 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs text-slate-400 pb-3 border-b border-white/10">
                      <span>Publicado: {activeThread.createdAt}</span>
                      <div className="flex items-center gap-3">
                        {canParticipate && (
                          <button
                            type="button"
                            onClick={() => handleQuotePost(activeThread.author, activeThread.body)}
                            className="inline-flex items-center gap-1 text-slate-300 hover:text-[#00F0FF] transition-colors"
                          >
                            <Quote className="w-3.5 h-3.5" />
                            Citar
                          </button>
                        )}
                        <span className="font-mono text-slate-500">#1</span>
                      </div>
                    </div>

                    <FormattedPostContent text={activeThread.body} />

                    {activeThread.reactionGifId && (
                      <div className="pt-2">
                        <ForumReactionGif gifId={activeThread.reactionGifId} />
                      </div>
                    )}
                  </div>

                  {(() => {
                    const safeOpLink = sanitizeExternalUrl(activeThread.authorSignatureLink);
                    if (!activeThread.authorSignature && !safeOpLink) return null;
                    return (
                      <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
                        <span>{activeThread.authorSignature}</span>
                        {safeOpLink && (
                          <a
                            href={safeOpLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#00F0FF] hover:underline"
                          >
                            Portafolio
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </article>
            );
          })()}

          {/* Replies */}
          {activeThread.replies.map((reply, idx) => {
            const replyAccent = getAccentHex(
              reply.authorAccentColor ?? (reply.role === 'Instructor' ? 'magenta' : 'cyan')
            );
            const replyAchCount = reply.authorAchievements?.length ?? 0;

            return (
              <motion.article
                key={reply.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                className="astro-glass border border-white/15 rounded-xl overflow-hidden grid md:grid-cols-12"
              >
                <aside className="md:col-span-3 bg-[#080C1F]/90 border-b md:border-b-0 md:border-r border-white/10 flex flex-col">
                  <PostbitBannerHeader
                    bannerId={reply.authorBanner}
                    customBannerDataUrl={reply.authorCustomBannerDataUrl}
                  />
                  <div className="p-5 -mt-7 flex md:flex-col items-start gap-3">
                    <div
                      style={{
                        borderColor: replyAccent,
                        boxShadow: reply.authorAnimatedGlow
                          ? `0 0 14px -3px ${replyAccent}88`
                          : undefined,
                      }}
                      className="w-12 h-12 rounded-xl border-2 bg-[#050510] overflow-hidden shrink-0 shadow-lg flex items-center justify-center font-display text-sm font-bold text-white"
                    >
                      {reply.authorAvatarDataUrl ? (
                        <img
                          src={reply.authorAvatarDataUrl}
                          alt={reply.author}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        getInitials(reply.author)
                      )}
                    </div>

                    <div className="space-y-1.5 min-w-0 w-full">
                      <p className="font-display font-bold text-white text-sm leading-tight">
                        {reply.author}
                      </p>
                      <p style={{ color: replyAccent }} className="text-xs font-medium">
                        {reply.authorRank ?? reply.role}
                      </p>
                      <RankStars posts={reply.authorPosts ?? 22} />

                      {reply.authorUserbars && reply.authorUserbars.length > 0 && (
                        <div className="space-y-1 pt-2">
                          {reply.authorUserbars.map((barId) => (
                            <ClassicUserbar key={barId} id={barId} />
                          ))}
                        </div>
                      )}

                      {replyAchCount > 0 && (
                        <p className="pt-1 text-[11px] font-mono text-amber-300 inline-flex items-center gap-1">
                          <Trophy className="w-3 h-3 shrink-0" />
                          {replyAchCount} logros
                        </p>
                      )}

                      <p className="text-[11px] font-mono text-slate-400 pt-1 tabular-nums">
                        Mensajes: {reply.authorPosts ?? 22}
                      </p>
                    </div>
                  </div>
                </aside>

                <div className="md:col-span-9 p-5 sm:p-6 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs text-slate-400 pb-3 border-b border-white/10">
                      <span>Publicado: {reply.createdAt}</span>
                      <div className="flex items-center gap-3">
                        {canParticipate && (
                          <button
                            type="button"
                            onClick={() => handleQuotePost(reply.author, reply.content)}
                            className="inline-flex items-center gap-1 text-slate-300 hover:text-[#00F0FF] transition-colors"
                          >
                            <Quote className="w-3.5 h-3.5" />
                            Citar
                          </button>
                        )}
                        <span className="font-mono text-slate-500">#{idx + 2}</span>
                      </div>
                    </div>

                    <FormattedPostContent text={reply.content} />

                    {reply.reactionGifId && (
                      <div className="pt-2">
                        <ForumReactionGif gifId={reply.reactionGifId} />
                      </div>
                    )}
                  </div>

                  {(() => {
                    const safeReplyLink = sanitizeExternalUrl(reply.authorSignatureLink);
                    if (!reply.authorSignature && !safeReplyLink) return null;
                    return (
                      <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
                        <span>{reply.authorSignature}</span>
                        {safeReplyLink && (
                          <a
                            href={safeReplyLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#00F0FF] hover:underline"
                          >
                            Portafolio
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </motion.article>
            );
          })}

          {/* Quick-Reply Box */}
          {canParticipate ? (
            <form
              onSubmit={handleReplySubmit}
              className="astro-glass-elevated border border-white/15 rounded-xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <h3 className="font-display text-base font-bold text-white">
                  Responder como {memberProfile.displayName}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setDraftProfile(memberProfile);
                    setIsEditingProfile(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-xs text-[#00F0FF] hover:underline"
                >
                  Editar firma y userbars
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => insertFormatting('**texto destacado**')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-md"
                >
                  <Bold className="w-3.5 h-3.5" />
                  Negrita
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('_nota rápida_')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-md"
                >
                  <Italic className="w-3.5 h-3.5" />
                  Cursiva
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('`claude-3-7-sonnet / gemini-2.5-pro`')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono text-[#00F0FF] bg-white/5 hover:bg-white/10 border border-white/10 rounded-md"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  Insertar Código / Prompt
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('> Cita: ')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-md"
                >
                  <Quote className="w-3.5 h-3.5" />
                  Cita
                </button>
              </div>

              <textarea
                ref={replyInputRef}
                rows={4}
                maxLength={4000}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Comparte tu solución, prompt o experiencia con los modelos..."
                className="w-full px-4 py-3 text-sm bg-[#050510]/85 border border-white/15 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
              />

              <ReactionGifPicker selected={replyGifId} onSelect={setReplyGifId} />

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-lg transition-all"
                >
                  <Send className="w-4 h-4" />
                  Enviar Respuesta
                </button>
              </div>
            </form>
          ) : (
            <div className="astro-glass border border-white/15 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <h3 className="font-display text-base font-bold text-white">
                  ¿Tienes una experiencia o duda sobre estos modelos?
                </h3>
                <p className="text-xs sm:text-sm text-slate-300">
                  La lectura es abierta para todos. Para abrir hilos, publicar GIFs de reacción y desbloquear avatares/banners propios, activa tu membresía por ${MEMBERSHIP_MONTHLY_USD} USD/mes.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onUnlockPro}
                  className="px-4 py-2 text-xs font-semibold text-[#050510] bg-[#00F0FF] hover:brightness-110 rounded-lg transition-all whitespace-nowrap"
                >
                  Unirme (${MEMBERSHIP_MONTHLY_USD}/mes)
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Classic 2000s Forum Footer Stats Strip */}
      <div className="astro-glass border border-white/10 rounded-xl p-5 grid sm:grid-cols-3 gap-4 text-xs text-slate-300">
        <div className="flex items-center gap-3">
          <Users className="w-4 h-4 text-[#00F0FF] shrink-0" />
          <div>
            <p className="font-semibold text-white">Actividad del Tablero</p>
            <p className="text-slate-400 tabular-nums">
              {threads.length} temas activos · {totalReplies + threads.length} mensajes totales
            </p>
          </div>
        </div>
        <div>
          <p className="font-semibold text-white">Miembros Activos Recientes</p>
          <p className="text-slate-400">Valeria Rojas, Diego Navarro, Sofía Paredes, Mateo Silva</p>
        </div>
        <div className="sm:text-right">
          <p className="font-semibold text-white">Moderación Técnica</p>
          <p className="text-slate-400">L. Eduardo R. (theAstroBruh) · Respuesta &lt; 24h</p>
        </div>
      </div>
    </div>
  );
}
