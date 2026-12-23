/**
 * Lightweight inline SVG illustrations for the Galaxy Globe and curated destination artwork.
 * Eliminates external image/API dependencies while matching the deep-navy theme.
 */

export function renderGalaxyGlobeSVG() {
  return `
    <svg class="globe-svg" viewBox="0 0 360 360" fill="none" role="img" aria-label="Stylized glowing globe with orbital discovery paths">
      <defs>
        <radialGradient id="globeSphere" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#1e3a8a" />
          <stop offset="48%" stop-color="#0f2354" />
          <stop offset="100%" stop-color="#050b1d" />
        </radialGradient>
        <linearGradient id="orbitStroke" x1="0" y1="0" x2="360" y2="360" gradientUnits="userSpaceOnUse">
          <stop stop-color="#38bdf8" stop-opacity="0.85" />
          <stop offset="50%" stop-color="#818cf8" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#34d399" stop-opacity="0.7" />
        </linearGradient>
      </defs>

      <!-- Outer celestial rings -->
      <ellipse cx="180" cy="180" rx="158" ry="62" transform="rotate(-24 180 180)" stroke="url(#orbitStroke)" stroke-width="1.5" stroke-dasharray="5 6" />
      <ellipse cx="180" cy="180" rx="146" ry="52" transform="rotate(20 180 180)" stroke="rgba(125,211,252,0.28)" stroke-width="1.2" />

      <!-- Main globe body -->
      <circle cx="180" cy="180" r="112" fill="url(#globeSphere)" stroke="rgba(125,211,252,0.45)" stroke-width="1.5" />

      <!-- Latitude & longitude arcs -->
      <ellipse cx="180" cy="180" rx="112" ry="38" stroke="rgba(125,211,252,0.22)" stroke-width="1" />
      <ellipse cx="180" cy="180" rx="112" ry="74" stroke="rgba(125,211,252,0.16)" stroke-width="1" />
      <ellipse cx="180" cy="180" rx="46" ry="112" stroke="rgba(125,211,252,0.2)" stroke-width="1" />
      <ellipse cx="180" cy="180" rx="84" ry="112" stroke="rgba(125,211,252,0.14)" stroke-width="1" />
      <line x1="68" y1="180" x2="292" y2="180" stroke="rgba(125,211,252,0.2)" stroke-width="1" />

      <!-- Stylized landmass silhouettes -->
      <path d="M134 128 C152 114, 184 118, 194 134 C206 150, 198 176, 178 188 C162 198, 146 184, 134 166 C122 148, 122 138, 134 128 Z" fill="rgba(56,189,248,0.24)" stroke="rgba(125,211,252,0.45)" stroke-width="1" />
      <path d="M204 146 C224 140, 248 156, 246 182 C244 206, 224 224, 206 218 C192 212, 196 184, 200 166 C202 154, 198 148, 204 146 Z" fill="rgba(129,140,248,0.24)" stroke="rgba(165,180,252,0.45)" stroke-width="1" />
      <path d="M126 202 C142 198, 166 210, 164 234 C162 248, 138 254, 124 240 C114 230, 114 206, 126 202 Z" fill="rgba(52,211,153,0.2)" stroke="rgba(52,211,153,0.4)" stroke-width="1" />

      <!-- Discovery pin nodes -->
      <circle cx="166" cy="150" r="5" fill="#38bdf8" />
      <circle cx="166" cy="150" r="11" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="1.5" />
      <circle cx="222" cy="176" r="4.5" fill="#34d399" />
      <circle cx="144" cy="222" r="4" fill="#a5b4fc" />

      <!-- Curved route connecting nodes -->
      <path d="M166 150 Q 198 134, 222 176" stroke="#7dd3fc" stroke-width="1.8" stroke-dasharray="4 4" />
      <path d="M166 150 Q 140 186, 144 222" stroke="#a5b4fc" stroke-width="1.6" stroke-dasharray="4 4" />

      <!-- Orbiting stars -->
      <circle cx="56" cy="112" r="3" fill="#7dd3fc" />
      <circle cx="308" cy="242" r="3.5" fill="#818cf8" />
      <circle cx="294" cy="84" r="2.2" fill="#e2e8f0" />
    </svg>
  `;
}

