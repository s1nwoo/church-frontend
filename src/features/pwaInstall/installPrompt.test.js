import {
  createInstallPromptStore,
  detectInstallEnvironment,
  getInstallMode,
  isStandaloneDisplay,
  kakaoOpenExternalUrl,
} from './installPrompt';

function fakeInstallEvent(outcome = 'accepted') {
  const event = new Event('beforeinstallprompt', { cancelable: true });
  event.prompt = jest.fn();
  event.userChoice = Promise.resolve({ outcome });
  return event;
}

describe('createInstallPromptStore', () => {
  test('설치 이벤트를 받아 두고 브라우저 기본 안내는 막는다', () => {
    const win = new EventTarget();
    const store = createInstallPromptStore(win);
    const event = fakeInstallEvent();

    win.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(store.getSnapshot()).toEqual({ canPrompt: true, installed: false });
  });

  test('prompt는 받아 둔 이벤트로 한 번만 설치 창을 띄우고 결과를 돌려준다', async () => {
    const win = new EventTarget();
    const store = createInstallPromptStore(win);
    const event = fakeInstallEvent('dismissed');
    win.dispatchEvent(event);

    await expect(store.prompt()).resolves.toBe('dismissed');
    expect(event.prompt).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().canPrompt).toBe(false);
    await expect(store.prompt()).resolves.toBe('unavailable');
  });

  test('설치가 끝나면 구독자에게 알리고 설치됨으로 바뀐다', () => {
    const win = new EventTarget();
    const store = createInstallPromptStore(win);
    const listener = jest.fn();
    store.subscribe(listener);

    win.dispatchEvent(fakeInstallEvent());
    win.dispatchEvent(new Event('appinstalled'));

    expect(listener).toHaveBeenCalledTimes(2);
    expect(store.getSnapshot()).toEqual({ canPrompt: false, installed: true });
  });
});

describe('detectInstallEnvironment', () => {
  test.each([
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 KAKAOTALK 10.8.0', 0, 'in-app-kakao'],
    ['Mozilla/5.0 (Linux; Android 14; SM-S918N; wv) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 NAVER(inapp; search; 1000; 12.0.0)', 5, 'in-app'],
    ['Mozilla/5.0 (Linux; Android 14; SM-S918N; wv) AppleWebKit/537.36 Version/4.0 Chrome/120 Mobile Safari/537.36', 5, 'in-app'],
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1', 5, 'ios'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15', 5, 'ios'],
    ['Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36', 5, 'android'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15', 0, 'desktop'],
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36', 0, 'desktop'],
  ])('%s → %s', (userAgent, maxTouchPoints, expected) => {
    expect(detectInstallEnvironment(userAgent, maxTouchPoints)).toBe(expected);
  });
});

describe('getInstallMode', () => {
  const base = { canPrompt: false, installed: false, standalone: false, environment: 'android' };

  test('이미 설치했거나 홈 화면 앱으로 열었으면 숨긴다', () => {
    expect(getInstallMode({ ...base, canPrompt: true, installed: true })).toBe('hidden');
    expect(getInstallMode({ ...base, canPrompt: true, standalone: true })).toBe('hidden');
  });

  test('설치 창을 띄울 수 있으면 바로 띄운다', () => {
    expect(getInstallMode({ ...base, canPrompt: true, environment: 'desktop' })).toBe('prompt');
  });

  test('설치 창이 없으면 모바일은 안내하고 컴퓨터는 숨긴다', () => {
    expect(getInstallMode({ ...base, environment: 'ios' })).toBe('guide');
    expect(getInstallMode({ ...base, environment: 'in-app-kakao' })).toBe('guide');
    expect(getInstallMode({ ...base, environment: 'desktop' })).toBe('hidden');
  });
});

test('isStandaloneDisplay는 matchMedia가 없는 브라우저에서도 동작한다', () => {
  expect(isStandaloneDisplay({ navigator: {} })).toBe(false);
  expect(isStandaloneDisplay({ navigator: { standalone: true } })).toBe(true);
  expect(isStandaloneDisplay({ navigator: {}, matchMedia: () => ({ matches: true }) })).toBe(true);
});

test('카카오톡 외부 브라우저 주소는 현재 주소를 인코딩한다', () => {
  expect(kakaoOpenExternalUrl('https://bhbc.kr/posts?page=2'))
    .toBe('kakaotalk://web/openExternal?url=https%3A%2F%2Fbhbc.kr%2Fposts%3Fpage%3D2');
});
