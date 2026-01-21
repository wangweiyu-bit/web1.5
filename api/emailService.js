const nodemailer = require('nodemailer');

// 邮件配置
const EMAIL_CONFIG = {
    service: 'QQ', // 使用QQ邮箱
    auth: {
        user: '1447158924@qq.com', // 你的QQ邮箱
        pass: 'scecxstbtdidifje' // QQ邮箱授权码
    }
};

// 管理员邮箱列表（从数据库加载）
let adminEmails = [];

// 从数据库加载管理员邮箱
function loadAdminEmails() {
    const db = require('./db');
    const settings = db.getEmailSettings();
    adminEmails = settings.adminEmails || [];
    return adminEmails;
}

// 创建邮件传输器
let transporter = null;

function initTransporter() {
    if (!EMAIL_CONFIG.auth.pass) {
        console.warn('⚠️ 邮件服务未配置授权码，邮件功能将不可用');
        return null;
    }
    
    try {
        transporter = nodemailer.createTransport({
            service: EMAIL_CONFIG.service,
            auth: EMAIL_CONFIG.auth,
            secure: true
        });
        console.log('✅ 邮件服务初始化成功');
        return transporter;
    } catch (error) {
        console.error('❌ 邮件服务初始化失败:', error);
        return null;
    }
}

// 发送邮件的通用函数
async function sendEmail(to, subject, html) {
    if (!transporter) {
        transporter = initTransporter();
    }
    
    if (!transporter) {
        console.log('邮件服务未配置，跳过发送');
        return { success: false, message: '邮件服务未配置' };
    }
    
    try {
        const mailOptions = {
            from: `"老王研究所" <${EMAIL_CONFIG.auth.user}>`,
            to: to,
            subject: subject,
            html: html
        };
        
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ 邮件发送成功:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('❌ 邮件发送失败:', error);
        return { success: false, message: error.message };
    }
}

// 邮件模板
const emailTemplates = {
    // 管理员通知 - 新用户注册
    adminNewUser: (userName, userEmail, userPhone, wechatName) => ({
        subject: '🔔 新用户注册通知',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8f9fa;">
                <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0;">🔔 新用户注册</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">有新用户注册，请及时审核</h2>
                    <div style="background: #fffbeb; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
                        <p style="margin: 0; color: #333;"><strong>用户信息：</strong></p>
                        <p style="margin: 10px 0 0 0; color: #666;">👤 姓名：${userName}</p>
                        <p style="margin: 5px 0 0 0; color: #666;">📧 邮箱：${userEmail}</p>
                        <p style="margin: 5px 0 0 0; color: #666;">📱 手机：${userPhone}</p>
                        <p style="margin: 5px 0 0 0; color: #666;">💬 微信：${wechatName}</p>
                    </div>
                    <p style="color: #666; line-height: 1.8;">
                        请登录管理后台查看详细信息并进行审核。
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:3000" style="display: inline-block; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold;">前往管理后台</a>
                    </div>
                    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px; text-align: center;">
                        这是一封自动发送的邮件，请勿回复。
                    </p>
                </div>
            </div>
        `
    }),
    
    // 注册成功邮件
    registerSuccess: (userName, userLevel) => ({
        subject: '🎉 欢迎加入老王研究所！',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8f9fa;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0;">🔬 老王研究所</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">欢迎，${userName}！</h2>
                    <p style="color: #666; line-height: 1.8;">
                        感谢您注册老王研究所！您的账号已创建成功，正在等待管理员审核。
                    </p>
                    <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
                        <p style="margin: 0; color: #333;"><strong>账号信息：</strong></p>
                        <p style="margin: 10px 0 0 0; color: #666;">用户名：${userName}</p>
                        <p style="margin: 5px 0 0 0; color: #666;">会员等级：${userLevel === 'vip' ? 'VIP会员' : userLevel === 'svip' ? 'SVIP会员' : '普通会员'}</p>
                    </div>
                    <p style="color: #666; line-height: 1.8;">
                        审核通过后，我们会第一时间通知您。审核通常在24小时内完成。
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:3000" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold;">访问网站</a>
                    </div>
                    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px; text-align: center;">
                        这是一封自动发送的邮件，请勿回复。<br>
                        如有问题，请联系管理员。
                    </p>
                </div>
            </div>
        `
    }),
    
    // 审核通过邮件
    auditApproved: (userName, userLevel) => ({
        subject: '✅ 您的账号已审核通过！',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8f9fa;">
                <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0;">✅ 审核通过</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">恭喜，${userName}！</h2>
                    <p style="color: #666; line-height: 1.8;">
                        您的账号已通过审核，现在可以使用所有功能了！
                    </p>
                    <div style="background: #dcfce7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
                        <p style="margin: 0; color: #333;"><strong>您的权限：</strong></p>
                        <p style="margin: 10px 0 0 0; color: #666;">会员等级：${userLevel === 'vip' ? 'VIP会员' : userLevel === 'svip' ? 'SVIP会员' : '普通会员'}</p>
                        <p style="margin: 5px 0 0 0; color: #666;">可访问：${userLevel === 'svip' ? '所有代码和资源' : userLevel === 'vip' ? 'VIP及以下代码和资源' : '普通代码和资源'}</p>
                    </div>
                    <p style="color: #666; line-height: 1.8;">
                        立即登录，开始探索吧！
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:3000" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold;">立即登录</a>
                    </div>
                    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px; text-align: center;">
                        这是一封自动发送的邮件，请勿回复。
                    </p>
                </div>
            </div>
        `
    }),
    
    // 审核拒绝邮件
    auditRejected: (userName, reason) => ({
        subject: '❌ 您的账号审核未通过',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8f9fa;">
                <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0;">❌ 审核未通过</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">抱歉，${userName}</h2>
                    <p style="color: #666; line-height: 1.8;">
                        您的账号审核未通过。
                    </p>
                    ${reason ? `
                    <div style="background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
                        <p style="margin: 0; color: #333;"><strong>原因：</strong></p>
                        <p style="margin: 10px 0 0 0; color: #666;">${reason}</p>
                    </div>
                    ` : ''}
                    <p style="color: #666; line-height: 1.8;">
                        如有疑问，请联系管理员。您可以修改信息后重新注册。
                    </p>
                    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px; text-align: center;">
                        这是一封自动发送的邮件，请勿回复。
                    </p>
                </div>
            </div>
        `
    }),
    
    // 预约确认邮件
    bookingConfirmed: (userName, date, timeSlots, duration) => ({
        subject: '✅ 预约确认 - 授课时间已确定',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8f9fa;">
                <div style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0;">📅 预约确认</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">您好，${userName}！</h2>
                    <p style="color: #666; line-height: 1.8;">
                        您的授课预约已确认！
                    </p>
                    <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
                        <p style="margin: 0; color: #333;"><strong>预约详情：</strong></p>
                        <p style="margin: 10px 0 0 0; color: #666;">📅 日期：${date}</p>
                        <p style="margin: 5px 0 0 0; color: #666;">⏰ 时间：${timeSlots}</p>
                        <p style="margin: 5px 0 0 0; color: #666;">⏱️ 时长：${duration}分钟</p>
                    </div>
                    <p style="color: #666; line-height: 1.8;">
                        请准时参加，如需取消或修改，请提前联系管理员。
                    </p>
                    <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <p style="margin: 0; color: #92400e; font-size: 14px;">
                            💡 <strong>温馨提示：</strong>请提前5分钟准备好学习环境
                        </p>
                    </div>
                    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px; text-align: center;">
                        这是一封自动发送的邮件，请勿回复。
                    </p>
                </div>
            </div>
        `
    }),
    
    // 充值到账邮件
    rechargeSuccess: (userName, duration, amount) => ({
        subject: '💰 充值成功 - 时长已到账',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8f9fa;">
                <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0;">💰 充值成功</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">恭喜，${userName}！</h2>
                    <p style="color: #666; line-height: 1.8;">
                        您的充值已成功到账！
                    </p>
                    <div style="background: #fffbeb; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
                        <p style="margin: 0; color: #333;"><strong>充值详情：</strong></p>
                        <p style="margin: 10px 0 0 0; color: #666;">⏱️ 充值时长：${duration}分钟</p>
                        <p style="margin: 5px 0 0 0; color: #666;">💵 充值金额：¥${amount}</p>
                    </div>
                    <p style="color: #666; line-height: 1.8;">
                        现在可以预约授课了！
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:3000" style="display: inline-block; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold;">立即预约</a>
                    </div>
                    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px; text-align: center;">
                        这是一封自动发送的邮件，请勿回复。
                    </p>
                </div>
            </div>
        `
    })
};

