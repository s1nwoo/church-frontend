import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Footer from './Footer';

function mockVisitorApi(counts = { today: 12, total: 3456 }) {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(counts) }));
}

function renderFooter() {
  return render(<MemoryRouter><Footer /></MemoryRouter>);
}

beforeEach(() => localStorage.clear());

test('로고·주소·오시는 길·개인정보처리방침·유튜브를 보여 준다', async () => {
  mockVisitorApi();
  renderFooter();

  expect(screen.getByRole('img', { name: /하나님이 찾으시는 교회, 방화침례교회/ }).closest('a')).toHaveAttribute('href', '/');
  expect(screen.getByRole('link', { name: /카카오맵에서 보기/ }))
    .toHaveAttribute('href', expect.stringMatching(/^https:\/\/map\.kakao\.com\/link\/map\//));
  expect(screen.getByRole('link', { name: '오시는 길' })).toHaveAttribute('href', '/location');
  expect(screen.getByRole('link', { name: '개인정보처리방침' })).toHaveAttribute('href', '/privacy');
  expect(screen.getByRole('link', { name: /유튜브 채널/ }))
    .toHaveAttribute('href', expect.stringContaining('youtube.com/@'));
  expect(screen.queryByText(/대표전화|이용약관/)).not.toBeInTheDocument();
  expect(await screen.findByText('3,456')).toBeInTheDocument();
});

test('오늘 처음 방문하면 방문자 수를 한 번 늘리고 날짜를 기억한다', async () => {
  mockVisitorApi();
  renderFooter();

  expect(await screen.findByText('12')).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/api/visitor/count'), { method: 'POST' });
  expect(localStorage.getItem('visitor_date')).not.toBeNull();
});

test('방문자 수를 못 가져오면 숫자 대신 - 를 보여 준다', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('network')));
  renderFooter();

  expect(await screen.findAllByText('-')).toHaveLength(2);
});
