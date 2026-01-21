const express = require('express');
const router = express.Router();
const db = require('./db');

// 提交定制需求
router.post('/submit', (req, res) => {
    const { userId, userName, title, description, images, urgent, contactInfo } = req.body;
    
    if (!userId || !title || !description) {
        return res.json({ code: 1, message: '请填写完整信息' });
    }
    
    const order = db.createCustomOrder({
        userId: parseInt(userId),
        userName,
        title,
        description,
        images: images || [],
        urgent: urgent || false,
        contactInfo: contactInfo || '',
        status: 'pending', // pending, quoted, accepted, completed, cancelled
        price: null,
        adminReply: '',
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
    });
    
    res.json({ code: 0, message: '提交成功，请等待报价', data: order });
});

// 获取用户自己的定制订单
router.get('/my-orders/:userId', (req, res) => {
    const orders = db.getCustomOrdersByUser(parseInt(req.params.userId));
    res.json({ code: 0, data: orders });
});

// 获取所有定制订单（管理员）
router.get('/all', (req, res) => {
    const orders = db.getAllCustomOrders();
    res.json({ code: 0, data: orders });
});

// 获取订单详情
router.get('/detail/:id', (req, res) => {
    const order = db.getCustomOrderById(parseInt(req.params.id));
    if (!order) {
        return res.json({ code: 1, message: '订单不存在' });
    }
    res.json({ code: 0, data: order });
});

// 管理员回复/报价
router.post('/reply', (req, res) => {
    const { orderId, price, adminReply, status } = req.body;
    
    const order = db.updateCustomOrder(parseInt(orderId), {
        price: price !== undefined ? price : undefined,
        adminReply: adminReply || '',
        status: status || 'quoted',
        updateTime: new Date().toISOString()
    });
    
    if (!order) {
        return res.json({ code: 1, message: '订单不存在' });
    }
    
    res.json({ code: 0, message: '回复成功', data: order });
});

// 更新订单状态
router.post('/update-status', (req, res) => {
    const { orderId, status } = req.body;
    
    const order = db.updateCustomOrder(parseInt(orderId), {
        status,
        updateTime: new Date().toISOString()
    });
    
    if (!order) {
        return res.json({ code: 1, message: '订单不存在' });
    }
    
    res.json({ code: 0, message: '状态更新成功', data: order });
});

// 删除订单（管理员）
router.delete('/delete/:id', (req, res) => {
    const success = db.deleteCustomOrder(parseInt(req.params.id));
    
    if (!success) {
        return res.json({ code: 1, message: '订单不存在' });
    }
    
    res.json({ code: 0, message: '删除成功' });
});

// 用户取消订单
router.post('/cancel', (req, res) => {
    const { orderId, userId } = req.body;
    
    const order = db.getCustomOrderById(parseInt(orderId));
    if (!order) {
        return res.json({ code: 1, message: '订单不存在' });
    }
    
    if (order.userId !== parseInt(userId)) {
        return res.json({ code: 1, message: '无权操作' });
    }
    
    if (order.status !== 'pending' && order.status !== 'quoted') {
        return res.json({ code: 1, message: '当前状态无法取消' });
    }
    
    db.updateCustomOrder(parseInt(orderId), {
        status: 'cancelled',
        updateTime: new Date().toISOString()
    });
    
    res.json({ code: 0, message: '取消成功' });
});

module.exports = router;
