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
- 원격 저장소 만들기·푸시·배포는 사용자가 말할 때만 한다. `main`에 푸시하면 `.github/workflows/pages.yml`이 빌드해서 바로 GitHub Pages(아이가 노는 주소)로 내보내니, 푸시가 곧 배포다.
- 코드 주석과 시험 메시지는 쉬운 한국어로 쓴다 (지금 코드가 그렇다).

## 명령
```bash
npm run dev       # http://localhost:5190 (tools/test-*.mjs 는 이 주소를 연다)
npm run build     # tsc --noEmit + vite build → dist/ (린트·단위 시험은 따로 없다. 타입 검사가 곧 검사)
npm run preview   # 5191
npm run build:store  # 스토어·앱에 낼 빌드: 권리가 분명하지 않은 색칠 도안을 뺀다 (core/native.ts 의 STORE). dev 에서는 주소에 ?store=1
```
화면 시험은 dev 서버를 켠 채 하나씩 돌린다. 창 없는 Edge(`EDGE` 환경 변수로 경로 바꿈)를 띄워 진짜 터치로 놀고 ✓/✗를 찍는다.

**PC 가 느려지지 않게** (보호자 요청, 2026-12-23. 이 PC 에서 Claude 여럿이 함께 일한다):
- 화면 시험(`tools/cdp.mjs`)은 저절로 CPU 한도 안에서 돈다: 코어 4개까지(`CORES`로 바꿈), 보통보다 낮은 차례, 그림은 그래픽카드로(`SOFT=1`이면 예전처럼 CPU 로), PC 전체에서 한 번에 하나(다른 시험이 돌면 기다린다). 이 장치를 끄거나 돌아가지 않는다.
- 빌드와 타입 검사는 `node tools/calm.mjs npm run build`, `node tools/calm.mjs npx tsc --noEmit`처럼 앞에 `calm.mjs`를 붙여 같은 한도로 돌린다.
- 시험은 고친 곳만 돌린다 (날 번호·방을 골라서). 모든 날·모든 크기를 다 돌리는 것은 올리기 전에 한 번만 한다. dev 서버를 하나 더 띄우지 않는다.
```bash
node tools/test-salon.mjs <사진 폴더> [폭 높이]   # 예: 1180 820
node tools/test-english.mjs <사진 폴더> [폭 높이]  # 영어 모험 지도·이어 하기·그림책·낱말 카드
node tools/test-english-scene.mjs <사진 폴더> [폭 높이]  # 영어 모험 장면 놀이 (1·3·12일)
node tools/test-english-days.mjs <사진 폴더> [폭 높이] [날: 2,6,13]  # 영어 모험 나머지 날의 장면 놀이
node tools/test-english-help.mjs <사진 폴더> [폭 높이]  # 영어 모험: 가만히 있을 때의 도움을 기다려 본다 (1분쯤)
node tools/test-english-l2.mjs <사진 폴더> [폭 높이] [날: 2,7,9]  # 영어 모험 2단계 14일 (다 돌리면 15분쯤)
node tools/test-english-l3.mjs <사진 폴더> [폭 높이] [날: 2,9,12]  # 영어 모험 3단계 14일
node tools/test-english-l4.mjs <사진 폴더> [폭 높이] [날: 2,9,13]  # 영어 모험 4단계 14일
node tools/test-english-l5.mjs <사진 폴더> [폭 높이] [날: 3,6,12]  # 영어 모험 5단계 14일
node tools/test-english-l6.mjs <사진 폴더> [폭 높이] [날: 2,9,12]  # 영어 모험 6단계 14일
node tools/test-english-l7.mjs <사진 폴더> [폭 높이] [날: 2,9,14]  # 영어 모험 7단계 14일
node tools/test-english-l8.mjs <사진 폴더> [폭 높이] [날: 2,9,14]  # 영어 모험 8단계 14일
node tools/test-english-l9.mjs <사진 폴더> [폭 높이] [날: 2,9,14]  # 영어 모험 9단계 14일
node tools/test-english-l10.mjs <사진 폴더> [폭 높이] [날: 2,9,14]  # 영어 모험 10단계 14일
node tools/test-english-known.mjs <사진 폴더> [폭 높이]  # 영어 모험 복습 날: 아는 낱말이 0·1·5개일 때 묻는 차례
node tools/test-english-photo.mjs <사진 폴더> [폭 높이]  # 영어 모험: 공연 사진이 사진첩에 남고 열리고 지워지는지
node tools/test-english-abc.mjs <사진 폴더> [폭 높이]    # 영어 모험 글자 놀이: 글자 칠하기·낱말 만들기·문장 만들기
node tools/test-english-visit.mjs <사진 폴더> [폭 높이]  # '놀러 가기'로 동물 방(공놀이·재주)·정원(낱말 그림)에 갔을 때
node tools/test-english-visit2.mjs <사진 폴더> [폭 높이] # '놀러 가기' 둘째 묶음: 정원 덤불·집 가방·살롱 화장 색·요리 세기
node tools/test-english-visit3.mjs <사진 폴더> [폭 높이] # '놀러 가기' 셋째 묶음(2~8단계): 블록 아홉·요리 과일과 간식·동물 돌보기·살롱 장신구·그림 색·마을 인사 (MAP=1 지도에서 '놀러 가기' 누르기만, PIECE=1 블록 낱말 날만, WEAR=1 인형 옷 날만, PARTY=1 그림 7일·잔치 날만, MEET=1 동물 방 4단계 1일·7단계 10일만)
node tools/test-english-home.mjs <사진 폴더> [폭 높이]   # 집 앞마당 글자 블록을 눌러 영어 모험에 들어가기
node tools/test-english-hunt.mjs <사진 폴더> [폭 높이]   # 영어 놀이터의 '듣고 찾아 피크닉': 듣고 찾기·두 번이면 반짝임·다른 모양으로 다시 찾기
node tools/test-english-brush.mjs <사진 폴더> [폭 높이]  # 영어 놀이터의 '말하는 마법 붓': 들은 색 고르기·문지르기·톡톡·물감 끌기·마음대로·사진 찍기
node tools/test-english-theater.mjs <사진 폴더> [폭 높이] # 영어 놀이터의 '작은 극장': 카드로 문장 빈자리 채우기(누르기·끌기), 넷째는 말 틀 고르기, 무대에 나오기
node tools/test-pet-wish.mjs <사진 폴더> [폭 높이]        # 동물 방 '하루의 펫 친구': 가만히 있으면 바라는 것(물·놀이·잠·밥)을 보이고 맞게 해 주기 (4분쯤)
node tools/test-blocks-pet.mjs <사진 폴더> [폭 높이]      # 블록 따라 짓기 '동물 친구 집': 차례로 지으면 친구가 문으로 들어가 침대에서 잔다
node tools/test-pet-show.mjs <사진 폴더> [폭 높이]        # 동물 방 재주 부리기의 '작은 공연': 칸 셋 채우기·빼기·짠 차례대로 공연·저장
node tools/test-pet-bath.mjs <사진 폴더> [폭 높이]        # 동물 방 목욕: 흙 자국 문지르기, 톡톡 누르기만으로 거품·헹구기·수건
node tools/test-blocks-wind.mjs <사진 폴더> [폭 높이]     # 블록 '바람 불기': 높고 가는 탑은 많이 흔들림(안 넘어짐)·센 바람·바람개비
node tools/test-blocks-river.mjs <사진 폴더> [폭 높이]    # 블록 이어 짓기 '개울 건너기': 다리 없으면 물가에서 멈춤, 짧은 판은 모자람, 알맞은 판·다리 놓으면 건너편 꽃까지
node tools/test-blocks-town.mjs <사진 폴더> [폭 높이]     # 블록 이어 짓기 '마을 길 잇기': 길 돌 위로만 걷기, 끊긴 데서 멈춤, 꽃밭 다음 분수
node tools/test-blocks-window.mjs <사진 폴더> [폭 높이]   # 블록 따라 짓기 '창문 수수께끼': 모양 맞추기·돌리기·햇빛, 마음대로 유리 색
node tools/test-pet-rest.mjs <사진 폴더> [폭 높이]        # 동물 방 휴식집 꾸미기의 '둘러보기': 놓은 살림을 차례로 쓰고 침대로
node tools/test-pet-tracks.mjs <사진 폴더> [폭 높이]      # 동물 방 '발자국 따라가기': 발자국 차례로 누르기·발자국 카드 고르기·덤불에서 나오기
node tools/test-pet-mind.mjs <사진 폴더> [폭 높이]        # 동물 방 '마음 읽기': 놀람·속상함·쑥스러움 장면, 도와줄 방법 고르기·쓰다듬기(문지르기)·마음 그림책 사진
node tools/test-home-spaces.mjs <사진 폴더> [폭 높이]     # 집의 놀이 묶음(v2): 방을 누르면 놀이 그림 카드, 카드로 바로 들어가기(entry), '집으로'로 닫기
node tools/test-garden-pots.mjs <사진 폴더> [폭 높이]     # 정원 '두 화분'(v2 D03): 끌어 심기·졸졸 물·구름 그늘·예상 별·시계로 견주기·받침 물·둘 다 꽃 (3분쯤)
node tools/test-garden-field.mjs <사진 폴더> [폭 높이]    # 정원 '관찰 도감'(v2 D06): 돋보기 끌어 머물기·사진으로 도감에·같은 점 다른 점·낮저녁·다시 열어도 남음
node tools/test-picnic.mjs <사진 폴더> [폭 높이]          # 이야기 마을 '고양이 피크닉'(v2 F01 자유 판): 사과 담기·공놀이·돗자리와 손님 고르기·사과를 손님에게
node tools/test-blocks-run.mjs <사진 폴더> [폭 높이]      # 블록 공작소 '공 굴리기 코스'(v2 B06): 길 조각 끌어 놓기·빈 길에서 멈춤·오르막에서 도로 내려옴·빠르게 도착·새 코스
node tools/test-blocks-look.mjs <사진 폴더> [폭 높이]     # 블록 따라 짓기 '그림 보고 짓기': 앞·옆 그림 카드만 보고 짓기, 맞은 조각이 카드에서 진해짐, 색은 달라도 됨
node tools/test-english-author.mjs <사진 폴더> [폭 높이]  # 영어 놀이터 '그림책 작가': 주인공·세 장·배경·물건·문장 고르기·장 더하기·끌어 차례 바꾸기·읽기·책꽂이·치우기
node tools/test-english-shop.mjs <사진 폴더> [폭 높이]    # 영어 놀이터 '영어로 주문하기': 세어 담고 종·손님 되어 주문·Thank you·마음대로
node tools/test-english-story.mjs <사진 폴더> [폭 높이]   # 영어 놀이터 '이야기 속 영어 문': 문·공 찾기·표지판·끝 두 가지·내 말 카드
node tools/test-pet-house.mjs <사진 폴더> [폭 높이]       # 동물 방 '내가 지어 준 집' 단추로 그 집에 들어가기, 문 없는 집은 친구가 집 앞에서 기다림
node tools/test-float.mjs <사진 폴더> [폭 높이]        # 놀이 마을 자연 탐험 '뜰까 가라앉을까': 톡·끌어 넣기, 뜬 것은 위·가라앉은 것은 바닥, 생각 고르기(안 골라도 됨), 꾹 누르기·꺼내기
node tools/test-magnet.mjs <사진 폴더> [폭 높이]       # 놀이 마을 자연 탐험 '자석 놀이': 자석 끌기·물건 톡, 쇠만 붙어 따라다님, 붙은 것 톡 하면 떨어짐
node tools/test-scale.mjs <사진 폴더> [폭 높이]        # 놀이 마을 자연 탐험 '저울 놀이': 올리기(톡·끌기), 무거운 쪽이 내려감, 같으면 나란함, 접시 넷까지, 톡 하면 내려놓기
node tools/test-train.mjs <사진 폴더> [폭 높이]        # 생각 놀이터 '꼬마 기차역': 표와 같은 칸에 태우기(끌기·톡톡), 다른 칸이면 기다림, 다섯 판을 끝까지
node tools/test-tips.mjs <사진 폴더> [폭 높이]   # 보호자 방 "함께 놀이" 30가지 (문 뒤에만, 셋씩, 한 바퀴)
node tools/test-lang.mjs <사진 폴더> [폭 높이]            # 안내하는 말이 기기 언어를 따르는지 (영어 기기·한국어 기기, 보호자 방에서 고른 말은 그대로, 판 21 저장 옮기기)
node tools/test-save.mjs                           # npm run build 뒤에. 첫 판 저장이 열리는지, 오프라인으로 열리는지 (dev 서버 없이 5197에서 스스로 연다)
node tools/audit-en.mjs [폴더 이름…]                # 영어를 함께 주지 않은 say('…') 가운데 영어가 안 되는 말 (dev 서버를 켠 채)
node tools/audit.mjs <폴더> [폭 높이]               # 모든 방: 56px보다 작은 곳, 이름표(aria-label) 없는 곳, 글자만 있는 곳
node tools/weight.mjs                              # 3D 방의 그리기 무게 (부르기 400, 삼각형 40만 아래가 목표)
node tools/gallery.mjs <폴더> [hair dress sep acc icon]   # dev 전용 #gallery 화면 사진
node tools/pics-sheet.mjs <폴더> <낱말,낱말…>     # 영어 낱말 그림을 한 장에 늘어놓고 찍는다 (직접 그린 그림 `english/pics2.tsx` 를 볼 때)
```
방마다 `tools/test-<방>.mjs`가 있다 (art·blocks·follow·cook·fashion·makeup·garden·home·kid·pets·tricks·deco·name·rest·dash). 쓰는 법은 모두 `<사진 폴더> [폭 높이]`이고 파일 첫 줄에 적혀 있다. 폭·높이를 안 주면 파일마다 844×390이거나 1180×820이다. `test-pets`·`test-tricks`는 `PET` 환경 변수로 동물을 고른다. 사진 폴더는 저장소 밖(임시 폴더)으로 준다. `.`을 주면 사진이 저장소 맨 위에 쌓인다.
새 시험은 `tools/cdp.mjs`의 `open()`을 쓴다: `p.tap(선택자|[x,y])`는 그 자리 맨 위 요소가 맞는지 보고 터치한다. `p.drag()`, `p.where(x,y,z)`(3D 자리 → 화면 자리), `p.js()`, `p.until()`, `p.shot()`. 개발 모드에서는 `window.game`(zustand 상태)으로 방을 옮기고 저장을 읽는다 (`game.getState().go('fashion')`, `game.getState().s`, `game.getState().edit(s=>{…})`). 3D 방은 시험이 기다릴 수 있게 `window.brain`(동물)·`window.kid`(마을 아이) 같은 값을 dev에서만 내놓는다.
**가로로만 논다** (보호자 결정, 2026-12-22): 아이패드 가로(1180×820, 1024×768, 1366×1024)를 먼저 보고, 휴대폰도 가로(844×390)다. 세로 화면(태블릿 820×1180, 휴대폰)은 맞추지 않는다. 새 화면을 세로에 맞추느라 시간을 쓰지 않는다. 세로(412×860)로 열면 `core/Turn.tsx`의 '돌려 줘' 그림이 화면을 덮으니 시험은 가로 크기로 돌린다.

