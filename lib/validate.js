'use strict';

// ===== 입력 검증/정제 헬퍼 =====

// 문자열 트림 + 길이 제한
function str(v, max = 500) {
  if (typeof v !== 'string') return '';
  return v.trim().slice(0, max);
}

// 연락처: 숫자/하이픈/플러스/공백 7~20자
function phone(v) {
  const s = str(v, 20);
  return /^[\d+\-\s]{7,20}$/.test(s) ? s : '';
}

// 이메일 기본 형식 검증
function email(v) {
  const s = str(v, 254);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : '';
}

// 정수 범위 제한 (기본값)
function int(v, min, max, def) {
  const n = Number(v);
  if (!Number.isFinite(n)) return def;
  return Math.min(Math.max(Math.trunc(n), min), max);
}

// 허용된 enum 값만 통과
function enumVal(v, allowed) {
  const s = str(v, 50).toLowerCase();
  return allowed.includes(s) ? s : null;
}

module.exports = { str, phone, email, int, enumVal };
