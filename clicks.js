// ===== 클릭 통계 페이지 전용 스크립트 =====
// Supabase의 get_card_click_counts RPC로 카드별 클릭 수를 조회해 화면에 렌더링합니다.
// 의존: supabase-client.js (window.sb)

(function () {
  if (!window.sb) {
    console.warn("[clicks] Supabase 클라이언트가 없습니다.");
    return;
  }
  const sb = window.sb;

  // 유형 표시 라벨/클래스
  const TYPE_META = {
    zone:     { label: "구역",      cls: "zone" },
    artist:   { label: "아티스트",  cls: "artist" },
    booth:    { label: "부스",      cls: "booth" },
    workshop: { label: "체험",      cls: "workshop" },
  };

  // 현재 로드된 전체 데이터 (필터링에 재사용)
  let allRows = [];
  let activeFilter = "all";

  // 숫자 포맷 (3자리 콤마)
  const fmt = (n) => Number(n || 0).toLocaleString();

  // overview 카드 채우기: 총합 + 유형별 합계
  function renderOverview(rows) {
    const totals = { zone: 0, artist: 0, booth: 0, workshop: 0 };
    let grand = 0;
    rows.forEach((r) => {
      const t = r.card_type;
      const n = Number(r.click_count) || 0;
      if (totals[t] !== undefined) totals[t] += n;
      grand += n;
    });
    document.getElementById("ovTotal").textContent = fmt(grand);
    document.getElementById("ovZone").textContent = fmt(totals.zone);
    document.getElementById("ovArtist").textContent = fmt(totals.artist);
    document.getElementById("ovBooth").textContent = fmt(totals.booth);
    document.getElementById("ovWorkshop").textContent = fmt(totals.workshop);
    return { grand, totals };
  }

  // 순위 테이블 렌더링 (필터 적용, 클릭수 내림차순)
  function renderTable(rows, grandTotal) {
    const tbody = document.getElementById("statsBody");
    const filtered = (activeFilter === "all")
      ? rows.slice()
      : rows.filter((r) => r.card_type === activeFilter);

    // 클릭수 내림차순, 동점이면 카드명 오름차순
    filtered.sort((a, b) => {
      const d = Number(b.click_count) - Number(a.click_count);
      if (d !== 0) return d;
      return String(a.card_name).localeCompare(String(b.card_name), "ko");
    });

    // 표시용 전체 합계: 필터가 all이면 전체 grand, 아니면 필터 합계
    const base = (activeFilter === "all") ? grandTotal : filtered.reduce((s, r) => s + Number(r.click_count), 0);

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="stats-empty">조회된 클릭 기록이 없습니다.</td></tr>`;
      document.getElementById("rowCount").textContent = "0개 카드";
      return;
    }

    const html = filtered.map((r, i) => {
      const n = Number(r.click_count) || 0;
      const pct = base > 0 ? (n / base * 100) : 0;
      const meta = TYPE_META[r.card_type] || { label: r.card_type, cls: "" };
      const rankCls = i < 3 ? "rank top" : "rank";
      const name = escapeHtml(r.card_name) + (r.zone_code ? ` <span style="color:var(--muted);font-size:12px">(${escapeHtml(r.zone_code)})</span>` : "");
      return `<tr>
        <td class="${rankCls}">${i + 1}</td>
        <td class="card-name">${name}</td>
        <td><span class="type-tag ${meta.cls}">${meta.label}</span></td>
        <td class="count">${fmt(n)}</td>
        <td class="share-cell">
          <div class="share-pct">${pct.toFixed(1)}%</div>
          <div class="share-bar"><div class="share-fill" style="width:${pct}%"></div></div>
        </td>
      </tr>`;
    }).join("");

    tbody.innerHTML = html;
    document.getElementById("rowCount").textContent = `${filtered.length}개 카드`;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
  }

  // 데이터 로드
  async function loadStats() {
    const tbody = document.getElementById("statsBody");
    tbody.innerHTML = `<tr><td colspan="5" class="stats-empty">불러오는 중…</td></tr>`;

    const { data, error } = await sb.rpc("get_card_click_counts", { p_card_type: null });

    if (error) {
      tbody.innerHTML = `<tr><td colspan="5" class="stats-empty">조회 실패: ${escapeHtml(error.message || "오류")}</td></tr>`;
      console.warn("[clicks] 조회 실패", error);
      return;
    }

    allRows = Array.isArray(data) ? data : [];

    // 클릭수 0인 행 제외 (카운트 0은 표시 의미 없음)
    allRows = allRows.filter((r) => Number(r.click_count) > 0);

    const { grand } = renderOverview(allRows);
    renderTable(allRows, grand);

    const now = new Date();
    document.getElementById("lastFetch").textContent =
      now.getFullYear() + "." + String(now.getMonth() + 1).padStart(2, "0") + "." +
      String(now.getDate()).padStart(2, "0") + " " +
      String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0") + ":" +
      String(now.getSeconds()).padStart(2, "0");
  }

  // 필터 칩
  document.querySelectorAll("#filterChips .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll("#filterChips .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      activeFilter = chip.dataset.type;
      const { grand } = renderOverview(allRows);
      renderTable(allRows, grand);
    });
  });

  // 새로고침 버튼
  document.getElementById("refreshBtn").addEventListener("click", loadStats);

  // 초기 로드
  if (document.readyState !== "loading") loadStats();
  else document.addEventListener("DOMContentLoaded", loadStats);
})();
