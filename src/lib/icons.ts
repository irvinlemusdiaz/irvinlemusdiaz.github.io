// Build-time PNG/ICO versions of the site icon (public/favicon.svg stays the one linked with rel="icon").
import { Resvg } from '@resvg/resvg-js';

const BG = '#1a1714';
const AMBER = '#f0a646';

// Same design as public/favicon.svg. `square` drops the rounded corners (Apple rounds icons itself).
export function iconSvg(square = false): string {
  const rx = square ? 0 : 14;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${rx}" fill="${BG}"/><rect x="20" y="20" width="24" height="24" rx="5" fill="${AMBER}"/></svg>`;
}

export function iconPng(size: number, square = false): Buffer {
  return new Resvg(iconSvg(square), { fitTo: { mode: 'width', value: size } }).render().asPng();
}

// An .ico file holding PNG images (supported by all current browsers and crawlers).
export function iconIco(sizes: number[]): Buffer {
  const pngs = sizes.map((s) => iconPng(s));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type 1 = icon
  header.writeUInt16LE(pngs.length, 4);
  const entries: Buffer[] = [];
  let offset = 6 + 16 * pngs.length;
  pngs.forEach((png, i) => {
    const e = Buffer.alloc(16);
    const s = sizes[i] >= 256 ? 0 : sizes[i]; // 0 means 256
    e.writeUInt8(s, 0); // width
    e.writeUInt8(s, 1); // height
    e.writeUInt8(0, 2); // palette colours
    e.writeUInt8(0, 3); // reserved
    e.writeUInt16LE(1, 4); // colour planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(png.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += png.length;
    entries.push(e);
  });
  return Buffer.concat([header, ...entries, ...pngs]);
}
