import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import IntroImageManagePage from './IntroImageManagePage';

jest.mock('axios', () => ({ get: jest.fn(), post: jest.fn() }));

const desktopItems = [
  { key: 'uploads/intro/desktop/20261222-100000000-aaaaaaaa.png', url: 'https://bhbc.kr/new.png', uploadedAt: '2026-12-22T10:00+09:00', current: true },
  { key: 'uploads/intro/desktop/20261201-090000000-bbbbbbbb.png', url: 'https://bhbc.kr/old.png', uploadedAt: '2026-12-01T09:00+09:00', current: false },
];

function renderPage() {
  return render(<MemoryRouter><IntroImageManagePage /></MemoryRouter>);
}

function desktopPanel() {
  return screen.getByRole('region', { name: '넓은 화면 (컴퓨터·태블릿)' });
}

beforeEach(() => {
  jest.clearAllMocks();
  global.URL.createObjectURL = jest.fn(() => 'blob:preview');
  global.URL.revokeObjectURL = jest.fn();
  axios.get.mockResolvedValue({ data: [{ slot: 'desktop', items: desktopItems }, { slot: 'mobile', items: [] }] });
});

test('지금 쓰는 사진과 기본 사진 상태를 자리별로 보여 준다', async () => {
  renderPage();

  expect(await screen.findByText('지금 쓰는 사진')).toBeInTheDocument();
  expect(screen.getByText('기본 사진 사용 중')).toBeInTheDocument();
  expect(within(desktopPanel()).getByText('사용 중')).toBeInTheDocument();
  expect(axios.get).toHaveBeenCalledWith('/api/admin/intro-images');
});

test('새 사진을 고르면 저장 전에 미리보기로 보여 주고, 바꾸기를 눌러야 올린다', async () => {
  const updated = [{ ...desktopItems[0], current: false }, ...desktopItems.slice(1)];
  axios.post.mockResolvedValue({ data: { slot: 'desktop', items: updated } });
  renderPage();
  await screen.findByText('지금 쓰는 사진');

  const file = new File(['png'], 'christmas.png', { type: 'image/png' });
  fireEvent.change(within(desktopPanel()).getByLabelText('새 사진 고르기'), { target: { files: [file] } });

  expect(within(desktopPanel()).getByText('새 사진 미리보기')).toBeInTheDocument();
  expect(desktopPanel().querySelector('.iim-desktop-screen img')).toHaveAttribute('src', 'blob:preview');
  expect(axios.post).not.toHaveBeenCalled();

  fireEvent.click(within(desktopPanel()).getByRole('button', { name: '이 사진으로 바꾸기' }));

  expect(await within(desktopPanel()).findByRole('status')).toHaveTextContent('사진을 바꿨습니다');
  const [url, body] = axios.post.mock.calls[0];
  expect(url).toBe('/api/admin/intro-images/desktop');
  expect(body.get('file')).toBe(file);
});

test('형식이 맞지 않거나 5MB를 넘는 사진은 올리기 전에 막는다', async () => {
  renderPage();
  await screen.findByText('지금 쓰는 사진');
  const input = within(desktopPanel()).getByLabelText('새 사진 고르기');

  fireEvent.change(input, { target: { files: [new File(['gif'], 'a.gif', { type: 'image/gif' })] } });
  expect(within(desktopPanel()).getByRole('alert')).toHaveTextContent('JPG, PNG, WEBP');

  const big = new File(['x'], 'big.png', { type: 'image/png' });
  Object.defineProperty(big, 'size', { value: 5 * 1024 * 1024 + 1 });
  fireEvent.change(input, { target: { files: [big] } });
  expect(within(desktopPanel()).getByRole('alert')).toHaveTextContent('5MB 이하');
  expect(within(desktopPanel()).queryByRole('button', { name: '이 사진으로 바꾸기' })).not.toBeInTheDocument();
});

test('예전 사진으로 되돌릴 수 있고, 서버 오류 문구를 그대로 보여 준다', async () => {
  axios.post.mockRejectedValueOnce({ response: { data: { message: '되돌릴 사진을 찾을 수 없습니다.' } } });
  renderPage();
  await screen.findByText('지금 쓰는 사진');

  fireEvent.click(within(desktopPanel()).getByRole('button', { name: /에 올린 사진으로 되돌리기/ }));

  expect(await within(desktopPanel()).findByRole('alert')).toHaveTextContent('되돌릴 사진을 찾을 수 없습니다.');
  expect(axios.post).toHaveBeenCalledWith('/api/admin/intro-images/desktop/restore', { key: desktopItems[1].key });
});

test('목록을 못 불러오면 다시 불러오기를 할 수 있다', async () => {
  axios.get.mockRejectedValueOnce(new Error('network'));
  renderPage();

  expect(await screen.findByRole('alert')).toHaveTextContent('사진 목록을 불러오지 못했습니다.');
  fireEvent.click(screen.getByRole('button', { name: '다시 불러오기' }));
  await waitFor(() => expect(screen.getByText('지금 쓰는 사진')).toBeInTheDocument());
});

test('선택한 사진을 메인 화면에서 확인하고 닫아도 선택은 유지되며 업로드하지 않는다', async () => {
  const previous = [global.ResizeObserver, global.fetch, HTMLDialogElement.prototype.showModal, HTMLDialogElement.prototype.close];
  global.ResizeObserver = class { observe() {} disconnect() {} };
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [] });
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  try {
    renderPage();
    await screen.findByText('지금 쓰는 사진');
    axios.get.mockResolvedValue({data: {content: []}});
    const panel = within(desktopPanel());
    fireEvent.change(panel.getByLabelText('새 사진 고르기'), {
      target: {files: [new File(['png'], 'new.png', {type:'image/png'})]}
    });
    fireEvent.click(panel.getByRole('button', { name: '미리보기' }));
    const frame = await screen.findByTitle('홈페이지 인트로 화면');
    expect(frame.contentDocument.querySelector('.hero img')).toHaveAttribute('src', 'blob:preview');
    expect(frame.contentDocument.querySelector('header')).toBeTruthy();
    expect(frame).toHaveAttribute('width', '1366');
    fireEvent.change(screen.getByLabelText('화면 크기'), {target: {value: '1'}});
    expect(screen.getByTitle('홈페이지 인트로 화면')).toHaveAttribute('width', '1920');
    fireEvent.click(screen.getByRole('button', {name: /닫기/}));
    expect(screen.queryByTitle('홈페이지 인트로 화면')).toBeNull();
    expect(panel.getByText(/new.png/)).toBeInTheDocument();
    expect(axios.post).not.toHaveBeenCalled();
  } finally {
    [global.ResizeObserver, global.fetch, HTMLDialogElement.prototype.showModal, HTMLDialogElement.prototype.close] = previous;
  }
});