export function renderDestinationArtworkSVG(theme, name) {
  const palettes = {
    mountains_river: { sky1: '#071330', sky2: '#133163', accent: '#38bdf8', hill1: '#0d254c', hill2: '#081834', glow: '#7dd3fc' },
    coastal_heritage: { sky1: '#091533', sky2: '#1d366b', accent: '#fbbf24', hill1: '#152954', hill2: '#0c1c3d', glow: '#38bdf8' },
    heritage_boulders: { sky1: '#0a122e', sky2: '#272959', accent: '#f59e0b', hill1: '#1d2248', hill2: '#101430', glow: '#fbbf24' },
    tea_hills: { sky1: '#07172d', sky2: '#0f3856', accent: '#34d399', hill1: '#0d3147', hill2: '#072031', glow: '#6ee7b7' },
    coastal_coves: { sky1: '#07142e', sky2: '#16355e', accent: '#38bdf8', hill1: '#11294d', hill2: '#081730', glow: '#7dd3fc' },
    lake_palaces: { sky1: '#0b1434', sky2: '#282d6b', accent: '#a5b4fc', hill1: '#192354', hill2: '#0d1538', glow: '#fde68a' },
    alpine_forest: { sky1: '#061329', sky2: '#133554', accent: '#34d399', hill1: '#0d2842', hill2: '#07192d', glow: '#7dd3fc' },
    cliff_beach: { sky1: '#091330', sky2: '#252f63', accent: '#fb7185', hill1: '#1a244f', hill2: '#0d1536', glow: '#38bdf8' },
    wildlife_river: { sky1: '#07162b', sky2: '#143b52', accent: '#34d399', hill1: '#0e2d40', hill2: '#081d2b', glow: '#a7f3d0' },
    coffee_forest: { sky1: '#07152a', sky2: '#153650', accent: '#6ee7b7', hill1: '#0f2b40', hill2: '#071a29', glow: '#7dd3fc' }
  };

  const p = palettes[theme] || palettes.mountains_river;

  return `
    <svg viewBox="0 0 640 340" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Atmospheric illustration for ${name}">
      <defs>
        <linearGradient id="sky-${theme}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${p.sky1}" />
          <stop offset="100%" stop-color="${p.sky2}" />
        </linearGradient>
        <radialGradient id="moon-${theme}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${p.glow}" stop-opacity="0.9" />
          <stop offset="55%" stop-color="${p.accent}" stop-opacity="0.25" />
          <stop offset="100%" stop-color="${p.accent}" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="340" fill="url(#sky-${theme})" />

      <!-- Stars -->
      <circle cx="88" cy="54" r="1.5" fill="#e2e8f0" opacity="0.8" />
      <circle cx="192" cy="36" r="1.8" fill="#bae6fd" opacity="0.7" />
      <circle cx="290" cy="68" r="1.2" fill="#e2e8f0" opacity="0.6" />
      <circle cx="420" cy="44" r="1.7" fill="#c7d2fe" opacity="0.85" />
      <circle cx="540" cy="78" r="1.4" fill="#e2e8f0" opacity="0.7" />

      <!-- Celestial glow -->
      <circle cx="470" cy="112" r="76" fill="url(#moon-${theme})" />
      <circle cx="470" cy="112" r="22" fill="${p.glow}" opacity="0.85" />

      <!-- Distant ridge -->
      <path d="M0 225 Q110 155, 215 198 T430 180 T640 210 L640 340 L0 340 Z" fill="${p.hill1}" />

      <!-- Foreground landscape -->
      <path d="M0 260 Q140 215, 280 248 T540 232 L640 250 L640 340 L0 340 Z" fill="${p.hill2}" />

      <!-- Water/valley shimmer -->
      <path d="M120 296 Q290 280, 520 302" stroke="${p.accent}" stroke-opacity="0.45" stroke-width="2" fill="none" />
      <path d="M190 314 Q340 304, 480 318" stroke="${p.glow}" stroke-opacity="0.3" stroke-width="1.5" fill="none" />
    </svg>
  `;
}
