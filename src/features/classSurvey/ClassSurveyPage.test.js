import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import axios from 'axios';
import ClassSurveyPage from './ClassSurveyPage';
import { surveyConfig } from './testConfig';

jest.mock('axios', () => ({ get: jest.fn(), post: jest.fn() }));

beforeEach(() => {
  jest.clearAllMocks();
  axios.get.mockResolvedValue({ data: surveyConfig });
});

const BIRTH = '생년월일 6자리';
const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
// 이름을 적고 이름 칸 옆 [다음] 버튼을 누른다.
const typeName = value => {
  type('수강생 이름', value);
  fireEvent.click(screen.getByRole('button', { name: '다음' }));
};

async function fillApplicant() {
  await screen.findByRole('heading', { name: surveyConfig.title });
  fireEvent.click(screen.getByLabelText(/개인정보 수집·이용에 동의합니다/));
  typeName('테스트학생');
  // 숫자가 아닌 글자는 지우고 6자리까지만 받는다. 2015년생은 초등 강좌만 고를 수 있다.
  type(BIRTH, '15a01019');
}

// 화면에 있는 단계(이름 붙은 영역)를 위에서부터 차례로 읽는다.
const STEP_NAMES = {
  'cs-consent-title': '동의', 'cs-applicant-title': '기본 정보', 'cs-courses-title': '강좌',
  'cs-choice-title': '수강 의향', 'cs-finish-title': '마무리',
};
const stepTitles = () => screen.getAllByRole('region').map(region => STEP_NAMES[region.getAttribute('aria-labelledby')]);

const chooseCourse = name => fireEvent.click(screen.getByRole('radio', { name }));
const choiceCard = () => screen.getByRole('region', { name: /평일 수강 의향/ });
const submit = () => fireEvent.click(screen.getByRole('button', { name: '응답 제출하기' }));
const sentPayload = () => axios.post.mock.calls[0][1];

