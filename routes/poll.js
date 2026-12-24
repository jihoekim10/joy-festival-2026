'use strict';

// ===== 관람객 투표 =====
// GET  /api/polls/active       — 활성 투표 + 옵션 + 집계
// POST /api/polls/:id/vote     — 투표
const express = require('express');
const { getSupabase } = require('../lib/supabase');
const { str } = require('../lib/validate');

const router = express.Router();

// GET /api/polls/active
router.get('/active', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const { data: poll } = await sb.from('polls')
    .select('id, question')
    .eq('is_active', true)
    .maybeSingle();

  if (!poll) return res.json({ poll: null });

  const { data: options } = await sb.from('poll_options')
    .select('id, code, label, sort_order')
    .eq('poll_id', poll.id)
    .order('sort_order', { ascending: true });

  const { data: votes } = await sb.from('poll_votes')
    .select('option_id')
    .eq('poll_id', poll.id);

  const counts = {};
  for (const v of votes || []) counts[v.option_id] = (counts[v.option_id] || 0) + 1;
  const total_votes = (votes || []).length;

  res.json({
    poll: {
      ...poll,
      total_votes,
      options: (options || []).map((o) => ({ ...o, votes: counts[o.id] || 0 })),
    },
  });
});

// POST /api/polls/:id/vote
router.post('/:id/vote', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const poll_id = str(req.params.id, 64);
  const option_id = str(req.body.option_id, 64);
  const fingerprint = str(req.body.fingerprint, 64) || null;

  if (!poll_id || !option_id) {
    return res.status(400).json({ error: '투표 옵션을 선택해주세요.' });
  }

  const { error } = await sb.from('poll_votes').insert({
    poll_id,
    option_id,
    voter_fingerprint: fingerprint,
  });

  if (error) {
    console.error('[poll] vote error', error.message);
    return res.status(500).json({ error: '투표 처리에 실패했습니다.' });
  }
  res.status(201).json({ ok: true });
});

module.exports = router;
