import { FORUM_REACTION_GIFS } from '../data/academyData';
import { ForumReactionGifId } from '../types/academy';

interface ForumReactionGifProps {
  gifId: ForumReactionGifId;
  compact?: boolean;
}

export function ForumReactionGif({ gifId, compact = false }: ForumReactionGifProps) {
  const meta =
    FORUM_REACTION_GIFS.find((g) => g.id === gifId) ?? FORUM_REACTION_GIFS[0];

  return (
    <figure
      className={`rounded-xl border border-white/15 bg-[#040612] overflow-hidden select-none ${
        compact ? 'w-full' : 'max-w-[330px]'
      }`}
    >
      {/* Classic GIF top strip */}
      <div className="px-2.5 py-1 bg-[#0A0F24] border-b border-white/10 flex items-center justify-between text-[10px] font-mono">
        <span className="text-[#00F0FF] font-bold tracking-wider">GIF · LOOP</span>
        <span className="text-slate-400">{meta.tag}</span>
      </div>

      {/* Animated vector meme frame */}
      <div className="relative h-28 bg-gradient-to-br from-[#0B122A] via-[#070B19] to-[#170A24] flex items-center justify-center px-3 overflow-hidden">
        {gifId === 'six_fingers' && (
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 88 76" className="w-20 h-16 gif-loop-shake" fill="none">
              {/* Cartoon hand with 6 comic fingers */}
              <rect x="26" y="34" width="34" height="32" rx="10" fill="#18224A" stroke="#00F0FF" strokeWidth="1.8" />
              {[18, 26, 34, 42, 50, 58].map((x, idx) => (
                <rect
                  key={x}
                  x={x}
                  y={idx === 0 || idx === 5 ? 20 : 10}
                  width="6.5"
                  height={idx === 0 || idx === 5 ? 22 : 28}
                  rx="3.2"
                  fill={idx === 5 ? '#FF007A' : '#38BDF8'}
                  stroke="#050510"
                  strokeWidth="1"
                />
              ))}
              <text x="64" y="20" fill="#FF007A" fontSize="12" fontWeight="bold" fontFamily="monospace">
                x6?!
              </text>
            </svg>
            <div className="font-mono text-[11px] text-left leading-tight space-y-1">
              <p className="text-slate-400 line-through">"photorealistic hands"</p>
              <p className="text-[#FF007A] font-bold">Resultado: 6 dedos</p>
            </div>
          </div>
        )}

        {gifId === 'tokens_2am' && (
          <div className="w-full max-w-[260px] space-y-2 gif-loop-bounce">
            <div className="rounded-lg bg-[#050510]/90 border border-[#FF007A]/50 px-3 py-2 font-mono text-[10px]">
              <p className="text-slate-400">02:14 AM · Último fix del día</p>
              <p className="text-[#FF007A] font-bold mt-0.5">
                ERROR: Has alcanzado tu límite de tokens
              </p>
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] text-slate-300 px-1">
              <span>Progreso:</span>
              <span className="text-[#00F0FF]">Reinicia en 4h 59m...</span>
            </div>
          </div>
        )}

        {gifId === 'claude_rewrite' && (
          <div className="w-full max-w-[260px] rounded-lg bg-[#050510]/90 border border-[#00F0FF]/40 p-2.5 font-mono text-[10px] space-y-1">
            <p className="text-slate-400">Tú: &quot;Cambia solo el color del botón&quot;</p>
            <div className="gif-loop-shake space-y-0.5 text-emerald-300">
              <p>✓ Refactorizó App.tsx (312 líneas)</p>
              <p>✓ Reemplazó 4 archivos CSS</p>
              <p className="text-[#FF007A]">⚠ Botón sigue igual</p>
            </div>
          </div>
        )}

        {gifId === 'nano_flux_win' && (
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#00F0FF]/30 to-[#34D399]/25 border border-[#00F0FF]/60 flex items-center justify-center gif-loop-bounce">
              <svg viewBox="0 0 40 40" className="w-9 h-9" fill="none">
                <path
                  d="M20 4L23.5 14.5L34 18L23.5 21.5L20 32L16.5 21.5L6 18L16.5 14.5L20 4Z"
                  fill="#00F0FF"
                />
                <circle cx="31" cy="9" r="2.2" fill="#34D399" />
              </svg>
            </div>
            <div className="font-mono text-[11px] space-y-1">
              <p className="text-emerald-300 font-bold">1 SOLO INTENTO</p>
              <p className="text-slate-300">Sin re-rolls ni ediciones</p>
            </div>
          </div>
        )}

        {gifId === 'api_bill' && (
          <div className="flex items-end gap-3 w-full max-w-[250px] justify-between px-2">
            <div className="flex items-end gap-1.5 h-16 pb-1">
              {[0.35, 0.55, 0.78, 1].map((h, i) => (
                <span
                  key={h}
                  style={{
                    height: `${Math.round(h * 52)}px`,
                    animationDelay: `${i * 180}ms`,
                  }}
                  className={`w-3.5 rounded-t gif-loop-meter ${
                    i >= 2 ? 'bg-[#FF007A]' : 'bg-[#00F0FF]'
                  }`}
                />
              ))}
            </div>
            <div className="font-mono text-[11px] text-right gif-loop-shake">
              <p className="text-slate-400">Tokens usados:</p>
              <p className="text-[#FF007A] font-bold text-sm">1,420,900</p>
              <p className="text-[10px] text-slate-400">(era un loop...)</p>
            </div>
          </div>
        )}

        {gifId === 'seedance_render' && (
          <div className="w-full max-w-[260px] space-y-2.5 font-mono">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-[#00F0FF]">Generando Video IA...</span>
              <span className="text-white gif-loop-bounce">99%</span>
            </div>
            <div className="h-3 w-full rounded bg-white/10 border border-white/15 overflow-hidden p-0.5">
              <div className="h-full rounded-sm bg-gradient-to-r from-[#00F0FF] via-[#A78BFA] to-[#FF007A] gif-loop-progress" />
            </div>
            <p className="text-[10px] text-slate-400 text-center">
              Tiempo restante estimado: 12 seg (hace 4 min)
            </p>
          </div>
        )}
      </div>

      {/* Caption footer */}
      <figcaption className="px-3 py-1.5 bg-[#080C1F] border-t border-white/10 text-[11px] text-slate-200 font-medium">
        {meta.caption}
      </figcaption>
    </figure>
  );
}
