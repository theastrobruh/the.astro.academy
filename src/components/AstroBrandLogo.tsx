import { useId } from 'react';

interface AstroBrandLogoProps {
  compact?: boolean;
  hideSubtitleOnMobile?: boolean;
}

export function AstroBrandLogo({
  compact = false,
  hideSubtitleOnMobile = false,
}: AstroBrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const frontSurfaceId = `astroFrontSurface-${uid}`;
  const frontRimId = `astroFrontRim-${uid}`;
  const frontRingId = `astroFrontRing-${uid}`;
  const backSurfaceId = `astroBackSurface-${uid}`;
  const backRimId = `astroBackRim-${uid}`;

  return (
    <span className="inline-flex items-center gap-2.5 group select-none">
      {/* True Two-Sided 360deg Rotating Holographic Card inspired by CardGram in the.astro.os palette */}
      <span
        className="relative flex items-center justify-center w-8 h-9 shrink-0 astro-logo-stage"
        aria-hidden="true"
      >
        {/* Ambient cosmic aura behind card */}
        <span
          className="absolute inset-0 rounded-xl blur-md astro-logo-glow pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 35% 30%, rgba(0,240,255,0.45), rgba(255,0,122,0.28) 65%, transparent 80%)',
          }}
        />

        {/* Rotating 3D Two-Sided Container */}
        <span className="w-8 h-9 block astro-logo-card">
          {/* FRONT FACE */}
          <span className="astro-logo-face flex items-center justify-center">
            <svg
              viewBox="0 0 36 42"
              className="w-8 h-9 overflow-visible"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient
                  id={frontSurfaceId}
                  x1="4"
                  y1="3"
                  x2="32"
                  y2="39"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#16214D" />
                  <stop offset="55%" stopColor="#0A0F28" />
                  <stop offset="100%" stopColor="#240D38" />
                </linearGradient>
                <linearGradient
                  id={frontRimId}
                  x1="3"
                  y1="3"
                  x2="33"
                  y2="39"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#00F0FF" />
                  <stop offset="52%" stopColor="#A78BFA" />
                  <stop offset="100%" stopColor="#FF007A" />
                </linearGradient>
                <linearGradient
                  id={frontRingId}
                  x1="8"
                  y1="16"
                  x2="28"
                  y2="26"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#00F0FF" />
                  <stop offset="50%" stopColor="#F8FAFC" />
                  <stop offset="100%" stopColor="#FF007A" />
                </linearGradient>
              </defs>

              <ellipse cx="18" cy="40" rx="10" ry="1.8" fill="#00F0FF" fillOpacity="0.28" />

              <rect
                x="4"
                y="3"
                width="28"
                height="34"
                rx="6"
                fill={`url(#${frontSurfaceId})`}
                stroke={`url(#${frontRimId})`}
                strokeWidth="1.85"
              />

              <path
                d="M10 4.5H26"
                stroke="#FFFFFF"
                strokeOpacity="0.45"
                strokeWidth="1"
                strokeLinecap="round"
              />
              <path
                d="M8 11H28M8 29H28"
                stroke="#00F0FF"
                strokeOpacity="0.24"
                strokeWidth="0.9"
              />

              <ellipse
                cx="18"
                cy="20"
                rx="10.5"
                ry="3.6"
                transform="rotate(-24 18 20)"
                stroke={`url(#${frontRingId})`}
                strokeWidth="1.65"
              />
              <circle cx="18" cy="20" r="3.5" fill="#00F0FF" />
              <circle cx="17" cy="19" r="1.25" fill="#FFFFFF" fillOpacity="0.9" />

              <path
                d="M27.5 8L28.2 9.6L29.8 10.3L28.2 11L27.5 12.6L26.8 11L25.2 10.3L26.8 9.6L27.5 8Z"
                fill="#00F0FF"
                className="astro-logo-spark"
              />
              <circle cx="9.5" cy="32" r="1.2" fill="#FF007A" />
            </svg>
          </span>

          {/* BACK FACE (revealed seamlessly when rotated 180deg) */}
          <span className="astro-logo-face astro-logo-face-back flex items-center justify-center">
            <svg
              viewBox="0 0 36 42"
              className="w-8 h-9 overflow-visible"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient
                  id={backSurfaceId}
                  x1="32"
                  y1="3"
                  x2="4"
                  y2="39"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#260A36" />
                  <stop offset="55%" stopColor="#090D24" />
                  <stop offset="100%" stopColor="#08243A" />
                </linearGradient>
                <linearGradient
                  id={backRimId}
                  x1="33"
                  y1="3"
                  x2="3"
                  y2="39"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#FF007A" />
                  <stop offset="52%" stopColor="#A78BFA" />
                  <stop offset="100%" stopColor="#00F0FF" />
                </linearGradient>
              </defs>

              <ellipse cx="18" cy="40" rx="10" ry="1.8" fill="#FF007A" fillOpacity="0.28" />

              <rect
                x="4"
                y="3"
                width="28"
                height="34"
                rx="6"
                fill={`url(#${backSurfaceId})`}
                stroke={`url(#${backRimId})`}
                strokeWidth="1.85"
              />

              {/* Bold Open Book Emblem (High Contrast at Small Sizes) */}
              {/* Hardcover outer base */}
              <path
                d="M7.2 15.8V28C10.5 26.7 14.6 27.1 18 29.5C21.4 27.1 25.5 26.7 28.8 28V15.8"
                stroke="#FF007A"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Crisp Open Pages */}
              <path
                d="M18 13.8C15.1 11.5 11.3 11.7 8.4 13.2V25.7C11.3 24.4 15.1 24.7 18 27.1C20.9 24.7 24.7 24.4 27.6 25.7V13.2C24.7 11.7 20.9 11.5 18 13.8Z"
                fill="#00F0FF"
                fillOpacity="0.24"
                stroke="#F8FAFC"
                strokeWidth="1.75"
                strokeLinejoin="round"
              />

              {/* Center Spine */}
              <path
                d="M18 14V27"
                stroke="#00F0FF"
                strokeWidth="1.65"
                strokeLinecap="round"
              />

              {/* Bold Page Lines */}
              <path
                d="M11 17.2L15.3 17.8M11 21L15.3 21.6M25 17.2L20.7 17.8M25 21L20.7 21.6"
                stroke="#00F0FF"
                strokeOpacity="0.9"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </span>
      </span>

      {/* Crisp Brand Wordmark */}
      <span className="flex flex-col leading-none text-left">
        <span
          className={`font-display font-bold tracking-tight whitespace-nowrap ${
            compact ? 'text-[15px]' : 'text-[15px] md:text-[17px]'
          }`}
        >
          <span className="text-slate-300">the.</span>
          <span className="text-[#00F0FF] group-hover:brightness-125 transition-all">astro</span>
          <span className="text-white">.academy</span>
        </span>
        {!compact && (
          <span
            className={`font-mono text-[9.5px] tracking-[0.14em] uppercase text-slate-400 mt-0.5 ${
              hideSubtitleOnMobile ? 'hidden md:inline' : ''
            }`}
          >
            Agentes · Media IA · Web
          </span>
        )}
      </span>
    </span>
  );
}
