// 영어 모험 '놀러 가기' 셋째 묶음 (2~8단계): 블록 아홉까지 세기·요리 과일과 간식·동물 돌보기·살롱 장신구·그림방 색·마을 인사: node tools/test-english-visit3.mjs <폴더> [폭 높이]
import { open } from './cdp.mjs'
const [out, w = 1180, h = 820] = process.argv.slice(2), W = +w, H = +h
const p = await open('http://localhost:5190/', { w: W, h: H, out })
const ok = (n, v) => console.log(v ? '✓' : '✗', n), shot = (n) => p.shot(`v3${W}_${n}`)
// 자막은 금방 바뀌니 지나간 자막도 적어 둔다 (caps). fresh() 로 비운 뒤 나온 것만 본다
const heard = (t, ms = 30000) => p.until(`(window.caps??[]).some(c=>c.includes(${JSON.stringify(t)}))||(document.querySelector('.caption')?.textContent??'').includes(${JSON.stringify(t)})`, ms) // until 은 못 기다리면 false 를 준다 (던지지 않는다)
const fresh = () => p.js('window.caps=[]')
const glow = (n) => p.js(`!!document.querySelector('[aria-label="${n}"]')?.className.includes('call')`)
const marks = (a) => a.map((x) => (x ? 'o' : 'x')).join('')
const room = async (r, d) => { await p.js("game.getState().go('home')"); await p.sleep(600); await fresh(); await p.js(`game.getState().go('${r}','en:${d}')`) }
await p.until('!!window.game && game.getState().ready')
// 안내는 한국어 자막으로 본다 (배울 영어는 sayEn 이라 언제나 영어)
await p.js("game.getState().edit(s=>{s.set={...s.set,english:false,mix:false,auto:false}})")
await p.js("window.caps=[];new MutationObserver(()=>{const t=document.querySelector('.caption')?.textContent;if(t&&caps[caps.length-1]!==t)caps.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})")

// MAP=1·PIECE=1·WEAR=1 을 주면 그 부분만 돌고 끝난다
const only = ['MAP', 'PIECE', 'WEAR', 'PARTY', 'MEET'].find((k) => process.env[k]), part = (k) => !only || only === k
// 블록 낱말 날 (2단계 3·5일, 6단계 2·3·5·7일): 그날 블록이 상자 맨 앞에서 반짝이고, 처음 놓을 때마다 영어로 말한다 (PIECE=1 이면 이것만)
const PIECES = [['L02D03', '문, 창문, 침대', ['A door!', 'A window!', 'A bed! A door, a window, and a bed!']], ['L02D05', '식탁, 의자, 등불', ['A table!', 'A chair!', 'A lamp! A table, a chair, and a lamp!']], ['L06D02', '벽, 지붕, 성문', ['A wall!', 'A roof!', 'A gate! A wall, a roof, and a gate!']], ['L06D03', '블록, 다리, 계단', ['A block!', 'A bridge!', 'Stairs! Up, up! A block, a bridge, and stairs!']], ['L06D05', '놀이터를 만들어', ['A slide! Whee!', 'A swing!', 'Jump, jump! A slide and a swing!']], ['L06D07', '나무와 풀밭', ['A tree! Green leaves!', 'Grass! A tree and grass!']], ['L05D09', '둥근 블록, 네모 블록, 세모 지붕', ['A circle!', 'A square!', 'A triangle! A circle, a square, and a triangle!']]]
if (part('PIECE')) for (const [d, ko, lines] of PIECES) {
  await room('blocks', d)
  await p.until("document.querySelectorAll('.menu .card img').length>=6", 30000); await p.sleep(400)
  await p.tap('[aria-label="공주 나라"]'); await p.until("!!document.querySelector('.touch canvas')", 20000); await p.sleep(3200)
  ok(`블록 ${d}: ${ko}… 하고 안내한다`, await heard(ko, 5000))
  ok(`블록 ${d}: 그날 블록 ${lines.length}개가 상자 맨 앞에서 반짝인다`, await p.js(`[...document.querySelectorAll('.cards .card')].slice(0,${lines.length}).every(c=>c.className.includes('want')) && !document.querySelectorAll('.cards .card')[${lines.length}]?.className.includes('want')`))
  const b = await p.js("(()=>{const r=document.querySelector('.touch').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]})()"), got = []
  for (let k = 0; k < lines.length; k++) { await fresh(); await p.drag(`.cards .card:nth-child(${k + 1})`, [b[0] + (k - 1) * b[2] * 0.2, b[1] + 0.08 * b[3]], 12, 30); got.push(await heard(lines[k], 3000)); await p.sleep(400) }
  await shot('piece_' + d)
  ok(`블록 ${d}: 놓을 때마다 영어로, 다 놓으면 이어서 (${marks(got)})`, got.every(Boolean))
}

