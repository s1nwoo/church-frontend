import React from 'react';
import { render, screen } from '@testing-library/react';
import axios from 'axios';
import MainIntroSection from './MainIntroSection';

jest.mock('axios', () => ({ get: jest.fn() }));
jest.mock('./CardSlider', () => () => null);

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
});

test('관리자가 올린 인트로 사진을 쓰고, 다음 방문을 위해 주소를 기억한다', async () => {
  axios.get.mockResolvedValue({ data: { desktopUrl: 'https://bhbc.kr/uploads/intro/desktop/a.png', mobileUrl: 'https://bhbc.kr/uploads/intro/mobile/b.png' } });
  const { container } = render(<MainIntroSection />);

  expect(container.querySelector('.hero-placeholder')).toBeInTheDocument();
  expect(await screen.findByAltText('메인 인트로 사진')).toHaveAttribute('src', 'https://bhbc.kr/uploads/intro/desktop/a.png');
  expect(container.querySelector('source')).toHaveAttribute('srcset', 'https://bhbc.kr/uploads/intro/mobile/b.png');
  expect(JSON.parse(localStorage.getItem('bhbc.introImages')).desktopUrl).toBe('https://bhbc.kr/uploads/intro/desktop/a.png');
});

test('서버에 연결하지 못하면 기본 사진을 보여 준다', async () => {
  axios.get.mockRejectedValue(new Error('network'));
  render(<MainIntroSection />);

  expect(await screen.findByAltText('메인 인트로 사진')).toHaveAttribute('src', 'hero-illustration9.png');
});

test('다시 방문하면 기억해 둔 사진을 바로 보여 준다', () => {
  localStorage.setItem('bhbc.introImages', JSON.stringify({ desktopUrl: 'https://bhbc.kr/cached.png', mobileUrl: null }));
  axios.get.mockReturnValue(new Promise(() => {}));
  render(<MainIntroSection />);

  expect(screen.getByAltText('메인 인트로 사진')).toHaveAttribute('src', 'https://bhbc.kr/cached.png');
});