## 구조
- Vite 5 · React 18 · TS(strict, 안 쓰는 변수 금지) · Zustand · R3F 8/drei 9. 인형·요리·살롱은 SVG, 집·블록·동물은 Three.js.
- `src/App.tsx`: 라우터가 없다. 상태의 `room` 값으로 방 컴포넌트를 `lazy`로 연다. 새 방은 `ROOMS`와 `Save`/`room` 타입에 넣는다. 방이 터지면 `Net`이 집으로 돌려보낸다. 집에서 꾸미기방을 누르면 `fashion`이 아니라 `salon`이 열린다.
- 집의 놀이 묶음(v2, `home/Spaces.tsx`): 꾸미기·블록·부엌·동물·잔치 방을 누르면 그 공간의 놀이 카드가 뜬다. 카드는 `goTo(방, entry)`로 연다. 방은 `useState(peekEntry)`로 읽고 `useEffect`에서 `takeEntry()`로 비운다 (그릴 때 비우면 버려지는 판이 먼저 비워 버린다). 모르는 값이면 평소처럼 연다.
- `src/core/`: 공용. `store.ts`(하나뿐인 zustand 상태, `s`가 `Save`; 바뀌면 0.6초 뒤 IndexedDB `lwh`에 저장, 하루 하나씩 지난 판 7개, 지운 것은 `trash`에 30일), `db.ts`(IndexedDB; 사진·그림 겹·목소리 WAV는 따로 둔다), `types.ts`(`Save` 꼴), `voice.ts`(`say(ko, en?)` 안내 음성), `sfx.ts`/`audio.ts`(WebAudio), `ui.tsx`(`Btn`, 길게 누르는 `HoldBtn`, `RoomBar`, `DragCard`, 아이콘), `kit.tsx`/`still.tsx`(3D 부품; 안 움직이는 살림은 `still`이 한 덩어리로 합쳐 그린다), `stickers.tsx`(정해진 일에 주는 스티커, 무작위 없음).
- `src/doll/`의 인형은 SVG로 그린 뒤 그림으로 구워 3D 방 안에 종이 인형으로 세운다 (`paper.ts`). 아이가 칠한 것이 어느 방에서든 그대로 나온다.
- 동물: `pets/PetModel.tsx`의 `PetModel`이 모든 방의 입구다. `KINDS`에 `glb`가 있는 친구(쿠키·솜이·단풍·모카·밤이·몽이·별이)는 `GlbPet.tsx`의 `MODELS`가 받아 온 모델(토끼 모카·밤이·몽이는 윈디팝 새 모델)(`public/pets/*.glb`, `tools/pets-glb.mjs`로 줄여 만든다; 모델에 없는 자세는 뼈를 굽혀 만든다)로, 나머지는 둥근 조각으로 그린다. 둘 다 같은 `Act`(자세·쓰다듬기·고개·꼬리·폴짝·구르기)를 따르고, 마음은 `pets/brain.ts`. 받아 온 모델의 표정은 코드가 정하며 죽은 눈·슬픈 입은 쓰지 않는다.
- 영어 모험(`src/english/`): 하루에 낱말 셋을 그림과 소리로 만나는 방. `curriculum.json`(10단계 초안) 가운데 `pics.tsx`에 그림이 다 있는 단계만 열린다(지금 1~10단계 모두. 2단계는 `Days2.tsx`·`look3.tsx`, 3단계는 `Days3.tsx`·`look4.tsx`, 4단계는 `Days4.tsx`·`look5.tsx`, 5단계는 `Days5.tsx`·`look6.tsx`, 6단계는 `Days6.tsx`·`look7.tsx`, 7단계는 `Days7.tsx`·`look8.tsx`, 8단계는 `Days8.tsx`·`look9.tsx`, 9단계는 `Days9.tsx`·`look10.tsx`, 10단계는 `Days10.tsx`·`look11.tsx`. 아직 없는 그림은 낱말을 적은 동그라미(`pics.tsx`의 `ph`)로 나오고, `scene/l2-*.webp`·`word/낱말.webp`를 넣으면 저절로 바뀐다). 배울 영어는 `voice.ts`의 `sayEn`으로 들려준다. 틀림·잠긴 날·출석이 없다. `Mission.tsx`의 `SCENES`에 있는 날(1·3·12일)은 낱말 카드 대신 장면 놀이(`kit.tsx`의 `Thing`, 12일은 `Show.tsx`의 3D 동물)로 논다. 여러 날이 같이 쓰는 틀: 찾기 `Find`(Days.tsx), 자리에 놓기 `Place`(Days2.tsx), 문질러 하기 `Rub`(Days5.tsx), 순서 맞추기 `Order`(Order.tsx). 설명은 `docs/영어모험.md`. 영어 녹음은 `node tools/voice-pack.mjs <만든 폴더>`가 `public/voice/en`에 담고, 직접 그리기 어려운 낱말 그림은 `node tools/english-pics.mjs`가 Twemoji에서 `src/english/emoji/`로 받는다.
- 빌드 때 `vite.config.ts`의 `offline` 플러그인이 `tools/sw.js`로 `dist/sw.js`(오프라인 일꾼)를 만든다. `public/salon/`의 그림도 모두 담긴다.

