import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import CourseAnswerCard from './CourseAnswerCard';
import { classEligible, initialForm } from './surveyForm';
import { surveyConfig } from './testConfig';

const kids = surveyConfig.courses.find(c => c.id === 'english-kids');
const renderCard = (course, isEligible) => render(
  <CourseAnswerCard config={surveyConfig} course={course} form={initialForm()} onChange={() => {}} errors={{}}
    isEligible={isEligible} />,
);

test('나이 범위가 있는 반은 이름 뒤에 "/ 만 a~b세"를 붙이고, 나이가 맞지 않는 반은 고를 수 없다', () => {
  const today = new Date(2026, 11, 8);
  const birth = { year: 2022, month: 3, day: 1 }; // 만 4세: 소수정예(만5~6세)는 안 되고 A(만4~6세)는 된다.
  renderCard(kids, option => classEligible(surveyConfig, kids, option, birth, today));

  expect(screen.getByRole('radio', { name: '영어동요 소수정예 (월) 15:00~16:00 / 만 5~6세 (나이 대상 아님)' })).toBeDisabled();
  expect(screen.getByRole('radio', { name: '영어동요 A (월) 16:00~17:00 / 만 4~6세' })).toBeEnabled();
  // "다른 요일"·"평일 불가"는 나이와 관계없이 고를 수 있다.
  expect(screen.getByRole('radio', { name: '평일에는 수강할 수 없음' })).toBeEnabled();
});

test('나이 범위가 없는 반은 시간까지만 보여 준다', () => {
  renderCard(surveyConfig.courses[0]);

  expect(screen.getByRole('radio', { name: '바이올린 A (화) 16:00~17:00' })).toBeEnabled();
  expect(screen.queryByText(/나이 대상 아님/)).not.toBeInTheDocument();
  expect(screen.queryByText('신청 나이가 변경될 수 있습니다')).not.toBeInTheDocument();
});

test('K-POP 댄스·플루트는 반마다 "신청 나이가 변경될 수 있습니다"를 빨간 글씨로 덧붙인다', () => {
  const flute = {
    id: 'flute', name: '플루트',
    classes: [{ id: 'flute-group', name: '플루트 10명', weekday: 'MON', startTime: '17:00', endTime: '18:00', minAge: 7 }],
  };
  renderCard(flute);

  expect(screen.getByText('신청 나이가 변경될 수 있습니다')).toHaveClass('cs-class-note');
  expect(screen.getByRole('radio', { name: '플루트 10명 (월) 17:00~18:00 / 만 7세 이상 신청 나이가 변경될 수 있습니다' }))
    .toBeEnabled();
});
