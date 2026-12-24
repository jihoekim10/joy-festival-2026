// ===== 백엔드 API 클라이언트 (모든 페이지 공용) =====
// Express 서버(/api/*)와 통신합니다.
// 페이지 어디서든 window.api 로 접근 가능합니다.
(function () {
  if (window.api) return;

  // API 기본 URL: 같은 오리진 사용(빈 문자열). 배포 시 자동으로 같은 서버를 가리킴.
  const BASE = window.API_BASE_URL || "";

  async function request(path, options = {}) {
    const opts = {
      method: options.method || "GET",
      headers: { "Content-Type": "application/json" },
      ...options,
    };
    if (opts.body && typeof opts.body !== "string") {
      opts.body = JSON.stringify(opts.body);
    }
    // 페이지 이탈 시에도 요청이 취소되지 않도록 keepalive 유지
    const res = await fetch(BASE + path, { ...opts, keepalive: true });
    let data = null;
    const txt = await res.text();
    if (txt) {
      try { data = JSON.parse(txt); } catch { data = { raw: txt }; }
    }
    if (!res.ok) {
      const msg = (data && data.error) || `요청 실패 (${res.status})`;
      const err = new Error(msg);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  window.api = {
    // 카드 클릭 추적
    logClick: (payload) => request("/api/clicks", { method: "POST", body: payload }),

    // 클릭 통계
    getClickStats: (type) => request("/api/clicks/stats" + (type && type !== "all" ? `?type=${encodeURIComponent(type)}` : "")),

    // 워크숍 신청
    applyWorkshop: (payload) => request("/api/workshop-applications", { method: "POST", body: payload }),

    // 예매
    reserve: (payload) => request("/api/reservations", { method: "POST", body: payload }),

    // 일반 문의
    inquire: (payload) => request("/api/inquiries", { method: "POST", body: payload }),

    // 뉴스레터
    subscribeNewsletter: (email, source) => request("/api/newsletter", { method: "POST", body: { email, source } }),

    // 자원봉사
    applyVolunteer: (payload) => request("/api/volunteer-applications", { method: "POST", body: payload }),

    // 부스 참가
    applyBooth: (payload) => request("/api/booth-applications", { method: "POST", body: payload }),

    // 후원
    inquireSponsorship: (payload) => request("/api/sponsorship-inquiries", { method: "POST", body: payload }),

    // 투표
    getActivePoll: () => request("/api/polls/active"),
    votePoll: (pollId, optionId) => request(`/api/polls/${encodeURIComponent(pollId)}/vote`, {
      method: "POST",
      body: { option_id: optionId, fingerprint: window.api._fp() },
    }),

    // 읽기 전용 콘텐츠
    getLineup: () => request("/api/lineup"),
    getFoodBooths: () => request("/api/food-booths"),
    getWorkshops: () => request("/api/workshops"),
    getAnnouncements: () => request("/api/announcements"),

    // 내부용: 브라우저 지문 (중복 완화, 식별 불가능한 해시)
    _fp: () => {
      const raw = navigator.userAgent + "|" + (navigator.language || "") + "|" + screen.width;
      let h = 0;
      for (let i = 0; i < raw.length; i++) h = ((h << 5) - h + raw.charCodeAt(i)) | 0;
      return "fp_" + Math.abs(h).toString(36);
    },
  };
})();
