'use strict';

// ===== 축제 예매 =====
// POST /api/reservations
const express = require('express');
const crypto = require('crypto');
const { getSupabase } = require('../lib/supabase');
const { getFestivalId } = require('../lib/festival');
const { str, email, int } = require('../lib/validate');

const router = express.Router();

router.post('/', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const name = str(req.body.name, 100);
  const phone = str(req.body.phone, 20);
  const mail = email(req.body.email) || null;
  const preferred_date = str(req.body.date, 50);
  const party_size = int(req.body.party_size, 1, 10, 1);

  if (!name || !phone || !preferred_date) {
    return res.status(400).json({ error: '필수 항목을 모두 입력해주세요.' });
  }

  const festival_id = await getFestivalId();
  if (!festival_id) return res.status(503).json({ error: '축제 정보를 불러오지 못했습니다.' });

  const confirmation_code = 'JF26-' + crypto.randomBytes(4).toString('hex').toUpperCase();

  const { error } = await sb.from('reservations').insert({
    festival_id,
    name,
    phone,
    email: mail,
    preferred_date,
    party_size,
    status: 'pending',
    confirmation_code,
  });

  if (error) {
    console.error('[reservation] insert error', error.message);
    return res.status(500).json({ error: '예매 처리에 실패했습니다.' });
  }
  res.status(201).json({ ok: true, confirmation_code });
});

module.exports = router;
