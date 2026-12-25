// 6단계 "내가 만드는 마을"(L06, 71~84일째)의 장면 놀이. 새 틀 없이 찾기(Find)·자리에 놓기(Place)·꾸미기(MyHome) 틀에 그림과 말만 바꿨다.
// 1·3·5·6일은 자리에 놓기(Place): 친구를 끌어 집·성·탑, 블록·다리·계단, 놀이터, 공원·정원·길로 데려간다.
// 2·7일은 문질러 하기(Rub): 벽·지붕·문, 풀·나무·나뭇잎 카드를 골라 빈 땅을 문지르면 차례로 생긴다.
// 차례는 어느 날이나 같다: 만나기 → 영어를 듣고 해 보기 → 문장 → 마음대로. 틀림·점수·시간 제한이 없다. 생김새는 look7.tsx.
import type { ReactNode } from 'react'
import type { SceneProps } from './kit'
import { Find, findN, type FindCfg } from './Days'
import { MyHome, Place, WHAT, placeN, type HomeCfg, type PlaceCfg } from './Days2'
import { Rub, type RubCfg } from './Days5'
import { LINK, MAP, NATURE, PARTS, PLAY, REACH, REVIEW1, REVIEW2, REVIEW3, SIZES, SPACE, TOWN, TURN, WHERE } from './look7'

