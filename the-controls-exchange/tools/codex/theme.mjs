// Dark theme (edition 5.48). Visitors pick it under Tools > Dark theme; the choice is stored in this browser only.
// The dark rules are generated from the light stylesheet every time pages are built, so the two themes never drift:
// each color is mapped by the job it does (text, background, line), keeping hues and the brand reds.
// Hand-tuned exceptions live in DARK_OVERRIDES; rules that already mention data-theme are left alone.
//
// Edition 5.59: Tools > Theme adds four looks beside the default look: Lucid, Zebra, Evergreen (value distech) and Indigo.
// Edition 6.26: visitors read CX Original (optimizer) and Evergreen (distech). The saved values keep their first names.
// Each look is the same light rules with their colors moved to the look's palette (LOOKS below). Only declarations whose
// color changes get a twin, and each twin sits right after its rule with :where(), so it has the rule's own specificity
// and the light cascade is kept exactly. Dark twins for a look follow each generic dark twin the same way.
// Every look has a regular and a dark mode; hand rules for a look (selectors with data-look) live in the source CSS.

export const THEME_KEY = 'controls-exchange-theme-v1';
// Runs in <head> before the page paints, so a dark visitor never sees a light flash.
export const LOOK_KEY = 'controls-exchange-look-v1';
// Indigo was saved under another name until 6.26. That is the only other value a browser can hold, so it becomes indigo here.
export const LOOK_IDS = ['lucid', 'zebra', 'distech', 'indigo'];
export const THEME_BOOT = "try{var d=document.documentElement,s=localStorage,l=s.getItem('" + LOOK_KEY + "');if(s.getItem('" + THEME_KEY + "')==='dark')d.setAttribute('data-theme','dark');if(l){if(!/^(" + LOOK_IDS.join('|') + ")$/.test(l))s.setItem('" + LOOK_KEY + "',l='indigo');d.setAttribute('data-look',l)}}catch(e){}addEventListener('beforeprint',function(){var r=document.documentElement;if(r.getAttribute('data-theme')==='dark'){r.removeAttribute('data-theme');addEventListener('afterprint',function(){r.setAttribute('data-theme','dark')},{once:true})}});";
export const DARK_MARK = '/* Dark theme: generated from the light rules by tools/codex/theme.mjs. Do not edit by hand. */';
const DARK = ':root[data-theme="dark"]';

// role:#light -> #dark. Use for colors the formula gets wrong.
export const DARK_OVERRIDES = {
  'bg:#ffffff': '#1e2023',
  'fg:#ffffff': '#ffffff',
};

// A generated look twin: one rule, inserted right after the light rule it copies.
export const LOOK_TWIN = /(?::where\(:root\[data-look="[a-z]+"\]\)|html:where\(\[data-look="[a-z]+"\]\))[^{}]*\{[^{}]*\}/g;

export function stripDark(css) {
  const i = css.indexOf(DARK_MARK);
  return (i < 0 ? css : css.slice(0, i)).replace(LOOK_TWIN, '').replace(/\s+$/, '');
}

// Rules whose colors must stay as they are in the dark theme: white backings behind creator logos.
// The theme picker's swatches show the same colors in every theme and mode.
const DARK_KEEP = /event-date|logo-image|vendor-crop|-crop\b|home-panel-(?:part|edge|shade)|theme-swatch/;
// Drawn icons keep their colors in every look (Albert, Dec 13 2026: "keep icons the same for all themes").
const LOOK_KEEP = /event-date|folder-icon|status-dot|brand-mark|document-symbol|palette-icon|logo-image|vendor-crop|-crop\b|home-panel-(?:part|edge|shade)|theme-swatch/;

export function withDark(css, extra = '') {
  const light = stripDark(css);
  return withLooks(light) + DARK_MARK + darkCss(light) + extra;
}

// ---------------------------------------------------------------- color math (OKLab / OKLCH)
const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function hexToRgb(hex) {
  let h = hex.slice(1).toLowerCase();
  if (h.length === 3 || h.length === 4) h = [...h].map(c => c + c).join('');
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).concat(h.length === 8 ? [parseInt(h.slice(6, 8), 16) / 255] : []);
}

function rgbToOklch([r, g, b]) {
  [r, g, b] = [r, g, b].map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)];
}

function oklchToRgb(L, C, h) {
  const A = C * Math.cos(h), B = C * Math.sin(h);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}