// 인형 옷 날 (5단계 1·2·5일): 그날 옷·도구가 반짝이고, 처음 입히거나 고를 때마다 영어로 말한다 (WEAR=1 이면 이것만)
const card = async (l) => { await fresh(); await p.tap(`.tray .card[aria-label="${l}"]`); await p.sleep(300) }, chip = async (l) => { await p.tap(`.chip[aria-label="${l} 종류"]`); await p.sleep(400) }, tabTo = async (l) => { await p.tap(`.tabs [aria-label^="${l}"]`); await p.sleep(900) }
const dress = async (d, ko) => { await room('fashion', d); await p.js("game.getState().edit(s=>{s.dolls=s.dolls.map(x=>({...x,wear:{}}))})"); await p.until("!!document.querySelector('.tray .card')", 20000); await p.sleep(600); ok(`인형 ${d}: ${ko}… 하고 안내한다`, await heard(ko, 5000)) }
if (part('WEAR')) {
  await dress('L05D01', '티셔츠, 치마, 바지')
  ok('인형 L05D01: 티셔츠가 반짝이고, 아래옷 칸이 반짝인다', await glow('티셔츠') && await p.js(`!!document.querySelector('.chip[aria-label="청바지 종류"]')?.className.includes('call')`))
  const a = []; await card('티셔츠'); a.push(await heard('A shirt!', 3000)); await chip('청바지'); await card('주름치마'); a.push(await heard('A skirt!', 3000)); await card('청바지'); a.push(await heard('Pants! A shirt, a skirt, and pants!', 3000)); await shot('wear1')
  ok(`인형 L05D01: 입힐 때마다 영어로, 다 하면 이어서 (${marks(a)})`, a.every(Boolean))
  await dress('L05D02', '양말, 장화, 가운')
  const b = []; ok('인형 L05D02: 의사 가운이 반짝인다', await glow('의사 가운')); await card('의사 가운'); b.push(await heard('A coat!', 3000)); await chip('줄무늬 양말'); await card('발목 양말'); b.push(await heard('Socks!', 3000)); await chip('구두'); await card('장화'); b.push(await heard('Boots! Socks, boots, and a coat!', 3000)); await shot('wear2')
  ok(`인형 L05D02: 입힐 때마다 영어로, 다 하면 이어서 (${marks(b)})`, b.every(Boolean))
  await dress('L05D05', '립스틱, 빗, 큰 리본')
  const tg = (l) => p.js(`!!document.querySelector('.tabs [aria-label^="${l}"]')?.className.includes('call')`)
  ok('인형 L05D05: 화장·머리·장신구 칸이 반짝이고 옷 칸은 아니다', await tg('손가락으로') && await tg('머리를 감고') && await tg('반짝반짝') && !(await tg('옷을 끌어다가')))
  const c = []; await tabTo('손가락으로'); await card('립스틱! 입술에 문질러 봐.'); c.push(await heard('Lipstick!', 3000)); await tabTo('머리를 감고'); await card('빗으로 살살 빗어 줘!'); c.push(await heard('A comb! Brush, brush!', 3000)); await tabTo('반짝반짝'); await card('큰 리본'); c.push(await heard('A ribbon! Lipstick, a comb, and a ribbon!', 3000)); await shot('wear5')
  ok(`인형 L05D05: 고를 때마다 영어로, 다 하면 이어서 (${marks(c)})`, c.every(Boolean))
}

