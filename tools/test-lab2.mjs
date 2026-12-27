// 놀이 마을 둘째 묶음(G04~J06)을 진짜 터치로 해 본다: node tools/test-lab2.mjs <폴더> [폭 높이] [art,sound,nature,heart]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820, only = 'art,sound,nature,heart'] = process.argv.slice(2)
const want = only.split(',')
const p = await open('http://localhost:5190/', { w: +w, h: +h, out })
const ok = (c, m) => console.log(c ? '✓' : '✗', m)
const g = (k) => p.js(`window.${k}`)
const center = (sel) => p.js(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)
/** SVG 안 자리 → 화면 자리 */
const at = (sel, x, y) => p.js(`(()=>{const s=document.querySelector('${sel}');const m=s.getScreenCTM();const q=new DOMPoint(${x},${y}).matrixTransform(m);return [q.x,q.y]})()`)
const drag = async (from, to) => { const a = Array.isArray(from) ? from : await center(from), b = Array.isArray(to) ? to : await center(to); await p.path([a, [a[0] - 40, a[1]], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0], b[1] + 24]], 500); await p.sleep(450) }
await p.until('!!window.game && game.getState().ready'); await p.sleep(1500)
await p.js("game.getState().go('lab')"); await p.until('!!document.querySelector(".lmenu")', 20000); await p.sleep(800)
const home = async () => { for (let i = 0; i < 3 && await p.js('!document.querySelector(".lmenu:not(.games)")'); i++) { await p.tap('[aria-label="뒤로"]'); await p.sleep(600) } }
const enter = async (area, game) => { await home(); await p.tap(`[aria-label="${area}"]`); await p.sleep(600); await p.tap(`[aria-label="${game}"]`); await p.sleep(900) }

