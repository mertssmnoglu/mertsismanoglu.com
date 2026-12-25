import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import satori from 'satori'
import sharp from 'sharp'
import { SITE_TITLE, SITE_URL } from '../consts'

export const OG_WIDTH = 1200
export const OG_HEIGHT = 630

const root = process.cwd()
const fontsource = 'node_modules/@fontsource/inter/files'

async function loadAssets() {
  const [zeroRegular, zeroBold, regular, bold, regularExt, boldExt, photo] = await Promise.all([
    // Plain zero, as in global.css: Atkinson only has a slashed one
    readFile(join(root, 'src/assets/fonts/zero-regular.woff')),
    readFile(join(root, 'src/assets/fonts/zero-bold.woff')),
    readFile(join(root, 'src/assets/fonts/atkinson-regular.woff')),
    readFile(join(root, 'src/assets/fonts/atkinson-bold.woff')),
    // The site fonts have no "İ", so fall back to Inter for it
    readFile(join(root, fontsource, 'inter-latin-ext-400-normal.woff')),
    readFile(join(root, fontsource, 'inter-latin-ext-700-normal.woff')),
    sharp(join(root, 'src/assets/photos/mert_sismanoglu-formal_square.jpg'))
      .resize(144, 144)
      .jpeg()
      .toBuffer(),
  ])
  return {
    fonts: [
      { name: 'Zero', data: zeroRegular, weight: 400 as const },
      { name: 'Zero', data: zeroBold, weight: 700 as const },
      { name: 'Atkinson', data: regular, weight: 400 as const },
      { name: 'Atkinson', data: bold, weight: 700 as const },
      { name: 'Inter', data: regularExt, weight: 400 as const },
      { name: 'Inter', data: boldExt, weight: 700 as const },
    ],
    photo: `data:image/jpeg;base64,${photo.toString('base64')}`,
  }
}

let assets: ReturnType<typeof loadAssets> | undefined

const h = (type: string, style: object, children?: unknown, props: object = {}) => ({
  type,
  props: { ...props, style, children },
})

const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max).trimEnd()}…` : text

/** Renders a 1200x630 PNG social preview card. */
export async function renderOgImage(title: string, description: string): Promise<Buffer> {
  assets ??= loadAssets()
  const { fonts, photo } = await assets

  const card = h(
    'div',
    {
      width: '100%',
      height: '100%',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: 72,
      backgroundColor: '#0d1117',
      borderLeft: '16px solid #7b96ff',
      fontFamily: 'Zero, Atkinson, Inter',
    },
    [
      h('div', { display: 'flex', flexDirection: 'column' }, [
        h(
          'div',
          {
            color: '#f0f0fa',
            fontSize: title.length > 60 ? 56 : 72,
            fontWeight: 700,
            lineHeight: 1.15,
          },
          truncate(title, 110),
        ),
        h(
          'div',
          { marginTop: 28, color: '#b9c8dc', fontSize: 32, lineHeight: 1.4 },
          truncate(description, 140),
        ),
      ]),
      h('div', { display: 'flex', alignItems: 'center' }, [
        h('img', { borderRadius: 36 }, undefined, { src: photo, width: 72, height: 72 }),
        h('div', { marginLeft: 24, color: '#f0f0fa', fontSize: 32, fontWeight: 700 }, SITE_TITLE),
        h(
          'div',
          { marginLeft: 'auto', color: '#7b96ff', fontSize: 28 },
          new URL(SITE_URL).hostname,
        ),
      ]),
    ],
  )

  const svg = await satori(card as Parameters<typeof satori>[0], {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts,
  })
  return sharp(Buffer.from(svg)).png({ palette: true }).toBuffer()
}