// 그림방 5단계 7일(gray·gold·silver)과 잔치 8단계 2일(birthday·party)·3일(candle·balloon) (PARTY=1 이면 이것만)
if (part('PARTY')) {
  await room('art', 'L05D07')
  await p.until("!!document.querySelector('.easel canvas')", 20000); await p.sleep(1500)
  ok('그림방 7일: 회색·금색·은색이 반짝인다', (await p.js("[...document.querySelectorAll('.dot.call')].map(d=>d.getAttribute('aria-label')).sort().join()")) === ['회색', '금색', '은색'].sort().join())
  const ink = (x, y) => p.js(`(()=>{const b=document.querySelector('.easel canvas').getBoundingClientRect();return [b.left+b.width*${x},b.top+b.height*${y}]})()`), g = []
  for (const [k, en, y] of [['회색', 'Gray!', 0.3], ['금색', 'Gold!', 0.5], ['은색', 'Silver!', 0.7]]) {
    await p.js(`document.querySelector('[aria-label="${k}"]').scrollIntoView({inline:'center',block:'nearest'})`); await p.sleep(300)
    await fresh(); await p.tap(`[aria-label="${k}"]`); g.push(await heard(en, 3000))
    await p.path([await ink(0.2, y), await ink(0.45, y), await ink(0.7, y)], 30); await p.sleep(400)
  }
  ok(`그림방 7일: 누르면 Gray! Gold! Silver! (${marks(g)})`, g.every(Boolean))
  ok('그림방 7일: 세 색으로 그리면 영어로 칭찬한다', await heard('Gray, Gold, and Silver! Beautiful!', 6000)); await shot('art7')
  // 잔치: 초 꽂기 → 촛불 켜기 → 쓱 밀어서 끄기 → 풍선 (test-rest.mjs 와 같은 자리)
  const party = async (d) => {
    await room('party', d); await p.until("!!document.querySelector('.stage canvas')", 20000); await p.sleep(3500)
    const hi = await p.js('JSON.stringify(window.caps)'), cake = await p.where(0, 1.7, 0.3); await fresh(); for (let i = 0; i < 3; i++) { await p.tap(cake); await p.sleep(250) }
    const c = await p.js('JSON.stringify(window.caps)')
    await p.tap('[aria-label="촛불 켜기"]'); await p.sleep(4500)
    for (let k = 0; k < 4 && !(await p.js("!!document.querySelector('[aria-label=\"또 잔치하기\"]')")); k++) { const a = await p.where(-0.8, 2.3, 0.3), b = await p.where(0.8, 2.3, 0.3); await p.path(Array.from({ length: 15 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 14, a[1]]), 40); await p.sleep(1200) }
    return [JSON.parse(hi), JSON.parse(c)]
  }
  const [h2] = await party('L08D02')
  ok('잔치 2일: 생일잔치를 하자고 안내한다', h2.some((x) => x.includes('생일잔치를 하자')))
  ok('잔치 2일: 촛불을 다 끄면 "Happy birthday! What a fun party!"', await heard('Happy birthday! What a fun party!', 6000)); await shot('party2')
  const [, c3] = await party('L08D03')
  ok('잔치 3일: 첫 초에 "A candle!", 둘째부터는 수를 센다', c3.some((x) => x.includes('A candle!')) && c3.some((x) => /둘|Two/.test(x)))
  await p.sleep(2500); await fresh()
  // 풍선 자리 (Party.tsx 의 balloons 와 같은 셈). 떠다니니 몇 개 눌러 본다
  for (let i = 0; i < 9 && !(await p.js("(window.caps??[]).some(c=>c.includes('A balloon!'))")); i++) { const q = [(i % 2 ? 1 : -1) * (1.2 + (i * 0.618 % 1) * 2), 2.5 + ((i * 0.37) % 1) * 1.1, -0.7 + ((i * 0.53) % 1) * 1.3]; await p.tap(await p.where(...q)); await p.sleep(500) }
  ok('잔치 3일: 풍선을 터뜨리면 "A balloon! Pop! Candles and balloons!"', await heard('A balloon! Pop! Candles and balloons!', 3000)); await shot('party3')
}

