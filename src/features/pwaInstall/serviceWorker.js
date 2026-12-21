// 운영 빌드에서만 서비스 워커(public/sw.js)를 등록한다.
// 개발 서버에서 등록하면 화면 갱신이 꼬일 수 있어 막는다.
export function registerServiceWorker(win = window) {
  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in win.navigator)) return;
  win.addEventListener('load', () => {
    win.navigator.serviceWorker.register(`${process.env.PUBLIC_URL}/sw.js`).catch(() => {
      // 등록에 실패해도 사이트는 그대로 쓸 수 있다. [홈 화면에 추가] 버튼만 안 보일 수 있다.
    });
  });
}