## 드레스 살롱 그림 흐름 (`src/salon/`)
- 원본 그림판 `assets-src/salon*` → `python tools/salon-cut.py` → `python tools/salon-fit.py`(1000×1300 틀) → `public/salon/*.webp` + `src/salon/fit.json`. 순서는 `salon-fit.py` 맨 위 주석에.
- `python tools/salon-face.py`: 손님마다 머리 자리(`fit.json`의 `gt01`·`gs01`…), 턱선 덮개 `mt/ms NN.webp`, 귀 `qt/qs NN.webp`을 다시 만든다. 머리마다 손본 `xNN.png`(더 지움)/`kNN.png`(되살림)는 없을 때만 빈 것으로 만든다.
- `tools/hair.html`(dev 서버에서 열기): 보호자가 머리를 끌고 키우고 붓으로 고친다. dev 전용 `/__hairfix`·`/__haircut`(vite.config.ts)이 `src/salon/hairfix.json`과 `public/salon/xNN·kNN.png`를 바로 고쳐 쓴다. 옷·장신구는 `tools/wear.html` + `/__wearfix`(`src/salon/wearfix.json`), 신발 구멍 가리개는 `/__shoecut`(python PIL 필요).

## 앱 (iOS · 안드로이드)
- Capacitor 8 이 웹 빌드(`dist`)를 그대로 싼다. `npm run app` = 스토어 빌드(`build:store`) + `cap sync`(android·ios 에 새 파일 넣기). 안드로이드 빌드는 자바 21 로: `JAVA_HOME=D:/Tools/jdk-21`, `cd android && node ../tools/calm.mjs '.\gradlew.bat' assembleDebug --no-daemon`. iOS 는 맥에서만. 순서와 남은 일은 `docs/앱출시.md`.
- 앱에서만 다른 것은 `core/native.ts`에 모은다 (안드로이드 읽기 목소리, 저장 파일 공유, 뒤로 단추). 방 코드에서 `Capacitor`를 직접 부르지 않는다. 부품(plugin)을 약속으로 그대로 돌려주면 `then()` 오류가 나니 상자(`{ t }`)에 담는다.
- 안내하는 말은 기기 언어를 따른다 (`store.ts`의 `deviceKorean`, `set.auto`). 시험 틀은 영어 기기로 띄우고, 한국어 시험은 설정 줄에 `auto:false`를 넣는다.

## 문서
`docs/기획.md`(무엇을 왜), `docs/개발계획.md`(구조·저장·순서), `docs/소스와라이선스.md`, `docs/progress.md`(작업 기록, 확인한 것·못 한 것), `docs/앱출시.md`(앱으로 내는 순서, 보호자가 정할 것, 스토어 글 초안), `docs/비미부_대조.md`(비미부 세 앱과 맞춰 본 것, 할 일과 맡은 곳), `docs/유료전략.md`(나중에 쓸 유료 전략. 지금 하는 일이 아니다), `docs/v3_대조.md`(기획서 v3.0·v3.1 일거리마다 지금 상태와 맡은 곳), `docs/원더빌리지_활용.md`(원더빌리지에서 가져올 것과 넣을 곳), `docs/할일.md`(나중에 할 일. 보호자가 말하면 시작한다. 지금은 홈페이지).
