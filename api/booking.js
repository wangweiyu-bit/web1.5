const express = require('express');
const router = express.Router();
const db = require('./db');
const emailService = require('./emailService');

// 获取用户的授课时长信息
router.get('/user-duration', async (req, res) => {
    try {
        const { userId } = req.query;
        
        if (!userId) {
            return res.json({ code: 1, message: '缺少用户ID' });
        }
        
        const duration = db.getUserDuration(parseInt(userId));
        
        res.json({
            code: 0,
            data: duration
        });
    } catch (error) {
        console.error('获取用户时长失败:', error);
        res.json({ code: 1, message: '获取失败' });
    }
});

// 获取可预约的时间段
router.get('/available-slots', async (req, res) => {
    try {
        const { date } = req.query;
        
        if (!date) {
            return res.json({ code: 1, message: '缺少日期参数' });
        }
        
        const slots = db.getAvailableSlots(date);
        
        res.json({
            code: 0,
            data: slots
        });
    } catch (error) {
        console.error('获取可用时间段失败:', error);
        res.json({ code: 1, message: '获取失败' });
    }
});

// 提交预约
router.post('/submit', async (req, res) => {
    try {
        const { userId, date, slots } = req.body;
        
        if (!userId || !date || !slots || slots.length === 0) {
            return res.json({ code: 1, message: '缺少必要参数' });
        }
        
        // 检查最多预约2个时间段
        if (slots.length > 2) {
            return res.json({ code: 1, message: '最多只能预约2个时间段' });
        }
        
        // 获取用户信息
        const user = db.findUserById(parseInt(userId));
        if (!user) {
            return res.json({ code: 1, message: '用户不存在' });
        }
        
        // 获取用户时长
        const duration = db.getUserDuration(parseInt(userId));
        
        // 计算预约时长（每个时间段30分钟）
        const bookingDuration = slots.length * 30;
        
        // 检查剩余时长是否足够
        if (duration.remaining < bookingDuration) {
            return res.json({ 
                code: 1, 
                message: `剩余时长不足！需要${bookingDuration}分钟，剩余${duration.remaining}分钟。请充值后再预约。` 
            });
        }
        
        // 检查时间段是否可用
        for (const slot of slots) {
            const isAvailable = db.checkSlotAvailable(date, slot);
            if (!isAvailable) {
                return res.json({ 
                    code: 1, 
                    message: `时间段 ${slot} 已被预约，请选择其他时间` 
                });
            }
        }
        
        // 创建预约
        const bookingId = db.createBooking({
            userId: parseInt(userId),
            date,
            slots,
            duration: bookingDuration,
            status: 'pending' // pending: 待确认, confirmed: 已确认, completed: 已完成, cancelled: 已取消
        });
        
        res.json({
            code: 0,
            message: '预约成功，等待管理员确认',
            data: {
                bookingId,
                duration: bookingDuration,
                remaining: duration.remaining
            }
        });
    } catch (error) {
        console.error('提交预约失败:', error);
        res.json({ code: 1, message: '提交失败' });
    }
});

// 获取用户的预约记录
router.get('/my-bookings', async (req, res) => {
    try {
        const { userId } = req.query;
        
        if (!userId) {
            return res.json({ code: 1, message: '缺少用户ID' });
        }
        
        const bookings = db.getUserBookings(parseInt(userId));
        
        res.json({
            code: 0,
            data: bookings
        });
    } catch (error) {
        console.error('获取预约记录失败:', error);
        res.json({ code: 1, message: '获取失败' });
    }
});

// 取消预约
router.post('/cancel', async (req, res) => {
    try {
        const { userId, bookingId } = req.body;
        
        if (!userId || !bookingId) {
            return res.json({ code: 1, message: '缺少必要参数' });
        }
        
        const booking = db.getBookingById(parseInt(bookingId));
        
        if (!booking) {
            return res.json({ code: 1, message: '预约不存在' });
        }
        
        if (booking.userId !== parseInt(userId)) {
            return res.json({ code: 1, message: '无权操作此预约' });
        }
        
        if (booking.status === 'completed') {
            return res.json({ code: 1, message: '已完成的预约无法取消' });
        }
        
        if (booking.status === 'cancelled') {
            return res.json({ code: 1, message: '预约已取消' });
        }
        
        // 取消预约
        db.cancelBooking(parseInt(bookingId));
        
        res.json({
            code: 0,
            message: '预约已取消'
        });
    } catch (error) {
        console.error('取消预约失败:', error);
        res.json({ code: 1, message: '取消失败' });
    }
});

// 充值时长（提交申请）
router.post('/recharge', async (req, res) => {
    try {
        const { userId, duration, amount } = req.body;
        
        if (!userId || !duration || !amount) {
            return res.json({ code: 1, message: '缺少必要参数' });
        }
        
        // 添加充值记录（状态为pending）
        const rechargeId = db.addRecharge({
            userId: parseInt(userId),
            duration: parseInt(duration),
            amount: parseFloat(amount),
            status: 'pending' // pending: 待审核, approved: 已通过, rejected: 已拒绝
        });
        
        res.json({
            code: 0,
            message: '充值申请已提交，等待管理员审核',
            data: {
                rechargeId,
                duration: parseInt(duration)
            }
        });
    } catch (error) {
        console.error('充值失败:', error);
        res.json({ code: 1, message: '充值失败' });
    }
});

// ========== 管理员接口 ==========

// 获取所有预约记录
router.get('/all-bookings', async (req, res) => {
    try {
        const bookings = db.getAllBookings();
        
        res.json({
            code: 0,
            data: bookings
        });
    } catch (error) {
        console.error('获取所有预约失败:', error);
        res.json({ code: 1, message: '获取失败' });
    }
});

