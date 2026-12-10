import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import axios from 'axios';
import ClassSurveyAdminPage from './ClassSurveyAdminPage';
import { surveyConfig } from './testConfig';

jest.mock('axios', () => ({ get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() }));

const TOKEN = 'test-token';
const headers = { 'X-Survey-Admin-Token': TOKEN };

const summary = {
  title: surveyConfig.title, closesAt: null, open: true, totalResponses: 3, totalStudents: 3, lastSubmittedAt: '2026-12-03T10:05:00',
  courses: [{
    courseId: 'violin', name: '바이올린', respondents: 3, attend: 2, conditional: 1, decline: 0,
    classes: [
      { classId: 'violin-a', name: '바이올린 A', weekday: 'TUE', startTime: '16:00', endTime: '17:00', room: '합주실', capacity: null, minAge: 7, maxAge: null, applicants: 0 },
      { classId: 'violin-b', name: '바이올린 B', weekday: 'TUE', startTime: '17:00', endTime: '18:00', room: '합주실', capacity: 1, minAge: null, maxAge: null, applicants: 2 },
    ],
    availability: [{ code: 'MON', label: '월 16:00~', count: 1 }, { code: 'TUE', label: '화 16:00~', count: 0 }],
  }],
  conflicts: [{ childName: '학생3', birthDate: '2015-01-01',
    classes: ['바이올린 A (화) 16:00~17:00', 'K-POP 댄스 초급 (화) 16:00~17:00'] }],
  reviews: [{ code: 'NO_BIRTH_DATE', label: '생년월일 없음', count: 1 }, { code: 'RETIRED_CLASS', label: '없어진 반', count: 1 }],
};
const responses = {
  content: [
    { id: 7, childName: '학생1', birthDate: '2016-05-20', courseId: 'violin', intent: 'ATTEND', classId: 'violin-b',
      availableWeekdays: [], comment: null, createdAt: '2026-12-03T10:00:00', issues: [] },
    { id: 8, childName: '학생2', birthDate: null, courseId: 'violin', intent: 'CONDITIONAL', classId: null,
      availableWeekdays: ['MON', 'THU'], comment: null, createdAt: '2026-12-03T10:05:00', issues: ['생년월일 없음'] },
    { id: 9, childName: '학생4', birthDate: '2021-05-01', courseId: 'violin', intent: 'ATTEND', classId: 'english-ballet-kids',
      availableWeekdays: [], comment: null, createdAt: '2026-12-03T10:06:00', issues: ['없어진 반'] },
  ],
  page: 0, size: 20, totalElements: 3, totalPages: 1,
};

beforeEach(() => {
  jest.clearAllMocks();
  sessionStorage.clear();
  axios.get.mockImplementation(url => Promise.resolve({
    data: url === '/api/class-survey/admin/summary' ? summary : url === '/api/class-survey/config' ? surveyConfig : responses,
  }));
});

const loggedIn = () => { sessionStorage.setItem('bhbc.classSurvey.adminToken', TOKEN); render(<ClassSurveyAdminPage />); };

test('설문 비밀번호로 로그인하면 결과 화면을 연다', async () => {
  axios.post.mockResolvedValue({ data: { token: TOKEN, expiresAt: '2026-12-03T18:00:00Z' } });
  render(<ClassSurveyAdminPage />);

  fireEvent.change(screen.getByLabelText('관리자 비밀번호'), { target: { value: 'secret' } });
  fireEvent.click(screen.getByRole('button', { name: '들어가기' }));

  expect(await screen.findByRole('heading', { name: '평일 강좌 수요조사 결과' })).toBeInTheDocument();
  expect(axios.post).toHaveBeenCalledWith('/api/class-survey/admin/login', { password: 'secret' });
  expect(axios.get).toHaveBeenCalledWith('/api/class-survey/admin/summary', { headers });
});

