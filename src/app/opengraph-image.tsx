import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { site } from '@/data/content';

export const alt = `${site.name} — ${site.shortRole}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * Load a Google font as TTF at build time (the image renderer can't read WOFF2).
 * Returns null if the network is unavailable, so the build never fails over a font.
 */
async function googleFont(family: string, weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}`,
      { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; OGBuilder/1.0)' } }
    ).then((r) => r.text());
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    if (!url) return null;
    return await fetch(url).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

/**
 * 1200×630 share card in the site's own language: the name in light Jost beside a
 * crescent Moon (a real near-side photograph, its night side in shadow).
 */
export default async function OpengraphImage() {
  const [moon, jost, plex] = await Promise.all([
    readFile(join(process.cwd(), 'src/app/_og/moon.png')),
    googleFont('Jost', 300),
    googleFont('IBM Plex Sans', 400),
  ]);
  const moonSrc = `data:image/png;base64,${moon.toString('base64')}`;
  const [first, ...rest] = site.name.split(' ');

  const fonts = [
    ...(jost ? [{ name: 'Jost', data: jost, weight: 300 as const, style: 'normal' as const }] : []),
    ...(plex ? [{ name: 'Plex', data: plex, weight: 400 as const, style: 'normal' as const }] : []),
  ];

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#000', color: '#ECE9E3' }}>
        {/* Crescent: the photo, with a soft-edged shadow disc carving the night side */}
        <div style={{ position: 'absolute', right: 70, top: 105, width: 420, height: 420, display: 'flex' }}>
          <img src={moonSrc} width={420} height={420} alt="" style={{ position: 'absolute', left: 0, top: 0 }} />
          <div
            style={{
              position: 'absolute',
              left: -96,
              top: -30,
              width: 450,
              height: 450,
              borderRadius: 9999,
              background: 'rgba(0, 0, 0, 0.9)',
              boxShadow: '0 0 28px 16px rgba(0, 0, 0, 0.9)',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 0 0 84px', width: 720 }}>
          <div style={{ display: 'flex', flexDirection: 'column', fontFamily: 'Jost', fontSize: 128, lineHeight: 0.95, letterSpacing: -4 }}>
            <span>{first}</span>
            <span>{rest.join(' ')}</span>
          </div>
          <div style={{ display: 'flex', marginTop: 40, fontFamily: 'Plex', fontSize: 34, color: '#ECE9E3' }}>{site.shortRole}</div>
          <div style={{ display: 'flex', marginTop: 14, fontFamily: 'Plex', fontSize: 24, color: '#B4AFA6' }}>
            Grand Prize, IncludAI hackathon with Stanford NNEA
          </div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
