'use strict';

// ===== 헬스 체크 =====
const express = require('express');
const { getSupabase } = require('../lib/supabase');

const router = express.Router();

router.get('/', (req, res) => {
  const sb = getSupabase();
  res.json({
    status: 'ok',
    service: '기쁨의 축제 2026',
    time: new Date().toISOString(),
    supabase: sb ? 'configured' : 'not_configured',
  });
});

module.exports = router;
