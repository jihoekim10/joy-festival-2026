// ===== 상세 페이지 전용 스크립트 =====

// 라인업: 날짜 탭 전환
const dayTabs = document.querySelectorAll(".day-tab");
const timelines = document.querySelectorAll(".timeline");
dayTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const day = tab.dataset.day;
    dayTabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    timelines.forEach((tl) => {
      tl.classList.toggle("active", tl.dataset.day === day);
    });
    // 탭 섹션으로 부드럽게 스크롤
    const sec = document.getElementById("schedule");
    if (sec) {
      const top = sec.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: "smooth" });
    }
  });
});

// 푸드존: 국가 필터
const chips = document.querySelectorAll(".chip");
const boothCards = document.querySelectorAll(".booth-card");
chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const country = chip.dataset.country;
    chips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    boothCards.forEach((card) => {
      const match = country === "all" || card.dataset.country === country;
      card.style.display = match ? "" : "none";
    });
  });
});

// 워크숍: 신청 버튼 → 폼으로 스크롤 + 선택
const applyButtons = document.querySelectorAll(".ws-apply");
const wsSelect = document.getElementById("wsProgram");
applyButtons.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    if (btn.classList.contains("ws-full")) {
      e.preventDefault();
      return;
    }
    const program = btn.dataset.program;
    if (wsSelect && program) {
      wsSelect.value = program;
      const form = document.getElementById("applyForm");
      if (form) {
        const top = form.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }
  });
});

// 신청 폼 제출 (백엔드 API /api/workshop-applications 사용)
const applyForm = document.getElementById("applyForm");
const successBox = document.getElementById("formSuccess");
if (applyForm) {
  applyForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(applyForm);
    const payload = {
      name: fd.get("wsName"),
      phone: fd.get("wsPhone"),
      date: fd.get("wsDate"),
      program: fd.get("wsProgram"),
      message: fd.get("wsMsg"),
    };
    const submitBtn = applyForm.querySelector(".form-submit");
    if (submitBtn) {
      submitBtn.disabled = true;
      const orig = submitBtn.textContent;
      submitBtn.textContent = "처리 중…";
      try {
        await window.api.applyWorkshop(payload);
        if (successBox) {
          successBox.classList.add("show");
          successBox.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        applyForm.reset();
        setTimeout(() => { if (successBox) successBox.classList.remove("show"); }, 5000);
        if (window.ui) window.ui.toast("신청이 완료되었습니다!", "success");
      } catch (err) {
        if (window.ui) window.ui.toast(err.message || "신청 처리에 실패했습니다.", "error");
        else alert(err.message || "신청 처리에 실패했습니다.");
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = orig; }
      }
    }
  });
}

// 상세 페이지 요소 등장은 common.js의 AOS가 담당 (data-aos 속성 사용)