// 동물 방 4단계 1일(puppy·kitten·unicorn): 친구 바꾸기로 강아지·고양이·유니콘 친구를 처음 만날 때마다 영어로 (MEET=1 이면 이것만)
if (part('MEET')) {
  const KIND = { choco: 'dog', gureum: 'dog', cookie: 'dog', nabi: 'cat', hodu: 'cat', byeol: 'unicorn' }, LINE = { dog: 'A puppy! Woof, woof!', cat: 'A kitten! Meow!', unicorn: 'A unicorn! Sparkle, sparkle!' }
  const settle = () => p.until('!!window.brain&&brain.step===1&&!brain.m.moving', 60000)
  await room('pets', 'L04D01'); await settle()
  ok('동물 만나기: 강아지, 고양이, 유니콘 친구를 만나 보자고 말한다', await heard('강아지, 고양이, 유니콘', 6000))
  const k0 = KIND[await p.js('game.getState().s.pet')], m = []
  if (k0) m.push(await heard(LINE[k0], 6000))
  for (let i = 0; i < 4 && (await p.js('window.met.length')) < 3; i++) {
    if (!(await glow('친구 바꾸기'))) break
    await p.sleep(1500); await p.tap('[aria-label="친구 바꾸기"]'); await p.until("!!document.querySelector('.faces .card.call')", 5000); await p.sleep(400)
    await fresh(); await p.tap('.faces .card.call'); await p.sleep(800); await settle()
    m.push(await heard(LINE[KIND[await p.js('game.getState().s.pet')]] ?? '-', 6000))
  }
  await shot('meet')
  ok(`동물 만나기: 강아지·고양이·유니콘을 처음 만날 때마다 영어로 (${marks(m)})`, m.length === 3 && m.every(Boolean) && (await p.js('window.met.length')) === 3)
  ok('동물 만나기: 셋 다 만나면 "So cute!"를 이어서 말하고, 더는 반짝이지 않는다', await heard('A puppy, a kitten, and a unicorn! So cute!', 3000) && !(await glow('친구 바꾸기')))
  // 7단계 10일(go to bed·wake up·get dressed): 재우기 → 이불 → 톡 깨우기 → 꾸미기에서 하나 입히기
  await room('pets', 'L07D10'); await settle()
  ok('동물 하루: 재우고 깨우고 옷도 입혀 주자고 말한다', await heard('자는 친구를 톡 눌러 깨우고', 6000))
  ok('동물 하루: 재우기·꾸미기가 반짝인다', await glow('재우기') && await glow('꾸미기'))
  const d = []; await p.sleep(1500)
  await p.tap('[aria-label="재우기"]'); await p.until("!!document.querySelector('[aria-label=\"이불\"]')", 60000); await fresh(); await p.tap('[aria-label="이불"]'); await p.until('brain.step===4', 40000)
  d.push(await heard('Go to bed! Good night!', 5000)); await p.sleep(1500)
  await fresh(); await p.tap(await p.where(...(await p.js('[brain.m.p[0],brain.m.p[1]+.55,brain.m.p[2]]')))); d.push(await heard('Wake up! Good morning!', 4000)); await p.sleep(1500)
  await p.tap('[aria-label="꾸미기"]'); await p.sleep(1500); await fresh(); await p.tap('[aria-label="왕관"]')
  d.push(await heard('Get dressed! Looking good! Go to bed, wake up, and get dressed!', 4000)); await shot('day')
  ok(`동물 하루: 잠들면·깨면·입히면 영어로, 다 하면 이어서 (${marks(d)})`, d.every(Boolean))
}
if (only && only !== 'MAP') process.exit(0)

// 지도: 새로 넣은 날을 다 논 것으로 두고 열어, 마무리의 '놀러 가기'를 진짜로 누르면 그 방에 날 이름을 들고 가는지
const MAPS = [['L02D01', 'blocks'], ['L02D03', 'blocks'], ['L02D05', 'blocks'], ['L06D02', 'blocks'], ['L06D03', 'blocks'], ['L06D05', 'blocks'], ['L06D07', 'blocks'], ['L05D01', 'fashion'], ['L05D02', 'fashion'], ['L05D05', 'fashion'], ['L03D01', 'cook'], ['L03D02', 'cook'], ['L03D06', 'cook'], ['L04D09', 'pets'], ['L04D12', 'pets'], ['L04D13', 'pets'], ['L05D03', 'salon'], ['L05D06', 'art'], ['L05D10', 'cook'], ['L05D12', 'art'], ['L07D07', 'garden'], ['L08D13', 'village'], ['L05D07', 'art'], ['L05D09', 'blocks'], ['L08D02', 'party'], ['L08D03', 'party'], ['L04D01', 'pets'], ['L07D10', 'pets']]
const went = []
for (const [d, r] of MAPS) {
  await p.js("game.getState().go('home')"); await p.sleep(600)
  await p.js(`game.getState().edit(s=>{s.english={...s.english,at:{day:'${d}',step:99,m:1}}})`)
  await p.js("game.getState().go('english')"); await p.until("!!document.querySelector('.emap')", 20000); await p.sleep(500)
  // 그날의 단계 지도가 나올 때까지 화살표를 누른다 (앞 단계면 앞으로)
  for (let k = 0; k < 10 && !(await p.js(`!!document.querySelector('[data-day="${d}"]')`)); k++) {
    const lv = +(await p.js("document.querySelector('.emap')?.dataset.level?.slice(1)??'1'"))
    await p.tap(`[aria-label="${lv < +d.slice(1, 3) ? '다음 단계' : '앞 단계'}"]`); await p.sleep(600)
  }
  await p.tap(`[data-day="${d}"]`); await p.until(`!!document.querySelector('[aria-label="다 놀았어요"]')`, 20000); await p.sleep(500)
  await p.tap('[aria-label="다 놀았어요"]'); const has = await p.until(`!!document.querySelector('[aria-label="놀러 가기"]')`, 10000); await p.sleep(400)
  if (has) { await p.tap('[aria-label="놀러 가기"]'); await p.sleep(800) }
  went.push(has && (await p.js('game.getState().room')) === r && (await p.js('game.getState().arg')) === 'en:' + d)
}
ok(`지도: 마무리의 놀러 가기를 누르면 그 방으로 간다 (${marks(went)})`, went.every(Boolean))
if (only) process.exit(0)