test('비밀번호가 틀리면 서버 메시지를 보여 주고 로그인 화면에 머문다', async () => {
  axios.post.mockRejectedValue({ response: { status: 401, data: { message: '비밀번호가 맞지 않습니다.' } } });
  render(<ClassSurveyAdminPage />);

  fireEvent.change(screen.getByLabelText('관리자 비밀번호'), { target: { value: 'wrong' } });
  fireEvent.click(screen.getByRole('button', { name: '들어가기' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('비밀번호가 맞지 않습니다.');
  expect(sessionStorage.getItem('bhbc.classSurvey.adminToken')).toBeNull();
});

test('반별 희망 인원과 정원 판단, 가능 요일, 응답별 수강 의향을 보여 준다', async () => {
  loggedIn();
  const violin = await screen.findByRole('region', { name: /바이올린/ });

  // 맨 위 숫자 타일: 할 일(확인 필요·시간 겹침)이 있으면 글자로도 알려 준다.
  const kpis = screen.getByRole('region', { name: '한눈에 보기' });
  expect(within(kpis).getByRole('link', { name: /총 응답\s*3건/ })).toBeInTheDocument();
  expect(within(kpis).getByText('3명')).toBeInTheDocument();
  expect(within(kpis).getByRole('link', { name: /확인 필요\s*2건\s*정리할 응답이 있습니다/ })).toBeInTheDocument();
  expect(within(kpis).getByRole('link', { name: /시간 겹침\s*1명/ })).toBeInTheDocument();
  expect(within(kpis).getByText('응답 받는 중')).toBeInTheDocument();
  expect(screen.getByText(/^마지막 응답 2026-12-03 10:05/)).toBeInTheDocument();
  // 강좌 비교 표: 의향 수를 글자로 적고, 희망이 가장 많은 반을 보여 준다.
  const overview = screen.getByRole('region', { name: '강좌별 한눈 비교' });
  expect(within(overview).getByText(/가배정 수강/)).toHaveTextContent('가배정 수강 2 · 다른 요일 가능 1 · 수강 불가 0');
  expect(within(overview).getByRole('cell', { name: '바이올린 B 2명' })).toBeInTheDocument();
  // 반마다 대상 나이를 설문 화면과 같은 기준으로 보여 준다.
  expect(within(violin).getByRole('cell', { name: '만 7세 이상' })).toBeInTheDocument();
  expect(within(violin).getByRole('cell', { name: '제한 없음' })).toBeInTheDocument();
  expect(within(violin).getByText('희망자 없음')).toBeInTheDocument();
  expect(within(violin).getByText('정원 초과')).toBeInTheDocument();
  expect(within(violin).getByText('2 / 정원 1')).toBeInTheDocument();
  expect(within(violin).getByText(/월 16:00~/)).toHaveTextContent('1명');
  expect(within(violin).queryByText(/화 16:00~/)).not.toBeInTheDocument();
  const conflicts = screen.getByRole('region', { name: '시간이 겹치는 수강생 1명' });
  expect(within(conflicts).getByText(/2015-01-01 \(만 \d+세\)/))
    .toHaveTextContent('바이올린 A (화) 16:00~17:00 / K-POP 댄스 초급 (화) 16:00~17:00');

  expect(await screen.findByRole('cell', { name: /^2016-05-20 \(만 \d+세\)$/ })).toBeInTheDocument();
  // 생년월일 없이 낸 예전 응답은 관리자가 정리할 수 있게 "생년월일 없음"으로 보인다.
  expect(screen.getByRole('cell', { name: '생년월일 없음' })).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: '학생2 생년월일 없음' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: '수강생' })).toBeInTheDocument();
  // 지금은 없는 반을 고른 응답은 반 id 앞에 "(없어진 반)"을 붙인다.
  expect(screen.getByRole('cell', { name: '(없어진 반) english-ballet-kids' })).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: '바이올린 B (화) 17:00~18:00' })).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: '다른 요일/시간이면 수강할 수 있음: 월 16:00~, 목 16:00~' })).toBeInTheDocument();
});