function toHex(L, C, h, alpha) {
  L = Math.min(1, Math.max(0, L));
  let lo = 0, hi = C, rgb = oklchToRgb(L, C, h);
  const inside = v => v.every(x => x >= -1e-4 && x <= 1 + 1e-4);
  if (!inside(rgb)) {
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (inside(oklchToRgb(L, mid, h))) lo = mid; else hi = mid; }
    rgb = oklchToRgb(L, lo, h);
  }
  const hex = rgb.map(v => Math.round(Math.min(1, Math.max(0, gam(Math.min(1, Math.max(0, v))))) * 255).toString(16).padStart(2, '0')).join('');
  return '#' + hex + (alpha === undefined ? '' : Math.round(alpha * 255).toString(16).padStart(2, '0'));
}

export function darkColor(hex, role) {
  const key = role + ':' + hex.toLowerCase();
  if (DARK_OVERRIDES[key]) return DARK_OVERRIDES[key];
  const rgba = hexToRgb(hex), alpha = rgba[3];
  const [L, C, h] = rgbToOklch(rgba.slice(0, 3));
  let Ld = L, Cd = C, hd = h;
  const deg = ((h * 180 / Math.PI) + 360) % 360;
  const blueTint = role === 'bg' && C >= 0.01 && deg >= 200 && deg <= 280;   // pale blue hover/selection tints keep their blue
  const neutral = C < 0.035 && !blueTint;                       // other grays and near-grays share one cool tint in dark
  if (role === 'bg') {
    if (C >= 0.09 && L < 0.8) return hex;                       // brand reds, selection blue, status colors
    // Lighter light-theme surfaces stay close to the page; hover, selection and header tints step up clearly.
    if (L >= 0.62) { Ld = Math.min(0.235 + (1 - L) * 0.85, 0.42); Cd = Math.min(C * 0.8, 0.045); }
    else { Ld = L * 0.62; Cd = C * 0.8; }                       // chrome that was already dark stays darker than the page
  } else if (role === 'fg') {
    if (L >= 0.9 && C < 0.05) return hex;                       // white text on colored buttons and bars
    if (C >= 0.06) { Ld = Math.max(0.74, 1.04 - L * 0.5); Cd = Math.min(C, 0.15); }
    else { Ld = 1.0 - L * 0.4; Cd = C * 0.6; }
  } else if (role === 'line') {
    if (C >= 0.09) { Ld = Math.max(L, 0.62); }
    else if (L >= 0.4) { Ld = 0.3 + (1 - L) * 0.45; Cd = Math.min(C, 0.03); }
    else { Ld = 0.22 + L * 0.3; }
  } else if (role === 'shadow') {
    if (L >= 0.8 && C < 0.06 && (alpha === undefined || alpha > 0.9)) return darkColor(hex, 'bg');   // solid light shadows extend a background
    return hex;
  } else return hex;
  if (blueTint && L >= 0.62) Cd = Math.min(C * 1.8, 0.045);
  if (neutral && ['bg', 'fg', 'line'].includes(role)) { Cd = role === 'fg' ? 0.006 : 0.009; hd = NEUTRAL_HUE; }
  return toHex(Ld, Cd, hd, alpha);
}
const NEUTRAL_HUE = 255 * Math.PI / 180;

// ---------------------------------------------------------------- CSS walking
function stripComments(css) {
  let out = '', i = 0, q = null;
  while (i < css.length) {
    const c = css[i];
    if (q) { out += c; if (c === '\\') { out += css[i + 1] || ''; i += 2; continue; } if (c === q) q = null; i++; continue; }
    if (c === '"' || c === "'") { q = c; out += c; i++; continue; }
    if (c === '/' && css[i + 1] === '*') { const j = css.indexOf('*/', i + 2); i = j < 0 ? css.length : j + 2; continue; }
    out += c; i++;
  }
  return out;
}

function parse(css) {
  const nodes = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const prelude = css.slice(i, open).trim();
    let depth = 1, j = open + 1, q = null;
    while (j < css.length && depth) {
      const c = css[j];
      if (q) { if (c === '\\') j++; else if (c === q) q = null; }
      else if (c === '"' || c === "'") q = c;
      else if (c === '{') depth++;
      else if (c === '}') depth--;
      j++;
    }
    const body = css.slice(open + 1, j - 1);
    if (prelude.startsWith('@media') || prelude.startsWith('@supports') || prelude.startsWith('@container')) nodes.push({ at: prelude, children: parse(body) });
    else if (!prelude.startsWith('@')) nodes.push({ selector: prelude, body });
    i = j;
  }
  return nodes;
}

