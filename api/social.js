const express = require('express');
const router = express.Router();
const db = require('./db');

// 获取社交媒体信息
router.get('/info', (req, res) => {
  const socialInfo = db.getSocialInfo();
  const logoUrl = db.getLogoUrl();
  const themeColor = db.getThemeColor();
  res.json({ code: 0, data: { ...socialInfo, logoUrl, themeColor } });
});

// 更新社交媒体信息（管理员）
router.post('/update', (req, res) => {
  const updated = db.updateSocialInfo(req.body);
  res.json({ code: 0, data: updated });
});

// 更新Logo（管理员）
router.post('/update-logo', (req, res) => {
  const { logoUrl } = req.body;
  const updated = db.updateLogoUrl(logoUrl);
  res.json({ code: 0, data: { logoUrl: updated } });
});

// 获取主题颜色
router.get('/theme', (req, res) => {
  const themeColor = db.getThemeColor();
  res.json({ code: 0, data: themeColor });
});

// 更新主题颜色（管理员）
router.post('/update-theme', (req, res) => {
  const { primary, secondary, background } = req.body;
  const updated = db.updateThemeColor({ primary, secondary, background });
  res.json({ code: 0, data: updated });
});

module.exports = router;
