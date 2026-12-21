import { useEffect, useState } from 'react';
import { fetchIntroImages } from './api';

// 다시 방문했을 때 옛 사진이 잠깐 보였다가 바뀌지 않도록 마지막으로 받은 주소를 기억해 둔다.
const CACHE_KEY = 'bhbc.introImages';
// 서버 응답이 늦어도 인트로가 비어 있지 않도록 이 시간이 지나면 기본 사진을 보여 준다.
const FALLBACK_DELAY_MS = 2500;

function readCache() {
  try {
    const cached = JSON.parse(window.localStorage.getItem(CACHE_KEY));
    return cached && typeof cached === 'object' ? cached : null;
  } catch {
    return null;
  }
}

function writeCache(value) {
  try { window.localStorage.setItem(CACHE_KEY, JSON.stringify(value)); } catch { /* 저장 못 해도 다음에 다시 받는다. */ }
}

/**
 * 메인 인트로에 쓸 사진 주소. 값이 null이면 화면에 들어 있는 기본 사진을 쓴다.
 * ready가 false인 동안은 어떤 사진을 쓸지 아직 모르는 상태다(처음 방문).
 */
export function useIntroImages() {
  const [state, setState] = useState(() => {
    const cached = readCache();
    return { desktopUrl: cached?.desktopUrl || null, mobileUrl: cached?.mobileUrl || null, ready: cached !== null };
  });

  useEffect(() => {
    let active = true;
    const fallback = window.setTimeout(() => {
      if (active) setState(prev => ({ ...prev, ready: true }));
    }, FALLBACK_DELAY_MS);

    fetchIntroImages()
      .then(data => {
        const value = { desktopUrl: data?.desktopUrl || null, mobileUrl: data?.mobileUrl || null };
        writeCache(value);
        if (active) setState({ ...value, ready: true });
      })
      .catch(() => {
        if (active) setState(prev => ({ ...prev, ready: true }));
      })
      .finally(() => window.clearTimeout(fallback));

    return () => {
      active = false;
      window.clearTimeout(fallback);
    };
  }, []);

  return state;
}
