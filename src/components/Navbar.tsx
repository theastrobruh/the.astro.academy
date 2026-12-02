import {
  BookOpen,
  FolderKanban,
  Github,
  Home,
  MessageSquare,
  ShieldCheck,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { ViewMode } from '../types/academy';
import {
  isSoundEnabled,
  playSwitch,
  playTap,
  setSoundEnabled,
} from '../utils/soundFx';
import { AstroBrandLogo } from './AstroBrandLogo';

interface NavbarProps {
  activeView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  isMemberPro: boolean;
  isAdminUnlocked: boolean;
  hasCustomUser: boolean;
  onOpenSubscribe: () => void;
}

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function Navbar({
  activeView,
  onSelectView,
  isMemberPro,
  isAdminUnlocked,
  hasCustomUser,
  onOpenSubscribe,
}: NavbarProps) {
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) {
      playTap();
    }
  };

  const navItems: Array<{
    id: ViewMode;
    label: string;
    mobileLabel: string;
    icon: typeof Home;
  }> = [
    { id: 'home', label: 'Home', mobileLabel: 'Home', icon: Home },
    { id: 'courses', label: 'Cursos', mobileLabel: 'Cursos', icon: BookOpen },
    { id: 'resources', label: 'Recursos', mobileLabel: 'Recursos', icon: FolderKanban },
    { id: 'forum', label: 'Foro', mobileLabel: 'Foro', icon: MessageSquare },
    {
      id: 'user',
      label: 'Usuario',
      mobileLabel: 'Usuario',
      icon: isAdminUnlocked ? ShieldCheck : User,
    },
  ];

  return (
    <>
      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-[#050510]/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 h-13 md:h-16 flex items-center justify-between gap-2.5 sm:gap-5">
          {/* Zone 1: CardGram-inspired Spinning Double-Sided Logo */}
          <button
            type="button"
            onClick={() => {
              playTap();
              onSelectView('home');
            }}
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] rounded-lg py-0.5"
            aria-label="Ir a inicio de the.astro.academy"
          >
            <AstroBrandLogo hideSubtitleOnMobile />
          </button>

          {/* Zone 2: Tactile Glass-Bevel Navigation Buttons (Desktop) */}
          <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playSwitch();
                    onSelectView(item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${
                    isActive
                      ? 'text-white border-[#00F0FF]/50 shadow-[0_0_16px_-6px_rgba(0,240,255,0.4)]'
                      : 'astro-btn-tactile text-slate-300 hover:text-white border-white/10 hover:border-white/25'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-surface"
                      transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl bg-gradient-to-b from-[#00F0FF]/18 to-[#00F0FF]/6 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] -z-10"
                    />
                  )}
                  <Icon
                    className={`w-3.5 h-3.5 transition-colors ${
                      isActive ? 'text-[#00F0FF]' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.id === 'user' && hasCustomUser && !isActive && (
                    <span className="sr-only">Perfil configurado</span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Sound Toggle + Personal GitHub Link + Discreet Membership Action */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundOn ? 'Silenciar sonidos táctiles' : 'Activar sonidos táctiles'}
              title={soundOn ? 'Sonido sutil activo' : 'Sonido silenciado'}
              className="astro-btn-tactile inline-flex items-center justify-center w-8 h-8 text-slate-300 hover:text-white border border-white/12 rounded-xl shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
            >
              {soundOn ? (
                <Volume2 className="w-3.5 h-3.5 text-[#00F0FF]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-500" />
              )}
            </button>

            <a
              href="https://github.com/theastrobruh"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playTap()}
              aria-label="GitHub personal de theAstroBruh"
              title="GitHub: theastrobruh"
              className="astro-btn-tactile inline-flex items-center justify-center gap-1.5 w-8 h-8 sm:w-auto sm:px-2.5 sm:h-8 text-[11px] font-medium text-slate-300 hover:text-white border border-white/12 rounded-xl whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
            >
              <Github className="w-3.5 h-3.5 text-slate-200 shrink-0" />
              <span className="hidden sm:inline">GitHub</span>
            </a>

            <button
              type="button"
              onClick={() => {
                playTap();
                if (isMemberPro) {
                  onSelectView('user');
                } else {
                  onOpenSubscribe();
                }
              }}
              className={`inline-flex items-center justify-center px-2.5 sm:px-3 h-8 text-[11px] font-medium rounded-xl border transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${
                isMemberPro
                  ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-300 hover:bg-emerald-500/20'
                  : 'bg-[#00F0FF]/10 border-[#00F0FF]/35 text-[#00F0FF] hover:bg-[#00F0FF]/18 hover:border-[#00F0FF]/60'
              }`}
            >
              {isMemberPro ? (
                'Miembro Pro'
              ) : (
                <>
                  <span>Unirse</span>
                  <span className="text-slate-400 ml-1 tabular-nums">$9/m</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* SLEEK FLOATING MOBILE BOTTOM NAVIGATION DOCK */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 px-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] pointer-events-none"
      >
        <div className="pointer-events-auto mx-auto max-w-md rounded-2xl bg-[#070B1E]/92 backdrop-blur-2xl border border-white/15 shadow-[0_14px_38px_-8px_rgba(0,0,0,0.92),0_0_24px_-10px_rgba(0,240,255,0.28)] grid grid-cols-5 h-[58px] px-1.5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playSwitch();
                  onSelectView(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'text-[#00F0FF] bg-[#00F0FF]/12 shadow-[inset_0_1px_0_rgba(0,240,255,0.28)]'
                    : 'text-slate-400 active:scale-95 active:text-slate-200'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="text-[10px] font-medium tracking-tight leading-none whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
