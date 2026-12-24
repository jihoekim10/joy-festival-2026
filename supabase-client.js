// ===== Supabase 클라이언트 (모든 페이지 공용) =====
// UMD 빌드(supabase.min.js)가 먼저 로드되어 window.supabase.createClient 를 노출합니다.
// 공개 키(publishable key)는 클라이언트 노출이 안전하도록 설계되었습니다.
(function () {
  if (window.sb) return; // 중복 초기화 방지

  const SUPABASE_URL = "https://kqpxfhkklkqpuaxkqkgg.supabase.co";
  const SUPABASE_KEY = "sb_publishable_GzUBJMyENTEVbcURFzBWGA_XcGb54Fy";

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.warn("[Supabase] UMD 라이브러리가 로드되지 않아 클라이언트를 초기화하지 못했습니다.");
    return;
  }

  // 전역에 노출: 다른 스크립트에서 window.sb 로 접근
  window.sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false }, // 공개 사이트: 세션 저장 불필요
    // 링크 클릭으로 페이지를 떠나도 클릭 기록 요청이 취소되지 않도록 유지
    global: { fetch: (url, options) => fetch(url, { ...options, keepalive: true }) },
  });
})();
