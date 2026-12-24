// ===== 인덱스 페이지 전용 스크립트 =====

// 히어로 파티클 — tsparticles (야간 축제: 별/먼지가 천천히 위로 올라가며 반짝임)
// 디자인 톤에 맞춰 화이트/마젠타/블러플 혼합. styles.css의 #particles 컨테이너 사용.
if (window.tsParticles && document.getElementById("particles")) {
  tsParticles.load({
    id: "particles",
    options: {
      fullScreen: { enable: false },
      background: { color: "transparent" },
      particles: {
        number: { value: 70, density: { enable: true, width: 800, height: 600 } },
        color: { value: ["#ffffff", "#ec48bd", "#5865f2"] },
        shape: { type: "circle" },
        opacity: {
          value: { min: 0.1, max: 0.6 },
          animation: { enable: true, speed: 0.8, sync: false }
        },
        size: { value: { min: 0.5, max: 2.4 } },
        move: {
          enable: true,
          direction: "top",
          speed: 0.4,
          straight: true,
          outModes: { default: "out" },
          random: true
        },
        links: { enable: false },
        twinkle: {
          particles: { enable: true, frequency: 0.05, opacity: 1 }
        }
      },
      detectRetina: true
    }
  }).catch((err) => console.warn("[particles] 초기화 실패", err));
}

// 히어로 불꽃놀이 — 화면 밖이거나 '동작 줄이기' 설정이면 실행하지 않음
const fwCanvas = document.getElementById("fireworks");
if (fwCanvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const ctx = fwCanvas.getContext("2d");
  const colors = ["#ec48bd", "#8b95ff", "#35ed7e", "#ffd166", "#ffffff"];
  let w = 0, h = 0, sparks = [], nextBurst = 0, last = 0, raf = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = fwCanvas.clientWidth;
    h = fwCanvas.clientHeight;
    fwCanvas.width = w * dpr;
    fwCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const burst = () => {
    const narrow = w < 720;
    const x = w * (narrow ? 0.15 + Math.random() * 0.7 : 0.52 + Math.random() * 0.42);
    const y = h * (narrow ? 0.12 + Math.random() * 0.14 : 0.18 + Math.random() * 0.3);
    const color = colors[Math.floor(Math.random() * colors.length)];
    const count = narrow ? 40 : 70;
    const power = narrow ? 110 : 190;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = power * (0.45 + Math.random() * 0.55);
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color });
    }
  };

  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (now > nextBurst) {
      burst();
      nextBurst = now + 1100 + Math.random() * 1300;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    sparks = sparks.filter((s) => (s.life -= dt * 0.6) > 0);
    sparks.forEach((s) => {
      const drag = Math.pow(0.25, dt);
      s.vx *= drag;
      s.vy = s.vy * drag + 55 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      ctx.globalAlpha = s.life;
      ctx.strokeStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.09, s.y - s.vy * 0.09);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  };

  resize();
  window.addEventListener("resize", resize);
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf);
    if (entry.isIntersecting) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }).observe(fwCanvas);
}

// 네비 스크롤 시 배경 진하게
const navbar = document.getElementById("navbar");
if (navbar) {
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
  }, { passive: true });
}

// 햄버거 메뉴는 common.js가 담당 (여기서 다시 선언하면 스크립트 전체가 중단됨)

// D-Day 카운트다운 (히어로 마젠타 배지)
const ddayEl = document.querySelector(".dday-badge b");
if (ddayEl) {
  const targetDate = new Date(ddayEl.dataset.target + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24));
  if (diff > 0) ddayEl.textContent = `D-${diff}`;
  else if (diff === 0) ddayEl.textContent = "D-DAY";
  else ddayEl.textContent = `D+${Math.abs(diff)}`;
}

// 히어로 스크롤 시 D-Day 배지 페이드
const hero = document.getElementById("hero");
const ddayStrip = document.getElementById("ddayStrip");
if (hero && ddayStrip) {
  const update = () => {
    const rect = hero.getBoundingClientRect();
    if (rect.bottom <= 0) {
      ddayStrip.style.opacity = "0";
      ddayStrip.style.transform = "translateY(-20px)";
      return;
    }
    const progress = Math.min(Math.max(-rect.top, 0) / hero.offsetHeight, 1);
    ddayStrip.style.opacity = String(1 - progress * 0.9);
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}