test('동의 → 기본 정보 → 강좌 → 수강 의향 → 마무리 순서로 한 단계씩 열리고, 새 단계가 맨 위에 쌓인다', async () => {
  render(<ClassSurveyPage />);
  await screen.findByRole('heading', { name: surveyConfig.title });
  expect(stepTitles()).toEqual(['동의']);
  expect(screen.getByText('5단계 중 1단계')).toBeInTheDocument();
  expect(screen.queryByLabelText('수강생 이름')).not.toBeInTheDocument();

  expect(screen.getByText('2027년부터 토요일 강좌가 평일로 변경됩니다.')).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText(/개인정보 수집·이용에 동의합니다/));
  expect(stepTitles()).toEqual(['기본 정보', '동의']);
  // 동의하면 진행 막대 위의 안내(소개·문의처)는 모두 숨기고, 제목은 화면 읽기 프로그램용으로만 남긴다.
  expect(screen.queryByText('2027년부터 토요일 강좌가 평일로 변경됩니다.')).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: '02-000-0000' })).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1, name: surveyConfig.title })).toHaveClass('cs-sr-only');
  expect(screen.getByLabelText('수강생 이름')).toHaveFocus();
  // 이름 없이 [다음]을 누르면 이름부터 적으라고 알려 준다.
  expect(screen.getByText('이름을 적고 [다음] 버튼을 누르세요.')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '다음' }));
  expect(screen.getByRole('alert')).toHaveTextContent('수강생 이름을 먼저 적어 주세요.');
  // 이름을 다 적고 [다음]을 눌러야 생년월일 칸이 이름 칸 위에 나타나고, [다음] 버튼은 사라진다.
  type('수강생 이름', '테스트학생');
  expect(screen.queryByLabelText(BIRTH)).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '다음' }));
  expect(screen.queryByRole('button', { name: '다음' })).not.toBeInTheDocument();
  const birth = screen.getByLabelText(BIRTH);
  expect(birth).toHaveFocus();
  expect(birth.compareDocumentPosition(screen.getByLabelText('수강생 이름')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  type(BIRTH, '15010');
  expect(screen.queryByRole('radio', { name: '바이올린' })).not.toBeInTheDocument();

  type(BIRTH, '150101');
  expect(screen.getByText(/^2015년 1월 1일생 · 만 \d+세$/)).toHaveClass('cs-birth-ok');
  expect(stepTitles()[0]).toBe('강좌');
  chooseCourse('바이올린');
  expect(stepTitles()[0]).toBe('수강 의향');
  expect(screen.queryByRole('button', { name: '응답 제출하기' })).not.toBeInTheDocument();
  // 다른 요일이면 가능은 요일까지 골라야 마무리 단계가 열린다.
  fireEvent.click(within(choiceCard()).getByRole('radio', { name: '다른 요일/시간이면 수강할 수 있음' }));
  expect(screen.queryByRole('button', { name: '응답 제출하기' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('checkbox', { name: '월 16:00~' }));
  expect(stepTitles()).toEqual(['마무리', '수강 의향', '강좌', '기본 정보', '동의']);
  expect(screen.getByText('5단계 중 5단계')).toBeInTheDocument();
  // 앞 답을 고쳐도 이미 열린 단계는 닫지 않는다.
  fireEvent.click(screen.getByRole('checkbox', { name: '월 16:00~' }));
  expect(screen.getByRole('button', { name: '응답 제출하기' })).toBeInTheDocument();
});

test('기본 정보는 수강생 이름과 생년월일 6자리만 받고, 안내를 번호 목록으로 보여 준다', async () => {
  render(<ClassSurveyPage />);
  await fillApplicant();

  expect(screen.getByLabelText(BIRTH)).toHaveValue('150101');
  expect(screen.queryByLabelText(/휴대전화/)).not.toBeInTheDocument();
  expect(screen.getByText('예: 2020년 3월 15일생 → 200315')).toBeInTheDocument();
  expect(screen.getByText(/한 수강생은 강좌 2개까지,\s*같은 강좌는 한 번만 응답할 수 있습니다/)).toBeInTheDocument();
  expect(screen.getByText(/수강생 이름, 생년월일, 수강 중인 강좌/)).toBeInTheDocument();
  const applicant = screen.getByRole('region', { name: '기본 정보' });
  expect(within(applicant).getAllByRole('listitem').map(item => item.textContent)).toEqual([
    '토요일에 수강하는 자녀가 여러 명이면 수강생별로 따로 응답해 주세요.',
    '한 수강생이 토요 강좌를 두 개 듣는다면 강좌마다 따로 응답해 주세요.',
    '한 수강생은 강좌 2개까지, 같은 강좌는 한 번만 응답할 수 있습니다.',
  ]);
});

test('강좌는 하나만 고르고, 고른 강좌의 가배정 반 중 하나를 골라 보낸다', async () => {
  axios.post.mockResolvedValue({ data: '' });
  render(<ClassSurveyPage />);
  await fillApplicant();
  expect(screen.queryByRole('region', { name: /평일 수강 의향/ })).not.toBeInTheDocument();

  chooseCourse('바이올린');
  const card = choiceCard();
  expect(within(card).getByRole('radio', { name: '바이올린 A (화) 16:00~17:00' })).toBeInTheDocument();
  expect(within(card).queryByText(/토요일/)).not.toBeInTheDocument();
  fireEvent.click(within(card).getByRole('radio', { name: '바이올린 B (화) 17:00~18:00' }));
  chooseCourse('영어노래');
  chooseCourse('바이올린');
  expect(within(choiceCard()).getByRole('radio', { name: '바이올린 B (화) 17:00~18:00' })).not.toBeChecked();
  fireEvent.click(within(choiceCard()).getByRole('radio', { name: '바이올린 B (화) 17:00~18:00' }));
  submit();

  expect(await screen.findByRole('heading', { name: /^응답이 접수되었습니다./ })).toBeInTheDocument();
  expect(axios.post).toHaveBeenCalledWith('/api/class-survey/responses', expect.any(Object));
  expect(sentPayload()).toEqual({
    childName: '테스트학생', birthDate: '150101', consent: true, courseId: 'violin',
    intent: 'ATTEND', classId: 'violin-b', availableWeekdays: [], comment: null, website: null,
  });

  fireEvent.click(screen.getByRole('button', { name: '다른 자녀도 응답하기' }));
  expect(screen.queryByLabelText(BIRTH)).not.toBeInTheDocument();
  expect(screen.getByLabelText('수강생 이름')).toHaveValue('');
  expect(screen.getByLabelText('수강생 이름')).toHaveFocus();
  expect(screen.queryByRole('radio', { name: '바이올린' })).not.toBeInTheDocument();
  // 키보드의 "다음"(Enter)으로도 넘어간다.
  type('수강생 이름', '동생');
  fireEvent.keyDown(screen.getByLabelText('수강생 이름'), { key: 'Enter' });
  expect(screen.getByLabelText(BIRTH)).toHaveFocus();
  // 유아(만 4세)는 영어동요만 고를 수 있고, 초등 강좌는 회색으로 막힌다.
  type(BIRTH, '220301');
  expect(screen.getByRole('radio', { name: '바이올린 (나이 대상 아님)' })).toBeDisabled();
  expect(screen.getByRole('radio', { name: '영어노래 (나이 대상 아님)' })).toBeDisabled();
  chooseCourse('영어동요');
  expect(within(choiceCard()).getByRole('radio', { name: /소수정예.*나이 대상 아님/ })).toBeDisabled();
  expect(within(choiceCard()).getByRole('radio', { name: '영어동요 A (월) 16:00~17:00 / 만 4~6세' })).toBeEnabled();
});

test('같은 수강생의 다른 토요 강좌는 이름·생년월일을 그대로 두고 이어서 응답하며, 응답한 강좌는 다시 고를 수 없다', async () => {
  axios.post.mockResolvedValue({ data: '' });
  render(<ClassSurveyPage />);
  await fillApplicant();
  chooseCourse('바이올린');
  fireEvent.click(within(choiceCard()).getByRole('radio', { name: '바이올린 A (화) 16:00~17:00' }));
  submit();

  expect(await screen.findByRole('heading', { name: '응답이 접수되었습니다. (테스트학생 | 바이올린)' })).toBeInTheDocument();
  expect(screen.getByText(/강좌를 2개 이상 듣는다면 \[이 수강생의 다른 토요 강좌도 응답하기\] 버튼을 클릭해 주세요!$/))
    .toHaveClass('cs-done-alert');
  fireEvent.click(screen.getByRole('button', { name: '이 수강생의 다른 토요 강좌도 응답하기' }));

  expect(screen.getByLabelText('수강생 이름')).toHaveValue('테스트학생');
  expect(screen.getByLabelText(BIRTH)).toHaveValue('150101');
  expect(screen.getByRole('radio', { name: /바이올린/ })).toBeDisabled();
  expect(screen.getByText('(응답 완료)')).toBeInTheDocument();
  chooseCourse('영어노래');
  fireEvent.click(within(choiceCard()).getByRole('radio', { name: '평일에는 수강할 수 없음' }));
  submit();

  expect(await screen.findByRole('heading', { name: '응답이 접수되었습니다. (테스트학생 | 영어노래)' })).toBeInTheDocument();
  expect(axios.post.mock.calls[1][1]).toMatchObject({ childName: '테스트학생', courseId: 'english-song', intent: 'DECLINE' });
  // 강좌 2개를 응답했으면 같은 학생으로 이어 갈 버튼과 빨간 안내는 숨긴다.
  expect(screen.queryByRole('button', { name: '이 수강생의 다른 토요 강좌도 응답하기' })).not.toBeInTheDocument();
  expect(screen.queryByText(/^강좌를 2개 이상 듣는다면/)).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '다른 자녀도 응답하기' }));
  typeName('동생');
  type(BIRTH, '150101');
  expect(screen.getByRole('radio', { name: '바이올린' })).toBeEnabled();
});

