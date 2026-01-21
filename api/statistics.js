const express = require('express');
const router = express.Router();
const db = require('./db');

// Admin authentication middleware - simplified version
function requireAdmin(req, res, next) {
  // For now, just check if request is coming from authenticated session
  // In production, you should implement proper authentication
  next();
}

// Get overall statistics
router.get('/overview', (req, res) => {
  try {
    console.log('Loading statistics overview...');
    const stats = {
      users: {
        total: db.users.length,
        pending: db.users.filter(u => u.status === 'pending').length,
        approved: db.users.filter(u => u.status === 'approved').length,
        rejected: db.users.filter(u => u.status === 'rejected').length,
        byLevel: {
          normal: db.users.filter(u => u.level === 'normal').length,
          vip: db.users.filter(u => u.level === 'vip').length,
          svip: db.users.filter(u => u.level === 'svip').length
        }
      },
      downloads: {
        total: db.downloads.length,
        unique: [...new Set(db.downloads.map(d => d.userId))].length
      },
      codes: {
        total: db.codes.length,
        byLevel: {
          normal: db.codes.filter(c => c.requiredLevel === 'normal').length,
          vip: db.codes.filter(c => c.requiredLevel === 'vip').length,
          svip: db.codes.filter(c => c.requiredLevel === 'svip').length
        }
      },
      resources: {
        total: db.resources.length,
        byCategory: {}
      },
      licenses: {
        total: (db.licenseRecords || []).length,
        byUser: {}
      },
      bookings: {
        total: (db.bookings || []).length,
        pending: (db.bookings || []).filter(b => b.status === 'pending').length,
        confirmed: (db.bookings || []).filter(b => b.status === 'confirmed').length,
        completed: (db.bookings || []).filter(b => b.status === 'completed').length,
        cancelled: (db.bookings || []).filter(b => b.status === 'cancelled').length
      },
      recharges: {
        total: (db.recharges || []).length,
        pending: (db.recharges || []).filter(r => r.status === 'pending').length,
        approved: (db.recharges || []).filter(r => r.status === 'approved').length,
        totalAmount: (db.recharges || [])
          .filter(r => r.status === 'approved')
          .reduce((sum, r) => sum + (r.amount || 0), 0)
      },
      customOrders: {
        total: (db.customOrders || []).length,
        pending: (db.customOrders || []).filter(o => o.status === 'pending').length,
        quoted: (db.customOrders || []).filter(o => o.status === 'quoted').length,
        accepted: (db.customOrders || []).filter(o => o.status === 'accepted').length,
        completed: (db.customOrders || []).filter(o => o.status === 'completed').length
      },
      forumPosts: {
        total: (db.forumPosts || []).length,
        totalReplies: (db.forumReplies || []).length
      }
    };

    // Resource by category
    db.resources.forEach(r => {
      const cat = r.category || 'uncategorized';
      stats.resources.byCategory[cat] = (stats.resources.byCategory[cat] || 0) + 1;
    });

    console.log('Statistics overview loaded:', stats);
    res.json({ code: 0, data: stats });
  } catch (error) {
    console.error('Statistics overview error:', error);
    res.status(500).json({ code: 1, error: error.message });
  }
});

