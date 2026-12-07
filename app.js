/* ==========================================================================
   QuoteSnap — turn any text into a shareable quote card.
   100% client-side. Canvas 2D only. No network calls except optional
   Gumroad license verification (only when a product id is configured).
   ========================================================================== */
(() => {
  'use strict';

  /* ---------------------------------------------------------------- config */
  const CONFIG = {
    // Replace with your Gumroad product URL (e.g. https://yourname.gumroad.com/l/quotesnap)
    gumroadCheckoutUrl: 'https://gumroad.com/l/quotesnap',
    // Set this to your Gumroad product id to verify real license keys online.
    // While empty, the app validates keys with an offline checksum (demo mode).
    gumroadProductId: '',
    // Turn OFF before selling: offline demo keys are not real purchase checks.
    allowOfflineDemoKeys: true
  };

  const STORAGE_KEY = 'quotesnap.v1';

  /* ----------------------------------------------------------------- fonts */
  const FONTS = {
    serif: '"Playfair Display", Georgia, "Times New Roman", serif',
    sans: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    display: '"Space Grotesk", "Inter", system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace'
  };
  const FONT_LABELS = {
    theme: 'Theme',
    serif: 'Serif',
    sans: 'Sans',
    display: 'Display',
    mono: 'Mono'
  };

  /* --------------------------------------------------------------- formats */
  const RATIOS = {
    '1:1':  { w: 1080, h: 1080, name: 'Instagram / Threads' },
    '4:5':  { w: 1080, h: 1350, name: 'Portrait post' },
    '16:9': { w: 1600, h: 900,  name: 'X / LinkedIn' },
    '9:16': { w: 1080, h: 1920, name: 'Reels / Shorts' }
  };

  /* ---------------------------------------------------------------- themes */
  // Free: 3 clean presets. Pro: 15 premium themes.
  const THEMES = [
    {
      id: 'paper', name: 'Paper', tier: 'free',
      bg: { type: 'solid', color: '#f4efe4' },
      ink: '#1b1917', accent: '#b45309', font: 'serif', align: 'center', grain: 0.55
    },
    {
      id: 'midnight', name: 'Midnight', tier: 'free',
      bg: { type: 'solid', color: '#0a0b10' },
      ink: '#f2f5fb', accent: '#60a5fa', font: 'sans', align: 'center'
    },
    {
      id: 'snow', name: 'Snow', tier: 'free',
      bg: { type: 'solid', color: '#ffffff' },
      ink: '#111318', accent: '#111318', font: 'display', align: 'center'
    },

    {
      id: 'editorial', name: 'Editorial', tier: 'pro',
      bg: { type: 'solid', color: '#faf7f1' },
      ink: '#12100e', accent: '#b91c1c', font: 'serif', align: 'left', grain: 0.4
    },
    {
      id: 'noir', name: 'Noir', tier: 'pro',
      bg: { type: 'solid', color: '#0b0b0c' },
      ink: '#f6f2e9', accent: '#d4af37', font: 'serif', align: 'center'
    },
    {
      id: 'brutalist', name: 'Brutalist', tier: 'pro',
      bg: { type: 'solid', color: '#e4ff5c' },
      ink: '#0b0b0b', accent: '#0b0b0b', font: 'mono', align: 'left'
    },
    {
      id: 'neon', name: 'Neon Grid', tier: 'pro',
      bg: { type: 'solid', color: '#04060a' },
      ink: '#d7ff3e', accent: '#d7ff3e', font: 'mono', align: 'left', pattern: 'grid'
    },
    {
      id: 'sunset', name: 'Sunset', tier: 'pro',
      bg: { type: 'linear', angle: 135, colors: ['#ff9a8b', '#ff6a88', '#ff99ac'] },
      ink: '#ffffff', accent: '#fff1f2', font: 'sans', align: 'center'
    },
    {
      id: 'ocean', name: 'Ocean', tier: 'pro',
      bg: { type: 'linear', angle: 160, colors: ['#0f2027', '#203a43', '#2c5364'] },
      ink: '#eafcff', accent: '#67e8f9', font: 'sans', align: 'center'
    },
    {
      id: 'grape', name: 'Grape', tier: 'pro',
      bg: { type: 'linear', angle: 135, colors: ['#3b0764', '#7c3aed', '#c026d3'] },
      ink: '#faf5ff', accent: '#f0abfc', font: 'display', align: 'center'
    },
    {
      id: 'peach', name: 'Peach', tier: 'pro',
      bg: { type: 'linear', angle: 140, colors: ['#ffe8d6', '#ffcbb0', '#f7a072'] },
      ink: '#42210f', accent: '#a34a17', font: 'serif', align: 'center'
    },
    {
      id: 'citrus', name: 'Citrus', tier: 'pro',
      bg: { type: 'linear', angle: 135, colors: ['#fde68a', '#fbbf24', '#fb923c'] },
      ink: '#3b1d05', accent: '#7c2d12', font: 'display', align: 'center'
    },
    {
      id: 'candy', name: 'Candy', tier: 'pro',
      bg: { type: 'linear', angle: 135, colors: ['#fbc2eb', '#c4b5fd', '#a6c1ee'] },
      ink: '#2a163d', accent: '#6d28d9', font: 'sans', align: 'center'
    },
    {
      id: 'cyber', name: 'Cyber', tier: 'pro',
      bg: {
        type: 'mesh', base: '#08000f',
        spots: [
          { x: 0.15, y: 0.1, r: 0.7, color: 'rgba(255,46,196,.55)' },
          { x: 0.9, y: 0.3, r: 0.65, color: 'rgba(34,211,238,.45)' },
          { x: 0.5, y: 1.0, r: 0.8, color: 'rgba(124,58,237,.5)' }
        ]
      },
      ink: '#ffe9fb', accent: '#ff5edb', font: 'display', align: 'center'
    },
    {
      id: 'aurora', name: 'Aurora', tier: 'pro',
      bg: {
        type: 'mesh', base: '#03121a',
        spots: [
          { x: 0.2, y: 0.15, r: 0.75, color: 'rgba(16,185,129,.5)' },
          { x: 0.85, y: 0.2, r: 0.7, color: 'rgba(56,189,248,.45)' },
          { x: 0.45, y: 0.9, r: 0.85, color: 'rgba(139,92,246,.5)' }
        ]
      },
      ink: '#ecfeff', accent: '#5eead4', font: 'sans', align: 'center'
    },
    {
      id: 'violetmesh', name: 'Violet', tier: 'pro',
      bg: {
        type: 'mesh', base: '#12021f',
        spots: [
          { x: 0.25, y: 0.15, r: 0.8, color: 'rgba(124,58,237,.7)' },
          { x: 0.8, y: 0.35, r: 0.7, color: 'rgba(219,39,119,.55)' },
          { x: 0.5, y: 0.95, r: 0.85, color: 'rgba(34,211,238,.4)' }
        ]
      },
      ink: '#fdf4ff', accent: '#e9d5ff', font: 'serif', align: 'center'
    },
    {
      id: 'mint', name: 'Mint', tier: 'pro',
      bg: {
        type: 'mesh', base: '#03120f',
        spots: [
          { x: 0.15, y: 0.2, r: 0.75, color: 'rgba(16,185,129,.55)' },
          { x: 0.85, y: 0.1, r: 0.6, color: 'rgba(163,230,53,.35)' },
          { x: 0.6, y: 0.9, r: 0.8, color: 'rgba(34,211,238,.4)' }
        ]
      },
      ink: '#ecfdf5', accent: '#6ee7b7', font: 'sans', align: 'center'
    },
    {
      id: 'amber', name: 'Amber', tier: 'pro',
      bg: {
        type: 'mesh', base: '#170a02',
        spots: [
          { x: 0.2, y: 0.1, r: 0.8, color: 'rgba(245,158,11,.6)' },
          { x: 0.85, y: 0.25, r: 0.65, color: 'rgba(239,68,68,.45)' },
          { x: 0.5, y: 1.0, r: 0.8, color: 'rgba(251,191,36,.4)' }
        ]
      },
      ink: '#fff8ee', accent: '#fcd34d', font: 'display', align: 'center'
    }
  ];
  const themeById = id => THEMES.find(t => t.id === id) || THEMES[0];

  /* ----------------------------------------------------------------- hooks */
  const HOOKS = [
    // Curiosity
    { cat: 'Curiosity', text: 'Nobody talks about the [topic] thing that actually matters.' },
    { cat: 'Curiosity', text: 'I spent [time] learning [topic]. Here’s the only part that stuck.' },
    { cat: 'Curiosity', text: 'The [topic] advice nobody gives you:' },
    { cat: 'Curiosity', text: '[Number] things I wish I knew before [topic].' },
    { cat: 'Curiosity', text: 'Everyone talks about [topic]. Almost no one mentions this.' },
    { cat: 'Curiosity', text: 'The real reason [topic] feels so hard.' },
    { cat: 'Curiosity', text: 'This one [topic] habit changed everything for me.' },
    { cat: 'Curiosity', text: 'I was wrong about [topic]. Here’s what changed my mind.' },
    { cat: 'Curiosity', text: 'What [experts] won’t tell you about [topic].' },
    { cat: 'Curiosity', text: 'The [topic] rule I break on purpose.' },

    // Contrarian
    { cat: 'Contrarian', text: 'Unpopular opinion: [topic] is overrated.' },
    { cat: 'Contrarian', text: 'Stop doing [common thing]. Start doing [better thing].' },
    { cat: 'Contrarian', text: 'Hard truth: nobody cares about your [topic].' },
    { cat: 'Contrarian', text: 'You don’t need more [thing]. You need [other thing].' },
    { cat: 'Contrarian', text: 'The best [topic] advice I ever got was to ignore most of it.' },
    { cat: 'Contrarian', text: '[Common belief] is a lie we tell beginners.' },
    { cat: 'Contrarian', text: 'Your [topic] problem isn’t [obvious cause]. It’s this.' },
    { cat: 'Contrarian', text: 'Delete your [thing]. You’ll ship more.' },
    { cat: 'Contrarian', text: 'Consistency beats intensity — except in [topic].' },
    { cat: 'Contrarian', text: 'Most people quit [topic] at exactly the wrong time.' },

    // Story
    { cat: 'Story', text: 'Three years ago I had [starting point]. Today: [result].' },
    { cat: 'Story', text: 'I almost gave up on [topic] the week before it worked.' },
    { cat: 'Story', text: 'My first [thing] made [$X]. My last one made [$Y]. Here’s the difference.' },
    { cat: 'Story', text: 'A stranger’s [small kindness] changed how I think about [topic].' },
    { cat: 'Story', text: 'I failed [number] times before [topic] finally clicked.' },
    { cat: 'Story', text: 'The day I stopped [habit], my [outcome] doubled.' },
    { cat: 'Story', text: 'Everyone said [doubt]. They were right — until they weren’t.' },
    { cat: 'Story', text: 'I built [thing] in [time] with zero [resource]. Here’s the receipt.' },
    { cat: 'Story', text: 'The message I almost didn’t send led to [outcome].' },
    { cat: 'Story', text: 'For two years I did [wrong approach]. Then I tried this.' },

    // Framework
    { cat: 'Framework', text: 'The 3-step system I use for [topic]: 1. [step] 2. [step] 3. [step]' },
    { cat: 'Framework', text: 'Steal my [topic] checklist: [item], [item], [item].' },
    { cat: 'Framework', text: 'How to [outcome] in [time] — the short version.' },
    { cat: 'Framework', text: 'The [topic] stack I actually use every day.' },
    { cat: 'Framework', text: 'If I had to start [topic] from zero, here’s exactly what I’d do.' },
    { cat: 'Framework', text: '[Number] rules that made my [topic] 10× easier.' },
    { cat: 'Framework', text: 'If I could track only one metric, it would be [metric].' },
    { cat: 'Framework', text: 'Before you [action], answer these 3 questions.' },
    { cat: 'Framework', text: 'A cheat sheet for [topic] that fits in one screenshot.' },
    { cat: 'Framework', text: 'The 80/20 of [topic]: do [small thing], skip [big thing].' },

    // Question
    { cat: 'Question', text: 'What would you do if you couldn’t fail at [topic]?' },
    { cat: 'Question', text: 'Why do we keep pretending [topic] is complicated?' },
    { cat: 'Question', text: 'What’s the one [topic] habit you’d never give up?' },
    { cat: 'Question', text: 'If you had [time] to build [thing], what would you start today?' },
    { cat: 'Question', text: 'What’s the worst [topic] advice you’ve ever received?' },
    { cat: 'Question', text: 'How much would you pay to skip [painful thing]?' },
    { cat: 'Question', text: 'Who taught you the most about [topic] — and did they mean to?' },
    { cat: 'Question', text: 'What are you avoiding right now, and why?' },
    { cat: 'Question', text: 'What would change if you shipped [thing] this week?' },
    { cat: 'Question', text: 'What’s stopping you from starting [topic] today?' }
  ];

  /* ---------------------------------------------------------------- helpers */
  const $ = s => document.querySelector(s);
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  const els = {
    quote: $('#quote'),
    author: $('#author'),
    handle: $('#handle'),
    charCount: $('#char-count'),
    scale: $('#scale'),
    scaleValue: $('#scale-value'),
    brandColor: $('#brand-color'),
    avatarBtn: $('#btn-avatar'),
    avatarClear: $('#btn-avatar-clear'),
    avatarInput: $('#avatar-input'),
    themeGrid: $('#theme-grid'),
    themeHint: $('#theme-hint'),
    ratioChips: $('#ratio-chips'),
    fontChips: $('#font-chips'),
    alignChips: $('#align-chips'),
    ratioLabel: $('#ratio-label'),
    preview: $('#preview'),
    previewNote: $('#preview-note'),
    showcase: $('#showcase'),
    showcaseTheme: $('#showcase-theme'),
    proModal: $('#pro-modal'),
    hooksModal: $('#hooks-modal'),
    licenseForm: $('#license-form'),
    licenseInput: $('#license-key'),
    licenseMsg: $('#license-msg'),
    toast: $('#toast'),
    hookList: $('#hook-list'),
    hookSearch: $('#hook-search'),
    hookCats: $('#hook-cats'),
    headerPro: $('#header-pro'),
    buyBtn: $('#btn-buy'),
    deactivate: $('#btn-deactivate')
  };

  /* ----------------------------------------------------------------- state */
  const DEFAULT_STATE = {
    text: 'Small steps, taken daily, beat giant leaps you keep postponing.',
    author: '',
    handle: '',
    theme: 'paper',
    font: 'theme',
    ratio: '1:1',
    scale: 100,
    align: 'theme',
    pro: false,
    key: '',
    brandColor: '',
    avatar: ''
  };

  let state = { ...DEFAULT_STATE, ...loadState() };
  if (!RATIOS[state.ratio]) state.ratio = '1:1';
  if (!THEMES.some(t => t.id === state.theme)) state.theme = 'paper';
  if (!state.pro && themeById(state.theme).tier === 'pro') state.theme = 'paper';
  if (!FONT_LABELS[state.font]) state.font = 'theme';
  state.scale = clamp(Number(state.scale) || 100, 70, 120);
  if (!state.pro) state.brandColor = state.brandColor || '';

  let avatarImg = null;
  let toastTimer = null;
  let rafId = null;
  let saveTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        const slim = { ...state };
        if (slim.avatar && slim.avatar.length > 700000) slim.avatar = '';
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
      } catch (e) { /* storage full or blocked — ignore */ }
    }, 250);
  }

  /* ------------------------------------------------------------ background */
  const noiseTile = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    const img = x.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 16;
    }
    x.putImageData(img, 0, 0);
    return c;
  })();

  function cssBackground(theme) {
    const bg = theme.bg;
    if (bg.type === 'solid') return bg.color;
    if (bg.type === 'linear') {
      const stops = bg.colors
        .map((c, i) => `${c} ${Math.round((i / (bg.colors.length - 1)) * 100)}%`)
        .join(',');
      return `linear-gradient(${bg.angle || 135}deg, ${stops})`;
    }
    if (bg.type === 'mesh') {
      const spots = bg.spots
        .map(s => `radial-gradient(circle at ${Math.round(s.x * 100)}% ${Math.round(s.y * 100)}%, ${s.color} 0%, transparent ${Math.round(s.r * 100)}%)`)
        .join(', ');
      return `${spots}, ${bg.base}`;
    }
    return '#000';
  }

  function paintBackground(ctx, W, H, theme) {
    const bg = theme.bg;

    if (bg.type === 'solid') {
      ctx.fillStyle = bg.color;
      ctx.fillRect(0, 0, W, H);
    } else if (bg.type === 'linear') {
      const a = ((bg.angle || 135) * Math.PI) / 180;
      const dx = Math.sin(a), dy = -Math.cos(a);
      const len = Math.abs(W * dx) + Math.abs(H * dy);
      const cx = W / 2, cy = H / 2;
      const g = ctx.createLinearGradient(cx - (dx * len) / 2, cy - (dy * len) / 2, cx + (dx * len) / 2, cy + (dy * len) / 2);
      bg.colors.forEach((c, i) => g.addColorStop(i / (bg.colors.length - 1), c));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    } else if (bg.type === 'mesh') {
      ctx.fillStyle = bg.base;
      ctx.fillRect(0, 0, W, H);
      const R = Math.max(W, H);
      bg.spots.forEach(s => {
        const g = ctx.createRadialGradient(s.x * W, s.y * H, 0, s.x * W, s.y * H, s.r * R);
        g.addColorStop(0, s.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      });
    }

    if (theme.pattern === 'grid') {
      const step = Math.min(W, H) * 0.058;
      ctx.save();
      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = 0.09;
      ctx.lineWidth = Math.max(1, Math.min(W, H) * 0.0014);
      for (let x = step; x < W; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = step; y < H; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      ctx.restore();
    }

    if (theme.grain) {
      const pattern = ctx.createPattern(noiseTile, 'repeat');
      if (pattern) {
        ctx.save();
        ctx.globalAlpha = theme.grain;
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }
  }

  /* -------------------------------------------------------------- text fit */
  function wrapLines(ctx, text, maxW) {
    const out = [];
    const paragraphs = String(text).replace(/\r/g, '').split('\n');

    for (const para of paragraphs) {
      const words = para.trim().split(/\s+/).filter(Boolean);
      if (!words.length) { out.push(''); continue; }
      let line = '';
      for (let word of words) {
        // break words longer than the line
        while (ctx.measureText(word).width > maxW && word.length > 1) {
          let cut = word.length;
          while (cut > 1 && ctx.measureText(word.slice(0, cut)).width > maxW) cut--;
          if (line) { out.push(line); line = ''; }
          out.push(word.slice(0, cut));
          word = word.slice(cut);
        }
        const test = line ? line + ' ' + word : word;
        if (!line || ctx.measureText(test).width <= maxW) {
          line = test;
        } else {
          out.push(line);
          line = word;
        }
      }
      if (line) out.push(line);
    }
    return out.length ? out : [''];
  }

  function fitText(ctx, text, maxW, maxH, family, weight, startSize, minSize) {
    let size = startSize;
    let lines = [];
    const lhFactor = 1.24;

    while (size >= minSize) {
      ctx.font = `${weight} ${size}px ${family}`;
      lines = wrapLines(ctx, text, maxW);
      if (lines.length * size * lhFactor <= maxH) {
        return { size, lines, lineH: size * lhFactor };
      }
      size *= 0.94;
    }

    ctx.font = `${weight} ${minSize}px ${family}`;
    lines = wrapLines(ctx, text, maxW);
    const maxLines = Math.max(1, Math.floor(maxH / (minSize * lhFactor)));
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+\S*$/, '') + '…';
    }
    return { size: minSize, lines, lineH: minSize * lhFactor };
  }

  /* -------------------------------------------------------------- drawing */
  function drawAvatar(ctx, img, cx, cy, d, ringColor) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, d / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    const s = Math.max(d / img.width, d / img.height);
    const w = img.width * s, h = img.height * s;
    ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, d / 2, 0, Math.PI * 2);
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = Math.max(2, d * 0.035);
    ctx.stroke();
  }

  function drawCard(ctx, W, H, o) {
    const theme = o.theme;
    const min = Math.min(W, H);
    const pad = min * 0.085;
    const accent = o.accent || theme.accent;
    const align = o.align === 'theme' ? (theme.align || 'center') : o.align;
    const family = FONTS[o.font && o.font !== 'theme' ? o.font : theme.font] || FONTS.sans;
    const weight = theme.font === 'serif' ? 600 : 700;

    ctx.clearRect(0, 0, W, H);
    paintBackground(ctx, W, H, theme);

    const text = String(o.text || '').trim();
    const name = String(o.author || '').trim();
    const handle = String(o.handle || '').trim();
    const img = o.avatar || null;

    // author block measurements
    const nameSize = min * 0.032;
    const handleSize = min * 0.026;
    const lineGap = min * 0.006;
    const avatarD = img ? min * 0.072 : 0;
    const avatarGap = img ? min * 0.022 : 0;

    ctx.font = `600 ${nameSize}px ${FONTS.sans}`;
    const nameW = name ? ctx.measureText(name).width : 0;
    ctx.font = `500 ${handleSize}px ${FONTS.sans}`;
    const handleW = handle ? ctx.measureText(handle).width : 0;

    const textBlockH = (name ? nameSize * 1.15 : 0) + (handle ? handleSize * 1.2 : 0) + (name && handle ? lineGap : 0);
    const authorH = (name || handle) ? Math.max(textBlockH, avatarD) + min * 0.045 : 0;

    // text area
    const maxW = W - pad * 2;
    const maxH = H - pad * 2 - authorH;
    const startSize = min * 0.108 * ((o.scale || 100) / 100);
    const fit = fitText(ctx, text, maxW, maxH, family, weight, startSize, min * 0.026);

    const blockH = fit.lines.length * fit.lineH;
    const textTop = pad + Math.max(0, (maxH - blockH) / 2);
    const textX = align === 'center' ? W / 2 : pad;

    ctx.textAlign = align;
    ctx.textBaseline = 'top';
    ctx.fillStyle = theme.ink;

    // accent rule
    if (text) {
      const ruleW = min * 0.072;
      const ruleH = Math.max(2, min * 0.0035);
      const ruleX = align === 'center' ? W / 2 - ruleW / 2 : pad;
      const ruleY = textTop - min * 0.042;
      ctx.save();
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = accent;
      ctx.fillRect(ruleX, ruleY, ruleW, ruleH);
      ctx.restore();
    }

    ctx.font = `${weight} ${fit.size}px ${family}`;
    fit.lines.forEach((line, i) => {
      ctx.fillText(line, textX, textTop + i * fit.lineH);
    });

    // author
    if (name || handle) {
      const blockTop = H - pad - Math.max(textBlockH, avatarD);
      const centerY = blockTop + Math.max(textBlockH, avatarD) / 2;
      const groupTextW = Math.max(nameW, handleW);
      const groupW = img ? avatarD + avatarGap + groupTextW : groupTextW;

      let startX = align === 'center' ? W / 2 - groupW / 2 : pad;
      let tx = align === 'center' ? W / 2 : pad;

      if (img) {
        drawAvatar(ctx, img, startX + avatarD / 2, centerY, avatarD, accent);
        tx = startX + avatarD + avatarGap;
      }

      ctx.textAlign = img ? 'left' : align;
      ctx.textBaseline = 'alphabetic';

      let baseline = blockTop;
      if (name) {
        baseline += nameSize * 0.95;
        ctx.font = `600 ${nameSize}px ${FONTS.sans}`;
        ctx.fillStyle = theme.ink;
        ctx.fillText(name, tx, baseline);
        baseline += nameSize * 0.18 + lineGap;
      }
      if (handle) {
        baseline += handleSize * 0.88;
        ctx.font = `500 ${handleSize}px ${FONTS.sans}`;
        ctx.fillStyle = accent;
        ctx.fillText(handle, tx, baseline);
      }
    }

    // watermark
    if (o.watermark) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = theme.ink;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `500 ${min * 0.0185}px ${FONTS.sans}`;
      try { ctx.letterSpacing = `${(min * 0.0016).toFixed(2)}px`; } catch (e) { /* older browsers */ }
      ctx.fillText('made with QuoteSnap', W - pad * 0.55, H - pad * 0.40);
      try { ctx.letterSpacing = '0px'; } catch (e) { /* noop */ }
      ctx.restore();
    }
  }

  /* --------------------------------------------------------------- render */
  function currentOptions() {
    const theme = themeById(state.theme);
    const accent = state.pro && state.brandColor ? state.brandColor : theme.accent;
    return {
      text: state.text,
      author: state.author,
      handle: state.handle,
      theme,
      font: state.font,
      align: state.align,
      scale: state.scale,
      accent,
      avatar: state.pro ? avatarImg : null,
      watermark: !state.pro
    };
  }

  function previewSize() {
    const r = RATIOS[state.ratio];
    const s = 760 / Math.max(r.w, r.h);
    return { w: Math.round(r.w * s), h: Math.round(r.h * s) };
  }

  function renderPreview() {
    if (!els.preview) return;
    const { w, h } = previewSize();
    if (els.preview.width !== w || els.preview.height !== h) {
      els.preview.width = w;
      els.preview.height = h;
    }
    const ctx = els.preview.getContext('2d');
    drawCard(ctx, w, h, currentOptions());

    const r = RATIOS[state.ratio];
    els.ratioLabel.textContent = `${state.ratio} · ${r.name}`;
    els.previewNote.textContent = state.pro
      ? 'Pro · watermark removed · exports at 2160px.'
      : 'Free plan adds a small “made with QuoteSnap” mark.';
    els.previewNote.classList.toggle('pro', state.pro);
  }

  function requestRender() {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      renderPreview();
    });
  }

  /* --------------------------------------------------------------- export */
  function exportCanvas() {
    const r = RATIOS[state.ratio];
    const scale = 2160 / Math.max(r.w, r.h);
    const W = Math.round(r.w * scale);
    const H = Math.round(r.h * scale);
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    drawCard(c.getContext('2d'), W, H, currentOptions());
    return { canvas: c, width: W, height: H };
  }

  function slugify(s) {
    return String(s || 'quote')
      .toLowerCase()
      .replace(/[’'"]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 42) || 'quote';
  }

  function downloadPNG() {
    try {
      const { canvas, width, height } = exportCanvas();
      canvas.toBlob(blob => {
        if (!blob) { toast('Export failed — try again.', 'err'); return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `quotesnap-${slugify(state.text)}-${state.ratio.replace(':', 'x')}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        toast(`Saved · ${width}×${height}px PNG`, 'ok');
      }, 'image/png');
    } catch (e) {
      toast('Export failed: ' + (e && e.message ? e.message : 'unknown error'), 'err');
    }
  }

  async function copyPNG() {
    try {
      const { canvas } = exportCanvas();
      const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
      if (!blob) throw new Error('no image');
      if (!navigator.clipboard || !window.ClipboardItem) throw new Error('clipboard unsupported');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      toast('Image copied — paste it anywhere.', 'ok');
    } catch (e) {
      toast('Copy isn’t supported here. Use Download PNG instead.', 'err');
    }
  }

  /* ------------------------------------------------------------- showcase */
  const SHOWCASE = [
    { theme: 'editorial', text: 'You don’t need a bigger audience. You need a sharper sentence.', author: 'QuoteSnap', handle: '@quotesnap' },
    { theme: 'sunset', text: 'Post the thing before it feels ready. Ready is a story you tell later.', author: 'Mara Ellis', handle: '@maraellis' },
    { theme: 'neon', text: 'Attention isn’t bought. It’s borrowed — and repaid with taste.', author: 'QuoteSnap', handle: '@quotesnap' },
    { theme: 'ocean', text: 'One honest line beats ten clever ones.', author: 'Dev Patel', handle: '@devbuilds' },
    { theme: 'paper', text: 'Small steps, taken daily, beat giant leaps you keep postponing.', author: 'QuoteSnap', handle: '@quotesnap' },
    { theme: 'violetmesh', text: 'Make the thing nobody asked for. That’s where all the good stuff lives.', author: 'Iris Moon', handle: '@irismoon' }
  ];
  let showcaseIndex = 0;
  let showcaseTimer = null;

  function drawShowcase() {
    if (!els.showcase) return;
    const item = SHOWCASE[showcaseIndex % SHOWCASE.length];
    const theme = themeById(item.theme);
    const S = 640;
    if (els.showcase.width !== S) { els.showcase.width = S; els.showcase.height = S; }
    drawCard(els.showcase.getContext('2d'), S, S, {
      text: item.text,
      author: item.author,
      handle: item.handle,
      theme,
      font: 'theme',
      align: 'theme',
      scale: 92,
      accent: theme.accent,
      avatar: null,
      watermark: true
    });
    els.showcaseTheme.textContent = theme.name;
  }

  function startShowcase() {
    drawShowcase();
    clearInterval(showcaseTimer);
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    showcaseTimer = setInterval(() => {
      if (document.hidden) return;
      showcaseIndex++;
      drawShowcase();
    }, 4200);
  }

  /* ------------------------------------------------------------------ UI */
  function buildRatioChips() {
    els.ratioChips.innerHTML = '';
    Object.entries(RATIOS).forEach(([value, r]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.ratio = value;
      b.textContent = value;
      b.title = `${r.name} · ${r.w}×${r.h}`;
      b.setAttribute('aria-pressed', String(state.ratio === value));
      els.ratioChips.appendChild(b);
    });
  }

  function buildFontChips() {
    els.fontChips.innerHTML = '';
    Object.keys(FONT_LABELS).forEach(key => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.font = key;
      b.textContent = FONT_LABELS[key];
      b.setAttribute('aria-pressed', String(state.font === key));
      if (key === 'serif') b.style.fontFamily = FONTS.serif;
      if (key === 'mono') b.style.fontFamily = FONTS.mono;
      if (key === 'display') b.style.fontFamily = FONTS.display;
      els.fontChips.appendChild(b);
    });
  }

  function buildAlignChips() {
    els.alignChips.innerHTML = '';
    [['theme', 'Auto'], ['left', 'Left'], ['center', 'Center']].forEach(([value, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.align = value;
      b.textContent = label;
      b.setAttribute('aria-pressed', String(state.align === value));
      els.alignChips.appendChild(b);
    });
  }

  function lockIcon() {
    return '<svg viewBox="0 0 24 24" width="9" height="9" fill="none" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2.5" stroke="currentColor" stroke-width="2"/><path d="M8.5 10V7.8a3.5 3.5 0 1 1 7 0V10" stroke="currentColor" stroke-width="2"/></svg>';
  }

  function buildThemeGrid() {
    els.themeGrid.innerHTML = '';
    THEMES.forEach(t => {
      const locked = t.tier === 'pro' && !state.pro;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'theme-btn' + (locked ? ' locked' : '');
      b.dataset.theme = t.id;
      b.setAttribute('aria-pressed', String(state.theme === t.id));
      b.setAttribute('aria-label', `${t.name}${t.tier === 'pro' ? ' (Pro)' : ''}`);

      const sw = document.createElement('span');
      sw.className = 'theme-swatch';
      sw.style.background = cssBackground(t);
      sw.style.color = t.ink;
      sw.style.fontFamily = FONTS[t.font] || FONTS.sans;
      sw.textContent = 'Aa';

      const nm = document.createElement('span');
      nm.className = 'theme-name';
      nm.textContent = t.name;

      b.appendChild(sw);
      b.appendChild(nm);

      if (locked) {
        const badge = document.createElement('span');
        badge.className = 'lock-badge';
        badge.innerHTML = lockIcon();
        b.appendChild(badge);
      }
      els.themeGrid.appendChild(b);
    });

    els.themeHint.textContent = state.pro
      ? `${THEMES.length} themes unlocked`
      : `${THEMES.filter(t => t.tier === 'free').length} free · ${THEMES.filter(t => t.tier === 'pro').length} pro`;
  }

  function syncControls() {
    if (els.quote.value !== state.text) els.quote.value = state.text;
    if (els.author.value !== state.author) els.author.value = state.author;
    if (els.handle.value !== state.handle) els.handle.value = state.handle;
    els.scale.value = String(state.scale);
    els.scaleValue.textContent = `${state.scale}%`;
    els.charCount.textContent = `${state.text.length} / 420`;

    els.brandColor.value = state.brandColor || themeById(state.theme).accent;

    document.querySelectorAll('[data-ratio]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ratio === state.ratio)));
    document.querySelectorAll('[data-font]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.font === state.font)));
    document.querySelectorAll('[data-align]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.align === state.align)));
    document.querySelectorAll('[data-theme]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === state.theme)));

    els.avatarClear.hidden = !(state.pro && state.avatar);
    els.avatarBtn.textContent = state.avatar ? 'Change avatar' : 'Upload avatar';

    els.headerPro.textContent = state.pro ? 'Pro active ✓' : 'Unlock Pro';
    els.headerPro.classList.toggle('btn-ghost', !state.pro);
    els.headerPro.classList.toggle('btn-primary', state.pro);

    els.deactivate.hidden = !state.pro;
    els.licenseInput.disabled = state.pro;
    els.licenseInput.placeholder = state.pro ? 'Pro is active on this browser' : 'XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX';
    document.getElementById('btn-activate').textContent = state.pro ? 'Active' : 'Activate';
  }

  /* --------------------------------------------------------------- modals */
  let lastFocused = null;

  function openModal(el) {
    lastFocused = document.activeElement;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    const focusable = el.querySelector('input, button, [href]');
    if (focusable) setTimeout(() => focusable.focus(), 40);
  }

  function closeModal(el) {
    el.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  function openProModal() {
    els.licenseMsg.textContent = '';
    els.licenseMsg.className = 'license-msg';
    openModal(els.proModal);
  }

  function toast(msg, kind) {
    els.toast.textContent = msg;
    els.toast.className = 'toast' + (kind ? ' ' + kind : '');
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { els.toast.hidden = true; }, 3200);
  }

  /* -------------------------------------------------------------- license */
  function normalizeKey(raw) {
    return String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  }

  function formatOk(key) {
    return /^[A-Z0-9]{8}-[A-Z0-9]{8}-[A-Z0-9]{8}-[A-Z0-9]{8}$/.test(key);
  }

  function checksumOk(key) {
    const body = key.replace(/-/g, '');
    if (body.length !== 32) return false;
    let sum = 0;
    for (let i = 0; i < body.length; i++) {
      const v = parseInt(body[i], 16);
      if (Number.isNaN(v)) return false;
      sum += v * (i + 1) * ((i % 3) + 1);
    }
    return sum % 97 === 42;
  }

  async function verifyOnline(key) {
    const body = new URLSearchParams({
      product_id: CONFIG.gumroadProductId,
      license_key: key,
      increment_uses_count: 'false'
    });
    const res = await fetch('https://api.gumroad.com/v2/licenses/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body
    });
    const data = await res.json();
    if (data && data.success === true) {
      const purchase = data.purchase || {};
      if (purchase.refunded || purchase.chargebacked || purchase.subscription_cancelled_at) {
        return { ok: false, reason: 'This license was refunded or cancelled.' };
      }
      return { ok: true, reason: 'Verified with Gumroad.' };
    }
    return { ok: false, reason: 'Gumroad didn’t recognise this license key.' };
  }

  async function activate(key) {
    const btn = document.getElementById('btn-activate');
    const msg = els.licenseMsg;
    msg.className = 'license-msg';
    msg.textContent = '';

    if (!formatOk(key)) {
      msg.className = 'license-msg err';
      msg.textContent = 'That doesn’t look like a key. Format: XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX.';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Checking…';

    try {
      let result;
      if (CONFIG.gumroadProductId) {
        try {
          result = await verifyOnline(key);
        } catch (err) {
          if (CONFIG.allowOfflineDemoKeys && checksumOk(key)) {
            result = { ok: true, reason: 'Verified offline.' };
          } else {
            result = { ok: false, reason: 'Couldn’t reach the license server. Check your connection and try again.' };
          }
        }
      } else if (CONFIG.allowOfflineDemoKeys) {
        result = checksumOk(key)
          ? { ok: true, reason: 'Offline key accepted.' }
          : { ok: false, reason: 'This key isn’t valid. Copy it exactly from your Gumroad receipt.' };
      } else {
        result = { ok: false, reason: 'License verification isn’t configured yet.' };
      }

      if (!result.ok) {
        msg.className = 'license-msg err';
        msg.textContent = result.reason;
        return;
      }

      state.pro = true;
      state.key = key;
      persist();
      buildThemeGrid();
      syncControls();
      requestRender();
      msg.className = 'license-msg ok';
      msg.textContent = 'Pro unlocked. Every theme, all 50 hooks, no watermark.';
      toast('Pro unlocked — go make something.', 'ok');
      setTimeout(() => closeModal(els.proModal), 1100);
    } finally {
      btn.disabled = false;
      btn.textContent = state.pro ? 'Active' : 'Activate';
    }
  }

  function deactivate() {
    state.pro = false;
    state.key = '';
    state.avatar = '';
    avatarImg = null;
    state.brandColor = '';
    if (themeById(state.theme).tier === 'pro') state.theme = 'paper';
    persist();
    buildThemeGrid();
    syncControls();
    requestRender();
    closeModal(els.proModal);
    toast('Pro deactivated on this browser.');
  }

  /* ----------------------------------------------------------------- hooks */
  let hookCat = 'All';
  let hookQuery = '';

  function buildHookCats() {
    const cats = ['All', ...new Set(HOOKS.map(h => h.cat))];
    els.hookCats.innerHTML = '';
    cats.forEach(c => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.cat = c;
      b.textContent = c;
      b.setAttribute('aria-pressed', String(hookCat === c));
      els.hookCats.appendChild(b);
    });
  }

  function renderHooks() {
    const q = hookQuery.trim().toLowerCase();
    const list = HOOKS.filter(h =>
      (hookCat === 'All' || h.cat === hookCat) &&
      (!q || h.text.toLowerCase().includes(q) || h.cat.toLowerCase().includes(q))
    );

    els.hookList.innerHTML = '';
    if (!list.length) {
      const p = document.createElement('p');
      p.className = 'hook-empty';
      p.textContent = 'No hooks match that search.';
      els.hookList.appendChild(p);
      return;
    }

    list.forEach(h => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hook-item';
      b.dataset.hook = h.text;
      const cat = document.createElement('span');
      cat.className = 'cat';
      cat.textContent = h.cat;
      b.appendChild(cat);
      b.appendChild(document.createTextNode(h.text));
      els.hookList.appendChild(b);
    });

    els.hookCats.querySelectorAll('[data-cat]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.cat === hookCat))
    );
  }

  function openHooks() {
    renderHooks();
    openModal(els.hooksModal);
  }

  /* ------------------------------------------------------------- bootstrap */
  function bindEvents() {
    els.quote.addEventListener('input', () => {
      state.text = els.quote.value;
      els.charCount.textContent = `${state.text.length} / 420`;
      persist();
      requestRender();
    });

    els.author.addEventListener('input', () => {
      state.author = els.author.value;
      persist();
      requestRender();
    });

    els.handle.addEventListener('input', () => {
      state.handle = els.handle.value;
      persist();
      requestRender();
    });

    document.getElementById('btn-clear').addEventListener('click', () => {
      state.text = '';
      els.quote.value = '';
      els.charCount.textContent = '0 / 420';
      els.quote.focus();
      persist();
      requestRender();
    });

    els.scale.addEventListener('input', () => {
      state.scale = Number(els.scale.value);
      els.scaleValue.textContent = `${state.scale}%`;
      persist();
      requestRender();
    });

    els.ratioChips.addEventListener('click', e => {
      const b = e.target.closest('[data-ratio]');
      if (!b) return;
      state.ratio = b.dataset.ratio;
      syncControls();
      persist();
      requestRender();
    });

    els.fontChips.addEventListener('click', e => {
      const b = e.target.closest('[data-font]');
      if (!b) return;
      state.font = b.dataset.font;
      syncControls();
      persist();
      requestRender();
    });

    els.alignChips.addEventListener('click', e => {
      const b = e.target.closest('[data-align]');
      if (!b) return;
      state.align = b.dataset.align;
      syncControls();
      persist();
      requestRender();
    });

    els.themeGrid.addEventListener('click', e => {
      const b = e.target.closest('[data-theme]');
      if (!b) return;
      const t = themeById(b.dataset.theme);
      if (t.tier === 'pro' && !state.pro) {
        toast('That theme is part of Pro.', 'err');
        openProModal();
        return;
      }
      state.theme = t.id;
      if (state.pro && !state.brandColor) els.brandColor.value = t.accent;
      syncControls();
      persist();
      requestRender();
    });

    // pro-gated fields
    document.querySelectorAll('.pro-field').forEach(field => {
      field.addEventListener('click', e => {
        if (!state.pro) {
          e.preventDefault();
          e.stopPropagation();
          openProModal();
        }
      }, true);
    });

    els.brandColor.addEventListener('input', () => {
      if (!state.pro) return;
      state.brandColor = els.brandColor.value;
      persist();
      requestRender();
    });

    els.avatarBtn.addEventListener('click', () => {
      if (!state.pro) { openProModal(); return; }
      els.avatarInput.click();
    });

    els.avatarInput.addEventListener('change', () => {
      const file = els.avatarInput.files && els.avatarInput.files[0];
      if (!file) return;
      if (!/^image\//.test(file.type)) { toast('Pick a PNG, JPG or WebP image.', 'err'); return; }
      if (file.size > 6 * 1024 * 1024) { toast('That image is over 6 MB — try a smaller one.', 'err'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          avatarImg = img;
          const dataUrl = String(reader.result || '');
          state.avatar = dataUrl.length <= 700000 ? dataUrl : '';
          syncControls();
          persist();
          requestRender();
          toast(state.avatar ? 'Avatar added to the card.' : 'Avatar added (too large to remember after reload).', 'ok');
        };
        img.onerror = () => toast('Couldn’t read that image.', 'err');
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
      els.avatarInput.value = '';
    });

    els.avatarClear.addEventListener('click', e => {
      e.stopPropagation();
      avatarImg = null;
      state.avatar = '';
      syncControls();
      persist();
      requestRender();
    });

    document.getElementById('btn-download').addEventListener('click', downloadPNG);
    document.getElementById('btn-copy').addEventListener('click', copyPNG);
    document.getElementById('btn-shuffle').addEventListener('click', () => {
      const pool = THEMES.filter(t => state.pro || t.tier === 'free');
      let next = pool[Math.floor(Math.random() * pool.length)];
      if (pool.length > 1 && next.id === state.theme) {
        next = pool[(pool.indexOf(next) + 1) % pool.length];
      }
      state.theme = next.id;
      syncControls();
      persist();
      requestRender();
      toast(`Theme: ${next.name}`);
    });

    document.addEventListener('click', e => {
      const proTrigger = e.target.closest('[data-open-pro]');
      if (proTrigger) { openProModal(); return; }
      if (e.target.closest('[data-close-modal]')) { closeModal(els.proModal); return; }
      if (e.target.closest('[data-close-hooks]')) { closeModal(els.hooksModal); return; }
      if (e.target === els.proModal) closeModal(els.proModal);
      if (e.target === els.hooksModal) closeModal(els.hooksModal);
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (!els.proModal.hidden) closeModal(els.proModal);
        if (!els.hooksModal.hidden) closeModal(els.hooksModal);
      }
    });

    els.licenseForm.addEventListener('submit', e => {
      e.preventDefault();
      if (state.pro) return;
      activate(normalizeKey(els.licenseInput.value));
    });

    els.licenseInput.addEventListener('input', () => {
      const v = els.licenseInput.value.toUpperCase();
      if (v !== els.licenseInput.value) els.licenseInput.value = v;
    });

    els.deactivate.addEventListener('click', deactivate);

    document.getElementById('btn-hooks').addEventListener('click', openHooks);

    els.hookCats.addEventListener('click', e => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      hookCat = b.dataset.cat;
      renderHooks();
    });

    els.hookSearch.addEventListener('input', () => {
      hookQuery = els.hookSearch.value;
      renderHooks();
    });

    els.hookList.addEventListener('click', e => {
      const b = e.target.closest('[data-hook]');
      if (!b) return;
      if (!state.pro) {
        closeModal(els.hooksModal);
        openProModal();
        toast('Hook templates are part of Pro.', 'err');
        return;
      }
      state.text = b.dataset.hook;
      els.quote.value = state.text;
      els.charCount.textContent = `${state.text.length} / 420`;
      closeModal(els.hooksModal);
      els.quote.focus();
      persist();
      requestRender();
      toast('Hook inserted — swap the [brackets].', 'ok');
    });

    window.addEventListener('resize', () => requestRender());
  }

  function init() {
    document.getElementById('year').textContent = String(new Date().getFullYear());
    els.buyBtn.href = CONFIG.gumroadCheckoutUrl;

    buildRatioChips();
    buildFontChips();
    buildAlignChips();
    buildThemeGrid();
    buildHookCats();
    syncControls();
    bindEvents();

    if (state.avatar) {
      const img = new Image();
      img.onload = () => { avatarImg = img; requestRender(); };
      img.onerror = () => { state.avatar = ''; };
      img.src = state.avatar;
    }

    renderPreview();
    startShowcase();

    if (document.fonts) {
      const specs = [
        '600 64px "Playfair Display"',
        '600 64px "Inter"',
        '700 64px "Space Grotesk"',
        '500 64px "JetBrains Mono"'
      ];
      Promise.all(specs.map(s => document.fonts.load(s).catch(() => null)))
        .then(() => { renderPreview(); drawShowcase(); });
      if (document.fonts.ready) {
        document.fonts.ready.then(() => { renderPreview(); drawShowcase(); });
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // expose a tiny debug handle (not part of the product API)
  window.QuoteSnap = { CONFIG, state, exportCanvas };
})();
