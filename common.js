// ===== 공통 스크립트 (모든 페이지에서 사용) =====

// 햄버거 메뉴 (콘솔 크롬 — navWords 토글)
const hamburger = document.getElementById("hamburger");
const navWords = document.getElementById("navWords");
if (hamburger && navWords) {
  hamburger.addEventListener("click", () => {
    const open = navWords.classList.toggle("open");
    hamburger.setAttribute("aria-expanded", open);
  });
  navWords.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      navWords.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
    });
  });
}

// 부드러운 스무스 스크롤 (내부 링크)
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    const targetId = anchor.getAttribute("href");
    if (targetId.length > 1) {
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }
  });
});

// ===== AOS (Animate On Scroll) =====
// data-aos 속성을 가진 요소가 화면에 들어오면 .aos-in 클래스를 붙여 등장시킵니다.
// 옵션: data-aos="fade-up|fade-down|fade-left|fade-right|zoom-in|zoom-out|flip-up|flip-left|group"
//       data-aos-delay="150" (ms 단위 지연)
function initAOS() {
  const els = document.querySelectorAll("[data-aos]");
  if (!els.length) return;

  els.forEach((el) => {
    const delay = parseInt(el.dataset.aosDelay || "0", 10);
    if (delay) el.style.setProperty("--aos-delay", delay + "ms");

    // group 모드: 자식에 순차 stagger 자동 적용
    if (el.dataset.aos === "group") {
      Array.from(el.children).forEach((child, i) => {
        child.style.setProperty("--aos-stagger", `${Math.min(i, 8) * 80}ms`);
      });
    }
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("aos-in");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
  );

  els.forEach((el) => observer.observe(el));
}

if (document.readyState !== "loading") initAOS();
else document.addEventListener("DOMContentLoaded", initAOS);