// 블록 왕국: 2단계 1일(seven·eight·nine)에서 오면 블록을 놓을 때마다 아홉까지 센다
await room('blocks', 'L02D01')
await p.until("document.querySelectorAll('.menu .card img').length>=6", 30000); await p.sleep(400)
await p.tap('[aria-label="공주 나라"]'); await p.until("!!document.querySelector('.touch canvas')", 20000); await p.sleep(3200)
ok('블록: 영어로 세어 보자고 말한다', await heard('영어로 세어 보자', 5000))
const st = await p.js("(()=>{const r=document.querySelector('.touch').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]})()")
const counts = []
for (let k = 0; k < 9; k++) { await fresh(); await p.drag('.cards .card:nth-child(1)', [st[0] + (k % 3 - 1) * st[2] * 0.12, st[1] + [0.02, 0.11, 0.2][Math.floor(k / 3)] * st[3]], 12, 30); counts.push(await heard(['One!', 'Two!', 'Three!', 'Four!', 'Five!', 'Six!', 'Seven!', 'Eight!', 'Nine blocks!'][k], 2500)); await p.sleep(300) }
await shot('blocks')
ok(`블록: 놓을 때마다 One! … Nine blocks! (${marks(counts)})`, counts.every(Boolean))

// 요리: 3단계 1일(banana·orange·strawberry)에서 오면 내 마음대로 요리가 반짝이고, 그 과일을 올리면 영어로 말한다
await room('cook', 'L03D01')
await p.until(`!!document.querySelector('[aria-label="내 마음대로 요리"]')`, 30000); await p.sleep(800)
ok('요리: 과일을 올려 보자고 말한다', await heard('딸기, 바나나, 오렌지를 올려 봐', 5000))
ok('요리: 내 마음대로 요리가 반짝인다', await glow('내 마음대로 요리'))
await p.tap('[aria-label="내 마음대로 요리"]'); await p.until("!!document.querySelector('.cookstage svg')", 20000); await p.sleep(1500)
const fruit = [], plate = async (k) => { const b = await p.js("(()=>{const r=document.querySelector('.cookstage svg').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width]})()"); await p.tap([b[0] + (k - 1) * b[2] * 0.12, b[1]]) }
for (const [k, en] of [['바나나', 'I want a banana!'], ['오렌지', 'I want an orange!'], ['딸기', 'Strawberry, banana, and orange!']]) {
  await p.js(`document.querySelector('.tray [aria-label="${k}"]').scrollIntoView({inline:'center',block:'nearest'})`); await p.sleep(500)
  await p.tap(`.tray [aria-label="${k}"]`); await p.sleep(300); await fresh(); await plate(fruit.length); fruit.push(await heard(en, 3000)); await p.sleep(600)
}
await shot('cook-fruit')
ok(`요리: 바나나·오렌지·딸기를 올리면 영어로, 셋째에 이어서 (${marks(fruit)})`, fruit.every(Boolean))
await p.js(`document.querySelector('.tray [aria-label="바나나"]').scrollIntoView({inline:'center',block:'nearest'})`); await p.sleep(400); await p.tap('.tray [aria-label="바나나"]'); await p.sleep(300); await fresh(); await plate(0.5); await p.sleep(400)
ok('요리: 같은 과일을 또 올리면 다시 말하지 않는다', !(await heard('I want a banana!', 1500)))

