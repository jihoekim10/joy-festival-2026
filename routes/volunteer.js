'use strict';

// ===== 자원봉사 신청 =====
// POST /api/volunteer-applications
const express = require('express');
const { getSupabase } = require('../lib/supabase');
const { str, email } = require('../lib/validate');

const router = express.Router();

router.post('/', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const name = str(req.body.name, 100);
  const phone = str(req.body.phone, 20);
  const mail = email(req.body.email) || null;
  const available_dates = str(req.body.available_dates, 200) || null;
  const area_of_interest = str(req.body.area_of_interest, 100) || null;
  const message = str(req.body.message, 2000) || null;

  if (!name || !phone) {
    return res.status(400).json({ error: '이름과 연락처를 입력해주세요.' });
  }

  const { error } = await sb.from('volunteer_applications').insert({
    name,
    phone,
    email: mail,
    available_dates,
    area_of_interest,
    message,
    status: 'pending',
  });

  if (error) {
    console.error('[volunteer] insert error', error.message);
    return res.status(500).json({ error: '신청 처리에 실패했습니다.' });
  }
  res.status(201).json({ ok: true });
});

module.exports = router;