// 确认预约并填写实际授课时长
router.post('/confirm', async (req, res) => {
    try {
        const { bookingId, actualDuration } = req.body;
        
        if (!bookingId || !actualDuration) {
            return res.json({ code: 1, message: '缺少必要参数' });
        }
        
        const booking = db.getBookingById(parseInt(bookingId));
        
        if (!booking) {
            return res.json({ code: 1, message: '预约不存在' });
        }
        
        if (booking.status !== 'pending') {
            return res.json({ code: 1, message: '只能确认待处理的预约' });
        }
        
        // 确认预约并扣除时长
        db.confirmBooking(parseInt(bookingId), parseInt(actualDuration));
        
        // 发送预约确认邮件
        const user = db.findUserById(booking.userId);
        if (user && user.email) {
            const timeSlots = booking.slots.join(', ');
            emailService.sendBookingConfirmedEmail(
                user.email,
                user.name || user.username,
                booking.date,
                timeSlots,
                actualDuration
            ).then(result => {
                if (result.success) {
                    console.log(`✅ 预约确认邮件已发送至 ${user.email}`);
                }
            }).catch(err => console.error('发送预约确认邮件失败:', err));
        }
        
        res.json({
            code: 0,
            message: '预约已确认，时长已扣除'
        });
    } catch (error) {
        console.error('确认预约失败:', error);
        res.json({ code: 1, message: '确认失败' });
    }
});

// 设置可授课时间段
router.post('/set-schedule', async (req, res) => {
    try {
        const { date, slots } = req.body;
        
        if (!date || !slots) {
            return res.json({ code: 1, message: '缺少必要参数' });
        }
        
        db.setSchedule(date, slots);
        
        res.json({
            code: 0,
            message: '排班设置成功'
        });
    } catch (error) {
        console.error('设置排班失败:', error);
        res.json({ code: 1, message: '设置失败' });
    }
});

// 获取排班设置
router.get('/schedule', async (req, res) => {
    try {
        const { date } = req.query;
        
        if (!date) {
            return res.json({ code: 1, message: '缺少日期参数' });
        }
        
        const schedule = db.getSchedule(date);
        
        res.json({
            code: 0,
            data: schedule
        });
    } catch (error) {
        console.error('获取排班失败:', error);
        res.json({ code: 1, message: '获取失败' });
    }
});

// 获取所有充值记录
router.get('/all-recharges', async (req, res) => {
    try {
        const recharges = db.getAllRecharges();
        
        res.json({
            code: 0,
            data: recharges
        });
    } catch (error) {
        console.error('获取充值记录失败:', error);
        res.json({ code: 1, message: '获取失败' });
    }
});

// 获取用户充值次数
router.get('/recharge-count', async (req, res) => {
    try {
        const { userId } = req.query;
        
        if (!userId) {
            return res.json({ code: 1, message: '缺少用户ID' });
        }
        
        const count = db.getUserRechargeCount(parseInt(userId));
        
        res.json({
            code: 0,
            data: { count }
        });
    } catch (error) {
        console.error('获取充值次数失败:', error);
        res.json({ code: 1, message: '获取失败' });
    }
});

// 获取充值规则
router.get('/recharge-rules', async (req, res) => {
    try {
        const rules = db.getRechargeRules();
        
        res.json({
            code: 0,
            data: rules
        });
    } catch (error) {
        console.error('获取充值规则失败:', error);
        res.json({ code: 1, message: '获取失败' });
    }
});

// 设置充值规则（管理员）
router.post('/set-recharge-rules', async (req, res) => {
    try {
        const rules = req.body;
        
        if (!rules.firstDuration || !rules.firstAmount || 
            !rules.secondDuration || !rules.secondAmount ||
            !rules.laterDuration || !rules.laterAmount) {
            return res.json({ code: 1, message: '缺少必要参数' });
        }
        
        db.setRechargeRules(rules);
        
        res.json({
            code: 0,
            message: '充值规则设置成功'
        });
    } catch (error) {
        console.error('设置充值规则失败:', error);
        res.json({ code: 1, message: '设置失败' });
    }
});

// 审核充值（管理员）
router.post('/approve-recharge', async (req, res) => {
    try {
        const { rechargeId, status } = req.body;
        
        if (!rechargeId || !status) {
            return res.json({ code: 1, message: '缺少必要参数' });
        }
        
        if (status !== 'approved' && status !== 'rejected') {
            return res.json({ code: 1, message: '无效的状态' });
        }
        
        const recharge = db.getRechargeById(parseInt(rechargeId));
        
        if (!recharge) {
            return res.json({ code: 1, message: '充值记录不存在' });
        }
        
        if (recharge.status !== 'pending') {
            return res.json({ code: 1, message: '只能审核待处理的充值' });
        }
        
        // 更新充值状态
        db.updateRechargeStatus(parseInt(rechargeId), status);
        
        // 如果通过，增加用户时长
        if (status === 'approved') {
            db.addUserDuration(recharge.userId, recharge.duration);
            
            // 发送充值成功邮件
            const user = db.findUserById(recharge.userId);
            if (user && user.email) {
                emailService.sendRechargeSuccessEmail(
                    user.email,
                    user.name || user.username,
                    recharge.duration,
                    recharge.amount
                ).then(result => {
                    if (result.success) {
                        console.log(`✅ 充值成功邮件已发送至 ${user.email}`);
                    }
                }).catch(err => console.error('发送充值成功邮件失败:', err));
            }
        }
        
        res.json({
            code: 0,
            message: status === 'approved' ? '充值已通过' : '充值已拒绝'
        });
    } catch (error) {
        console.error('审核充值失败:', error);
        res.json({ code: 1, message: '审核失败' });
    }
});

module.exports = router;
