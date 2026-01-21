const express = require('express');
const router = express.Router();
const db = require('./db');
const emailService = require('./emailService');

// 获取待审核用户
router.get('/pending', (req, res) => {
  const users = db.getAllUsers('pending');
  res.json({ code: 0, data: users });
});

// 获取所有用户
router.get('/all', (req, res) => {
  const { status } = req.query;
  const users = db.getAllUsers(status || null);
  res.json({ code: 0, data: users });
});

// 获取用户详情（包含密码，仅管理员）
router.get('/detail/:id', (req, res) => {
  const user = db.findUserById(req.params.id);
  if (!user) {
    return res.json({ code: 1, message: '用户不存在' });
  }
  res.json({ code: 0, data: user });
});

// 获取重复用户
router.get('/duplicates', (req, res) => {
  const duplicates = db.findDuplicateUsers();
  res.json({ code: 0, data: duplicates });
});

// 审核用户
router.post('/audit', (req, res) => {
  const { userId, status, reason } = req.body;
  const user = db.updateUser(parseInt(userId), { status });
  
  if (!user) {
    return res.json({ code: 1, message: '用户不存在' });
  }
  
  // 发送审核结果邮件
  if (user.email) {
    if (status === 'approved') {
      emailService.sendAuditApprovedEmail(user.email, user.name || user.username, user.level)
        .then(result => {
          if (result.success) {
            console.log(`✅ 审核通过邮件已发送至 ${user.email}`);
          }
        })
        .catch(err => console.error('发送审核邮件失败:', err));
    } else if (status === 'rejected') {
      emailService.sendAuditRejectedEmail(user.email, user.name || user.username, reason)
        .then(result => {
          if (result.success) {
            console.log(`✅ 审核拒绝邮件已发送至 ${user.email}`);
          }
        })
        .catch(err => console.error('发送审核邮件失败:', err));
    }
  }
  
  res.json({ code: 0, message: '审核成功', data: user });
});

// 更新用户权限
router.post('/update-level', (req, res) => {
  const { userId, level } = req.body;
  const user = db.updateUser(parseInt(userId), { level });
  
  if (!user) {
    return res.json({ code: 1, message: '用户不存在' });
  }
  
  res.json({ code: 0, message: '权限更新成功', data: user });
});

// 删除用户
router.delete('/delete/:id', (req, res) => {
  const success = db.deleteUser(parseInt(req.params.id));
  
  if (!success) {
    return res.json({ code: 1, message: '用户不存在' });
  }
  
  res.json({ code: 0, message: '删除成功' });
});

module.exports = router;
