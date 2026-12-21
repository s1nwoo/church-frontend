import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import InstallAppButton from './InstallAppButton';
import { createInstallPromptStore } from './installPrompt';

const ANDROID_CHROME = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36';
const IPHONE_SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
const KAKAOTALK = `${IPHONE_SAFARI} KAKAOTALK 10.8.0`;
const WINDOWS_CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36';

function mockUserAgent(userAgent) {
  jest.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(userAgent);
}

function fakeInstallEvent() {
  const event = new Event('beforeinstallprompt', { cancelable: true });
  event.prompt = jest.fn();
  event.userChoice = Promise.resolve({ outcome: 'accepted' });
  return event;
}

afterEach(() => jest.restoreAllMocks());

test('설치 창을 띄울 수 있으면 버튼을 눌러 브라우저 설치 창을 연다', () => {
  mockUserAgent(WINDOWS_CHROME);
  const win = new EventTarget();
  const store = createInstallPromptStore(win);
  render(<InstallAppButton store={store} />);
  expect(screen.queryByRole('button', { name: '홈 화면에 추가' })).not.toBeInTheDocument();

  const event = fakeInstallEvent();
  act(() => { win.dispatchEvent(event); });
  fireEvent.click(screen.getByRole('button', { name: '홈 화면에 추가' }));

  expect(event.prompt).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('아이폰에서는 공유 버튼으로 추가하는 방법을 안내하고 닫으면 버튼으로 돌아간다', () => {
  mockUserAgent(IPHONE_SAFARI);
  render(<InstallAppButton store={createInstallPromptStore(new EventTarget())} />);

  const button = screen.getByRole('button', { name: '홈 화면에 추가' });
  fireEvent.click(button);
  expect(screen.getByRole('dialog', { name: '홈 화면에 추가하기' })).toHaveTextContent('공유 버튼');

  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(button).toHaveFocus();
});

test('안드로이드에서 설치 창이 아직 없으면 브라우저 메뉴로 추가하는 방법을 안내한다', () => {
  mockUserAgent(ANDROID_CHROME);
  render(<InstallAppButton store={createInstallPromptStore(new EventTarget())} />);

  fireEvent.click(screen.getByRole('button', { name: '홈 화면에 추가' }));
  expect(screen.getByRole('dialog')).toHaveTextContent('앱 설치');
});

test('카카오톡 안에서는 다른 브라우저로 여는 버튼을 보여 준다', () => {
  mockUserAgent(KAKAOTALK);
  render(<InstallAppButton store={createInstallPromptStore(new EventTarget())} />);

  fireEvent.click(screen.getByRole('button', { name: '홈 화면에 추가' }));
  expect(screen.getByRole('link', { name: '다른 브라우저로 열기' }).getAttribute('href'))
    .toMatch(/^kakaotalk:\/\/web\/openExternal\?url=/);
});

test('설치가 끝나면 버튼을 숨긴다', () => {
  mockUserAgent(ANDROID_CHROME);
  const win = new EventTarget();
  render(<InstallAppButton store={createInstallPromptStore(win)} />);
  expect(screen.getByRole('button', { name: '홈 화면에 추가' })).toBeInTheDocument();

  act(() => { win.dispatchEvent(new Event('appinstalled')); });
  expect(screen.queryByRole('button', { name: '홈 화면에 추가' })).not.toBeInTheDocument();
});
