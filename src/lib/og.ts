// Social preview images (1200×630 PNG), drawn at build time with satori (layout → SVG) and resvg (SVG → PNG).
// Fonts are the same self-hosted @fontsource files the site uses (satori needs .woff, not .woff2).
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export interface Card {
  eyebrow: string; // small amber line at the top, e.g. "LAB NOTE · RUNE ON A B70 · PART 5"
  title: string; // the big serif headline
  sub?: string; // one mono line under the title
  pips?: { done: number; total: number }; // series progress, top right
}

const C = {
  bg: '#1a1714',
  text: '#ece6dc',
  sub: '#c9c0b2',
  muted: '#b3a999',
  line: '#3a342d',
  amber: '#f0a646',
  amberLine: '#4a3a22',
};

const fontFile = (pkg: string, file: string) => readFile(join(process.cwd(), 'node_modules', '@fontsource', pkg, 'files', file));

let fontsPromise: Promise<{ name: string; data: Buffer; weight: 400 | 600 | 700; style: 'normal' }[]> | undefined;
function loadFonts() {
  fontsPromise ??= Promise.all([
    fontFile('inter', 'inter-latin-400-normal.woff'),
    fontFile('inter', 'inter-latin-700-normal.woff'),
    fontFile('source-serif-4', 'source-serif-4-latin-600-normal.woff'),
    fontFile('jetbrains-mono', 'jetbrains-mono-latin-700-normal.woff'),
  ]).then(([inter400, inter700, serif600, mono700]) => [
    { name: 'Inter', data: inter400, weight: 400, style: 'normal' },
    { name: 'Inter', data: inter700, weight: 700, style: 'normal' },
    { name: 'Source Serif 4', data: serif600, weight: 600, style: 'normal' },
    { name: 'JetBrains Mono', data: mono700, weight: 700, style: 'normal' },
  ]);
  return fontsPromise;
}

type El = { type: string; props: { style?: Record<string, unknown>; children?: unknown } };
const h = (type: string, style: Record<string, unknown>, children?: unknown): El => ({ type, props: { style, children } });

function titleSize(t: string) {
  if (t.length <= 36) return 80;
  if (t.length <= 60) return 68;
  if (t.length <= 80) return 58;
  return 52;
}

export async function renderCard(card: Card): Promise<Uint8Array> {
  const pips = card.pips
    ? h(
        'div',
        { display: 'flex', gap: 8 },
        Array.from({ length: card.pips.total }, (_, i) =>
          h('div', {
            width: 40,
            height: 8,
            borderRadius: 4,
            ...(i < card.pips!.done ? { backgroundColor: C.amber } : { border: `2px solid ${C.amberLine}` }),
          }),
        ),
      )
    : null;

  const top = h(
    'div',
    { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    [h('div', { display: 'flex', fontFamily: 'JetBrains Mono', fontSize: 22, letterSpacing: 1.5, color: C.amber }, card.eyebrow), pips].filter(Boolean),
  );

  const middle = h(
    'div',
    { display: 'flex', flexDirection: 'column' },
    [
      h(
        'div',
        { display: 'flex', fontFamily: 'Source Serif 4', fontWeight: 600, fontSize: titleSize(card.title), lineHeight: 1.1, color: C.text, maxWidth: 1056 },
        card.title,
      ),
      card.sub ? h('div', { display: 'flex', marginTop: 26, fontFamily: 'JetBrains Mono', fontSize: 26, color: C.sub }, card.sub) : null,
    ].filter(Boolean),
  );

  const bottom = h(
    'div',
    { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `1px solid ${C.line}`, paddingTop: 26 },
    [
      h('div', { display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 26, color: C.text }, [
        h('div', { width: 16, height: 16, borderRadius: 3, backgroundColor: C.amber }),
        'irvin.lab',
      ]),
      h('div', { display: 'flex', fontFamily: 'Inter', fontSize: 24, color: C.muted }, 'irvinlemusdiaz.com'),
    ],
  );

  const root = h(
    'div',
    {
      width: 1200,
      height: 630,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '64px 72px',
      backgroundColor: C.bg,
      fontFamily: 'Inter',
    },
    [top, middle, bottom],
  );

  const svg = await satori(root as never, { width: 1200, height: 630, fonts: await loadFonts() });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