if (want.includes('art')) {
  await home(); await p.tap('[aria-label="미술 연구소"]'); await p.sleep(600); await p.shot(w + '_artmenu')
  ok(await p.js('document.querySelectorAll(".lmenu.games .lcard").length') === 6, '미술 연구소: 놀이 카드 여섯')
  // G04 색유리 창
  await enter('미술 연구소', '빛을 모으는 색유리 창')
  await p.tap('[aria-label="2번 창 칸"]'); await p.sleep(300)
  await p.tap('[aria-label="파랑 유리"]'); await p.sleep(200); await p.tap('[aria-label="3번 창 칸"]'); await p.sleep(300)
  await drag('[aria-label="노랑 유리"]', '[aria-label="3번 창 칸"]'); await p.sleep(300)
  const gl = await g('glass')
  ok(gl.panes[1].length === 1 && gl.panes[2].length === 2, `색유리: 톡·끌기로 끼우고 두 장 겹쳤다 (${JSON.stringify(gl.panes)})`)
  const s0 = gl.sun, a = await at('.lsunbar', 30 + s0 * 340, 60), b = await at('.lsunbar', 340, 60)
  await p.path([a, [(a[0] + b[0]) / 2, a[1] - 10], b], 700); await p.sleep(400)
  ok((await g('glass')).sun > 0.75, '색유리: 해를 끌어 옮겼다')
  await p.shot(w + '_glass')
  const n0 = await p.js('game.getState().s.photos.length')
  await p.tap('[aria-label="사진 찍기"]'); await p.sleep(1500)
  ok(await p.js('game.getState().s.photos.length') === n0 + 1, '색유리: 사진을 찍으면 사진첩에 남는다')
  // G05 그림자 극장
  await enter('미술 연구소', '동물 그림자 극장')
  await p.tap('[aria-label="오리 인형"]'); await p.sleep(800)
  ok(!(await g('shadow')).won, '그림자 1: 다른 인형이면 그 그림자라고 말만 한다')
  await p.tap('[aria-label="토끼 인형"]'); await p.sleep(900)
  ok((await g('shadow')).won, '그림자 1: 토끼 인형으로 토끼 그림자')
  await p.shot(w + '_shadow1')
  await p.until('window.shadow.r===1 && !window.shadow.won', 6000)
  await p.tap('[aria-label="새 인형"]'); await p.sleep(800)
  ok(!(await g('shadow')).won, '그림자 2: 크기가 다르면 기다린다')
  const s = await g('shadow'), from = await at('.lstage', s.x, 150), to = await at('.lstage', 84, 150)
  await p.path([from, [(from[0] + to[0]) / 2, from[1]], to], 700); await p.sleep(300)
  await p.sleep(500)
  ok((await g('shadow')).won, `그림자 2: 등불 쪽으로 끌어 크게 했다 (크기 ${(await g('shadow')).size})`)
  await p.until('window.shadow.r===2 && !window.shadow.won', 6000)
  await p.tap('[aria-label="고양이 인형"]'); await p.sleep(600)
  const s2 = await g('shadow'), f2 = await at('.lstage', s2.x, 150), t2 = await at('.lstage', 122, 150)
  await p.path([f2, t2], 600); await p.sleep(300)
  await p.tap('[aria-label="인형 돌리기"]'); await p.sleep(700)
  ok((await g('shadow')).won, `그림자 3: 작게(막 쪽으로) 하고 돌려서 왼쪽을 보게 했다 (크기 ${(await g('shadow')).size})`)
  await p.until('window.shadow.r===3 && !window.shadow.won', 6000)
  await p.tap('[aria-label="나비 인형"]'); await p.sleep(900)
  ok((await g('shadow')).won, '그림자 4: 날개 친구는 나비도 정답')
  await p.until('window.shadow.free', 6000)
  await p.tap('[aria-label="거북이 인형"]'); await p.sleep(300); await p.tap('[aria-label="공연하기"]'); await p.sleep(800)
  ok((await g('shadow')).free && (await g('shadow')).pup === 'turtle', '그림자: 마지막은 마음대로 공연')
  await p.shot(w + '_shadow2')
  // G06 전시회
  await enter('미술 연구소', '나의 전시회')
  const nw = (await g('show')).works
  await p.tap('.lworks .card'); await p.sleep(200); await p.tap('[aria-label="1번 액자"]'); await p.sleep(300)
  await drag('.lworks .card:last-child', '[aria-label="3번 액자"]'); await p.sleep(300)
  ok((await g('show')).wall.filter(Boolean).length === 2, `전시회: 작품 ${nw}개 가운데 둘을 톡·끌기로 걸었다`)
  await p.tap('[aria-label="1번 액자"]'); await p.sleep(200)
  await p.tap('[aria-label="별 꾸밈"]'); await p.sleep(300)
  ok((await g('show')).frames[0] === 1 && (await g('show')).theme === 1, '전시회: 걸린 액자를 누르면 액자가 바뀌고, 벽 꾸밈을 골랐다')
  await p.tap('[aria-label="친구들 부르기"]'); await p.sleep(2200); await p.shot(w + '_show')
  await p.until('window.show.tour===null', 15000)
  ok(true, '전시회: 친구들이 둘러보고 고맙다고 한다')
  await p.tap('[aria-label="크게 보기"]'); await p.sleep(500)
  ok((await g('show')).big === 0, '전시회: 크게 보기')
  await p.tap('[aria-label="다음 작품"]'); await p.sleep(300); await p.tap('[aria-label="다음 작품"]'); await p.sleep(300)
  ok((await g('show')).big === null, '전시회: 다 보면 닫힌다')
}
if (want.includes('sound')) {
  // H04 숲의 소리 산책
  await enter('소리 극장', '숲의 소리 산책'); await p.sleep(3000)
  await p.tap('[aria-label="바람"]'); await p.sleep(600)
  ok(!(await g('forest')).won, '숲 1: 다른 곳을 누르면 그 소리를 들려주고 기다린다')
  await p.tap('[aria-label="새"]'); await p.sleep(1200)
  ok((await g('forest')).won, '숲 1: 새 소리가 나는 나무를 찾았다')
  for (const want2 of [['시냇물'], ['바람'], ['새', '개구리'], ['시냇물', '바람']]) {
    await p.tap('[aria-label="다음"]'); await p.sleep(800)
    for (const s of want2) { await p.tap(`[aria-label="${s}"]`); await p.sleep(1100) }
  }
  ok((await g('forest')).won && (await g('forest')).r === 4, '숲 2~5: 하나씩, 둘씩 차례로 찾았다')
  await p.tap('[aria-label="다음"]'); await p.sleep(600)
  await p.tap('[aria-label="개구리"]'); await p.sleep(300); await p.tap('[aria-label="시냇물"]'); await p.sleep(2000)
  ok((await g('forest')).free && (await g('forest')).on.length === 2, '숲: 내 숲에서 소리 둘을 켰다')
  await p.shot(w + '_forest')
  // H05 리듬 손님
  await enter('소리 극장', '리듬을 이어주는 손님'); await p.until('!window.echo.busy && window.echo.r===0', 9000); await p.sleep(300)
  await p.tap('[aria-label="종"]'); await p.sleep(500)
  ok((await g('echo')).got === 0 && !(await g('echo')).won, '리듬 1: 다른 소리를 누르면 다시 들려준다')
  await p.until('!window.echo.busy', 9000); await p.sleep(200)
  await p.tap('[aria-label="북"]'); await p.sleep(250); await p.tap('[aria-label="종"]'); await p.sleep(600)
  ok((await g('echo')).won, '리듬 1: 북·종을 같은 차례로 눌렀다')
  const PAT = [['손뼉', '손뼉'], ['종', '북', '나무'], ['손뼉', '북', '손뼉'], ['북', '북', '종', '나무']]
  for (const pat of PAT) {
    await p.tap('[aria-label="다음"]'); await p.sleep(400); await p.until('!window.echo.busy', 9000); await p.sleep(200)
    for (const b of pat) { await p.tap(`[aria-label="${b}"]`); await p.sleep(250) }
    await p.sleep(400)
  }
  ok((await g('echo')).won && (await g('echo')).r === 4, '리듬 2~5: 둘·셋·넷을 따라 했다')
  await p.tap('[aria-label="다음"]'); await p.sleep(500)
  for (const b of ['나무', '종', '북']) { await p.tap(`[aria-label="${b}"]`); await p.sleep(250) }
  await p.tap('[aria-label="친구에게 들려주기"]'); await p.sleep(1000); await p.shot(w + '_echo')
  ok((await g('echo')).mine.length === 3, '리듬: 내가 만든 리듬을 친구에게 들려준다')
  // H06 축제 공연
  await enter('소리 극장', '우리 마을 축제 공연')
  await p.tap('[aria-label="토끼"]'); await p.sleep(200); await p.tap('[aria-label="다음"]'); await p.sleep(400)
  await p.tap('[aria-label="꽃밭"]'); await p.sleep(200); await p.tap('[aria-label="다음"]'); await p.sleep(400)
  await p.tap('[aria-label="고양이 함께"]'); await p.sleep(200); await p.tap('[aria-label="오리 함께"]'); await p.sleep(200); await p.tap('[aria-label="다음"]'); await p.sleep(400)
  await p.tap('[aria-label="2번 장면 소리"]'); await p.sleep(300)
  const f = await g('fest')
  ok(f.star === 'rabbit' && f.stage === 1 && f.cast.length === 2 && f.cues[1] === 'clap', '축제: 주인공·꽃밭·조연 둘·장면 소리를 골랐다')
  await p.tap('[aria-label="다음"]'); await p.sleep(3000); await p.shot(w + '_fest')
  await p.until('window.fest.scene===3', 10000)
  ok((await g('fest')).shows === 1, '축제: 세 장면 공연을 했다')
  await p.tap('[aria-label="다시 공연"]'); await p.sleep(300)
  ok((await g('fest')).shows === 2, '축제: 다시 공연할 수 있다')
}
if (want.includes('nature')) {
  // I04 비가 오면
  await enter('자연 탐험', '비가 오면 어디로 갈까')
  await p.tap('.lthings [aria-label="그림책"]'); await p.sleep(300) // 톡: 풀밭 → 지붕 밑
  await p.tap('[aria-label="비 내리기"]'); await p.sleep(3200)
  ok((await g('rain')).wet.includes('bear') && (await g('rain')).phase === 'keep', '비 1: 풀밭의 곰인형은 젖고, 옮겨서 다시 하게 한다')
  await drag('.lthings [aria-label="곰인형"]', '[aria-label="나무 밑"]'); await p.sleep(300)
  // 구름을 끌어 비 내리기
  const c0 = await center('[aria-label="구름"] rect'), c1 = [c0[0] + 120, c0[1]]
  await p.path([c0, [(c0[0] + c1[0]) / 2, c0[1]], c1], 600); await p.sleep(3200)
  ok((await g('rain')).phase === 'bucket' && (await g('rain')).place.bear === 'tree', '비 1: 나무 밑·지붕 밑에 두고 구름을 끌어 비를 내리니 안 젖었다')
  await p.shot(w + '_rain1')
  await p.tap('[aria-label="왼쪽 양동이 자리"]'); await p.sleep(200); await p.tap('[aria-label="비 내리기"]'); await p.sleep(3200)
  ok((await g('rain')).phase === 'bucket', '비 2: 물이 안 떨어지는 쪽이면 흐르는 쪽을 알려 준다')
  await p.tap('[aria-label="오른쪽 양동이 자리"]'); await p.sleep(200); await p.tap('[aria-label="비 내리기"]'); await p.sleep(3200)
  ok((await g('rain')).phase === 'water' && (await g('rain')).fill === 3, '비 2: 지붕이 기운 쪽 양동이에 빗물이 모였다')
  await drag('.lthings [aria-label="양동이"]', '.lrainboard'); await p.sleep(600)
  ok((await g('rain')).bloom > 0 && (await g('rain')).phase === 'free', '비 3: 빗물을 꽃밭에 부어 꽃이 피었다')
  await p.shot(w + '_rain2')
  // I05 개울
  await enter('자연 탐험', '종이배의 개울 여행')
  await p.tap('[aria-label="배 띄우기"]'); await p.sleep(200); await p.until('!window.stream.sailing', 9000); await p.sleep(300)
  ok((await g('stream')).arrived === 'hill' && !(await g('stream')).cards.includes('pond'), '개울 1: 수문을 안 돌리면 다른 곳(꽃 언덕)에 닿고 다시 하자고 한다')
  await p.tap('[aria-label="첫째 수문"]'); await p.sleep(300); await p.tap('[aria-label="배 띄우기"]'); await p.until('!window.stream.sailing', 9000); await p.sleep(300)
  ok((await g('stream')).arrived === 'pond', '개울 1: 첫째 수문을 돌려 연못의 친구에게 갔다')
  await p.tap('[aria-label="다음"]'); await p.sleep(400)
  await p.tap('[aria-label="첫째 수문"]'); await p.sleep(200); await p.tap('[aria-label="둘째 수문"]'); await p.sleep(200)
  await p.shot(w + '_stream')
  await p.tap('[aria-label="배 띄우기"]'); await p.until('!window.stream.sailing', 9000); await p.sleep(300)
  ok((await g('stream')).arrived === 'dock', '개울 2: 수문 둘을 돌려 마을 부두로')
  await p.tap('[aria-label="다음"]'); await p.sleep(400); await p.tap('[aria-label="둘째 수문"]'); await p.sleep(200); await p.tap('[aria-label="배 띄우기"]'); await p.until('!window.stream.sailing', 9000); await p.sleep(300)
  ok((await g('stream')).arrived === 'hill' && (await g('stream')).cards.length === 3, '개울 3: 꽃 언덕까지, 풍경 카드 셋')
  // I06 하루 마을
  await enter('자연 탐험', '하루를 여는 작은 마을')
  await p.tap('.lacts [aria-label="쉬기"]'); await p.sleep(200); await p.tap('[aria-label="아침 칸"]'); await p.sleep(300)
  await drag('.lacts [aria-label="책 읽기"]', '[aria-label="저녁 칸"]'); await p.sleep(300)
  ok((await g('day')).plan[0] === 'rest' && (await g('day')).plan[2] === 'read', '하루 1: 아침엔 쉬기(무엇이든 된다), 저녁엔 책 읽기')
  await p.tap('[aria-label="하루 이어 보기"]'); await p.sleep(3500); await p.shot(w + '_day')
  await p.until('window.day.playing===-1', 9000)
  await p.tap('[aria-label="낮도 넣기"]'); await p.sleep(400)
  await p.tap('.lacts [aria-label="놀기"]'); await p.sleep(200); await p.tap('[aria-label="낮 칸"]'); await p.sleep(300)
  await p.tap('[aria-label="하루 이어 보기"]'); await p.sleep(400); await p.until('window.day.playing===-1', 12000)
  ok((await g('day')).lv === 1 && (await g('day')).watched === 2, '하루 2: 아침·낮·저녁 셋을 이어 보았다')
}
await p.close()
