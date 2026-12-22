# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# 윈디팝(WINDYPOP) 작업 규칙

6살 아이가 혼자 노는 놀이입니다. 서비스 이름은 **윈디팝(WINDYPOP)** 이다 (예전 가칭 LITTLE WONDER HOUSE). 기기 안 저장 이름 `lwh`(IndexedDB, 내보낸 파일의 `app`, 오프라인 캐시)는 예전 저장을 열려고 그대로 둔다. 바꾸지 않는다. 원더빌리지(wonder-village)와는 **별개 프로젝트**입니다.

## 꼭 지킬 것
1. **실패가 없다.** 틀림·점수·시간 제한·게임 오버·꾸중하는 말과 소리를 넣지 않는다. 얼굴이나 옷을 평가하지 않는다.
2. **글을 몰라도 된다.** 아이 화면은 그림과 음성(`core/voice.ts`)으로 안내한다. 글자만 있는 버튼을 만들지 않는다.
3. **만든 것은 저절로 저장된다.** "저장하시겠습니까?"를 묻지 않는다. 지우기는 길게 눌러야 하고, 지운 것은 보호자 방에서 되살릴 수 있다.
4. **자주 안 와도 벌이 없다.** 출석, 뽑기, 무작위 보상, 동물이 아프거나 죽는 일은 없다.
5. 외부 링크·결제·개인정보 입력은 아이 화면에 두지 않는다. 그림·사진·기록은 기기 안에만 둔다.
6. 누르는 곳은 짧은 쪽이 56px 이상. 모양은 둥글고 부드럽게, 검은 테두리 없이.
7. 손가락 동작(문지르기·돌리기·끌기)이 놀이다. 버튼 하나로 끝내지 않는다.

## 일하는 방식
- 작업하면 `docs/progress.md`에 한국어로 남긴다. 확인하지 못한 것은 못 했다고 쓴다.
- 화면 버튼은 **진짜 터치 입력**(CDP `Input.dispatchTouchEvent`)으로 확인한다. `element.click()`은 가려진 버튼도 눌러 버려 확인이 되지 않는다.
- 저장 형식(`core/store.ts`의 `Save`)을 바꾸면 `VERSION`을 올리고 `migrate`에 옮기는 코드를 넣는다. 아이가 만든 것을 잃으면 안 된다.
- 새 소리·모델·그림은 `docs/소스와라이선스.md`에 출처와 라이선스를 먼저 적는다.
- 원격 저장소 만들기·푸시·배포는 사용자가 말할 때만 한다.
- 코드 주석과 시험 메시지는 쉬운 한국어로 쓴다 (지금 코드가 그렇다).

## 명령
```bash
npm run dev       # http://localhost:5190 (tools/test-*.mjs 는 이 주소를 연다)
npm run build     # tsc --noEmit + vite build → dist/ (린트·단위 시험은 따로 없다. 타입 검사가 곧 검사)
npm run preview   # 5191
```
화면 시험은 dev 서버를 켠 채 하나씩 돌린다. 창 없는 Edge(`EDGE` 환경 변수로 경로 바꿈)를 띄워 진짜 터치로 놀고 ✓/✗를 찍는다.
```bash
node tools/test-salon.mjs <사진 폴더> [폭 높이]   # 예: 1180 820
node tools/test-english.mjs <사진 폴더> [폭 높이]  # 영어 모험 첫날·그림책
node tools/test-save.mjs                           # npm run build 뒤에. 첫 판 저장이 열리는지, 오프라인으로 열리는지
node tools/gallery.mjs <폴더> [hair dress sep acc icon]   # dev 전용 #gallery 화면 사진
```
새 시험은 `tools/cdp.mjs`의 `open()`을 쓴다: `p.tap(선택자|[x,y])`는 그 자리 맨 위 요소가 맞는지 보고 터치한다. `p.js()`, `p.until()`, `p.shot()`. 개발 모드에서는 `window.game`(zustand 상태)으로 방을 옮기고 저장을 읽는다 (`game.getState().go('fashion')`, `game.getState().s`).
화면 크기는 아이패드를 먼저 본다 (1180×820, 820×1180, 1024×768, 1366×1024). 휴대폰은 가로로만 논다(844×390). 세로(412×860)로 열면 `core/Turn.tsx`의 '돌려 줘' 그림이 화면을 덮으니 시험은 가로 크기로 돌린다.

