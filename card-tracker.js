// ===== 카드 클릭 추적 (Supabase) =====
// 메인 구역 카드(.feature-card), 타임테이블(.timeline-item), .artist-card, .booth-card,
// .workshop-card 의 클릭을 DB에 기록합니다.
// 클릭 수는 프론트엔드에 표시하지 않고 서버에만 누적됩니다 (관리자는 DB/RPC로 조회).
// 의존: <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
//       <script src="supabase-client.js"></script>  (window.sb 초기화)

(function () {
  if (!window.sb) {
    console.warn("[card-tracker] Supabase 클라이언트가 없어 추적을 시작하지 못했습니다.");
    return;
  }

  const sb = window.sb;
  const page = location.pathname.split("/").pop() || "index.html";

  // 브라우저 지문 (중복 완화용, 식별 불가능한 해시)
  function fingerprint() {
    const raw = navigator.userAgent + "|" + (navigator.language || "") + "|" + screen.width;
    let h = 0;
    for (let i = 0; i < raw.length; i++) h = ((h << 5) - h + raw.charCodeAt(i)) | 0;
    return "fp_" + Math.abs(h).toString(36);
  }
  const fp = fingerprint();

  // 카드 정보 추출 (요소 -> { card_type, card_name, zone_code })
  function describeCard(el) {
    if (el.classList.contains("zone-tile")) {
      const code = (el.querySelector(".zone-key") || {}).textContent;
      const name = (el.querySelector(".zone-name") || {}).textContent;
      return { card_type: "zone", card_name: (name || "zone").trim(), zone_code: code ? code.trim() : null };
    }
    // 메인 페이지 구역 카드: 태그 "A · 무대"에서 구역 코드 A를 추출
    if (el.classList.contains("feature-card")) {
      const tag = (el.querySelector(".feature-card-tag") || {}).textContent || "";
      const name = (el.querySelector(".feature-card-title") || {}).textContent;
      return { card_type: "zone", card_name: (name || "zone").trim(), zone_code: tag.split("·")[0].trim() || null };
    }
    // 라인업 타임테이블: 아티스트 카드와 같은 이름이면 합산됨
    if (el.classList.contains("timeline-item")) {
      const name = (el.querySelector(".timeline-artist") || {}).textContent;
      return { card_type: "artist", card_name: (name || "artist").trim(), zone_code: null };
    }
    if (el.classList.contains("artist-card")) {
      const name = (el.querySelector(".artist-name") || {}).textContent;
      return { card_type: "artist", card_name: (name || "artist").trim(), zone_code: null };
    }
    if (el.classList.contains("booth-card")) {
      const name = (el.querySelector(".booth-name") || {}).textContent;
      return { card_type: "booth", card_name: (name || "booth").trim(), zone_code: null };
    }
    if (el.classList.contains("workshop-card")) {
      const h4 = el.querySelector("h4");
      const wsApply = el.querySelector(".ws-apply");
      const name = (h4 && h4.textContent) || (wsApply && wsApply.dataset.program) || "workshop";
      return { card_type: "workshop", card_name: name.trim(), zone_code: null };
    }
    return null;
  }

  const cardSelector = ".zone-tile, .feature-card, .timeline-item, .artist-card, .booth-card, .workshop-card";
  const cards = Array.from(document.querySelectorAll(cardSelector));

  // 클릭 추적: DB에만 기록 (프론트엔드 표시 없음)
  cards.forEach((el) => {
    el.addEventListener("click", () => {
      const info = describeCard(el);
      if (!info) return;
      // 주의: RLS INSERT 정책이 PostgREST 스키마 캐시에 즉시 반영되지 않는
      //       Supabase 플랫폼 이슈가 있어, 직접 INSERT 대신 security definer RPC로 우회 기록.
      sb.rpc("log_card_click", {
        p_card_type: info.card_type,
        p_card_name: info.card_name,
        p_zone_code: info.zone_code,
        p_page: page,
        p_fingerprint: fp,
      })
        .then(({ error }) => {
          // supabase-js는 서버 오류를 reject하지 않고 error로 돌려줌
          if (error) console.warn("[card-tracker] 기록 실패", error.message || error);
        }, (err) => console.warn("[card-tracker] 기록 실패", err.message || err));
    });
  });
})();