function splitTop(text, sep) {
  const out = []; let depth = 0, q = null, cur = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { cur += c; if (c === '\\') { cur += text[++i] || ''; } else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; cur += c; continue; }
    if (c === '(' || c === '[') depth++;
    if (c === ')' || c === ']') depth--;
    if (c === sep && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

function roleOf(prop) {
  if (prop.startsWith('--')) return null;
  if (['color', 'caret-color', 'text-decoration-color', '-webkit-text-fill-color', 'accent-color'].includes(prop)) return 'fg';
  if (prop.startsWith('background')) return 'bg';
  if (['border-radius', 'border-collapse', 'border-spacing'].includes(prop) || /^border-(top|bottom)-(left|right)-radius$/.test(prop)) return null;
  if (prop.startsWith('border') || prop.startsWith('outline') || prop.startsWith('column-rule')) return 'line';
  if (prop === 'box-shadow') return 'shadow';
  return null;                                                  // fills and strokes keep their colors
}

function rootTokens(nodes) {
  const vars = {};
  for (const n of nodes) {
    if (n.selector && /(^|,)\s*:root\s*($|,)/.test(n.selector))
      for (const d of splitTop(n.body, ';')) {
        const k = d.indexOf(':'); if (k < 0) continue;
        const name = d.slice(0, k).trim(); if (name.startsWith('--')) vars[name] = d.slice(k + 1).trim();
      }
  }
  const resolve = (v, seen = new Set()) => v.replace(/var\((--[\w-]+)\)/g, (m, name) => {
    if (seen.has(name) || vars[name] === undefined) return m;
    return resolve(vars[name], new Set([...seen, name]));
  });
  return resolve;
}

const COLOR = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
// rgb()/rgba() colors (privacy and terms use them) are read as hex so they map like any other color.
const RGB = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)/g;

// Role declarations of a rule, each with its colors resolved to hex: [property, value, role].
function colorDecls(body, resolve) {
  const out = [];
  for (const d of splitTop(body, ';')) {
    const k = d.indexOf(':'); if (k < 0) continue;
    const prop = d.slice(0, k).trim().toLowerCase(), role = roleOf(prop);
    if (!role) continue;
    const value = d.slice(k + 1).trim();
    const resolved = resolve(value).replace(/(^|[\s,(])white\b/g, '$1#ffffff').replace(/(^|[\s,(])black\b/g, '$1#000000')
      .replace(RGB, (m, r, g, b, a) => '#' + [r, g, b].map(v => Math.round(+v).toString(16).padStart(2, '0')).join('') + (a === undefined ? '' : Math.round((a.endsWith('%') ? parseFloat(a) / 100 : +a) * 255).toString(16).padStart(2, '0')));
    out.push([prop, resolved, role]);
  }
  return out;
}

function darkDecls(body, resolve, look) {
  // Every border, background, outline, shadow and text-color declaration gets a twin, even with no color in it
  // ("border:0", "background:none"): otherwise an earlier rule's dark twin would beat a later reset in the light CSS.
  return colorDecls(body, resolve).map(([prop, value, role]) => prop + ':' + value.replace(COLOR, hex => tintDark(look, darkColor(hex, role), role))).join(';');
}

function prefix(selector) {
  return splitTop(selector, ',').map(s => {
    s = s.trim();
    if (s.startsWith(':root')) return DARK + s.slice(5);
    if (/^html\b/.test(s)) return 'html[data-theme="dark"]' + s.slice(4);
    return DARK + ' ' + s;
  }).join(',');
}

export function darkCss(lightCss) {
  const nodes = parse(stripComments(lightCss));
  const resolve = rootTokens(nodes);
  const emit = list => list.map(n => {
    if (n.at) { const inner = emit(n.children); return inner ? n.at + '{' + inner + '}' : ''; }
    if (n.selector.includes('data-theme') || DARK_KEEP.test(n.selector)) return '';
    const decls = darkDecls(n.body, resolve, (n.selector.match(/data-look="([a-z]+)"/) || [])[1]);
    if (!decls) return '';
    return prefix(n.selector) + '{' + decls + '}' + lookDarkTwins(n, resolve);
  }).join('');
  return DARK + '{color-scheme:dark}' + emit(nodes);
}

// ---------------------------------------------------------------- looks (edition 5.59)
// Each look moves three families of colors and leaves the rest (icons, status greens and ambers, plain grays) alone:
//   accent  - the Optimizer reds (menu bar, active tab, red headings and buttons) become the look's accent
//   neutral - tinted grays (the khaki chrome, cool gray bars) take the look's hue; Zebra turns them to plain gray
//   blue    - selection, links and pane headers move to the look's hue where the look has one
// neutralChroma scales the chroma of tinted grays; surfaceChroma is the least chroma a pale surface or line gets (Lucid's khaki).
// darkHue and darkChroma tint the dark mode's grays, so each look keeps its own character in the dark.
export const LOOKS = {
  lucid: { name: 'Lucid', accent: '#105ccd', neutralHue: 100, neutralChroma: 0.5, surfaceChroma: 0.024, darkHue: 95, darkChroma: 1.2 },
  zebra: { name: 'Zebra', accent: '#105ccd', neutralChroma: 0, darkChroma: 0 },
  distech: { name: 'Evergreen', accent: '#007139', neutralHue: 258, neutralChroma: 0.55, blueHue: 262, darkHue: 262, darkChroma: 2 },
  indigo: { name: 'Indigo', accent: '#250d61', neutralHue: 295, neutralChroma: 0.5, blueHue: 292, darkHue: 292, darkChroma: 2.6, darkAccentChroma: 0.13 },
};
const BASE_RED = rgbToOklch(hexToRgb('#a82821').slice(0, 3));
const rad = d => d * Math.PI / 180;

export function lookColor(look, hex, role) {
  const out = lookColorRaw(look, hex, role);
  if (out === hex) return hex;
  // A change too small to see keeps the original, so the look adds no rule for it.
  const a = rgbToOklch(hexToRgb(hex).slice(0, 3)), b = rgbToOklch(hexToRgb(out).slice(0, 3));
  const dist = Math.hypot(a[0] - b[0], a[1] * Math.cos(a[2]) - b[1] * Math.cos(b[2]), a[1] * Math.sin(a[2]) - b[1] * Math.sin(b[2]));
  return dist < 0.012 ? hex : out;
}

function lookColorRaw(look, hex, role) {
  const spec = LOOKS[look]; if (!spec) return hex;
  const rgba = hexToRgb(hex), alpha = rgba[3];
  const [L, C, h] = rgbToOklch(rgba.slice(0, 3));
  const deg = ((h * 180 / Math.PI) + 360) % 360;
  if (C >= 0.05 && deg >= 15 && deg <= 40) {                    // Optimizer reds
    const [aL, aC, aH] = rgbToOklch(hexToRgb(spec.accent).slice(0, 3));
    return toHex(Math.min(0.97, Math.max(0.15, aL + (L - BASE_RED[0]))), aC * C / BASE_RED[1], aH, alpha);
  }
  if (C >= 0.003 && C < 0.035) {                                // tinted grays
    if (spec.neutralChroma === 0) return toHex(L, 0, h, alpha);
    const pale = spec.surfaceChroma && ((role === 'bg' && L >= 0.86 && L <= 0.965) || (role === 'line' && L >= 0.6 && L <= 0.9));
    return toHex(L, pale ? Math.max(C * spec.neutralChroma, role === 'bg' ? spec.surfaceChroma : spec.surfaceChroma * 0.6) : C * spec.neutralChroma, rad(spec.neutralHue), alpha);
  }
  if (C >= 0.035 && deg >= 215 && deg <= 275 && spec.blueHue) return toHex(L, C, rad(spec.blueHue), alpha);
  return hex;
}

function lookSelector(look, selector) {
  return splitTop(selector, ',').map(s => {
    s = s.trim();
    if (/^html\b/.test(s)) return 'html:where([data-look="' + look + '"])' + s.slice(4);
    return ':where(:root[data-look="' + look + '"])' + (s.startsWith(':root') ? '' : ' ') + s;
  }).join(',');
}

function skipLook(selector) {
  return selector.includes('data-theme') || selector.includes('data-look') || LOOK_KEEP.test(selector);
}

// Light twins for one rule: only the declarations whose colors move in that look.
function lookLightTwins(selector, body, resolve) {
  if (skipLook(selector)) return '';
  const decls = colorDecls(body, resolve);
  return LOOK_IDS.map(look => {
    const changed = decls.map(([prop, value, role]) => [prop, value, value.replace(COLOR, hex => lookColor(look, hex, role))])
      .filter(([, a, b]) => a !== b).map(([prop, , b]) => prop + ':' + b);
    return changed.length ? lookSelector(look, selector) + '{' + changed.join(';') + '}' : '';
  }).join('');
}

// Dark twins for one rule, placed right after its generic dark twin.
function lookDarkTwins(n, resolve) {
  if (skipLook(n.selector)) return '';
  const decls = colorDecls(n.body, resolve);
  return LOOK_IDS.map(look => {
    const changed = decls.map(([prop, value, role]) => [prop, value.replace(COLOR, hex => darkColor(hex, role)),
      value.replace(COLOR, hex => lookDark(look, hex, role))])
      .filter(([, a, b]) => a !== b).map(([prop, , b]) => prop + ':' + b);
    return changed.length ? lookSelector(look, prefix(n.selector)) + '{' + changed.join(';') + '}' : '';
  }).join('');
}

// A look's dark color: the generic dark mapping of the look's light color, with dark surfaces tinted toward the look's hue.
export function lookDark(look, hex, role) {
  const light = lookColor(look, hex, role);
  return accentDark(look, light, tintDark(look, darkColor(light, role), role), role);
}

// A deep accent (Indigo) lightens to near white in dark mode; this keeps it a clear brand lavender there.
function accentDark(look, light, out, role) {
  const spec = LOOKS[look];
  if (!spec || !spec.darkAccentChroma || role !== 'fg') return out;
  const [, lC, lh] = rgbToOklch(hexToRgb(light).slice(0, 3));
  const [, aC, ah] = rgbToOklch(hexToRgb(spec.accent).slice(0, 3));
  const near = Math.abs(((lh - ah) * 180 / Math.PI + 540) % 360 - 180) < 25;
  if (lC < 0.08 || aC < 0.08 || !near) return out;
  const rgba = hexToRgb(out), [L, C] = rgbToOklch(rgba.slice(0, 3));
  return toHex(Math.min(L, 0.8), Math.max(C, spec.darkAccentChroma), ah, rgba[3]);
}

// Tints a dark background gray toward the look's hue. Hand rules for one look (selectors with data-look) get only this.
function tintDark(look, out, role) {
  const spec = LOOKS[look];
  if (!spec || role !== 'bg' || spec.darkChroma === undefined) return out;
  const rgba = hexToRgb(out), [L, C, h] = rgbToOklch(rgba.slice(0, 3));
  if (C < 0.003 || C >= 0.03 || L > 0.5) return out;
  return toHex(L, spec.darkChroma === 0 ? 0 : C * spec.darkChroma, spec.darkChroma === 0 ? h : rad(spec.darkHue), rgba[3]);
}

// Inserts each rule's look twins right after it, in the raw CSS, so comments and layout stay as written.
export function withLooks(lightCss) {
  const masked = maskComments(lightCss);
  const resolve = rootTokens(parse(stripComments(lightCss)));
  const inserts = [];
  const walk = (from, to) => {
    let i = from;
    while (i < to) {
      const open = masked.indexOf('{', i);
      if (open < 0 || open >= to) break;
      const prelude = masked.slice(i, open).trim();
      let depth = 1, j = open + 1, q = null;
      while (j < to && depth) {
        const c = masked[j];
        if (q) { if (c === '\\') j++; else if (c === q) q = null; }
        else if (c === '"' || c === "'") q = c;
        else if (c === '{') depth++;
        else if (c === '}') depth--;
        j++;
      }
      if (prelude.startsWith('@media') || prelude.startsWith('@supports') || prelude.startsWith('@container')) walk(open + 1, j - 1);
      else if (!prelude.startsWith('@')) {
        const twins = lookLightTwins(prelude.replace(/\s+/g, ' '), masked.slice(open + 1, j - 1), resolve);
        if (twins) inserts.push([j, twins]);
      }
      i = j;
    }
  };
  walk(0, masked.length);
  let out = '', at = 0;
  for (const [pos, text] of inserts) { out += lightCss.slice(at, pos) + text; at = pos; }
  return out + lightCss.slice(at);
}

// The CSS with every comment blanked to spaces, so offsets match the original.
function maskComments(css) {
  let out = '', i = 0, q = null;
  while (i < css.length) {
    const c = css[i];
    if (q) { out += c; if (c === '\\') { out += css[i + 1] || ''; i += 2; continue; } if (c === q) q = null; i++; continue; }
    if (c === '"' || c === "'") { q = c; out += c; i++; continue; }
    if (c === '/' && css[i + 1] === '*') { const j = css.indexOf('*/', i + 2), end = j < 0 ? css.length : j + 2; out += ' '.repeat(end - i); i = end; continue; }
    out += c; i++;
  }
  return out;
}
