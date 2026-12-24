'use strict';

// ===== 축제 ID 리졸버 (캐시) =====
// 단일 축제 사이트이므로 festivals 테이블의 첫 행을 사용합니다.
const { getSupabase } = require('./supabase');

let cachedFestivalId = null;

async function getFestivalId() {
  if (cachedFestivalId) return cachedFestivalId;
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.from('festivals').select('id').limit(1).maybeSingle();
  if (error || !data) {
    console.error('[festival] lookup error', error && error.message);
    return null;
  }
  cachedFestivalId = data.id;
  return cachedFestivalId;
}

module.exports = { getFestivalId };
