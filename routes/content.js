'use strict';

// ===== 읽기 전용 콘텐츠 API (동적 데이터) =====
// GET /api/lineup          — 타임테이블 (performances + artist + stage)
// GET /api/food-booths     — 푸드 부스 + 메뉴 + 국가
// GET /api/workshops       — 체험 프로그램 목록
// GET /api/announcements   — 공식 소식
const express = require('express');
const { getSupabase } = require('../lib/supabase');

const router = express.Router();

// GET /api/lineup
router.get('/lineup', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const { data, error } = await sb.from('performances')
    .select('id, performance_date, start_time, end_time, day_theme, sort_order, artist:artists(name, genre, emoji, is_headliner, is_ceremony), stage:stages(name)')
    .order('performance_date', { ascending: true })
    .order('sort_order', { ascending: true });

  if (error) {
    console.error('[lineup] error', error.message);
    return res.status(500).json({ error: '조회에 실패했습니다.' });
  }
  res.json({ rows: data || [] });
});

// GET /api/food-booths
router.get('/food-booths', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const { data, error } = await sb.from('food_booths')
    .select('id, booth_no, name, emoji, rating, is_active, country:countries(code, name_kr, flag_emoji), menu:food_menu_items(name, price, sort_order)')
    .eq('is_active', true)
    .order('booth_no', { ascending: true });

  if (error) {
    console.error('[food-booths] error', error.message);
    return res.status(500).json({ error: '조회에 실패했습니다.' });
  }
  res.json({ rows: data || [] });
});

// GET /api/workshops
router.get('/workshops', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const { data, error } = await sb.from('workshops')
    .select('id, name, emoji, zone_name, capacity, is_full, duration_minutes, description, sort_order')
    .order('sort_order', { ascending: true });

  if (error) {
    console.error('[workshops] error', error.message);
    return res.status(500).json({ error: '조회에 실패했습니다.' });
  }
  res.json({ rows: data || [] });
});

// GET /api/announcements
router.get('/announcements', async (req, res) => {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: '서비스가 설정 중입니다.' });

  const { data, error } = await sb.from('announcements')
    .select('id, title, category, location_text, time_text, link, sort_order, published_at')
    .eq('is_published', true)
    .order('sort_order', { ascending: true });

  if (error) {
    console.error('[announcements] error', error.message);
    return res.status(500).json({ error: '조회에 실패했습니다.' });
  }
  res.json({ rows: data || [] });
});

module.exports = router;