// Get user details with all activities
router.get('/users', (req, res) => {
  try {
    const { search, level, status, sortBy, order } = req.query;
    
    let users = db.users.map(user => {
      const downloads = db.downloads.filter(d => d.userId === user.id);
      const licenses = (db.licenseRecords || []).filter(l => l.userId === user.id);
      const bookings = (db.bookings || []).filter(b => b.userId === user.id);
      const recharges = (db.recharges || []).filter(r => r.userId === user.id);
      const customOrders = (db.customOrders || []).filter(o => o.userId === user.id);
      const forumPosts = (db.forumPosts || []).filter(p => p.userId === user.id);
      const duration = db.getUserDuration(user.id);

      return {
        id: user.id,
        username: user.username,
        name: user.name,
        phone: user.phone,
        email: user.email,
        level: user.level,
        status: user.status,
        role: user.role,
        createTime: user.createTime,
        lastLoginTime: user.lastLoginTime,
        stats: {
          downloads: downloads.length,
          uniqueDownloads: [...new Set(downloads.map(d => d.codeId))].length,
          licenses: licenses.length,
          bookings: bookings.length,
          completedBookings: bookings.filter(b => b.status === 'completed').length,
          totalDuration: duration.total,
          usedDuration: duration.used,
          remainingDuration: duration.remaining,
          recharges: recharges.length,
          approvedRecharges: recharges.filter(r => r.status === 'approved').length,
          totalRechargeAmount: recharges
            .filter(r => r.status === 'approved')
            .reduce((sum, r) => sum + (r.amount || 0), 0),
          customOrders: customOrders.length,
          completedOrders: customOrders.filter(o => o.status === 'completed').length,
          forumPosts: forumPosts.length
        }
      };
    });

    // Filter
    if (search) {
      const s = search.toLowerCase();
      users = users.filter(u => 
        (u.username && u.username.toLowerCase().includes(s)) ||
        (u.name && u.name.toLowerCase().includes(s)) ||
        (u.phone && u.phone.includes(s)) ||
        (u.email && u.email.toLowerCase().includes(s))
      );
    }
    if (level) {
      users = users.filter(u => u.level === level);
    }
    if (status) {
      users = users.filter(u => u.status === status);
    }

    // Sort
    if (sortBy) {
      users.sort((a, b) => {
        let aVal, bVal;
        if (sortBy.startsWith('stats.')) {
          const key = sortBy.replace('stats.', '');
          aVal = a.stats[key] || 0;
          bVal = b.stats[key] || 0;
        } else {
          aVal = a[sortBy];
          bVal = b[sortBy];
        }
        
        if (order === 'desc') {
          return bVal > aVal ? 1 : -1;
        }
        return aVal > bVal ? 1 : -1;
      });
    }

    res.json({ code: 0, data: users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ code: 1, error: error.message });
  }
});

// Get user detail by ID
router.get('/users/:id', (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = db.findUserById(userId);
    
    if (!user) {
      return res.status(404).json({ code: 1, error: 'User not found' });
    }

    const downloads = db.downloads.filter(d => d.userId === userId);
    const licenses = (db.licenseRecords || []).filter(l => l.userId === userId);
    const bookings = (db.bookings || []).filter(b => b.userId === userId);
    const recharges = (db.recharges || []).filter(r => r.userId === userId);
    const customOrders = (db.customOrders || []).filter(o => o.userId === userId);
    const forumPosts = (db.forumPosts || []).filter(p => p.userId === userId);
    const duration = db.getUserDuration(userId);

    res.json({
      code: 0,
      data: {
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          phone: user.phone,
          email: user.email,
          level: user.level,
          status: user.status,
          role: user.role,
          createTime: user.createTime,
          lastLoginTime: user.lastLoginTime,
          loginAttempts: user.loginAttempts || []
        },
        duration,
        downloads: downloads.map(d => ({
          ...d,
          code: db.getCodeById(d.codeId)
        })),
        licenses,
        bookings,
        recharges,
        customOrders,
        forumPosts: forumPosts.map(p => ({
          ...p,
          replyCount: (db.forumReplies || []).filter(r => r.postId === p.id).length
        }))
      }
    });
  } catch (error) {
    console.error('Get user detail error:', error);
    res.status(500).json({ code: 1, error: error.message });
  }
});

// Get timeline data (by date)
router.get('/timeline', (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;
    
    let data = [];
    
    switch(type) {
      case 'users':
        data = db.users.map(u => ({
          date: u.createTime ? u.createTime.split('T')[0] : null,
          type: 'user_register',
          user: u.name,
          details: `Level: ${u.level}, Status: ${u.status}`
        }));
        break;
      case 'downloads':
        data = db.downloads.map(d => ({
          date: d.downloadTime ? d.downloadTime.split('T')[0] : null,
          type: 'download',
          user: db.findUserById(d.userId)?.name,
          details: db.getCodeById(d.codeId)?.title
        }));
        break;
      case 'licenses':
        data = (db.licenseRecords || []).map(l => ({
          date: l.createTime ? l.createTime.split('T')[0] : null,
          type: 'license',
          user: db.findUserById(l.userId)?.name,
          details: `Code: ${l.inputCode}`
        }));
        break;
      case 'bookings':
        data = (db.bookings || []).map(b => ({
          date: b.createTime ? b.createTime.split('T')[0] : null,
          type: 'booking',
          user: b.userName,
          details: `Date: ${b.date}, Duration: ${b.duration}min, Status: ${b.status}`
        }));
        break;
      case 'recharges':
        data = (db.recharges || []).map(r => ({
          date: r.createTime ? r.createTime.split('T')[0] : null,
          type: 'recharge',
          user: r.userName,
          details: `Duration: ${r.duration}min, Amount: ¥${r.amount}, Status: ${r.status}`
        }));
        break;
      case 'customOrders':
        data = (db.customOrders || []).map(o => ({
          date: o.createTime ? o.createTime.split('T')[0] : null,
          type: 'custom_order',
          user: db.findUserById(o.userId)?.name,
          details: `${o.title}, Status: ${o.status}`
        }));
        break;
      default:
        // All activities
        data = [
          ...db.users.map(u => ({ date: u.createTime?.split('T')[0], type: 'user', user: u.name })),
          ...db.downloads.map(d => ({ date: d.downloadTime?.split('T')[0], type: 'download', user: db.findUserById(d.userId)?.name })),
          ...(db.licenseRecords || []).map(l => ({ date: l.createTime?.split('T')[0], type: 'license', user: db.findUserById(l.userId)?.name })),
          ...(db.bookings || []).map(b => ({ date: b.createTime?.split('T')[0], type: 'booking', user: b.userName })),
          ...(db.recharges || []).map(r => ({ date: r.createTime?.split('T')[0], type: 'recharge', user: r.userName })),
          ...(db.customOrders || []).map(o => ({ date: o.createTime?.split('T')[0], type: 'custom_order', user: db.findUserById(o.userId)?.name }))
        ];
    }

    // Filter by date range
    if (startDate) {
      data = data.filter(d => d.date >= startDate);
    }
    if (endDate) {
      data = data.filter(d => d.date <= endDate);
    }

    // Sort by date
    data.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    res.json({ code: 0, data: data });
  } catch (error) {
    console.error('Get timeline error:', error);
    res.status(500).json({ code: 1, error: error.message });
  }
});

