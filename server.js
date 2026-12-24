'use strict';

// ===== 기쁨의 축제 2026 — Express 서버 =====
// 정적 프론트엔드를 서빙하고 /api/* 백엔드 API를 제공합니다.
// Supabase Service Role 키로 DB에 쓰기/읽기를 수행합니다(키는 서버에만 존재).

require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const healthRouter = require('./routes/health');
const clicksRouter = require('./routes/clicks');
const workshopRouter = require('./routes/workshop');
const reservationRouter = require('./routes/reservation');
const inquiryRouter = require('./routes/inquiry');
const newsletterRouter = require('./routes/newsletter');
const volunteerRouter = require('./routes/volunteer');
const boothRouter = require('./routes/booth');
const sponsorshipRouter = require('./routes/sponsorship');
const pollRouter = require('./routes/poll');
const contentRouter = require('./routes/content');

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = __dirname;

// --- 보안 헤더 (CSP는 정적 사이트가 인라인 스크립트/CDN을 쓰므로 비활성화) ---
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors());
// Render는 리버스 프록시를 거치므로 X-Forwarded-* 헤더를 신뢰
// (express-rate-limit이 클라이언트 IP를 정확히 식별하도록)
app.set('trust proxy', 1);
app.use(express.json({ limit: '32kb' }));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'tiny' : 'dev'));

// --- 서버 사이드 파일 노출 차단 (정적 서빙 가드) ---
const BLOCKED_EXACT = new Set([
  '/server.js', '/package.json', '/package-lock.json',
  '/.env', '/.env.example', '/render.yaml', '/README.md',
  '/DESIGN.md', '/getdesign.md', '/skills-lock.json', '/.gitignore',
]);
const BLOCKED_PREFIXES = ['/routes/', '/lib/', '/node_modules/', '/.git/', '/.agents/'];
app.use((req, res, next) => {
  const p = req.path;
  if (BLOCKED_EXACT.has(p) || BLOCKED_PREFIXES.some((d) => p === d.slice(0, -1) || p.startsWith(d))) {
    return res.status(404).end();
  }
  next();
});

// --- API 기본 레이트 리미트 (IP당 분당 60회) ---
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.' },
});
// 폼 제출은 더 엄격 (IP당 분당 10회)
const formLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: '너무 많은 요청이 접수되었습니다. 잠시 후 다시 시도해주세요.' },
});

// --- API 라우트 ---
app.use('/api/health', healthRouter);
app.use('/api/clicks', apiLimiter, clicksRouter);
app.use('/api/workshop-applications', formLimiter, workshopRouter);
app.use('/api/reservations', formLimiter, reservationRouter);
app.use('/api/inquiries', formLimiter, inquiryRouter);
app.use('/api/newsletter', formLimiter, newsletterRouter);
app.use('/api/volunteer-applications', formLimiter, volunteerRouter);
app.use('/api/booth-applications', formLimiter, boothRouter);
app.use('/api/sponsorship-inquiries', formLimiter, sponsorshipRouter);
app.use('/api/polls', apiLimiter, pollRouter);
app.use('/api', apiLimiter, contentRouter);

// API 404
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// --- 정적 프론트엔드 서빙 ---
app.use(express.static(ROOT, {
  index: 'index.html',
  extensions: ['html'],
  setHeaders: (res, filePath) => {
    if (/\.(css|js|svg|png|jpe?g|webp|ico|woff2?)$/.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=3600');
    }
  },
}));

// --- 시작 ---
app.listen(PORT, () => {
  console.log(`기쁨의 축제 2026 서버가 포트 ${PORT}에서 실행 중입니다.`);
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.warn('[경고] SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY 환경변수가 설정되지 않았습니다.');
    console.warn('       정적 사이트는 정상 서빙되지만 쓰기 API는 동작하지 않습니다.');
    console.warn('       Render 대시보드 → Environment 에서 환경변수를 설정해주세요.');
  }
});
