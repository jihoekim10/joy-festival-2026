'use strict';

// ===== 후원 문의 =====
// POST /api/sponsorship-inquiries
const express = require('express');
const { getSupabase } = require('../lib/supabase');
const { str, email } = require('../lib/validate');

const router = express.Router();

router.post('/', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const organization_name = str(req.body.organization_name, 200);
  const contact_name = str(req.body.contact_name, 100);
  const phone = str(req.body.phone, 20);
  const mail = email(req.body.email) || null;
  const sponsorship_level = str(req.body.sponsorship_level, 50) || null;
  const message = str(req.body.message, 2000) || null;

  if (!organization_name || !contact_name || !phone) {
    return res.status(400).json({ error: '필수 항목을 입력해주세요.' });
  }

  const { error } = await sb.from('sponsorship_inquiries').insert({
    organization_name,
    contact_name,
    phone,
    email: mail,
    sponsorship_level,
    message,
    status: 'pending',
  });

  if (error) {
    console.error('[sponsorship] insert error', error.message);
    return res.status(500).json({ error: '문의 접수에 실패했습니다.' });
  }
  res.status(201).json({ ok: true });
});

module.exports = router;
