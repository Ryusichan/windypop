import { createRoot } from 'react-dom/client'
import '@fontsource/jua'
import './styles.css'
import App from './App'
import { loadSave } from './core/store'

void loadSave()
createRoot(document.getElementById('root')!).render(<App />)

// 꾹 누르기 메뉴·두 손가락 확대가 놀이를 끊지 않게
addEventListener('contextmenu', (e) => e.preventDefault())
document.addEventListener('gesturestart', (e) => e.preventDefault())
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js').catch(() => {})
