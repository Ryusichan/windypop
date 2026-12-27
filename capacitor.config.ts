// 윈디팝을 iOS·안드로이드 앱으로 싸는 설정 (Capacitor). 웹 빌드(dist)를 그대로 앱 안에 넣는다.
// 콘텐츠가 바뀌면 `npm run app` 한 번으로 앱 안의 파일이 새로 바뀐다. 자세한 것은 docs/앱출시.md
import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  // 스토어에 올린 뒤에는 바꿀 수 없는 앱 이름표. 올리기 전에 보호자가 정한다 (docs/앱출시.md)
  appId: 'com.windypop.app',
  appName: 'WINDYPOP',
  webDir: 'dist',
  backgroundColor: '#ffe9ee',
  android: { allowMixedContent: false },
  ios: { contentInset: 'never', scrollEnabled: false },
}
export default config