test('확인을 받은 뒤에만 응답을 삭제하고 목록을 다시 불러온다', async () => {
  const confirm = jest.spyOn(window, 'confirm');
  axios.delete.mockResolvedValue({});
  loggedIn();
  const remove = await screen.findByRole('button', { name: '학생1 수강생 응답 삭제' });

  confirm.mockReturnValueOnce(false);
  fireEvent.click(remove);
  expect(axios.delete).not.toHaveBeenCalled();

  confirm.mockReturnValueOnce(true);
  fireEvent.click(remove);
  await waitFor(() => expect(axios.delete).toHaveBeenCalledWith('/api/class-survey/admin/responses/7', { headers }));
  expect(await screen.findByText('응답을 삭제했습니다.')).toBeInTheDocument();
  confirm.mockRestore();
});

test('확인이 필요한 응답을 종류별로 알려 주고, 그 응답만 모아 볼 수 있다', async () => {
  loggedIn();
  const review = await screen.findByRole('region', { name: /확인이 필요한 응답/ });

  expect(within(review).getByText('2건')).toBeInTheDocument();
  expect(within(review).getByText(/생년월일을 받기 전에 들어온 응답입니다/)).toBeInTheDocument();
  expect(within(review).getByText(/지금은 없는 반/)).toBeInTheDocument();
  expect(axios.get).toHaveBeenCalledWith('/api/class-survey/admin/responses',
    { params: { page: 0, size: 20, review: false }, headers });

  fireEvent.click(within(review).getByRole('button', { name: '확인이 필요한 응답만 보기' }));
  await waitFor(() => expect(axios.get).toHaveBeenCalledWith('/api/class-survey/admin/responses',
    { params: { page: 0, size: 20, review: true }, headers }));
  expect(await screen.findByRole('heading', { name: /^확인이 필요한 응답 3건$/ })).toBeInTheDocument();
  expect(within(review).getByRole('button', { name: '전체 응답 보기' })).toBeInTheDocument();
});

test('응답 목록을 강좌·이름으로 거르고, 조건을 지울 수 있다', async () => {
  loggedIn();
  const list = await screen.findByRole('region', { name: /^응답 목록/ });
  const lastParams = () => axios.get.mock.calls.filter(([url]) => url === '/api/class-survey/admin/responses').at(-1)[1].params;

  fireEvent.change(within(list).getByLabelText('토요 강좌'), { target: { value: 'violin' } });
  await waitFor(() => expect(lastParams()).toEqual({ page: 0, size: 20, review: false, course: 'violin' }));

  fireEvent.change(within(list).getByLabelText('수강생 이름'), { target: { value: ' 학생 ' } });
  fireEvent.click(within(list).getByRole('button', { name: '찾기' }));
  await waitFor(() => expect(lastParams()).toEqual({ page: 0, size: 20, review: false, course: 'violin', q: '학생' }));

  fireEvent.click(within(list).getByRole('checkbox', { name: '확인이 필요한 응답만' }));
  await waitFor(() => expect(lastParams()).toEqual({ page: 0, size: 20, review: true, course: 'violin', q: '학생' }));

  fireEvent.click(await screen.findByRole('button', { name: '조건 지우기' }));
  await waitFor(() => expect(lastParams()).toEqual({ page: 0, size: 20, review: false }));
  expect(screen.getByLabelText('수강생 이름')).toHaveValue('');
});

test('강좌 비교 표에서 그 강좌 응답만 바로 볼 수 있다', async () => {
  loggedIn();
  fireEvent.click(await screen.findByRole('button', { name: '바이올린 응답만 보기' }));

  await waitFor(() => expect(axios.get).toHaveBeenCalledWith('/api/class-survey/admin/responses',
    { params: { page: 0, size: 20, review: false, course: 'violin' }, headers }));
  expect(screen.getByLabelText('토요 강좌')).toHaveValue('violin');
});