// 요리: 3단계 6일(cake·cookie·ice cream)에서 오면 그 요리 카드가 반짝이고 누르면 영어로 말한다
await room('cook', 'L03D06')
await p.until(`!!document.querySelector('[aria-label="딸기 케이크"]')`, 30000); await p.sleep(800)
ok('요리: 간식을 골라 보자고 말한다', await heard('반짝이는 요리를 골라 봐', 5000))
ok('요리: 케이크·쿠키·파르페 카드가 반짝인다', await glow('딸기 케이크') && await glow('동물 쿠키') && await glow('아이스크림 파르페') && !(await glow('피자')))
await fresh(); await p.tap('[aria-label="동물 쿠키"]'); ok('요리: 쿠키를 누르면 (첫 안내 뒤에) Cookies!', await heard('Cookies!', 6000)); await p.sleep(1500); await shot('cook-menu')

// 동물 방: 4단계 9일(feed·wash·brush). 밥 주기·목욕하기가 반짝이고, 하면 영어로 한 번씩
const where = async () => p.where(...(await p.js('[brain.m.p[0],brain.m.p[1]+.55,brain.m.p[2]]')))
await room('pets', 'L04D09'); await p.until('!!window.brain&&brain.step===1&&!brain.m.moving', 60000)
ok('동물: 돌보기를 해 보자고 말한다', await heard('털을 빗겨 주자', 6000))
ok('동물: 밥 주기·목욕하기·놀아 주기 가운데 밥·목욕이 반짝인다', await glow('밥 주기') && await glow('목욕하기') && !(await glow('재우기')))
await p.sleep(2500); let c = await where(); await fresh(); await p.rub(c, 30, 14, 16, 30)
ok('동물: 쓰다듬으면 Brush, brush!', await heard('Brush, brush!', 4000))
await p.tap('[aria-label="밥 주기"]'); await p.sleep(1200); await fresh(); await p.drag('[aria-label="생선"]', await p.js('bowlXY()'))
ok('동물: 밥을 먹으면 Feed! Yummy!', await heard('Feed! Yummy!', 40000))
await p.tap('[aria-label="뒤로"]'); await p.sleep(600)
ok('동물: 한 것은 반짝임이 꺼진다 (밥 주기)', !(await glow('밥 주기')) || (await p.js('game.getState().s.pets.find(p=>p.id===game.getState().s.pet).food<45')))
await p.tap('[aria-label="목욕하기"]'); await p.until('!brain.m.moving', 30000); await p.sleep(2500); c = await where()
for (let i = 0; i < 8 && (await p.js("document.querySelectorAll('.washbar .ok').length")) < 1; i++) await p.rub(c, 60, 45, 8, 12)
for (let i = 0; i < 9 && (await p.js("brain.step")) !== 9 && (await p.js("document.querySelectorAll('.washbar .ok').length")) < 2; i++) await p.rub(c, 60, 45, 8, 12)
await p.until("document.querySelectorAll('.washbar .ok').length===2", 30000); for (let i = 0; i < 9 && !(await p.js("cared.includes('bath')")); i++) await p.rub(c, 60, 45, 8, 12)
ok('동물: 목욕을 마치면 셋을 이어 말한다', await heard('Feed, wash, and brush!', 5000)); await shot('pets-care')

// 동물 방: 4단계 13일(hungry·thirsty·clean). 우유 카드가 반짝이고, 우유를 먹으면 Thirsty!
await room('pets', 'L04D13'); await p.until('!!window.brain&&brain.step===1&&!brain.m.moving', 60000)
ok('동물: 밥이랑 우유를 주자고 말한다', await heard('밥이랑 우유를', 6000))
await p.sleep(2000); await p.tap('[aria-label="밥 주기"]'); await p.sleep(1200)
ok('동물: 우유 카드가 반짝인다', await glow('우유'))
await fresh(); await p.drag('[aria-label="우유"]', await p.js('bowlXY()'))
ok('동물: 우유를 먹으면 Thirsty! Milk, please!', await heard('Thirsty!', 40000))