test('한 수강생이 강좌 2개를 이미 냈으면 접수하지 않고 문의처를 안내한다', async () => {
  const message = '이 수강생은 이미 강좌 2개에 응답했습니다. 한 수강생은 강좌 2개까지 응답할 수 있습니다.';
  axios.post.mockRejectedValue({ response: { status: 409, data: { code: 'TOO_MANY_COURSES', message, errors: [] } } });
  render(<ClassSurveyPage />);
  await fillApplicant();
  chooseCourse('바이올린');
  fireEvent.click(within(choiceCard()).getByRole('radio', { name: '평일에는 수강할 수 없음' }));
  submit();

  expect(await screen.findByRole('alert')).toHaveTextContent(message);
  expect(screen.getByText('한 수강생은 강좌 2개까지 응답할 수 있습니다.')).toBeInTheDocument();
});

test('없는 날짜는 알려 주고, 나이에 맞는 강좌가 하나도 없으면 문의처를 안내한다', async () => {
  render(<ClassSurveyPage />);
  await screen.findByRole('heading', { name: surveyConfig.title });
  fireEvent.click(screen.getByLabelText(/개인정보 수집·이용에 동의합니다/));
  typeName('테스트학생');
  type(BIRTH, '210230');
  expect(screen.getByText('없는 날짜입니다. 생년월일을 다시 확인해 주세요.')).toBeInTheDocument();
  expect(screen.queryByRole('radio', { name: /바이올린/ })).not.toBeInTheDocument();

  type(BIRTH, '250101');
  expect(screen.getByRole('alert')).toHaveTextContent('수강생 나이에 맞는 강좌가 없습니다.');
  screen.getAllByRole('radio').forEach(radio => expect(radio).toBeDisabled());
});

