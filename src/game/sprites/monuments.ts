import type { Monument, MonumentArt } from '../../content/monuments';
import { drawEventNpcFigure } from './eventNpcs';

const MOTIFS: Record<Exclude<MonumentArt, 'lady'>, string> = {
  throne: '..hhhhhhh... ..habbbah... ..habbbah... ..haaaaah... .hhhhabhhhh. .ha..ab..ah. .haaaabbbah. ..aabbbbba.. ..ab....ba..',
  staff: '.....hh..... ....hhaa.... ...ha..ah... ...ha..ah... ....haah.... .....ab..... .....ab..... .....ab..... ....aab..... ....ab......',
  statue: '....aaaa.... ...haaaab... ...habbbb... ....abbb.... ...haabb.... ..haaabbb... ..haabbbb... ...aabbb.... ...aabbb.... ..haabbbb...',
  crown: '............ .ha..hh..ah. .hba.hb.abh. .habahbabah. ..habbbbha.. ..haaaaaha.. ..bbbbbbbb..',
  banner: '..hhhhhhhh.. ..haaaaaah.. ..habbbbah.. ..habhbbah.. ..habbhbah.. ..habbbbah.. ..habbabah.. ..haa..aah.. ..ha....ah..',
  fracture: '......hh.... .....haa.... ....haab.... ...haaa..... ....haab.... .....haa.... .....aah.... ....haa..... ..haa.......',
  arch: '...hhhhhh... ..haaaaaah.. .habbbbbbah. .hab....bah. .hab....bah. .hab....bah. .hab....bah. .hab....bah. .hab....bah.',
  flame: '......h..... .....ha..... .....aah.... ...hbaah.... ...hbaahh... ..hbaaabha.. ..haaabbah.. ...aabba.... ....aaa.....',
  star: '......h..... .....ha..... ..h..ha..h.. ...hbabhh... ....haah.... .hhhaabbbhh. ....haah.... ...haabha... ..h..ba..h.. .....ba.....',
  blades: '.hh......hh. .ha......ah. ..ha....ah.. ...ha..ah... .a..haah..a. ..aahhaaab.. ..ahabbaab.. .aab....baa. .ab......ba.',
  book: '............ .hhh....hhh. .haah..haah. .haaahhaaah. .habaabaabh. .haaaabbbah. .haabaabaah. .haaaaaaaah. .bbbbbabbba.',
  anvil: '............ hhhhhhhhhhh. .aaaaaaaabh. ..aaaaaabb.. ....aabbb... ....abbb.... ...haaaab... ..hbbbbbbb..',
  coins: '......hhh... .....haabh.. .....haaah.. ..hhhhbbbbb. .haabhhaabh. .haaahhaaah. .bbbbbbbbbb.',
};

const ACCENTS: Record<Monument['category'], string> = {
  crown: '#e5c183', crityal: '#8ec9c5', warriors: '#d8ad87', abyss: '#bd91ee',
  divinities: '#f0d7b6', history: '#c4b8a7', author: '#e4ca9f',
};

export function drawMonument(ctx: CanvasRenderingContext2D, monument: Monument, x: number, y: number) {
  const accent = ACCENTS[monument.category];
  ctx.fillStyle = '#211c26';
  ctx.fillRect(x - 29, y + 6, 58, 12);
  ctx.fillStyle = '#57505b';
  ctx.fillRect(x - 25, y + 1, 50, 9);
  ctx.fillStyle = '#7b6f78';
  ctx.fillRect(x - 25, y + 1, 50, 2);
  ctx.fillStyle = accent;
  ctx.fillRect(x - 9, y + 6, 18, 2);
  if (monument.art === 'lady') {
    drawEventNpcFigure(ctx, 'altar_sangre', x, y + 2, 55);
    return;
  }
  const colors: Record<string, string> = { h: accent, a: '#a39494', b: '#625963' };
  const rows = MOTIFS[monument.art].split(' ');
  rows.forEach((row, i) => {
    for (let j = 0; j < row.length; j++) {
      const tone = colors[row[j]];
      if (!tone) continue;
      ctx.fillStyle = tone;
      ctx.fillRect(x - 18 + j * 3, y - rows.length * 3 + i * 3, 3, 3);
    }
  });
}

const portraits = new Map<string, string>();

export function monumentPortrait(monument: Monument) {
  const cached = portraits.get(monument.id);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 76;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  drawMonument(ctx, monument, 32, 54);
  const url = canvas.toDataURL();
  portraits.set(monument.id, url);
  return url;
}
