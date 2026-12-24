'use strict';

// ===== 뉴스레터 구독 =====
// POST /api/newsletter
const express = require('express');
const { getSupabase } = require('../lib/supabase');
const { str, email } = require('../lib/validate');

const router = express.Router();

router.post('/', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const mail = email(req.body.email);
  if (!mail) return res.status(400).json({ error: '올바른 이메일을 입력해주세요.' });
  const source = str(req.body.source, 50) || 'site';

  // upsert: 이미 구독 중이면 활성화 상태로 갱신
  const { error } = await sb.from('newsletter_subscriptions').upsert(
    { email: mail, source, is_active: true },
    { onConflict: 'email' }
  );

  if (error) {
    console.error('[newsletter] upsert error', error.message);
    return res.status(500).json({ error: '구독 처리에 실패했습니다.' });
  }
  res.status(201).json({ ok: true });
});

module.exports = router;
