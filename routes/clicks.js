'use strict';

// ===== 카드 클릭 추적 =====
// POST /api/clicks         — 클릭 기록
// GET  /api/clicks/stats   — 카드별 집계 (기존 get_card_click_counts RPC 재사용)
const express = require('express');
const { getSupabase } = require('../lib/supabase');
const { str } = require('../lib/validate');

const router = express.Router();
const ALLOWED_TYPES = new Set(['zone', 'artist', 'booth', 'workshop']);

// POST /api/clicks — 클릭 기록 (Service Role로 직접 INSERT)
router.post('/', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const card_type = str(req.body.card_type, 20).toLowerCase();
  const card_name = str(req.body.card_name, 200);
  const zone_code = str(req.body.zone_code, 20) || null;
  const page = str(req.body.page, 100) || null;
  const fingerprint = str(req.body.fingerprint, 64) || null;

  if (!ALLOWED_TYPES.has(card_type) || !card_name) {
    return res.status(400).json({ error: '잘못된 요청입니다.' });
  }

  const { error } = await sb.from('card_clicks').insert({
    card_type,
    card_name,
    zone_code,
    page,
    voter_fingerprint: fingerprint,
  });

  if (error) {
    console.error('[clicks] insert error', error.message);
    return res.status(500).json({ error: '기록에 실패했습니다.' });
  }
  res.status(201).json({ ok: true });
});

// GET /api/clicks/stats?type=all|zone|artist|booth|workshop
router.get('/stats', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const type = str(req.query.type, 20).toLowerCase();
  const p_card_type = ALLOWED_TYPES.has(type) ? type : null;

  // 기존 security-definer RPC 재사용 (집계를 DB에서 수행)
  const { data, error } = await sb.rpc('get_card_click_counts', { p_card_type });

  if (error) {
    console.error('[clicks] stats error', error.message);
    return res.status(500).json({ error: '조회에 실패했습니다.' });
  }

  const rows = (data || [])
    .map((r) => ({
      card_type: r.card_type,
      card_name: r.card_name,
      zone_code: r.zone_code || null,
      click_count: Number(r.click_count) || 0,
    }))
    .filter((r) => r.click_count > 0)
    .sort((a, b) => b.click_count - a.click_count);

  res.json({ rows });
});

module.exports = router;