// 동물 방: 4단계 12일(sleep·play·dance). 재우기·놀아 주기가 반짝인다 (잠드는 데 1분쯤 걸려 잠들기는 여기서 기다리지 않는다)
await room('pets', 'L04D12'); await p.until('!!window.brain&&brain.step===1&&!brain.m.moving', 60000)
ok('동물: 재우고 놀고 춤추자고 말한다', await heard('춤도 춰 보자', 6000))
ok('동물: 재우기·놀아 주기가 반짝인다', await glow('재우기') && await glow('놀아 주기'))
await p.tap('[aria-label="놀아 주기"]'); await p.sleep(500)
ok('동물: 놀이 가운데 공놀이가 반짝인다', await glow('공놀이'))

// 살롱: 5단계 3일(crown·necklace·earrings)에서 오면 바로 꾸미기, 왕관·목걸이·귀걸이 단추가 반짝인다
await room('salon', 'L05D03')
await p.until(`!!document.querySelector('[aria-label="왕관"]')`, 30000); await p.sleep(1500)
ok('살롱: 왕관·목걸이·귀걸이가 반짝인다', await glow('왕관') && await glow('목걸이') && await glow('귀걸이') && !(await glow('드레스')))
const acc = []
for (const [k, en] of [['왕관', 'A crown!'], ['목걸이', 'A necklace!'], ['귀걸이', 'Earrings!']]) { await fresh(); await p.tap(`[aria-label="${k}"]`); acc.push(await heard(en, 3000)); await p.sleep(500) }
ok(`살롱: 누르면 A crown! A necklace! Earrings! (${marks(acc)})`, acc.every(Boolean)); await shot('salon')

// 그림방: 5단계 6일(purple·black·brown)에서 오면 바로 빈 종이, 세 색이 반짝인다
await room('art', 'L05D06')
await p.until("!!document.querySelector('.easel canvas')", 20000); await p.sleep(1500)
const lit = () => p.js("[...document.querySelectorAll('.dot.call')].map(d=>d.getAttribute('aria-label')).sort().join()")
ok('그림방: 보라·검은색·갈색이 반짝인다', (await lit()) === ['보라', '검은색', '갈색'].sort().join())
ok('그림방: 색 줄이 화면 안에 들어가거나, 넘치면 옆으로 넘길 수 있다', await p.js("[...document.querySelectorAll('.dots')].every(d=>d.scrollWidth<=d.clientWidth+1||['auto','scroll'].includes(getComputedStyle(d).overflowX))"))
const at = (x, y) => p.js(`(()=>{const b=document.querySelector('.easel canvas').getBoundingClientRect();return [b.left+b.width*${x},b.top+b.height*${y}]})()`)
const inks = []
for (const [k, en, y] of [['보라', 'Purple!', 0.3], ['검은색', 'Black!', 0.5], ['갈색', 'Brown!', 0.7]]) {
  await p.js(`document.querySelector('[aria-label="${k}"]').scrollIntoView({inline:'center',block:'nearest'})`); await p.sleep(300)
  await fresh(); await p.tap(`[aria-label="${k}"]`); inks.push(await heard(en, 3000))
  await p.path([await at(0.2, y), await at(0.45, y), await at(0.7, y)], 30); await p.sleep(400)
}
ok(`그림방: 누르면 Purple! Black! Brown! (${marks(inks)})`, inks.every(Boolean))
ok('그림방: 세 색으로 그리면 영어로 칭찬한다', await heard('Purple, Black, and Brown! Beautiful!', 6000)); await shot('art')