test('다른 요일이면 가능을 고르면 가능 요일을 골라 보낸다', async () => {
  axios.post.mockResolvedValue({ data: '' });
  render(<ClassSurveyPage />);
  await fillApplicant();
  chooseCourse('바이올린');
  expect(screen.queryByRole('checkbox', { name: '월 16:00~' })).not.toBeInTheDocument();

  fireEvent.click(within(choiceCard()).getByRole('radio', { name: '다른 요일/시간이면 수강할 수 있음' }));
  fireEvent.click(screen.getByRole('checkbox', { name: '목 16:00~' }));
  fireEvent.click(screen.getByRole('checkbox', { name: '월 16:00~' }));
  submit();

  expect(await screen.findByRole('heading', { name: /^응답이 접수되었습니다./ })).toBeInTheDocument();
  expect(sentPayload()).toMatchObject({ intent: 'CONDITIONAL', classId: null, availableWeekdays: ['THU', 'MON'] });
});

test('평일에는 수강할 수 없음을 고르면 반·요일 없이 보낸다', async () => {
  axios.post.mockResolvedValue({ data: '' });
  render(<ClassSurveyPage />);
  await fillApplicant();
  chooseCourse('영어노래');
  fireEvent.click(within(choiceCard()).getByRole('radio', { name: '평일에는 수강할 수 없음' }));
  submit();

  expect(await screen.findByRole('heading', { name: /^응답이 접수되었습니다./ })).toBeInTheDocument();
  expect(sentPayload()).toMatchObject({ courseId: 'english-song', intent: 'DECLINE', classId: null, availableWeekdays: [] });
});

test('서버가 알려 준 입력 오류를 요약과 해당 칸 아래에 보여 준다', async () => {
  const weekdayError = '수강할 수 있는 요일을 하나 이상 선택해 주세요.';
  axios.post.mockRejectedValue({ response: { data: { code: 'INVALID_INPUT', message: '입력 내용을 확인해 주세요.',
    errors: [{ field: 'availableWeekdays', message: weekdayError }] } } });
  render(<ClassSurveyPage />);
  await fillApplicant();
  chooseCourse('바이올린');
  fireEvent.click(within(choiceCard()).getByRole('radio', { name: '다른 요일/시간이면 수강할 수 있음' }));
  fireEvent.click(screen.getByRole('checkbox', { name: '월 16:00~' }));
  submit();

  expect(await screen.findByRole('alert')).toHaveTextContent('입력 내용을 확인해 주세요.');
  expect(within(choiceCard()).getByText(weekdayError)).toBeInTheDocument();
});

