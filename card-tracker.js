// ===== 카드 클릭 추적 (백엔드 API + Supabase RPC 폴백) =====
// 메인 구역 카드(.feature-card), 타임테이블(.timeline-item), .artist-card, .booth-card,
// .workshop-card 의 클릭을 서버에 기록합니다.
// 우선순위: 1) 백엔드 /api/clicks  2) 기존 Supabase RPC(log_card_click) 폴백
// 의존: <script src="api-client.js"></script> (window.api)
//       <script src="supabase-client.js"></script> (window.sb) — 폴백용

(function () {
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
    if (el.classList.contains("feature-card")) {
      const tag = (el.querySelector(".feature-card-tag") || {}).textContent || "";
      const name = (el.querySelector(".feature-card-title") || {}).textContent;
      return { card_type: "zone", card_name: (name || "zone").trim(), zone_code: tag.split("·")[0].trim() || null };
    }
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

  // 기록 함수: 백엔드 API 우선, 실패 시 Supabase RPC 폴백
  async function log(info) {
    const payload = {
      card_type: info.card_type,
      card_name: info.card_name,
      zone_code: info.zone_code,
      page,
      fingerprint: fp,
    };
    // 1) 백엔드 API
    if (window.api && window.api.logClick) {
      try {
        await window.api.logClick(payload);
        return;
      } catch (err) {
        // 실패 시 폴백으로 진행
        console.warn("[card-tracker] 백엔드 기록 실패, 폴백 시도:", err.message);
      }
    }
    // 2) 기존 Supabase RPC 폴백
    if (window.sb && window.sb.rpc) {
      try {
        const { error } = await window.sb.rpc("log_card_click", {
          p_card_type: info.card_type,
          p_card_name: info.card_name,
          p_zone_code: info.zone_code,
          p_page: page,
          p_fingerprint: fp,
        });
        if (error) console.warn("[card-tracker] RPC 기록 실패", error.message || error);
      } catch (err) {
        console.warn("[card-tracker] 폴백 실패:", err.message);
      }
    }
  }

  const cardSelector = ".zone-tile, .feature-card, .timeline-item, .artist-card, .booth-card, .workshop-card";
  const cards = Array.from(document.querySelectorAll(cardSelector));

  // 클릭 추적: DB에만 기록 (프론트엔드 표시 없음)
  cards.forEach((el) => {
    el.addEventListener("click", () => {
      const info = describeCard(el);
      if (!info) return;
      log(info);
    });
  });
})();
