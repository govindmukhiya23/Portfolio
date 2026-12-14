import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  FigmaIcon, FingerPrintIcon, GitBranchIcon, GithubIcon, Key01Icon,
  NotionIcon, SlackIcon, SparklesIcon, Tick02Icon
} from '@hugeicons/core-free-icons';
import './MagicBento.css';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const THEMES = {
  dark: {
    '--mb-surface': 'linear-gradient(180deg, #1a1820 0%, #121116 100%)',
    '--mb-edge': 'rgba(255, 255, 255, 0.07)', '--mb-highlight': 'rgba(255, 255, 255, 0.06)',
    '--mb-shadow': '0 24px 48px -28px rgba(0, 0, 0, 0.85), 0 8px 18px -12px rgba(0, 0, 0, 0.6)',
    '--mb-tile': 'linear-gradient(180deg, #3a3644 0%, #27242f 100%)',
    '--mb-tile-edge': 'rgba(255, 255, 255, 0.07)', '--mb-tile-highlight': 'rgba(255, 255, 255, 0.12)',
    '--mb-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.7)',
    '--mb-well': 'rgba(255, 255, 255, 0.03)', '--mb-well-edge': 'rgba(255, 255, 255, 0.06)',
    '--mb-ink': '#f4f4f5', '--mb-muted': 'rgba(244, 244, 245, 0.6)', '--mb-faint': 'rgba(244, 244, 245, 0.3)',
    '--mb-line': 'rgba(244, 244, 245, 0.1)', '--mb-secondary': '#a1a1aa', '--mb-secondary-ink': '#121016',
    '--mb-cursor-stroke': 'rgba(18, 16, 22, 0.9)', '--mb-ring': 'rgba(18, 16, 22, 0.85)',
    '--mb-focus': 'rgba(244, 244, 245, 0.5)', '--mb-glow-alpha': 0.85, '--mb-spot-alpha': 0.07
  },
  light: {
    '--mb-surface': 'linear-gradient(180deg, #ffffff 0%, #f7f7f9 100%)',
    '--mb-edge': 'rgba(24, 24, 27, 0.08)', '--mb-highlight': 'rgba(255, 255, 255, 1)',
    '--mb-shadow': '0 24px 48px -30px rgba(24, 24, 27, 0.28), 0 8px 18px -14px rgba(24, 24, 27, 0.16)',
    '--mb-tile': 'linear-gradient(180deg, #ffffff 0%, #f6f6f8 100%)',
    '--mb-tile-edge': 'rgba(24, 24, 27, 0.08)', '--mb-tile-highlight': 'rgba(255, 255, 255, 1)',
    '--mb-tile-shadow': '0 4px 10px -5px rgba(24, 24, 27, 0.22)',
    '--mb-well': 'rgba(24, 24, 27, 0.025)', '--mb-well-edge': 'rgba(24, 24, 27, 0.06)',
    '--mb-ink': '#18181b', '--mb-muted': 'rgba(24, 24, 27, 0.6)', '--mb-faint': 'rgba(24, 24, 27, 0.3)',
    '--mb-line': 'rgba(24, 24, 27, 0.08)', '--mb-secondary': '#71717a', '--mb-secondary-ink': '#ffffff',
    '--mb-cursor-stroke': '#ffffff', '--mb-ring': '#ffffff',
    '--mb-focus': 'rgba(24, 24, 27, 0.4)', '--mb-glow-alpha': 0.5, '--mb-spot-alpha': 0.035
  }
};