test('엑셀 다운로드는 xlsx 파일 이름으로 내려받는다', async () => {
  const createObjectURL = jest.fn(() => 'blob:excel');
  const revokeObjectURL = jest.fn();
  Object.assign(URL, { createObjectURL, revokeObjectURL });
  const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function save() {
    expect(this.download).toMatch(/^평일강좌_수요조사_\d{4}-\d{2}-\d{2}\.xlsx$/);
  });
  loggedIn();

  fireEvent.click(await screen.findByRole('button', { name: '엑셀 다운로드' }));
  await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
  expect(axios.get).toHaveBeenCalledWith('/api/class-survey/admin/responses/export', { responseType: 'blob', headers });
  expect(revokeObjectURL).toHaveBeenCalledWith('blob:excel');
  click.mockRestore();
});

test('관리자가 마감 시각을 정하고 지울 수 있다', async () => {
  const confirm = jest.spyOn(window, 'confirm').mockReturnValue(true);
  axios.put.mockResolvedValue({ data: {} });
  loggedIn();
  const input = await screen.findByLabelText('마감 날짜·시간');
  expect(screen.getByText(/마감 시각이 정해지지 않았습니다/)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '마감 해제' })).not.toBeInTheDocument();

  fireEvent.change(input, { target: { value: '2099-12-09T23:59' } });
  fireEvent.click(screen.getByRole('button', { name: '마감 시각 설정' }));
  await waitFor(() => expect(axios.put).toHaveBeenCalledWith('/api/class-survey/admin/closes-at',
    { closesAt: '2099-12-09T23:59' }, { headers }));
  expect(confirm).not.toHaveBeenCalled();
  expect(await screen.findByText('마감 시각을 2099-12-09 23:59(으)로 설정했습니다.')).toBeInTheDocument();
  confirm.mockRestore();
});

test('마감 시각이 있으면 보여 주고, 해제하면 null을 보낸다', async () => {
  const confirm = jest.spyOn(window, 'confirm').mockReturnValue(true);
  axios.put.mockResolvedValue({ data: {} });
  axios.get.mockImplementation(url => Promise.resolve({
    data: url === '/api/class-survey/admin/summary' ? { ...summary, closesAt: '2026-12-09T23:59:00', open: false }
      : url === '/api/class-survey/config' ? surveyConfig : responses,
  }));
  loggedIn();

  expect(await screen.findByText(/마감 시각: 2026-12-09 23:59/)).toHaveTextContent('마감됨');
  expect(screen.getByLabelText('마감 날짜·시간')).toHaveValue('2026-12-09T23:59');
  fireEvent.click(screen.getByRole('button', { name: '마감 해제' }));
  await waitFor(() => expect(axios.put).toHaveBeenCalledWith('/api/class-survey/admin/closes-at',
    { closesAt: null }, { headers }));
  confirm.mockRestore();
});

test('로그인이 만료되면(401) 토큰을 지우고 로그인 화면으로 돌아간다', async () => {
  axios.get.mockRejectedValue({ response: { status: 401 } });
  loggedIn();

  expect(await screen.findByText('로그인 시간이 지났습니다. 다시 로그인해 주세요.')).toBeInTheDocument();
  expect(screen.getByLabelText('관리자 비밀번호')).toBeInTheDocument();
  expect(sessionStorage.getItem('bhbc.classSurvey.adminToken')).toBeNull();
});

test('로그아웃하면 토큰을 지운다', async () => {
  loggedIn();
  fireEvent.click(await screen.findByRole('button', { name: '로그아웃' }));

  expect(screen.getByRole('status')).toHaveTextContent('로그아웃했습니다.');
  expect(sessionStorage.getItem('bhbc.classSurvey.adminToken')).toBeNull();
});
