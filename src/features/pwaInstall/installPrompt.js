// 홈 화면 추가(PWA 설치) 상태를 한곳에서 관리한다.
// 크롬·삼성 인터넷은 화면이 그려지기 전에 beforeinstallprompt를 한 번만 보내므로,
// 앱이 시작될 때 바로 받아 두었다가 버튼을 누를 때 꺼내 쓴다.

const KAKAO_IN_APP = /KAKAOTALK/i;
// 네이버·인스타그램·페이스북·라인·다음·밴드 앱 안의 브라우저와 안드로이드 웹뷰(; wv))
const OTHER_IN_APP = /NAVER\(inapp|Instagram|FBAN|FBAV|\bLine\/|DaumApps|BAND\/|; wv\)/i;

export function createInstallPromptStore(win) {
  let deferredPrompt = null;
  let installed = false;
  let snapshot = { canPrompt: false, installed: false };
  const listeners = new Set();

  function publish() {
    snapshot = { canPrompt: deferredPrompt !== null, installed };
    listeners.forEach((listener) => listener());
  }

  win.addEventListener('beforeinstallprompt', (event) => {
    // 브라우저가 스스로 띄우는 설치 안내 대신 상단 [홈 화면에 추가] 버튼으로 띄운다.
    event.preventDefault();
    deferredPrompt = event;
    publish();
  });
  win.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installed = true;
    publish();
  });

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => snapshot,
    async prompt() {
      const event = deferredPrompt;
      if (!event) return 'unavailable';
      // prompt()는 이벤트 하나에 한 번만 쓸 수 있다. 취소하면 브라우저가 나중에 새 이벤트를 다시 보낸다.
      deferredPrompt = null;
      publish();
      event.prompt();
      const { outcome } = await event.userChoice;
      return outcome;
    },
  };
}

export const installPromptStore = createInstallPromptStore(window);

/** 설치 안내를 어떻게 보여 줄지 정하려고 브라우저 환경을 나눈다. */
export function detectInstallEnvironment(userAgent = '', maxTouchPoints = 0) {
  if (KAKAO_IN_APP.test(userAgent)) return 'in-app-kakao';
  if (OTHER_IN_APP.test(userAgent)) return 'in-app';
  // iPadOS 13부터는 맥처럼 보이는 UA를 쓰므로 터치 여부로 가린다.
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(userAgent)) return 'android';
  return 'desktop';
}

export function isStandaloneDisplay(win = window) {
  const standaloneMedia = typeof win.matchMedia === 'function' && win.matchMedia('(display-mode: standalone)').matches;
  return standaloneMedia || win.navigator.standalone === true;
}

/**
 * 'prompt': 브라우저 설치 창을 바로 띄운다.
 * 'guide': 설치 창을 띄울 수 없는 모바일 환경(아이폰, 앱 안 브라우저 등)이라 방법을 안내한다.
 * 'hidden': 이미 설치했거나 컴퓨터에서 설치할 수 없는 브라우저다.
 */
export function getInstallMode({ canPrompt, installed, standalone, environment }) {
  if (installed || standalone) return 'hidden';
  if (canPrompt) return 'prompt';
  return environment === 'desktop' ? 'hidden' : 'guide';
}

export function kakaoOpenExternalUrl(pageUrl) {
  return `kakaotalk://web/openExternal?url=${encodeURIComponent(pageUrl)}`;
}
