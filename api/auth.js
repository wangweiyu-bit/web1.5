const express = require('express');
const router = express.Router();
const db = require('./db');
const emailService = require('./emailService');

// 简化版密码验证（生产环境应使用 bcrypt）
function verifyPassword(input, stored) {
  return input === stored;
}

// 登录（支持用户名或手机号）
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  // 先尝试用户名查找，再尝试手机号查找
  let user = db.findUserByUsername(username);
  if (!user) {
    user = db.findUserByPhone(username);
  }
  
  if (!user) {
    return res.json({ code: 1, message: '用户名或手机号不存在' });
  }
  
  if (!verifyPassword(password, user.password)) {
    // 记录登录失败
    db.recordLoginAttempt(user.id, false);
    return res.json({ code: 1, message: '密码错误' });
  }
  
  if (user.status !== 'approved' && user.role !== 'admin') {
    return res.json({ code: 1, message: '账号待审核，请耐心等待' });
  }
  
  // 记录登录成功
  db.recordLoginAttempt(user.id, true);
  db.updateUser(user.id, { lastLoginTime: new Date().toISOString() });
  
  // 返回用户信息（不包含密码）
  const { password: _, ...userInfo } = user;
  
  res.json({
    code: 0,
    message: '登录成功',
    data: userInfo
  });
});

// 注册
router.post('/register', (req, res) => {
  const { username, password, realName, phone, email, wechatName, organization, xiaohongshuOrder, avatar, paymentProof } = req.body;
  
  // 验证必填字段
  if (!username || !password || !phone || !realName || !email || !wechatName) {
    return res.json({ code: 1, message: '请填写所有必要信息（用户名、密码、姓名、手机号、邮箱、微信昵称）' });
  }
  
  if (password.length < 6) {
    return res.json({ code: 1, message: '密码至少6位' });
  }
  
  if (db.findUserByUsername(username)) {
    return res.json({ code: 1, message: '用户名已存在' });
  }
  
  // 检查手机号是否已注册
  if (db.findUserByPhone(phone)) {
    return res.json({ code: 1, message: '该手机号已注册' });
  }
  
  // 检查邮箱是否已注册
  if (db.findUserByEmail(email)) {
    return res.json({ code: 1, message: '该邮箱已注册' });
  }
  
  const user = db.createUser({
    username,
    password,
    name: realName,
    phone,
    email: email || '',
    wechatName: wechatName || '',
    organization: organization || '',
    xiaohongshuOrder: xiaohongshuOrder || '',
    avatar: avatar || '😀',
    paymentProof: paymentProof || '',
    registerIp: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress || '',
    registerTime: new Date().toISOString()
  });
  
  // 发送注册成功邮件给用户
  if (email) {
    emailService.sendRegisterEmail(email, realName || username, user.level)
      .then(result => {
        if (result.success) {
          console.log(`✅ 注册邮件已发送至 ${email}`);
        }
      })
      .catch(err => console.error('发送注册邮件失败:', err));
  }
  
  // 发送新用户注册通知给管理员
  emailService.sendAdminNewUserEmail(realName || username, email, phone, wechatName)
    .then(result => {
      if (result.success) {
        console.log(`✅ 管理员通知邮件已发送`);
      }
    })
    .catch(err => console.error('发送管理员通知失败:', err));
  
  res.json({
    code: 0,
    message: '注册成功！请等待管理员审核，信息越完整审核越快',
    data: { id: user.id }
  });
});

// 忘记密码 - 验证身份
router.post('/forgot-password', (req, res) => {
  const { username, phone, xiaohongshuOrder } = req.body;
  
  const user = db.findUserByUsername(username);
  
  if (!user) {
    return res.json({ code: 1, message: '用户不存在' });
  }
  
  // 验证手机号和小红书订单号
  if (user.phone !== phone) {
    return res.json({ code: 1, message: '手机号不匹配' });
  }
  
  if (user.xiaohongshuOrder && xiaohongshuOrder && user.xiaohongshuOrder !== xiaohongshuOrder) {
    return res.json({ code: 1, message: '小红书订单号不匹配' });
  }
  
  // 生成重置token
  const resetToken = Math.random().toString(36).substring(2, 15);
  db.updateUser(user.id, { resetToken, resetTokenExpiry: Date.now() + 3600000 }); // 1小时有效
  
  res.json({
    code: 0,
    message: '验证成功',
    data: { resetToken, userId: user.id }
  });
});

// 重置密码
router.post('/reset-password', (req, res) => {
  const { userId, resetToken, newPassword } = req.body;
  
  if (!newPassword || newPassword.length < 6) {
    return res.json({ code: 1, message: '新密码至少6位' });
  }
  
  const user = db.findUserById(userId);
  
  if (!user || user.resetToken !== resetToken) {
    return res.json({ code: 1, message: '重置链接无效' });
  }
  
  if (user.resetTokenExpiry < Date.now()) {
    return res.json({ code: 1, message: '重置链接已过期' });
  }
  
  db.updateUser(userId, { 
    password: newPassword, 
    resetToken: null, 
    resetTokenExpiry: null 
  });
  
  res.json({ code: 0, message: '密码重置成功，请重新登录' });
});

// 更新头像
router.post('/update-avatar', (req, res) => {
  const { userId, avatar } = req.body;
  
  if (!userId || !avatar) {
    return res.json({ code: 1, message: '参数错误' });
  }
  
  db.updateUser(userId, { avatar });
  
  res.json({ code: 0, message: '头像更新成功' });
});

// 获取用户完整信息（管理员）
router.get('/user-detail/:id', (req, res) => {
  const user = db.findUserById(req.params.id);
  
  if (!user) {
    return res.json({ code: 1, message: '用户不存在' });
  }
  
  res.json({ code: 0, data: user });
});

module.exports = router;