// 导出邮件发送函数
module.exports = {
    // 发送管理员通知 - 新用户注册
    sendAdminNewUserEmail: async (userName, userEmail, userPhone, wechatName) => {
        loadAdminEmails();
        if (adminEmails.length === 0) {
            console.log('未配置管理员邮箱，跳过发送');
            return { success: false, message: '未配置管理员邮箱' };
        }
        
        const template = emailTemplates.adminNewUser(userName, userEmail, userPhone, wechatName);
        const results = [];
        
        for (const email of adminEmails) {
            const result = await sendEmail(email, template.subject, template.html);
            results.push({ email, ...result });
        }
        
        return { success: true, results };
    },
    
    // 发送注册成功邮件
    sendRegisterEmail: async (userEmail, userName, userLevel) => {
        const template = emailTemplates.registerSuccess(userName, userLevel);
        return await sendEmail(userEmail, template.subject, template.html);
    },
    
    // 发送审核通过邮件
    sendAuditApprovedEmail: async (userEmail, userName, userLevel) => {
        const template = emailTemplates.auditApproved(userName, userLevel);
        return await sendEmail(userEmail, template.subject, template.html);
    },
    
    // 发送审核拒绝邮件
    sendAuditRejectedEmail: async (userEmail, userName, reason = '') => {
        const template = emailTemplates.auditRejected(userName, reason);
        return await sendEmail(userEmail, template.subject, template.html);
    },
    
    // 发送预约确认邮件
    sendBookingConfirmedEmail: async (userEmail, userName, date, timeSlots, duration) => {
        const template = emailTemplates.bookingConfirmed(userName, date, timeSlots, duration);
        return await sendEmail(userEmail, template.subject, template.html);
    },
    
    // 发送充值成功邮件
    sendRechargeSuccessEmail: async (userEmail, userName, duration, amount) => {
        const template = emailTemplates.rechargeSuccess(userName, duration, amount);
        return await sendEmail(userEmail, template.subject, template.html);
    },
    
    // 更新邮件配置
    updateEmailConfig: (user, pass) => {
        EMAIL_CONFIG.auth.user = user;
        EMAIL_CONFIG.auth.pass = pass;
        transporter = initTransporter();
    },
    
    // 获取管理员邮箱列表
    getAdminEmails: () => {
        loadAdminEmails();
        return adminEmails;
    },
    
    // 重新加载管理员邮箱
    reloadAdminEmails: () => {
        return loadAdminEmails();
    }
};