test('같은 수강생이 같은 강좌로 이미 냈으면 접수하지 않고 문의처를 안내한다', async () => {
  const message = '이 수강생은 바이올린에 이미 응답했습니다. 내용을 바꾸시려면 테스트 기관(02-000-0000)로 문의해 주세요.';
  axios.post.mockRejectedValue({ response: { status: 409, data: { code: 'ALREADY_SUBMITTED', message, errors: [] } } });
  render(<ClassSurveyPage />);
  await fillApplicant();
  chooseCourse('바이올린');
  fireEvent.click(within(choiceCard()).getByRole('radio', { name: '바이올린 A (화) 16:00~17:00' }));
  submit();

  expect(await screen.findByRole('alert')).toHaveTextContent(message);
  expect(screen.getByText('이 수강생은 이 강좌에 이미 응답했습니다.')).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /^응답이 접수되었습니다./ })).not.toBeInTheDocument();
});

test('마감된 설문은 입력 화면 대신 마감 안내를 보여 준다', async () => {
  axios.get.mockResolvedValue({ data: { ...surveyConfig, open: false } });
  render(<ClassSurveyPage />);

  expect(await screen.findByText('설문이 마감되었습니다')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '응답 제출하기' })).not.toBeInTheDocument();
});

test('설정을 불러오지 못하면 다시 불러오기를 안내한다', async () => {
  axios.get.mockRejectedValueOnce(new Error('network'));
  render(<ClassSurveyPage />);

  fireEvent.click(await screen.findByRole('button', { name: '다시 불러오기' }));
  expect(await screen.findByRole('heading', { name: surveyConfig.title })).toBeInTheDocument();
});

test('안내 문구는 조사 목적을 빨간 굵은 글씨로, 부탁 문장을 굵은 글씨로 보여 준다', async () => {
  render(<ClassSurveyPage />);
  await screen.findByRole('heading', { name: surveyConfig.title });

  expect(screen.getByText('2027년부터 토요일 강좌가 평일로 변경됩니다.')).toBeInTheDocument();
  expect(screen.getByText(/수강 기회를 먼저 제공하기 위해 수강 의향을 조사하고자 합니다!/)).toHaveClass('cs-intro-alert');
  expect(screen.getByText('변경된 수업 요일과 시간에도 계속 수강하실지 알려주세요.')).toHaveClass('cs-intro-ask');
  expect(screen.getByText(/토요일 강좌를 2개 이상 듣는다면 강좌별로 참여해 주세요!/)).toHaveClass('cs-intro-note');
});

test('나이 제한을 끄면 생년월일은 받되 모든 강좌·반을 고를 수 있다', async () => {
  axios.get.mockResolvedValue({ data: { ...surveyConfig, ageLimits: false } });
  render(<ClassSurveyPage />);
  await screen.findByRole('heading', { name: surveyConfig.title });
  fireEvent.click(screen.getByLabelText(/개인정보 수집·이용에 동의합니다/));
  typeName('테스트학생');
  type(BIRTH, '220301');

  expect(screen.queryByText(/나이 대상 아님/)).not.toBeInTheDocument();
  expect(screen.queryByText(/나이에 맞지 않는 강좌는 고를 수 없습니다/)).not.toBeInTheDocument();
  screen.getAllByRole('radio').forEach(radio => expect(radio).toBeEnabled());
  chooseCourse('영어동요');
  expect(within(choiceCard()).getByRole('radio', { name: '영어동요 소수정예 (월) 15:00~16:00 / 만 5~6세' })).toBeEnabled();
  expect(within(choiceCard()).queryByText(/나이에 맞지 않는 반은 고를 수 없습니다/)).not.toBeInTheDocument();
});
