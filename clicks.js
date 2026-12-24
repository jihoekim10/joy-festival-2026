// ===== 클릭 통계 페이지 전용 스크립트 =====
// 백엔드 /api/clicks/stats 로 카드별 클릭 수를 조회해 화면에 렌더링합니다.
// 백엔드 실패 시 기존 Supabase RPC(get_card_click_counts)로 폴백합니다.
// 의존: api-client.js (window.api), supabase-client.js (window.sb, 폴백용)

(function () {
  // 유형 표시 라벨/클래스
  const TYPE_META = {
    zone:     { label: "구역",      cls: "zone" },
    artist:   { label: "아티스트",  cls: "artist" },
    booth:    { label: "부스",      cls: "booth" },
    workshop: { label: "체험",      cls: "workshop" },
  };

  let allRows = [];
  let activeFilter = "all";

  const fmt = (n) => Number(n || 0).toLocaleString();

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

  function renderTable(rows, grandTotal) {
    const tbody = document.getElementById("statsBody");
    const filtered = (activeFilter === "all")
      ? rows.slice()
      : rows.filter((r) => r.card_type === activeFilter);

    filtered.sort((a, b) => {
      const d = Number(b.click_count) - Number(a.click_count);
      if (d !== 0) return d;
      return String(a.card_name).localeCompare(String(b.card_name), "ko");
    });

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

  // 데이터 로드: 백엔드 API 우선, 실패 시 Supabase RPC 폴백
  async function fetchRows() {
    // 1) 백엔드 API
    if (window.api && window.api.getClickStats) {
      try {
        const res = await window.api.getClickStats("all");
        return res.rows || [];
      } catch (err) {
        console.warn("[clicks] 백엔드 조회 실패, 폴백 시도:", err.message);
      }
    }
    // 2) Supabase RPC 폴백
    if (window.sb) {
      const { data, error } = await window.sb.rpc("get_card_click_counts", { p_card_type: null });
      if (error) throw error;
      return (data || []).filter((r) => Number(r.click_count) > 0);
    }
    throw new Error("조회 수단이 없습니다.");
  }

  async function loadStats() {
    const tbody = document.getElementById("statsBody");
    tbody.innerHTML = `<tr><td colspan="5" class="stats-empty">불러오는 중…</td></tr>`;

    try {
      allRows = await fetchRows();
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="5" class="stats-empty">조회 실패: ${escapeHtml(err.message || "오류")}</td></tr>`;
      console.warn("[clicks] 조회 실패", err);
      return;
    }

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
