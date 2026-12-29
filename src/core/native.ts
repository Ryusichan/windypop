// 앱(iOS·안드로이드, Capacitor)으로 쌌을 때만 달라지는 것들. 브라우저에서는 모두 아무 일도 하지 않는다.
//  - 안드로이드 앱의 웹 화면에는 읽어 주는 목소리(speechSynthesis)가 없어서 기기의 읽기 기능을 따로 부른다.
//  - 앱 안에서는 파일 내려받기가 안 되므로, 내보낸 저장 파일은 기기의 '공유' 창으로 넘긴다 (파일 앱·드라이브에 저장).
//  - 안드로이드의 뒤로 단추: 놀다가 앱이 꺼지지 않게, 방 안에서는 집으로 가고 집에서는 아무 일도 하지 않는다.
import { Capacitor } from '@capacitor/core'

export const NATIVE = Capacitor.isNativePlatform()
/** 스토어에 내는 빌드 (`npm run build:store`, `.env.store`). 남의 캐릭터 색칠 도안과 비영리 전용 토끼 모델을 싣지 않는다.
 *  개발 때는 주소 끝에 ?store=1 을 붙여 같은 모습을 본다. 평소 빌드(아이가 노는 주소)는 그대로다 */
export const STORE = import.meta.env.VITE_STORE === '1' || (import.meta.env.DEV && typeof location !== 'undefined' && /[?&]store=1/.test(location.search))
/** 비영리로만 쓸 수 있는 모델(CC BY-NC)을 쓰는 친구들. 파일은 vite.config.ts 의 STORE_OUT 과 맞춘다 */
export const NC_PETS = ['moka', 'bam', 'mong']
export const ANDROID = NATIVE && Capacitor.getPlatform() === 'android'

// 부품을 약속(promise)으로 그대로 돌려주면 안 된다: 부품에 then 이 있는지 물어보다가 "then() 은 없다"는 오류가 난다. 상자에 담아 준다
const tts = () => import('@capacitor-community/text-to-speech').then((m) => ({ t: m.TextToSpeech }))
let turn = 0
/** 기기의 읽기 기능으로 차례대로 말한다. 다 말하면 done (도중에 끊기면 부르지 않는다) */
export async function nativeSpeak(parts: [string, 'ko' | 'en'][], done?: () => void) {
  const n = ++turn
  try {
    const { t } = await tts()
    await t.stop().catch(() => {})
    for (const [text, lang] of parts) {
      if (n !== turn) return
      await t.speak({ text, lang: lang === 'ko' ? 'ko-KR' : 'en-US', rate: lang === 'en' ? 0.85 : 1, pitch: lang === 'en' ? 1.05 : 1.2, volume: 1, category: 'playback' })
    }
  } catch { /* 읽기 기능이 없는 기기: 자막만 보인다 */ }
  if (n === turn) done?.()
}
export const nativeHush = () => { if (!ANDROID) return; turn++; void tts().then(({ t }) => t.stop()).catch(() => {}) }

const text = (b: Blob) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = () => no(r.error); r.readAsText(b) })
/** 저장 파일을 기기의 공유 창으로 넘긴다 (앱에서만) */
export async function shareFile(name: string, b: Blob) {
  const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
  const f = await Filesystem.writeFile({ path: name, data: await text(b), directory: Directory.Cache, encoding: Encoding.UTF8 })
  await Share.share({ title: name, files: [f.uri] })
}

/** 앱을 켤 때 한 번: 안드로이드 뒤로 단추 */
export function initNative(home: () => void, room: () => string) {
  if (!ANDROID) return
  void import('@capacitor/app').then((m) => { void m.App.addListener('backButton', () => { if (room() !== 'home' && room() !== 'parent') home() }) }).catch(() => {})
}
