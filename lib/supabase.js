'use strict';

// ===== 서버 사이드 Supabase 클라이언트 (Service Role) =====
// Service Role 키는 모든 RLS를 우회하므로 서버에만 두고 절대 클라이언트에 노출하지 않습니다.
const { createClient } = require('@supabase/supabase-js');

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

let client = null;
let warned = false;

function getSupabase() {
  if (!url || !key) {
    if (!warned) {
      console.warn('[supabase] SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY 누락 — 쓰기/읽기 API 사용 불가');
      warned = true;
    }
    return null;
  }
  if (!client) {
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

module.exports = { getSupabase };
