const express = require('express');
const router = express.Router();
const db = require('./db');
const emailService = require('./emailService');

// 获取邮件设置
router.get('/', (req, res) => {
    try {
        const settings = db.getEmailSettings();
        res.json({ code: 0, data: settings });
    } catch (error) {
        console.error('获取邮件设置失败:', error);
        res.json({ code: 1, message: '获取失败' });
    }
});

// 添加管理员邮箱
router.post('/add-admin-email', (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.json({ code: 1, message: '请输入邮箱地址' });
        }
        
        // 验证邮箱格式
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.json({ code: 1, message: '邮箱格式不正确' });
        }
        
        const success = db.addAdminEmail(email);
        
        if (success) {
            // 重新加载邮件服务中的管理员邮箱列表
            emailService.reloadAdminEmails();
            res.json({ code: 0, message: '添加成功', data: db.getEmailSettings() });
        } else {
            res.json({ code: 1, message: '该邮箱已存在' });
        }
    } catch (error) {
        console.error('添加管理员邮箱失败:', error);
        res.json({ code: 1, message: '添加失败' });
    }
});

// 删除管理员邮箱
router.delete('/remove-admin-email', (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.json({ code: 1, message: '请输入邮箱地址' });
        }
        
        const success = db.removeAdminEmail(email);
        
        if (success) {
            // 重新加载邮件服务中的管理员邮箱列表
            emailService.reloadAdminEmails();
            res.json({ code: 0, message: '删除成功', data: db.getEmailSettings() });
        } else {
            res.json({ code: 1, message: '邮箱不存在' });
        }
    } catch (error) {
        console.error('删除管理员邮箱失败:', error);
        res.json({ code: 1, message: '删除失败' });
    }
});

// 测试发送邮件
router.post('/test-email', async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.json({ code: 1, message: '请输入邮箱地址' });
        }
        
        const result = await emailService.sendRegisterEmail(email, '测试用户', 'normal');
        
        if (result.success) {
            res.json({ code: 0, message: '测试邮件发送成功，请查收' });
        } else {
            res.json({ code: 1, message: '发送失败: ' + result.message });
        }
    } catch (error) {
        console.error('测试邮件发送失败:', error);
        res.json({ code: 1, message: '发送失败' });
    }
});

module.exports = router;