const INK = { dark: [244, 244, 245], light: [24, 24, 27] };
const MIN_CELL = 150, MIN_PAIR = 200, STAGGER = 80, TILT = 6, MAGNET = 6;
const DEFAULT_ITEMS = [
  { title: 'Analytics', description: 'Track user behavior', visual: 'analytics' },
  { title: 'Dashboard', description: 'Centralized data view', visual: 'dashboard' },
  { title: 'Collaboration', description: 'Work together seamlessly', visual: 'collaboration', colSpan: 2, rowSpan: 2 },
  { title: 'Automation', description: 'Streamline workflows', visual: 'automation', colSpan: 2, rowSpan: 2 },
  { title: 'Integration', description: 'Connect favorite tools', visual: 'integration' },
  { title: 'Security', description: 'Enterprise-grade protection', visual: 'security' }
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const vars = values => values;
const parseRgb = value => {
  if (!value) return null;
  const text = String(value).trim();
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
  if (hex) {
    const full = hex[1].length === 3 ? hex[1].replace(/./g, digit => digit + digit) : hex[1];
    return [0, 2, 4].map(index => parseInt(full.slice(index, index + 2), 16));
  }
  return null;
};
const inkFor = rgb => (0.2126 * (rgb[0] / 255) + 0.7152 * (rgb[1] / 255) + 0.0722 * (rgb[2] / 255) > 0.55 ? '#121016' : '#ffffff');

const CHART = [3.1, 3.8, 3.5, 4.9, 4.4, 5.8, 5.3, 6.9, 6.5, 8.2, 9.4, 12.4];
const curve = (values, width, height) => {
  const top = 6, bottom = 2, low = Math.min(...values) * 0.7, high = Math.max(...values);
  const points = values.map((v, i) => [(i / (values.length - 1)) * width, top + (1 - (v - low) / (high - low)) * (height - top - bottom)]);
  let line = `M${points[0][0].toFixed(2)},${points[0][1].toFixed(2)}`;
  for (let i = 1; i < points.length; i++) line += ` L${points[i][0].toFixed(2)},${points[i][1].toFixed(2)}`;
  return { line, area: `${line} L${width.toFixed(2)},${height.toFixed(2)} L0,${height.toFixed(2)} Z` };
};

const AnalyticsVisual = () => {
  const plotRef = useRef(null);
  const [size, setSize] = useState(null);
  useIsomorphicLayoutEffect(() => {
    const plot = plotRef.current; if (!plot) return;
    const update = () => setSize({ width: plot.clientWidth, height: plot.clientHeight });
    update();
    const ro = new ResizeObserver(update); ro.observe(plot);
    return () => ro.disconnect();
  }, []);
  const shape = useMemo(() => (size && size.width > 4 && size.height > 4 ? curve(CHART, size.width, size.height) : null), [size]);
  return (
    <div className="magic-bento__chart">
      <div className="magic-bento__figure"><span className="magic-bento__figure-value">12.4k</span><span className="magic-bento__figure-note">+18%</span></div>
      <div ref={plotRef} className="magic-bento__plot">
        {shape && size && <svg viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true"><path className="magic-bento__chart-area" d={shape.area} /><path className="magic-bento__chart-line" d={shape.line} pathLength="1" /></svg>}
      </div>
    </div>
  );
};

const BARS = [42, 58, 49, 71, 63, 88, 76];
const DashboardVisual = () => (
  <div className="magic-bento__bars">
    <div className="magic-bento__figure"><span className="magic-bento__figure-value">Sync OK</span><span className="magic-bento__figure-note">Weekly</span></div>
    <div className="magic-bento__bars-plot">
      {BARS.map((height, index) => <span key={index} className="magic-bento__bar" data-peak={height === 88 ? '' : undefined} style={vars({ '--h': height / 100, '--i': index })} />)}
    </div>
  </div>
);

const AutomationVisual = () => (
  <div className="magic-bento__flow" style={vars({ '--n': 4 })}>
    <div className="magic-bento__flow-trigger magic-bento__tile">
      <span className="magic-bento__flow-glyph"><HugeiconsIcon icon={GitBranchIcon} size={15} strokeWidth={1.8} /></span>
      <span className="magic-bento__flow-copy"><span className="magic-bento__flow-name">Sync Pipeline</span><span className="magic-bento__flow-meta magic-bento__flow-hash">auto-cron</span></span>
    </div>
    <ol className="magic-bento__steps magic-bento__well">
      <span className="magic-bento__rail" aria-hidden="true"><span className="magic-bento__rail-fill" /></span>
      {['Fetch', 'Normalize', 'Upsert', 'Publish'].map((label, i) => (
        <li key={label} className="magic-bento__step" style={vars({ '--i': i })}>
          <span className="magic-bento__status"><span className="magic-bento__done"><HugeiconsIcon icon={Tick02Icon} size={11} strokeWidth={2.6} /></span></span>
          {label}
        </li>
      ))}
    </ol>
  </div>
);

const APPS = [{ icon: SlackIcon, x: '17%', y: '24%' }, { icon: GithubIcon, x: '83%', y: '24%' }, { icon: FigmaIcon, x: '17%', y: '78%' }, { icon: NotionIcon, x: '83%', y: '78%' }];
const IntegrationVisual = () => (
  <div className="magic-bento__hub">
    <svg className="magic-bento__hub-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {APPS.map(app => <line key={app.x + app.y} x1={parseFloat(app.x)} y1={parseFloat(app.y)} x2="50" y2="51" pathLength="1" />)}
    </svg>
    {APPS.map((app, index) => <span key={app.x + app.y} className="magic-bento__hub-node magic-bento__tile" style={vars({ '--x': app.x, '--y': app.y, '--s': '26px', '--i': index + 1 })}><HugeiconsIcon icon={app.icon} size={14} strokeWidth={1.8} /></span>)}
    <span className="magic-bento__hub-node magic-bento__tile" style={vars({ '--x': '50%', '--y': '51%', '--s': '34px', '--i': 0 })}><HugeiconsIcon icon={SparklesIcon} size={17} strokeWidth={1.8} /></span>
  </div>
);

const SecurityVisual = () => (
  <div className="magic-bento__shield">
    {[{ icon: Key01Icon, label: 'JWT + Rotation' }, { icon: FingerPrintIcon, label: 'Rate Limited' }].map((setting, index) => (
      <div key={setting.label} className="magic-bento__setting magic-bento__tile">
        <HugeiconsIcon icon={setting.icon} size={14} strokeWidth={1.8} />
        <span className="magic-bento__setting-label">{setting.label}</span>
        <span className="magic-bento__switch" style={vars({ '--i': index })} />
      </div>
    ))}
  </div>
);

const VISUALS = { analytics: AnalyticsVisual, dashboard: DashboardVisual, automation: AutomationVisual, integration: IntegrationVisual, security: SecurityVisual };

const MagicBento = ({
  items = DEFAULT_ITEMS,
  columns = 4,
  rowHeight = 200,
  gap = 12,
  radius = 20,
  theme = 'dark',
  glowColor,
  textAutoHide = true,
  enableBorderGlow = true,
  enableSpotlight = true,
  spotlightRadius = 300,
  enableStars = false,
  particleCount = 24,
  enableTilt = false,
  enableMagnetism = false,
  clickEffect = true,
  intro = true,
  disableAnimations = false,
  onItemClick,
  className = '',
  style
}) => {
  const rootRef = useRef(null), cellRefs = useRef([]), cardRefs = useRef([]);
  const [cols, setCols] = useState(Math.max(1, Math.round(columns)));
  const palette = theme === 'light' ? 'light' : 'dark';
  const glow = parseRgb(glowColor) ?? INK[palette];
  const settingsRef = useRef({ columns: Math.max(1, Math.round(columns)), gap: Math.max(0, gap), enableBorderGlow, enableSpotlight, spotlightRadius: Math.max(40, spotlightRadius), enableTilt, enableMagnetism, clickEffect, intro, disableAnimations, glow });
  settingsRef.current = { columns: Math.max(1, Math.round(columns)), gap: Math.max(0, gap), enableBorderGlow, enableSpotlight, spotlightRadius: Math.max(40, spotlightRadius), enableTilt, enableMagnetism, clickEffect, intro, disableAnimations, glow };

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current; if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const motion = !settingsRef.current.disableAnimations && !reduced;
    if (motion) root.dataset.motion = ''; else delete root.dataset.motion;
    cellRefs.current.forEach(cell => { if (cell) { cell.style.setProperty('--mb-delay', '0ms'); cell.dataset.state = 'in'; } });

    const pointer = { x: -1e5, y: -1e5, inside: false };
    let bounds = null, rects = [], raf = 0;

    const update = () => {
      raf = 0;
      bounds = root.getBoundingClientRect();
      rects = cellRefs.current.map(cell => (cell ? cell.getBoundingClientRect() : null));
      const s = settingsRef.current;
      cardRefs.current.forEach((card, i) => {
        const rect = rects[i]; if (!card || !rect) return;
        const lx = pointer.x - rect.left, ly = pointer.y - rect.top;
        const inside = pointer.inside && lx >= 0 && ly >= 0 && lx <= rect.width && ly <= rect.height;
        card.style.setProperty('--mb-x', `${lx.toFixed(1)}px`);
        card.style.setProperty('--mb-y', `${ly.toFixed(1)}px`);
        card.style.setProperty('--mb-near', s.enableBorderGlow && pointer.inside ? '1' : '0');
        card.style.setProperty('--mb-hot', inside && s.enableSpotlight ? '1' : '0');
      });
    };

    const onMove = e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.inside = true; if (!raf) raf = requestAnimationFrame(update); };
    const onLeave = () => { pointer.inside = false; if (!raf) raf = requestAnimationFrame(update); };
    const ro = new ResizeObserver(() => {
      const s = settingsRef.current, width = root.clientWidth;
      const cell = count => (width - s.gap * (count - 1)) / count;
      setCols(cell(s.columns) >= MIN_CELL ? s.columns : s.columns >= 2 && cell(2) >= MIN_PAIR ? 2 : 1);
    });
    ro.observe(root);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('pointermove', onMove); document.removeEventListener('pointerleave', onLeave); };
  }, [items.length]);

  const ink = INK[palette], accent = parseRgb(glowColor) ?? ink, corner = Math.max(0, radius), span = Math.max(1, cols);

  return (
    <div
      ref={rootRef}
      className={`magic-bento ${className}`.trim()}
      data-autohide={textAutoHide ? '' : undefined}
      style={{
        ...vars({
          ...THEMES[palette],
          '--mb-glow-rgb': glow.join(', '), '--mb-accent-rgb': accent.join(', '), '--mb-accent-ink': inkFor(accent),
          '--mb-radius': `${corner}px`, '--mb-inner-radius': `${Math.round(clamp(corner * 0.5, 6, 12))}px`,
          '--mb-pad': `${Math.round(clamp(corner * 0.85, 14, 20))}px`,
          '--mb-spot-size': `${Math.max(40, spotlightRadius)}px`, '--mb-border-size': `${Math.round(Math.max(40, spotlightRadius) * 0.75)}px`
        }),
        gridTemplateColumns: `repeat(${span}, minmax(0, 1fr))`,
        gridAutoRows: span === 1 ? `minmax(${rowHeight}px, auto)` : `${rowHeight}px`,
        gap: `${Math.max(0, gap)}px`,
        ...style
      }}
    >
      {items.map((item, index) => {
        const entry = item ?? {};
        const Visual = typeof entry.visual === 'string' ? VISUALS[entry.visual] : null;
        const visual = Visual ? <Visual /> : typeof entry.visual === 'string' ? null : entry.visual;
        const clickable = Boolean(entry.href || entry.onClick || onItemClick);
        return (
          <div key={entry.id ?? index} ref={el => { cellRefs.current[index] = el; }} className="magic-bento__cell" style={{ gridColumn: `span ${Math.min(span, Math.max(1, Math.round(entry.colSpan ?? 1)))}`, gridRow: `span ${Math.max(1, Math.round(entry.rowSpan ?? 1))}` }}>
            <div ref={el => { cardRefs.current[index] = el; }} className="magic-bento__card" data-clickable={clickable ? '' : undefined} role={clickable ? 'button' : undefined} tabIndex={clickable ? 0 : undefined} onClick={clickable ? e => { entry.onClick?.(e); onItemClick?.(entry, index); } : undefined}>
              {enableSpotlight && <span className="magic-bento__light" />}
              <div className="magic-bento__content">
                {entry.content ?? (
                  <>
                    {(entry.icon || entry.label) && (
                      <div className="magic-bento__header">
                        {entry.icon && <span className="magic-bento__icon">{entry.icon}</span>}
                        {entry.label && <span className="magic-bento__label">{entry.label}</span>}
                      </div>
                    )}
                    {visual && <div className="magic-bento__visual" aria-hidden="true">{visual}</div>}
                    {(entry.title || entry.description) && (
                      <div className="magic-bento__text">
                        {entry.title && <h3 className="magic-bento__title">{entry.title}</h3>}
                        {entry.description && <p className="magic-bento__description">{entry.description}</p>}
                      </div>
                    )}
                  </>
                )}
              </div>
              <span className="magic-bento__rim" />
              <span className="magic-bento__border" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MagicBento;
