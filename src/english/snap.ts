// 그림판(.slay2)에 보이는 그림을 사진 한 장으로 굽는다 (2단계 14일째 "내 인형의 집" 기념사진).
// 3D 방처럼 화면을 통째로 찍을 수 없어서, 판 안의 그림(img·svg)을 보이는 자리와 겹침 차례 그대로 하나씩 옮겨 그린다.

/** 화면에 있는 svg 를 그릴 수 있는 그림으로 바꾼다 (아직 진짜 그림이 없는 임시 동그라미도 사진에 나오게) */
const svgImage = (n: SVGSVGElement, w: number, h: number) => new Promise<HTMLImageElement | null>((done) => {
  const c = n.cloneNode(true) as SVGSVGElement
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', String(w)); c.setAttribute('height', String(h))
  const im = new Image()
  im.onload = () => done(im); im.onerror = () => done(null)
  im.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(c))
})

const load = (src: string) => new Promise<HTMLImageElement | null>((done) => { const im = new Image(); im.onload = () => done(im); im.onerror = () => done(null); im.src = src })

/** svg 안에 바깥 그림(<image>)이 하나 든 것 (마법 붓의 칠한 그림): svg 를 그림으로 바꾸면 바깥 그림이 빠지므로,
 *  그 그림을 직접 그리고 feFlood 색을 곱해서 칠한 색을 입힌다. 해당이 없으면 null */
async function tinted(n: SVGSVGElement, w: number, h: number) {
  const imgs = n.querySelectorAll('image')
  if (imgs.length !== 1) return null
  const im = await load(imgs[0].getAttribute('href') ?? '')
  if (!im) return null
  const c = document.createElement('canvas'), g = c.getContext('2d')
  if (!g) return null
  c.width = Math.max(1, Math.round(w * 2)); c.height = Math.max(1, Math.round(h * 2))
  g.drawImage(im, 0, 0, c.width, c.height)
  const col = n.querySelector('feFlood')?.getAttribute('flood-color')
  if (col) { g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0, c.width, c.height) }
  return c
}

/** 판을 가로 W 픽셀 사진으로. 판 밖으로 나간 배경은 잘린다. 못 구우면 null */
export async function boardShot(el: HTMLElement, W = 1200): Promise<Blob | null> {
  const r = el.getBoundingClientRect()
  if (!r.width) return null
  const k = W / r.width, c = document.createElement('canvas'), g = c.getContext('2d')
  if (!g) return null
  c.width = W; c.height = Math.round(r.height * k)
  g.fillStyle = '#fdeee4'; g.fillRect(0, 0, c.width, c.height)
  // 겹침 차례: 배경이 맨 아래, 나머지는 놓인 것(.sthing·.sdeco)의 z-index 순서
  const z = (n: Element) => (n.classList.contains('sbg') ? -1 : +getComputedStyle(n.closest('.sthing, .sdeco') ?? n).zIndex || 0)
  const all = [...el.querySelectorAll<HTMLImageElement | SVGSVGElement | HTMLElement>('img, svg, em.sblink')].filter((n) => !n.parentElement?.closest('svg')).map((n, i) => ({ n, i, z: z(n) })).sort((a, b) => a.z - b.z || a.i - b.i)
  for (const { n } of all) {
    const b = n.getBoundingClientRect()
    if (b.width < 1 || b.height < 1) continue
    // 눈 깜박이는 동물(.sblink)은 세 칸 그림의 첫 칸(눈 뜬 모습)을 그린다
    if (n instanceof HTMLElement && !(n instanceof HTMLImageElement)) {
      const src = /url\(["']?(.*?)["']?\)/.exec(getComputedStyle(n).backgroundImage)?.[1], sp = src ? await load(src) : null
      if (sp) g.drawImage(sp, 0, 0, sp.naturalWidth / 3, sp.naturalHeight, (b.left - r.left) * k, (b.top - r.top) * k, b.width * k, b.height * k)
      continue
    }
    const im = n instanceof HTMLImageElement ? (n.complete && n.naturalWidth ? n : null) : (await tinted(n, b.width, b.height)) ?? (await svgImage(n, b.width, b.height))
    if (!im) continue
    // 꽉 채우는 배경(object-fit: cover)은 화면처럼 object-position 자리에서 잘라 그린다
    if (n instanceof HTMLImageElement && getComputedStyle(n).objectFit === 'cover') {
      const st = getComputedStyle(n), f = Math.max(b.width / n.naturalWidth, b.height / n.naturalHeight), sw = b.width / f, sh = b.height / f
      const [px, py] = st.objectPosition.split(' ').map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5))
      // 판(el) 밖으로 나간 부분은 사진에 안 나온다 (위의 판 자르기와 같다)
      g.drawImage(n, (n.naturalWidth - sw) * px, (n.naturalHeight - sh) * py, sw, sh, (b.left - r.left) * k, (b.top - r.top) * k, b.width * k, b.height * k)
      continue
    }
    // 칸보다 납작하거나 길쭉한 그림은 화면처럼 비율을 지켜 칸 아래쪽 가운데에 그린다 (english.css 의 object-fit: contain, 50% 100%)
    let { left: x, top: y, width: w, height: h } = b
    if (n instanceof HTMLImageElement && getComputedStyle(n).objectFit === 'contain') { const f = Math.min(w / n.naturalWidth, h / n.naturalHeight), w2 = n.naturalWidth * f, h2 = n.naturalHeight * f; x += (w - w2) / 2; y += h - h2; w = w2; h = h2 }
    g.drawImage(im, (x - r.left) * k, (y - r.top) * k, w * k, h * k)
  }
  return new Promise((done) => { try { c.toBlob(done, 'image/jpeg', 0.9) } catch { done(null) } })
}
