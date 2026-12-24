'use strict';

// ===== 워크숍 참여 신청 =====
// POST /api/workshop-applications
const express = require('express');
const { getSupabase } = require('../lib/supabase');
const { str } = require('../lib/validate');

const router = express.Router();

router.post('/', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const applicant_name = str(req.body.name, 100);
  const phone = str(req.body.phone, 20);
  const preferred_date = str(req.body.date, 50);
  const program = str(req.body.program, 200);
  const message = str(req.body.message, 1000) || null;

  if (!applicant_name || !phone || !preferred_date || !program) {
    return res.status(400).json({ error: '필수 항목을 모두 입력해주세요.' });
  }

  // 프로그램명으로 workshop_id 조회
  const { data: ws, error: wsErr } = await sb.from('workshops')
    .select('id, name, is_full')
    .eq('name', program)
    .maybeSingle();

  if (wsErr) {
    console.error('[workshop] lookup error', wsErr.message, '| program=', JSON.stringify(program));
    return res.status(500).json({ error: '프로그램 조회 중 오류가 발생했습니다.' });
  }
  if (!ws) {
    console.warn('[workshop] not found. program=', JSON.stringify(program));
    return res.status(404).json({ error: '해당 프로그램을 찾을 수 없습니다.' });
  }
  if (ws.is_full) {
    return res.status(409).json({ error: '이 프로그램은 정원이 마감되었습니다.' });
  }

  const { error } = await sb.from('workshop_applications').insert({
    workshop_id: ws.id,
    applicant_name,
    phone,
    preferred_date,
    message,
    status: 'pending',
  });

  if (error) {
    console.error('[workshop] insert error', error.message);
    return res.status(500).json({ error: '신청 처리에 실패했습니다.' });
  }
  res.status(201).json({ ok: true, workshop: ws.name });
});

module.exports = router;
