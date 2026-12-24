'use strict';

// ===== 부스 참가 신청 =====
// POST /api/booth-applications
const express = require('express');
const { getSupabase } = require('../lib/supabase');
const { str, email } = require('../lib/validate');

const router = express.Router();

router.post('/', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const vendor_name = str(req.body.vendor_name, 200);
  const contact_name = str(req.body.contact_name, 100);
  const phone = str(req.body.phone, 20);
  const mail = email(req.body.email) || null;
  const booth_type = str(req.body.booth_type, 50) || null;
  const country = str(req.body.country, 50) || null;
  const description = str(req.body.description, 2000) || null;

  if (!vendor_name || !contact_name || !phone) {
    return res.status(400).json({ error: '필수 항목을 입력해주세요.' });
  }

  const { error } = await sb.from('booth_applications').insert({
    vendor_name,
    contact_name,
    phone,
    email: mail,
    booth_type,
    country,
    description,
    status: 'pending',
  });

  if (error) {
    console.error('[booth] insert error', error.message);
    return res.status(500).json({ error: '신청 처리에 실패했습니다.' });
  }
  res.status(201).json({ ok: true });
});

module.exports = router;
