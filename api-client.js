// ===== 백엔드 API 클라이언트 (모든 페이지 공용) =====
// Express 서버(/api/*)와 통신합니다.
// 페이지 어디서든 window.api 로 접근 가능합니다.
(function () {
  if (window.api) return;

  // API 기본 URL: 환경 자동 감지
  // - 같은 오리진(Render 등 백엔드가 정적 서빙)에서는 빈 문자열 → 동일 호스트 호출
  // - GitHub Pages 등 다른 호스트에서는 명시적으로 지정된 백엔드 URL 사용
  // - window.API_BASE_URL 로 덮어쓰기 가능
  function detectBase() {
    if (window.API_BASE_URL != null) return window.API_BASE_URL;
    const host = location.hostname;
    // GitHub Pages 호스트: *.github.io — 백엔드는 Render로
    if (host === "github.io" || host.endsWith(".github.io")) {
      return "https://joy-festival-2026-niy1.onrender.com";
    }
    // 로컬 개발: 서버가 3000번, 프론트가 다른 호스트일 수 있음
    if (host === "localhost" || host === "127.0.0.1") {
      // 같은 서버에서 서빙 중이면 빈 문자열, 분리 실행이면 명시
      if (location.port === "3000") return "";
      return "http://localhost:3000";
    }
    // 기본: 동일 오리진
    return "";
  }
  const BASE = detectBase();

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
