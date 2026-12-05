import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import CourseAnswerCard from './CourseAnswerCard';
import { initialForm } from './surveyForm';
import { surveyConfig } from './testConfig';

const NOTE = '연령 : 추후 변동사항 있음, 시간만 보고 선택해 주세요';
const renderCard = course => render(
  <CourseAnswerCard config={surveyConfig} course={course} form={initialForm()} onChange={() => {}} errors={{}} />,
);

test('영어동요는 가배정 반마다 연령 안내를 빨간 글씨로 덧붙인다', () => {
  renderCard({
    id: 'english-nursery', name: '영어동요',
    classes: [
      { id: 'english-nursery-small', name: '영어동요 소수정예', weekday: 'MON', startTime: '15:00', endTime: '16:00' },
      { id: 'english-nursery-a', name: '영어동요 A', weekday: 'MON', startTime: '16:00', endTime: '17:00' },
    ],
  });

  const notes = screen.getAllByText(NOTE);
  expect(notes).toHaveLength(2);
  notes.forEach(note => expect(note).toHaveClass('cs-class-note'));
  expect(screen.getByRole('radio', { name: `영어동요 A (월) 16:00~17:00 ${NOTE}` })).toBeInTheDocument();
});

test('안내가 없는 강좌의 반에는 아무것도 덧붙이지 않는다', () => {
  renderCard(surveyConfig.courses[0]);

  expect(screen.queryByText(NOTE)).not.toBeInTheDocument();
  expect(screen.getByRole('radio', { name: '바이올린 A (화) 16:00~17:00' })).toBeInTheDocument();
});
