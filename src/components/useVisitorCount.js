import { useEffect, useState } from 'react';

// 방문자 수: 하루(KST)에 한 번만 늘리고, 그 뒤로는 조회만 한다. (푸터에서 옮겨 온 기존 동작 그대로)
export function useVisitorCount() {
  const [counts, setCounts] = useState({ today: null, total: null });

  useEffect(() => {
    const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8080';
    const today = new Date().toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul' }).replace(/\. /g, '-').replace('.', '');
    const lastVisitDate = localStorage.getItem('visitor_date');

    const request = (init) => fetch(`${API_BASE}/api/visitor/count`, init)
      .then((res) => { if (!res.ok) throw new Error(res.status); return res.json(); })
      .then((data) => { setCounts({ today: data.today, total: data.total }); });
    const fetchCountOnly = () => request().catch(() => {});

    if (lastVisitDate === today) {
      fetchCountOnly();
      return;
    }
    request({ method: 'POST' })
      .then(() => localStorage.setItem('visitor_date', today))
      .catch(fetchCountOnly);
  }, []);

  return counts;
}