type Line = [string, string]
const MEET6 = (ko: string, en: string): Line => [ko + ' 하나씩 눌러 봐.', en + ' Tap each one.']
const LISTEN: Line = ['잘 듣고, 마을에서 찾아 줘!', 'Listen, and find it in the village!'], THERE: Line = ['마을에 무엇이 있을까? 맞는 것을 눌러 줘!', 'What is there in the village? Tap the right one.']
const SHELF: Line = ['장난감 선반에서 찾기 놀이를 하자! 잘 듣고 찾아 줘.', "Let's play find-it on the toy shelf! Listen and find."]
const WAY: Record<string, string> = { left: 'Turn left.', right: 'Turn right.', straight: 'Go straight.' }
const DOG_AT: Record<string, string> = { beside: 'The dog is beside the tree.', behind: 'The dog is behind the tree.', between: 'The dog is between the trees.' }
const FIND: Record<string, FindCfg> = {
  L06D04: { look: REVIEW1, meet: false, asks: 5, say: { ask: SHELF } },
  L06D08: { look: REVIEW2, meet: false, asks: 5, say: { ask: SHELF } },
  L06D11: { look: REVIEW3, meet: false, asks: 5, line: { ...WAY, beside: 'Beside!', behind: 'Behind!', between: 'Between!' }, say: { ask: SHELF } },
  L06D13: { look: SIZES, meet: true, tray: true, line: { tall: 'A tall tower.', wide: 'A wide road.', narrow: 'A narrow road.' }, asks: ['wide', 'narrow', 'tall'], sentence: { s: 'A tall tower.', w: 'tall' }, say: { meet: MEET6('크기가 서로 달라!', 'They are different sizes!'), ask: LISTEN, sent: WHAT } },
}
const RUB: Record<string, RubCfg> = {
  L06D07: { look: NATURE, words: ['grass', 'tree', 'leaf'], asks: ['grass', 'tree', 'leaf'], line: { grass: 'The grass is green.', tree: 'There is a tree.', leaf: 'A leaf falls down.' }, sentence: { s: 'There is a tree.', w: 'tree' }, say: { ask: ['빈 땅을 초록으로 꾸며 보자! 들리는 것을 고른 다음, 땅을 쓱쓱 문질러 봐.', "Let's make the ground green! Pick the one you hear, then rub the ground."], free: ['다 했어! 마음대로 골라서 문질러 봐. 다 놀면 초록 단추를 눌러.', 'All done! Pick and rub as you like. Tap the green button when you finish.'] } },
  L06D02: { look: PARTS, words: ['wall', 'roof', 'gate'], asks: ['wall', 'roof', 'gate'], line: { wall: 'Build the wall.', roof: 'Put on the roof.', gate: 'Open the gate.' }, sentence: { s: 'Open the gate.', w: 'gate' }, say: { ask: ['집을 지어 보자! 들리는 것을 고른 다음, 빈 땅을 쓱쓱 문질러 봐.', "Let's build a house! Pick the one you hear, then rub the empty ground."], free: ['다 했어! 마음대로 골라서 문질러 봐. 다 놀면 초록 단추를 눌러.', 'All done! Pick and rub as you like. Tap the green button when you finish.'] } },
}
const PLACE: Record<string, PlaceCfg> = {
  L06D03: { look: LINK, words: ['block', 'bridge', 'stairs'], asks: ['bridge', 'stairs', 'block'], line: { block: 'Stand on the block.', bridge: 'Cross the bridge.', stairs: 'Go up the stairs.' }, sentence: { s: 'I see a bridge.', w: 'bridge' }, say: { ask: ['친구를 끌어서, 들리는 대로 움직여 줘!', 'Drag your friend and do what you hear!'], sent: ['무엇이 보일까? 맞는 말을 눌러 줘!', 'What do you see? Tap the right word.'] } },
  L06D01: { look: TOWN, words: ['house', 'castle', 'tower'], asks: ['castle', 'tower', 'house'], line: { house: "Let's go to the house.", castle: "Let's go to the castle.", tower: "Let's go to the tower." }, sentence: { s: 'There is a castle.', w: 'castle' }, say: { ask: ['친구를 끌어서, 들리는 곳으로 데려가 줘!', 'Drag your friend to the place you hear!'], sent: THERE } },
  L06D06: { look: SPACE, words: ['park', 'garden', 'path'], asks: ['garden', 'path', 'park'], line: { park: "Let's go to the park.", garden: "Let's go to the garden.", path: "Let's walk on the path." }, sentence: { s: 'Walk in the park.', w: 'park' }, say: { ask: ['친구를 끌어서, 들리는 곳으로 데려가 줘!', 'Drag your friend to the place you hear!'], sent: ['어디를 걸을까? 맞는 말을 눌러 줘!', 'Where do we walk? Tap the right word.'] } },
  L06D05: { look: PLAY, words: ['slide', 'playground', 'swing'], asks: ['slide', 'swing', 'playground'], line: { slide: "Let's go down the slide.", swing: "Let's go on the swing.", playground: "Let's play at the playground." }, sentence: { s: 'There is a swing.', w: 'swing' }, say: { ask: ['친구를 끌어서, 들리는 곳으로 데려가 줘!', 'Drag your friend to the place you hear!'], sent: THERE } },
  L06D09: { look: TURN, words: ['left', 'right', 'straight'], asks: ['right', 'straight', 'left'], line: WAY, sentence: { s: 'Turn left.', w: 'left' }, say: { ask: ['강아지를 끌어서, 들리는 쪽으로 보내 줘!', 'Drag the dog the way you hear!'], sent: ['어느 쪽으로 갈까? 맞는 말을 눌러 줘!', 'Which way do we go? Tap the right word.'] } },
  L06D10: { look: WHERE, words: ['beside', 'behind', 'between'], asks: ['behind', 'between', 'beside'], line: DOG_AT, sentence: { s: 'The dog is beside the tree.', w: 'beside' }, say: { ask: ['강아지를 끌어서, 들리는 자리에 놓아 줘!', 'Drag the dog, and put it where you hear!'], sent: ['강아지가 어디 있을까? 맞는 말을 눌러 줘!', 'Where is the dog? Tap the right word.'] } },
  L06D12: { look: REACH, words: ['near', 'far', 'over'], asks: ['over', 'far', 'near'], line: { near: 'The bird is near the house.', far: 'The bird is far from the house.', over: 'The bird is over the house.' }, sentence: { s: 'The house is near the tree.', w: 'near' }, say: { ask: ['새를 끌어서, 들리는 자리로 보내 줘!', 'Drag the bird to where you hear!'], sent: ['집은 나무에서 어디쯤 있을까? 맞는 말을 눌러 줘!', 'Where is the house? Tap the right word.'] } },
}
const IS: Record<string, string> = { castle: 'There is a castle.', house: 'There is a house.', tower: 'There is a tower.', bridge: 'There is a bridge.', slide: 'There is a slide.', tree: 'There is a tree.' }
const TOWNMAP: HomeCfg = { look: MAP, line: (w) => IS[w], say: [['내 마을을 만들자! 아래 그림을 눌러서 풀밭에 세워 봐.', "Let's build your village! Tap the pictures below to put them on the grass."], ['멋진 마을이야! 끌어서 옮겨 봐. 다 놀면 초록 단추를 눌러.', 'What a lovely village! Drag things to move them. Tap the green button when you finish.']] }
const scene = (n: number, cls: string, C: (p: SceneProps) => ReactNode) => ({ n, cls, C })
/** 6단계의 장면들 (Mission.tsx 의 SCENES 에 더해진다) */
export const MORE6: Record<string, { n: number; cls: string; C: (p: SceneProps) => ReactNode }> = {
  ...Object.fromEntries(Object.entries(FIND).map(([d, cfg]) => [d, scene(findN(cfg), cfg.look.cls, (p) => <Find {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(RUB).map(([d, cfg]) => [d, scene(6, 'room', (p) => <Rub {...p} cfg={cfg} />)])),
  ...Object.fromEntries(Object.entries(PLACE).map(([d, cfg]) => [d, scene(placeN(cfg), 'room', (p) => <Place {...p} cfg={cfg} />)])),
  L06D14: scene(2, 'room', (p) => <MyHome {...p} cfg={TOWNMAP} />),
}
