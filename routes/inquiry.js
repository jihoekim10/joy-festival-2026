'use strict';

// ===== 일반 문의 =====
// POST /api/inquiries
const express = require('express');
const { getSupabase } = require('../lib/supabase');
const { str, email } = require('../lib/validate');

const router = express.Router();

router.post('/', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const name = str(req.body.name, 100);
  const phone = str(req.body.phone, 20) || null;
  const mail = email(req.body.email) || null;
  const category = str(req.body.category, 50) || null;
  const subject = str(req.body.subject, 200) || null;
  const message = str(req.body.message, 2000);

  if (!name || !message) {
    return res.status(400).json({ error: '이름과 문의 내용을 입력해주세요.' });
  }

  const { error } = await sb.from('inquiries').insert({
    name,
    phone,
    email: mail,
    category,
    subject,
    message,
    status: 'pending',
  });

  if (error) {
    console.error('[inquiry] insert error', error.message);
    return res.status(500).json({ error: '문의 접수에 실패했습니다.' });
  }
  res.status(201).json({ ok: true });
});

module.exports = router;