## 구조
- Vite 5 · React 18 · TS(strict, 안 쓰는 변수 금지) · Zustand · R3F 8/drei 9. 인형·요리·살롱은 SVG, 집·블록·동물은 Three.js.
- `src/App.tsx`: 라우터가 없다. 상태의 `room` 값으로 방 컴포넌트를 `lazy`로 연다. 새 방은 `ROOMS`와 `Save`/`room` 타입에 넣는다. 방이 터지면 `Net`이 집으로 돌려보낸다.
- `src/core/`: 공용. `store.ts`(하나뿐인 zustand 상태, `s`가 `Save`; 바뀌면 0.6초 뒤 IndexedDB `lwh`에 저장, 하루 하나씩 지난 판 7개, 지운 것은 `trash`에 30일), `db.ts`(IndexedDB; 사진·그림 겹·목소리 WAV는 따로 둔다), `types.ts`(`Save` 꼴), `voice.ts`(`say(ko, en?)` 안내 음성), `sfx.ts`/`audio.ts`(WebAudio), `ui.tsx`(`Btn`, 길게 누르는 `HoldBtn`, `RoomBar`, `DragCard`, 아이콘), `kit.tsx`/`still.tsx`(3D 부품; 안 움직이는 살림은 `still`이 한 덩어리로 합쳐 그린다), `stickers.tsx`(정해진 일에 주는 스티커, 무작위 없음).
- `src/doll/`의 인형은 SVG로 그린 뒤 그림으로 구워 3D 방 안에 종이 인형으로 세운다 (`paper.ts`). 아이가 칠한 것이 어느 방에서든 그대로 나온다.
- 동물: `pets/PetModel.tsx`의 `PetModel`이 모든 방의 입구다. `KINDS`에 `glb`가 있는 친구(쿠키·솜이·단풍·모카·밤이·몽이·별이)는 `GlbPet.tsx`의 `MODELS`가 받아 온 모델(`public/pets/*.glb`, `tools/pets-glb.mjs`로 줄여 만든다; 모델에 없는 자세는 뼈를 굽혀 만든다)로, 나머지는 둥근 조각으로 그린다. 둘 다 같은 `Act`(자세·쓰다듬기·고개·꼬리·폴짝·구르기)를 따르고, 마음은 `pets/brain.ts`. 받아 온 모델의 표정은 코드가 정하며 죽은 눈·슬픈 입은 쓰지 않는다.
- 영어 모험(`src/english/`): 하루에 낱말 셋을 그림과 소리로 만나는 방. `curriculum.json`(10단계 초안) 가운데 `pics.tsx`에 그림이 다 있는 단계만 열린다(지금 1단계). 배울 영어는 `voice.ts`의 `sayEn`으로 들려준다. 틀림·잠긴 날·출석이 없다. 설명은 `docs/영어모험.md`.
- 빌드 때 `vite.config.ts`의 `offline` 플러그인이 `tools/sw.js`로 `dist/sw.js`(오프라인 일꾼)를 만든다. `public/salon/`의 그림도 모두 담긴다.

## 드레스 살롱 그림 흐름 (`src/salon/`)
- 원본 그림판 `assets-src/salon*` → `python tools/salon-cut.py` → `python tools/salon-fit.py`(1000×1300 틀) → `public/salon/*.webp` + `src/salon/fit.json`. 순서는 `salon-fit.py` 맨 위 주석에.
- `python tools/salon-face.py`: 손님마다 머리 자리(`fit.json`의 `gt01`·`gs01`…), 턱선 덮개 `mt/ms NN.webp`, 귀 `qt/qs NN.webp`을 다시 만든다. 머리마다 손본 `xNN.png`(더 지움)/`kNN.png`(되살림)는 없을 때만 빈 것으로 만든다.
- `tools/hair.html`(dev 서버에서 열기): 보호자가 머리를 끌고 키우고 붓으로 고친다. dev 전용 `/__hairfix`·`/__haircut`(vite.config.ts)이 `src/salon/hairfix.json`과 `public/salon/xNN·kNN.png`를 바로 고쳐 쓴다.

## 문서
`docs/기획.md`(무엇을 왜), `docs/개발계획.md`(구조·저장·순서), `docs/소스와라이선스.md`, `docs/progress.md`(작업 기록, 확인한 것·못 한 것).
