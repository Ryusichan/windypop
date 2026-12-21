// 놀이 소리 모음. 소리 파일 없이 만든다. 거슬리는 소리(틀림, 경고)는 일부러 없다.
import { tone, puff, splash, blub, setMuted, ac, hold } from './audio'
import { useGame } from './store'

const N = (n: number) => 440 * 2 ** ((n - 69) / 12)
export const sfx = {
  tap: () => { tone(520, 880, 0.08, 'triangle', 0.09); tone(1040, 1320, 0.06, 'sine', 0.04, 0.03) },
  pop: () => tone(300, 900, 0.1, 'sine', 0.14),
  /** 끌려고 집어 올릴 때: 작고 가볍게 */
  pick: () => tone(520, 760, 0.07, 'sine', 0.08),
  put: () => { tone(260, 170, 0.1, 'triangle', 0.16); puff(900, 300, 0.06, 0.05) },
  wear: () => { puff(1600, 4200, 0.16, 0.05); tone(700, 1050, 0.12, 'sine', 0.07, 0.06) },
  /** 문지르기: 잇달아 나도 시끄럽지 않게 작게 */
  rub: (pitch = 1) => puff(1400 * pitch, 2400 * pitch, 0.09, 0.03),
  foam: () => { blub(0.04); blub(0.03, 0.05) },
  water: () => splash(0.25),
  crack: () => { puff(2600, 900, 0.07, 0.16); tone(900, 300, 0.05, 'square', 0.03) },
  cut: () => { puff(3200, 1500, 0.05, 0.1); tone(220, 160, 0.05, 'triangle', 0.1) },
  sizzle: () => puff(5200, 4200, 0.6, 0.05, 0, 'highpass'),
  snap: () => { puff(2200, 900, 0.05, 0.18); puff(1400, 2600, 0.06, 0.12, 0.09) },
  ding: () => { tone(N(88), N(88), 0.7, 'sine', 0.12); tone(N(95), N(95), 0.5, 'sine', 0.05) },
  twinkle: () => [84, 88, 91, 96].forEach((n, i) => tone(N(n), N(n), 0.3, 'sine', 0.06, i * 0.07)),
  yay: () => [72, 76, 79, 84, 79, 84].forEach((n, i) => { tone(N(n), N(n), 0.24, 'triangle', 0.1, i * 0.11); tone(N(n - 12), N(n - 12), 0.2, 'sine', 0.05, i * 0.11) }),
  bark: () => { tone(420, 210, 0.11, 'sawtooth', 0.06); puff(900, 500, 0.1, 0.08); tone(440, 220, 0.12, 'sawtooth', 0.05, 0.2); puff(900, 500, 0.1, 0.06, 0.2) },
  meow: () => { tone(560, 860, 0.16, 'triangle', 0.1); tone(860, 480, 0.34, 'triangle', 0.09, 0.15) },
  /** 토끼: 코를 씰룩이는 작은 소리 */
  squeak: () => { tone(1100, 1700, 0.07, 'sine', 0.07); tone(1300, 1900, 0.06, 'sine', 0.05, 0.1) },
  /** 여우: 짧고 높은 캥 */
  yip: () => { tone(760, 1150, 0.08, 'triangle', 0.08); tone(1150, 900, 0.1, 'triangle', 0.06, 0.09) },
  purr: () => { for (let i = 0; i < 8; i++) puff(160, 120, 0.05, 0.1, i * 0.07, 'lowpass') },
  munch: () => { for (let i = 0; i < 3; i++) puff(1300, 600, 0.06, 0.12, i * 0.17) },
  blow: () => puff(700, 300, 0.5, 0.14, 0, 'bandpass', 0.5),
  step: () => puff(500, 300, 0.05, 0.05, 0, 'lowpass'),
  whee: () => tone(500, 1300, 0.35, 'sine', 0.08),
  // ---- 3D 아이의 몸짓 소리 (core/Kid.tsx 가 자세에 맞춰 낸다)
  /** 손뼉 한 번 */
  clap: () => { puff(1900, 900, 0.035, 0.2); puff(2700, 1300, 0.03, 0.1, 0.008) },
  /** 폴짝 */
  boing: () => { tone(260, 620, 0.22, 'sine', 0.12); tone(520, 1240, 0.2, 'sine', 0.04) },
  /** 빙글 돌 때 치마가 날리는 소리 */
  swish: () => puff(600, 2400, 0.3, 0.06, 0, 'bandpass'),
  /** 인형을 꼭 안을 때: 포근한 두 음 */
  hug: () => { tone(392, 523, 0.25, 'sine', 0.07); tone(523, 659, 0.3, 'sine', 0.06, 0.18) },
  /** 손 흔들며 인사 */
  hi: () => { tone(660, 880, 0.12, 'triangle', 0.08); tone(880, 1100, 0.14, 'triangle', 0.07, 0.13) },
}

// ---- 배경 음악: 오르골 ----
// 5음계를 느리게 흘린다. 같은 씨앗에서 시작하지만 조금씩 달라져 오래 들어도 덜 질린다.
let timer = 0, beat = 0
const ROOT = [60, 57, 65, 67], SCALE = [0, 2, 4, 7, 9, 12, 14, 16]
function tick() {
  const s = useGame.getState().s.set
  if (s.music && s.sound && !hold.music && !document.hidden && ac()?.state === 'running') {
    const bar = Math.floor(beat / 8) % 4, root = ROOT[bar], b = beat % 8
    if (b === 0) { tone(N(root - 12), N(root - 12), 1.8, 'sine', 0.028); tone(N(root - 5), N(root - 5), 1.6, 'sine', 0.016) }
    if (b % 2 === 0 ? Math.random() < 0.8 : Math.random() < 0.25) {
      const n = root + 12 + SCALE[Math.floor(Math.random() * SCALE.length)]
      tone(N(n), N(n), 0.9, 'sine', 0.022)
    }
  }
  beat++
}
export function startMusic() {
  if (timer) return
  timer = window.setInterval(tick, 330)
  const on = () => setMuted(!useGame.getState().s.set.sound)
  on()
  useGame.subscribe((a, b) => { if (a.s.set.sound !== b.s.set.sound) on() })
}
