const express = require('express');
const router = express.Router();
const db = require('./db');

// 获取资源列表
router.get('/list', (req, res) => {
  const { userId, userLevel } = req.query;
  
  let resources = db.getAllResources().map(resource => {
    const levelOrder = { normal: 1, vip: 2, svip: 3 };
    const userLevelValue = levelOrder[userLevel] || 0;
    const resourceLevelValue = levelOrder[resource.requiredLevel] || 0;
    
    return {
      ...resource,
      locked: userLevelValue < resourceLevelValue
    };
  });
  
  // 置顶资源排在前面
  resources.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  
  res.json({
    code: 0,
    data: resources
  });
});

// 获取资源详情
router.get('/detail/:id', (req, res) => {
  const resource = db.getResourceById(req.params.id);
  
  if (!resource) {
    return res.json({ code: 1, message: '资源不存在' });
  }
  
  res.json({
    code: 0,
    data: resource
  });
});

// 添加资源（管理员）
router.post('/add', (req, res) => {
  const resource = db.createResource(req.body);
  res.json({ code: 0, data: resource });
});

// 更新资源（管理员）
router.put('/update/:id', (req, res) => {
  const resource = db.updateResource(req.params.id, req.body);
  if (!resource) {
    return res.json({ code: 1, message: '资源不存在' });
  }
  res.json({ code: 0, data: resource });
});

// 删除资源（管理员）
router.delete('/delete/:id', (req, res) => {
  const success = db.deleteResource(req.params.id);
  if (!success) {
    return res.json({ code: 1, message: '资源不存在' });
  }
  res.json({ code: 0, message: '删除成功' });
});

module.exports = router;


// 置顶/取消置顶资源（管理员）
router.put('/pin/:id', (req, res) => {
  const { pinned } = req.body;
  const resource = db.updateResource(req.params.id, { pinned: pinned });
  if (!resource) {
    return res.json({ code: 1, message: '资源不存在' });
  }
  res.json({ code: 0, message: pinned ? '置顶成功' : '取消置顶成功' });
});
