# 기쁨의 축제 2026

여의도공원 도시 축제 사이트 — 정적 프론트엔드 + Express 백엔드 + Supabase 데이터베이스.

## 구조

```
.
├── server.js              Express 서버 (정적 서빙 + /api/* 라우트)
├── routes/                API 라우트 (health, clicks, workshop, reservation, …)
├── lib/                   서버 유틸 (supabase 클라이언트, 검증, 축제 ID 리졸버)
├── *.html                 정적 프론트엔드 페이지
├── *.css / *.js           프론트엔드 에셋
├── api-client.js          백엔드 API 클라이언트 (window.api)
├── ui.js / ui.css         모달 & 토스트 시스템 (window.ui)
├── app.js                 페이지별 폼/인터랙션 바인딩
├── supabase-client.js     클라이언트용 Supabase (publishable key, 폴백용)
├── render.yaml            Render 배포 설정
└── .env.example           환경변수 템플릿
```

## 백엔드 API

| 메서드 | 경로 | 설명 |
|---|---|---|
| GET | `/api/health` | 헬스 체크 |
| POST | `/api/clicks` | 카드 클릭 기록 |
| GET | `/api/clicks/stats?type=` | 카드별 클릭 집계 |
| POST | `/api/workshop-applications` | 워크숍 참여 신청 |
| POST | `/api/reservations` | 축제 예매 (확인 코드 반환) |
| POST | `/api/inquiries` | 일반 문의 |
| POST | `/api/newsletter` | 뉴스레터 구독 |
| POST | `/api/volunteer-applications` | 자원봉사 신청 |
| POST | `/api/booth-applications` | 부스 참가 신청 |
| POST | `/api/sponsorship-inquiries` | 후원 문의 |
| GET | `/api/polls/active` | 활성 투표 + 집계 |
| POST | `/api/polls/:id/vote` | 투표 |
| GET | `/api/lineup` | 타임테이블 |
| GET | `/api/food-booths` | 푸드 부스 + 메뉴 |
| GET | `/api/workshops` | 체험 프로그램 |
| GET | `/api/announcements` | 공식 소식 |

## 로컬 개발

```bash
npm install
cp .env.example .env   # SUPABASE_SERVICE_ROLE_KEY 채우기
npm start              # http://localhost:3000
```

## 환경변수

| 키 | 설명 |
|---|---|
| `SUPABASE_URL` | Supabase 프로젝트 URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Service Role 키 (서버 전용, 절대 클라이언트 노출 금지) |
| `PORT` | 서버 포트 (기본 3000, Render는 자동 할당) |
| `NODE_ENV` | production 시 로그 축소 |

Service Role 키는 Supabase 대시보드 → Project Settings → API → `service_role` secret key에서 복사합니다.

## Render 배포

`render.yaml`이 포함되어 있어 Render 대시보드에서 "New → Blueprint"로 연결된 GitHub 저장소를 선택하면 자동 생성됩니다. 배포 후 Environment에서 `SUPABASE_URL`과 `SUPABASE_SERVICE_ROLE_KEY`를 설정해야 쓰기 API가 동작합니다.
