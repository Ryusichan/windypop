import { createRoot } from 'react-dom/client'
import '@fontsource/jua'
import './styles.css'
import App from './App'
import { go, loadSave, useGame } from './core/store'
import { NATIVE, initNative } from './core/native'

void loadSave()
createRoot(document.getElementById('root')!).render(<App />)

// 꾹 누르기 메뉴·두 손가락 확대가 놀이를 끊지 않게
addEventListener('contextmenu', (e) => e.preventDefault())
document.addEventListener('gesturestart', (e) => e.preventDefault())
// 앱으로 쌌을 때는 파일이 모두 앱 안에 있어 오프라인 일꾼이 필요 없다
initNative(() => go('home'), () => useGame.getState().room)
if (import.meta.env.PROD && !NATIVE && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js').catch(() => {})
