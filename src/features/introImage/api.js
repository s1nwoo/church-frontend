import axios from 'axios';

// 메인 화면 인트로 사진. 사진 파일은 서버가 S3(uploads/intro/)에 두고, 가장 최근에 올린 사진을 쓴다.
export const INTRO_IMAGE_ADMIN_PATH = '/admin/intro-image';
export const INTRO_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const INTRO_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** 넓은 화면(가로형)과 휴대폰(세로형) 두 자리. 권장 크기는 지금 기본 사진과 같은 비율이다. */
export const INTRO_IMAGE_SLOTS = [
  { slot: 'desktop', label: '넓은 화면 (컴퓨터·태블릿)', size: '3730 × 820 px 권장 (가로:세로 약 4.5:1)' },
  { slot: 'mobile', label: '휴대폰', size: '1080 × 1200 px 권장 (가로:세로 약 9:10)' },
];

export const fetchIntroImages = () => axios.get('/api/intro-images').then(res => res.data);
export const fetchIntroImageSlots = () => axios.get('/api/admin/intro-images').then(res => res.data);

export const uploadIntroImage = (slot, file) => {
  const formData = new FormData();
  formData.append('file', file);
  return axios.post(`/api/admin/intro-images/${slot}`, formData).then(res => res.data);
};

export const restoreIntroImage = (slot, key) =>
  axios.post(`/api/admin/intro-images/${slot}/restore`, { key }).then(res => res.data);

/** 서버에 보내기 전에 고른 파일을 확인한다. 문제가 없으면 null. 최종 확인은 서버가 한다. */
export function validateIntroImageFile(file) {
  if (!INTRO_IMAGE_TYPES.includes(file.type)) return 'JPG, PNG, WEBP 사진만 올릴 수 있습니다.';
  if (file.size > INTRO_IMAGE_MAX_BYTES) return '사진은 5MB 이하만 올릴 수 있습니다. 크기를 줄여 다시 골라 주세요.';
  return null;
}

// 서버가 준 한국어 메시지를 우선 보여 주고, 없으면 기본 문구를 쓴다.
export const errorMessage = (err, fallback) => err?.response?.data?.message || fallback;
