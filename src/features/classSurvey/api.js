import axios from 'axios';

// 평일 강좌 수요조사(임시). 교회 메뉴와 별개로 이 주소를 직접 공유한다.
export const SURVEY_PATH = '/survey/weekday-class';
export const SURVEY_ADMIN_PATH = '/survey/weekday-class/admin';

export const fetchSurveyConfig = () => axios.get('/api/class-survey/config').then(res => res.data);
export const submitSurvey = payload => axios.post('/api/class-survey/responses', payload).then(res => res.data);

// 설문 관리자는 교회 계정이 아니라 설문 전용 비밀번호로 들어간다. 토큰은 이 탭에만 둔다.
const TOKEN_KEY = 'bhbc.classSurvey.adminToken';
export const getAdminToken = () => { try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; } };
export const clearAdminToken = () => { try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* 저장소를 못 쓰면 지울 것도 없다. */ } };
const saveAdminToken = token => { try { sessionStorage.setItem(TOKEN_KEY, token); } catch { /* 새로 고치면 다시 로그인한다. */ } };

const ADMIN_API = '/api/class-survey/admin';
const adminHeaders = () => ({ 'X-Survey-Admin-Token': getAdminToken() || '' });

export const loginSurveyAdmin = password =>
  axios.post(`${ADMIN_API}/login`, { password }).then(res => { saveAdminToken(res.data.token); return res.data; });
export const fetchSurveySummary = () =>
  axios.get(`${ADMIN_API}/summary`, { headers: adminHeaders() }).then(res => res.data);
// review: true면 정리가 필요한 응답만.
// filters: { review, course, q }. 비어 있는 강좌·이름 조건은 보내지 않는다.
export const fetchSurveyResponses = (page = 0, { review = false, course = '', q = '' } = {}, size = 20) => {
  const params = { page, size, review };
  if (course) params.course = course;
  if (q.trim()) params.q = q.trim();
  return axios.get(`${ADMIN_API}/responses`, { params, headers: adminHeaders() }).then(res => res.data);
};
// closesAt: 'YYYY-MM-DDTHH:mm'(한국 시각) 또는 null(마감 해제).
export const updateSurveyClosesAt = closesAt =>
  axios.put(`${ADMIN_API}/closes-at`, { closesAt }, { headers: adminHeaders() }).then(res => res.data);
export const deleteSurveyResponse = id =>
  axios.delete(`${ADMIN_API}/responses/${id}`, { headers: adminHeaders() });
export const downloadSurveyExcel = () =>
  axios.get(`${ADMIN_API}/responses/export`, { responseType: 'blob', headers: adminHeaders() }).then(res => res.data);

// 서버가 준 한국어 메시지를 우선 보여 주고, 없으면 기본 문구를 쓴다.
export const errorMessage = (err, fallback) => err?.response?.data?.message || fallback;
export const isLoginExpired = err => err?.response?.status === 401;
