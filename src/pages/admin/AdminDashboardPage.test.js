import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminDashboardPage from './AdminDashboardPage';

jest.mock('axios', () => ({}));

test('관리자 도구 8개를 업무별로 묶고 기존 주소를 유지한다', () => {
  render(<MemoryRouter><AdminDashboardPage /></MemoryRouter>);
  expect(screen.getAllByRole('region')).toHaveLength(3);
  const links = screen.getAllByRole('link');
  expect(links.map(link => link.getAttribute('href'))).toEqual([
    '/admin/bible-ppt', '/admin/bible-broadcast', '/admin/sermons', '/admin/posts',
    '/admin/intro-image', '/admin/card-slider', '/admin/members', '/admin/yut',
  ]);
});