// 마을: 8단계 13일(good morning·good afternoon·good night)
await room('village', 'L08D13')
await p.until('!!window.who&&!!window.eye', 30000)
ok('마을: 영어로 인사해 보자고 말한다', await heard('영어로 인사해 봐', 8000))
await p.sleep(2500)
const said = []
for (const want of ['Good morning!', 'Good afternoon!', 'Good night!']) {
  let got = false
  for (let t = 0; t < 6 && !got; t++) { await fresh(); const q = await p.js('[who[0].m.p[0],who[0].m.p[2]]'); await p.tap(await p.where(q[0], 0.6, q[1])); got = await heard(want, 1500) }
  said.push(got); await p.sleep(1200)
}
ok(`마을: 같은 친구를 누를 때마다 Good morning! → Good afternoon! → Good night! (${marks(said)})`, said.every(Boolean)); await shot('village')
// 정원: 7단계 7일(plant·grow·pick). 처음 심고, 처음 다 자라고, 처음 딸 때 영어로 한 번씩
await p.js("game.getState().edit(s=>{s.garden=s.garden.map(()=>null)})")
await room('garden', 'L07D07'); await p.until('!!window.wet', 60000); await p.sleep(1500)
ok('정원: 심고 키우고 따 보자고 말한다', await heard('다 자라면 따 보자', 8000))
const bedAt = (i, y = 0.3) => p.where((i % 4 - 1.5) * 1.95, y, (i < 4 ? -0.5 : 0.5) * 1.95), bedG = () => p.js('game.getState().s.garden[3]?.g ?? -1')
await fresh(); await p.tap('[aria-label="당근 씨앗"]'); await p.tap(await bedAt(3))
ok('정원: 심으면 Plant a seed!', await heard('Plant a seed!', 3000))
await p.tap('[aria-label="물뿌리개"]'); await p.sleep(500); await fresh()
const T = (type, q) => p.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] })
for (let r = 0; r < 6 && (await bedG()) < 3; r++) { const q = await bedAt(3), g0 = await bedG(); await T('touchStart', q); for (let k = 0; k < 60 && (await bedG()) === g0; k++) { await T('touchMove', [q[0] + (k % 2) * 8, q[1]]); await p.sleep(90) } await T('touchEnd'); await p.sleep(400) }
ok('정원: 다 자라면 It grew! A carrot!', await heard('It grew! A carrot!', 3000))
await p.sleep(1500); await p.tap('[aria-label="물뿌리개"]'); await p.sleep(500); await fresh(); await p.tap(await bedAt(3, 0.4))
ok('정원: 따면 셋을 이어 말한다', await heard('Plant, grow, and pick!', 3000)); await shot('garden')

// 요리: 5단계 10일(star·heart·flower). 별·하트·꽃을 올리면 영어로
await room('cook', 'L05D10')
await p.until(`!!document.querySelector('[aria-label="내 마음대로 요리"]')`, 30000); await p.sleep(800)
ok('요리: 별·하트·꽃을 올려 보자고 말한다', await heard('별, 하트, 꽃을 올려 봐', 5000))
await p.tap('[aria-label="내 마음대로 요리"]'); await p.until("!!document.querySelector('.cookstage svg')", 20000); await p.sleep(1500)
const shapes = []
for (const [k, en] of [['별', 'A star!'], ['하트', 'A heart!'], ['꽃', 'So pretty!']]) {
  await p.js(`document.querySelector('.tray [aria-label="${k}"]').scrollIntoView({inline:'center',block:'nearest'})`); await p.sleep(500)
  await p.tap(`.tray [aria-label="${k}"]`); await p.sleep(300); await fresh(); await plate(shapes.length); shapes.push(await heard(en, 3000)); await p.sleep(600)
}
ok(`요리: 별·하트·꽃을 올리면 영어로, 셋째에 이어서 (${marks(shapes)})`, shapes.every(Boolean)); await shot('cook-shapes')

// 그림방: 5단계 12일(paint·draw·color). 크레용·붓·물감 통이 반짝이고 누르면 영어로
await room('art', 'L05D12')
await p.until("!!document.querySelector('.easel canvas')", 20000); await p.sleep(1500)
const lt = () => p.js("[...document.querySelectorAll('.tool.call')].map(d=>d.dataset.tool).sort().join()")
ok('그림방: 크레용·붓·물감 통이 반짝인다', (await lt()) === ['brush', 'bucket', 'crayon'].join())
const tools = []
for (const [k, en, y] of [['crayon', 'Draw!', 0.3], ['brush', 'Paint!', 0.6]]) { await fresh(); await p.tap(`[data-tool="${k}"]`); tools.push(await heard(en, 3000)); await p.path([await at(0.2, y), await at(0.45, y), await at(0.7, y)], 30); await p.sleep(400) }
await fresh(); await p.tap('[data-tool="bucket"]'); tools.push(await heard('Color!', 3000)); await p.tap(await at(0.5, 0.85)); await p.sleep(400)
ok(`그림방: 누르면 Draw! Paint! Color! (${marks(tools)})`, tools.every(Boolean))
ok('그림방: 셋으로 다 그리면 영어로 칭찬한다', await heard('Paint, draw, and color! Beautiful!', 6000)); await shot('art-tools')
ok('그림방: 쓴 도구는 반짝임이 꺼진다', (await lt()) === '')
await p.close()