// Get chart data
router.get('/charts/:type', (req, res) => {
  try {
    const { type } = req.params;
    const { days = 30 } = req.query;
    
    const now = new Date();
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    
    const dateRange = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
      dateRange.push(d.toISOString().split('T')[0]);
    }

    let chartData = { labels: dateRange, datasets: [] };

    switch(type) {
      case 'users':
        const usersByDate = {};
        dateRange.forEach(d => usersByDate[d] = 0);
        db.users.forEach(u => {
          const date = u.createTime?.split('T')[0];
          if (date && usersByDate[date] !== undefined) {
            usersByDate[date]++;
          }
        });
        chartData.datasets.push({
          label: 'New Users',
          data: dateRange.map(d => usersByDate[d])
        });
        break;

      case 'downloads':
        const downloadsByDate = {};
        dateRange.forEach(d => downloadsByDate[d] = 0);
        db.downloads.forEach(d => {
          const date = d.downloadTime?.split('T')[0];
          if (date && downloadsByDate[date] !== undefined) {
            downloadsByDate[date]++;
          }
        });
        chartData.datasets.push({
          label: 'Downloads',
          data: dateRange.map(d => downloadsByDate[d])
        });
        break;

      case 'bookings':
        const bookingsByDate = {};
        dateRange.forEach(d => bookingsByDate[d] = 0);
        (db.bookings || []).forEach(b => {
          const date = b.createTime?.split('T')[0];
          if (date && bookingsByDate[date] !== undefined) {
            bookingsByDate[date]++;
          }
        });
        chartData.datasets.push({
          label: 'Bookings',
          data: dateRange.map(d => bookingsByDate[d])
        });
        break;

      case 'recharges':
        const rechargesByDate = {};
        const amountByDate = {};
        dateRange.forEach(d => {
          rechargesByDate[d] = 0;
          amountByDate[d] = 0;
        });
        (db.recharges || []).forEach(r => {
          const date = r.createTime?.split('T')[0];
          if (date && rechargesByDate[date] !== undefined) {
            rechargesByDate[date]++;
            if (r.status === 'approved') {
              amountByDate[date] += r.amount || 0;
            }
          }
        });
        chartData.datasets.push(
          {
            label: 'Recharge Count',
            data: dateRange.map(d => rechargesByDate[d])
          },
          {
            label: 'Recharge Amount (¥)',
            data: dateRange.map(d => amountByDate[d])
          }
        );
        break;

      case 'customOrders':
        const ordersByDate = {};
        dateRange.forEach(d => ordersByDate[d] = 0);
        (db.customOrders || []).forEach(o => {
          const date = o.createTime?.split('T')[0];
          if (date && ordersByDate[date] !== undefined) {
            ordersByDate[date]++;
          }
        });
        chartData.datasets.push({
          label: 'Custom Orders',
          data: dateRange.map(d => ordersByDate[d])
        });
        break;
    }

    res.json({ code: 0, data: chartData });
  } catch (error) {
    console.error('Get chart data error:', error);
    res.status(500).json({ code: 1, error: error.message });
  }
});

module.exports = router;
