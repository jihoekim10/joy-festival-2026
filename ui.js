// ===== 모달 & 토스트 시스템 (사이트 디자인 토큰 사용) =====
// window.ui.modal(html, opts) — 모달 열기
// window.ui.toast(msg, kind)  — 토스트 표시
// window.ui.closeModal()      — 모달 닫기
(function () {
  if (window.ui) return;

  // 모달 루트가 없으면 생성
  function ensureRoot() {
    let root = document.getElementById("ui-root");
    if (!root) {
      root = document.createElement("div");
      root.id = "ui-root";
      document.body.appendChild(root);
    }
    return root;
  }

  // 토스트 컨테이너
  function ensureToastBox() {
    let box = document.getElementById("ui-toast-box");
    if (!box) {
      box = document.createElement("div");
      box.id = "ui-toast-box";
      document.body.appendChild(box);
    }
    return box;
  }

  // 외부 클릭/ESC로 닫기
  function closeModal() {
    const overlay = document.querySelector(".ui-modal-overlay");
    if (!overlay) return;
    overlay.classList.add("closing");
    setTimeout(() => {
      overlay.remove();
      document.body.classList.remove("ui-no-scroll");
    }, 220);
  }

  // 모달 열기: html을 본문으로, opts.title로 헤더
  function modal(html, opts = {}) {
    const root = ensureRoot();
    const overlay = document.createElement("div");
    overlay.className = "ui-modal-overlay";
    overlay.innerHTML = `
      <div class="ui-modal" role="dialog" aria-modal="true" aria-label="${opts.title || "알림"}">
        <button class="ui-modal-close" type="button" aria-label="닫기">✕</button>
        ${opts.title ? `<h3 class="ui-modal-title">${opts.title}</h3>` : ""}
        <div class="ui-modal-body">${html}</div>
      </div>`;
    root.appendChild(overlay);
    document.body.classList.add("ui-no-scroll");
    // 닫기 핸들러
    overlay.querySelector(".ui-modal-close").addEventListener("click", closeModal);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
    // 다음 프레임에 열림 트랜지션
    requestAnimationFrame(() => overlay.classList.add("open"));
    // ESC 닫기
    const onKey = (e) => { if (e.key === "Escape") { closeModal(); document.removeEventListener("keydown", onKey); } };
    document.addEventListener("keydown", onKey);
    // 포커스
    const focusable = overlay.querySelector("input, select, textarea, button");
    if (focusable) setTimeout(() => focusable.focus(), 60);
    return overlay;
  }

  // 토스트: kind = "success" | "error" | "info"
  function toast(msg, kind = "info") {
    const box = ensureToastBox();
    const t = document.createElement("div");
    t.className = `ui-toast ui-toast-${kind}`;
    const icon = kind === "success" ? "✓" : kind === "error" ? "⚠" : "ℹ";
    t.innerHTML = `<span class="ui-toast-icon">${icon}</span><span>${msg}</span>`;
    box.appendChild(t);
    requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => {
      t.classList.remove("show");
      setTimeout(() => t.remove(), 320);
    }, 3800);
  }

  window.ui = { modal, closeModal, toast, ensureRoot };
})();
