// 온 놀이가 함께 쓰는 색 12가지 (옷·블록·크림). 이름으로 저장해서 나중에 색감을 다듬어도 작품이 함께 좋아진다.
export const COLORS: Record<string, string> = {
  pink: '#ff9fbc', red: '#f4697b', peach: '#ffbe94', butter: '#ffdf7e', mint: '#9fe0c4', green: '#7cc47f',
  sky: '#9fd6f7', blue: '#6f9fe6', lavender: '#c9b3f2', purple: '#a07fd6', white: '#fffaf5', brown: '#b07a56',
}
export const COLOR_NAMES: Record<string, [string, string]> = {
  pink: ['분홍', 'Pink'], red: ['빨강', 'Red'], peach: ['살구색', 'Peach'], butter: ['노랑', 'Yellow'], mint: ['민트', 'Mint'], green: ['초록', 'Green'],
  sky: ['하늘색', 'Sky blue'], blue: ['파랑', 'Blue'], lavender: ['연보라', 'Lavender'], purple: ['보라', 'Purple'], white: ['하양', 'White'], brown: ['갈색', 'Brown'],
}
export const hex = (c: string) => COLORS[c] ?? c
/** 밝게(+)·어둡게(-). k 는 -1~1 */
export function shade(c: string, k: number) {
  const n = parseInt(hex(c).slice(1), 16), t = k > 0 ? 255 : 60, a = Math.abs(k)
  // 어두운 쪽은 검정 대신 따뜻한 갈빛으로 섞어 탁하지 않게
  const to = k > 0 ? [t, t, t] : [110, 50, 70]
  return '#' + [16, 8, 0].map((s, i) => Math.round(((n >> s) & 255) * (1 - a) + to[i] * a).toString(16).padStart(2, '0')).join('')
}
