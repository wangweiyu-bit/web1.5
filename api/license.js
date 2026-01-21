const express = require('express');
const router = express.Router();
const db = require('./db');

// 根据用户等级获取最大授权次数
function getMaxLicenseAttempts(user) {
    // 如果是管理员角色，无限次数
    if (user.role === 'admin') {
        return -1;
    }
    
    // 根据等级返回次数
    const limits = {
        'normal': 1,
        'vip': 1,
        'svip': 2
    };
    return limits[user.level] || 1;
}

// 计算授权码（后端计算，不暴露给前端）
function calculateLicenseCode(hash1, hash2, hash3) {
    const part1 = (hash1 * 37 + hash2 * 41 + hash3 * 43) % 999983;
    const part2 = (hash1 * 47 + hash2 * 53 + hash3 * 59) % 999983;
    return `${part1}-${part2}`;
}

// 验证输入格式（三段式数字串）
function validateInputFormat(input) {
    const pattern = /^(\d+)-(\d+)-(\d+)$/;
    const match = input.match(pattern);
    if (!match) {
        return null;
    }
    return {
        hash1: parseInt(match[1]),
        hash2: parseInt(match[2]),
        hash3: parseInt(match[3])
    };
}

// 获取用户授权统计
router.get('/stats', async (req, res) => {
    try {
        const { userId } = req.query;
        
        if (!userId) {
            return res.json({ code: 1, message: '缺少用户ID' });
        }
        
        // 获取用户信息
        const user = db.findUserById(parseInt(userId));
        if (!user) {
            return res.json({ code: 1, message: '用户不存在' });
        }
        
        // 获取用户的授权记录
        const records = db.getUserLicenseRecords(parseInt(userId));
        console.log('用户授权记录:', records);
        
        // 计算统计信息
        const maxAttempts = getMaxLicenseAttempts(user);
        const usedAttempts = records.length;
        const remainingAttempts = maxAttempts === -1 ? -1 : Math.max(0, maxAttempts - usedAttempts);
        
        res.json({
            code: 0,
            data: {
                maxAttempts,
                usedAttempts,
                remainingAttempts,
                canSubmit: maxAttempts === -1 || usedAttempts < maxAttempts,
                records: records.map(r => ({
                    id: r.id,
                    inputCode: r.inputCode,
                    generatedCode: r.generatedCode,
                    status: r.status,
                    createTime: r.createTime
                }))
            }
        });
    } catch (error) {
        console.error('获取授权统计失败:', error);
        res.json({ code: 1, message: '获取失败' });
    }
});

// 提交授权码
router.post('/submit', async (req, res) => {
    try {
        const { userId, inputCode } = req.body;
        
        if (!userId || !inputCode) {
            return res.json({ code: 1, message: '缺少必要参数' });
        }
        
        // 获取用户信息
        const user = db.findUserById(parseInt(userId));
        if (!user) {
            return res.json({ code: 1, message: '用户不存在' });
        }
        
        // 检查是否还有剩余次数
        const records = db.getUserLicenseRecords(parseInt(userId));
        const maxAttempts = getMaxLicenseAttempts(user);
        
        if (maxAttempts !== -1 && records.length >= maxAttempts) {
            return res.json({ 
                code: 1, 
                message: '授权次数已用尽，请联系管理员获取更多次数' 
            });
        }
        
        // 验证输入格式
        const parsed = validateInputFormat(inputCode.trim());
        if (!parsed) {
            return res.json({ 
                code: 1, 
                message: '输入格式错误，请使用三段式数字串格式（例如：123-456-789）' 
            });
        }
        
        // 计算授权码
        const generatedCode = calculateLicenseCode(parsed.hash1, parsed.hash2, parsed.hash3);
        
        // 保存记录
        const recordId = db.addLicenseRecord({
            userId: parseInt(userId),
            inputCode: inputCode.trim(),
            generatedCode: generatedCode,
            status: 'success'
        });
        
        console.log('授权记录已保存，ID:', recordId);
        console.log('生成的授权码:', generatedCode);
        
        res.json({
            code: 0,
            message: '授权码生成成功',
            data: {
                recordId,
                generatedCode,
                remainingAttempts: maxAttempts === -1 ? -1 : Math.max(0, maxAttempts - records.length - 1)
            }
        });
    } catch (error) {
        console.error('提交授权码失败:', error);
        res.json({ code: 1, message: '提交失败' });
    }
});

// 获取所有授权记录（管理员）
router.get('/all-records', async (req, res) => {
    try {
        const records = db.getAllLicenseRecords();
        
        res.json({
            code: 0,
            data: records.map(r => ({
                id: r.id,
                userId: r.userId,
                userName: r.userName,
                userLevel: r.userLevel,
                inputCode: r.inputCode,
                generatedCode: r.generatedCode,
                status: r.status,
                createTime: r.createTime
            }))
        });
    } catch (error) {
        console.error('获取授权记录失败:', error);
        res.json({ code: 1, message: '获取失败' });
    }
});

// 删除授权记录（管理员）
router.delete('/record/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        db.deleteLicenseRecord(parseInt(id));
        
        res.json({
            code: 0,
            message: '删除成功'
        });
    } catch (error) {
        console.error('删除授权记录失败:', error);
        res.json({ code: 1, message: '删除失败' });
    }
});

// 编辑授权记录（管理员）
router.put('/record/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { inputCode } = req.body;
        
        if (!inputCode) {
            return res.json({ code: 1, message: '缺少输入码' });
        }
        
        // 验证格式
        const parsed = validateInputFormat(inputCode.trim());
        if (!parsed) {
            return res.json({ 
                code: 1, 
                message: '输入格式错误，请使用三段式数字串格式（例如：123-456-789）' 
            });
        }
        
        // 重新计算授权码
        const generatedCode = calculateLicenseCode(parsed.hash1, parsed.hash2, parsed.hash3);
        
        // 更新记录
        db.updateLicenseRecord(parseInt(id), {
            inputCode: inputCode.trim(),
            generatedCode: generatedCode
        });
        
        res.json({
            code: 0,
            message: '更新成功',
            data: {
                generatedCode
            }
        });
    } catch (error) {
        console.error('更新授权记录失败:', error);
        res.json({ code: 1, message: '更新失败' });
    }
});

module.exports = router;
