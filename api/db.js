// 数据库 - 使用文件持久化存储
const fs = require('fs');
const path = require('path');

class Database {
  constructor() {
    this.dataFile = path.join(__dirname, '../data/database.json');
    this.dataDir = path.join(__dirname, '../data');
    this.loadData();
  }
  
  // 加载数据
  loadData() {
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }
      
      if (fs.existsSync(this.dataFile)) {
        const data = JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
        this.users = data.users || [];
        this.codes = data.codes || [];
        this.downloads = data.downloads || [];
        this.resources = data.resources || [];
        this.interactions = data.interactions || { likes: [], favorites: [], comments: [] };
        this.licenseRecords = data.licenseRecords || [];
        this.bookings = data.bookings || [];
        this.schedules = data.schedules || {};
        this.recharges = data.recharges || [];
        this.socialInfo = data.socialInfo || {};
        this.logoUrl = data.logoUrl || '';
        this.themeColor = data.themeColor || null;
        this.forumPosts = data.forumPosts || [];
        this.forumReplies = data.forumReplies || [];
        this.customOrders = data.customOrders || [];
        this.announcements = data.announcements || [];
        this.emailSettings = data.emailSettings || { adminEmails: [] };
        this.nextUserId = data.nextUserId || 10;
        this.nextCodeId = data.nextCodeId || 10;
        this.nextResourceId = data.nextResourceId || 10;
        this.nextLicenseRecordId = data.nextLicenseRecordId || 1;
        this.nextBookingId = data.nextBookingId || 1;
        this.nextRechargeId = data.nextRechargeId || 1;
        this.nextForumPostId = data.nextForumPostId || 1;
        this.nextForumReplyId = data.nextForumReplyId || 1;
        this.nextCustomOrderId = data.nextCustomOrderId || 1;
        this.nextAnnouncementId = data.nextAnnouncementId || 1;
        console.log('✅ 数据已从文件加载');
      } else {
        this.initDefaultData();
        this.saveData();
        console.log('✅ 使用默认数据并已保存到文件');
      }
    } catch (error) {
      console.error('❌ 加载数据失败:', error.message);
      this.initDefaultData();
    }
  }
  
  initDefaultData() {
    this.users = [
      { id: 1, username: 'admin', password: 'admin123', name: '管理员', phone: 'admin', role: 'admin', level: 'svip', status: 'approved' }
    ];
    this.codes = [];
    this.downloads = [];
    this.resources = [];
    this.interactions = { likes: [], favorites: [], comments: [] };
    this.licenseRecords = [];
    this.bookings = [];
    this.schedules = {};
    this.recharges = [];
    this.socialInfo = {};
    this.logoUrl = '';
    this.forumPosts = [];
    this.forumReplies = [];
    this.announcements = [];
    this.emailSettings = { adminEmails: [] };
    this.nextUserId = 2;
    this.nextCodeId = 1;
    this.nextResourceId = 1;
    this.nextLicenseRecordId = 1;
    this.nextBookingId = 1;
    this.nextRechargeId = 1;
    this.nextForumPostId = 1;
    this.nextForumReplyId = 1;
    this.nextAnnouncementId = 1;
  }
  
  saveData() {
    try {
      const data = {
        users: this.users,
        codes: this.codes,
        downloads: this.downloads,
        resources: this.resources,
        interactions: this.interactions,
        licenseRecords: this.licenseRecords,
        bookings: this.bookings,
        schedules: this.schedules,
        recharges: this.recharges,
        socialInfo: this.socialInfo,
        logoUrl: this.logoUrl,
        themeColor: this.themeColor,
        forumPosts: this.forumPosts,
        forumReplies: this.forumReplies,
        customOrders: this.customOrders,
        announcements: this.announcements,
        emailSettings: this.emailSettings,
        nextUserId: this.nextUserId,
        nextCodeId: this.nextCodeId,
        nextResourceId: this.nextResourceId,
        nextLicenseRecordId: this.nextLicenseRecordId,
        nextBookingId: this.nextBookingId,
        nextRechargeId: this.nextRechargeId,
        nextForumPostId: this.nextForumPostId,
        nextForumReplyId: this.nextForumReplyId,
        nextCustomOrderId: this.nextCustomOrderId,
        nextAnnouncementId: this.nextAnnouncementId
      };
      fs.writeFileSync(this.dataFile, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
      console.error('❌ 保存数据失败:', error.message);
    }
  }

  // ========== 用户相关 ==========
  findUserByUsername(username) {
    return this.users.find(u => u.username === username);
  }

  findUserById(id) {
    return this.users.find(u => u.id === parseInt(id));
  }

  findUserByPhone(phone) {
    return this.users.find(u => u.phone === phone);
  }

  findUserByEmail(email) {
    return this.users.find(u => u.email === email);
  }

  createUser(userData) {
    const user = {
      id: this.nextUserId++,
      ...userData,
      status: 'pending',
      level: 'svip',  // 默认超级会员
      role: 'user',
      avatar: userData.avatar || '😀',
      loginAttempts: [],
      createTime: new Date().toISOString()
    };
    this.users.push(user);
    this.saveData();
    return user;
  }

  updateUser(id, updates) {
    const index = this.users.findIndex(u => u.id === parseInt(id));
    if (index !== -1) {
      this.users[index] = { ...this.users[index], ...updates };
      this.saveData();
      return this.users[index];
    }
    return null;
  }

  recordLoginAttempt(userId, success) {
    const user = this.findUserById(userId);
    if (user) {
      if (!user.loginAttempts) user.loginAttempts = [];
      user.loginAttempts.push({
        time: new Date().toISOString(),
        success: success
      });
      // 只保留最近20条记录
      if (user.loginAttempts.length > 20) {
        user.loginAttempts = user.loginAttempts.slice(-20);
      }
      this.saveData();
    }
  }

  // 查找重复用户（相同微信名、小红书订单号、手机号、邮箱）
  findDuplicateUsers() {
    const duplicates = [];
    const wechatMap = {};
    const orderMap = {};
    const phoneMap = {};
    const emailMap = {};
    
    this.users.forEach(user => {
      if (user.wechatName) {
        if (!wechatMap[user.wechatName]) wechatMap[user.wechatName] = [];
        wechatMap[user.wechatName].push(user.id);
      }
      if (user.xiaohongshuOrder) {
        if (!orderMap[user.xiaohongshuOrder]) orderMap[user.xiaohongshuOrder] = [];
        orderMap[user.xiaohongshuOrder].push(user.id);
      }
      if (user.phone && user.phone !== 'admin') {
        if (!phoneMap[user.phone]) phoneMap[user.phone] = [];
        phoneMap[user.phone].push(user.id);
      }
      if (user.email) {
        if (!emailMap[user.email]) emailMap[user.email] = [];
        emailMap[user.email].push(user.id);
      }
    });
    
    Object.entries(wechatMap).forEach(([name, ids]) => {
      if (ids.length > 1) duplicates.push({ type: 'wechat', value: name, userIds: ids });
    });
    Object.entries(orderMap).forEach(([order, ids]) => {
      if (ids.length > 1) duplicates.push({ type: 'xiaohongshu', value: order, userIds: ids });
    });
    Object.entries(phoneMap).forEach(([phone, ids]) => {
      if (ids.length > 1) duplicates.push({ type: 'phone', value: phone, userIds: ids });
    });
    Object.entries(emailMap).forEach(([email, ids]) => {
      if (ids.length > 1) duplicates.push({ type: 'email', value: email, userIds: ids });
    });
    
    return duplicates;
  }

  deleteUser(id) {
    const index = this.users.findIndex(u => u.id === parseInt(id));
    if (index !== -1) {
      this.users.splice(index, 1);
      this.saveData();
      return true;
    }
    return false;
  }

  getAllUsers(status = null) {
    if (status) {
      return this.users.filter(u => u.status === status);
    }
    return this.users;
  }

  // ========== 代码相关 ==========
  getAllCodes() {
    return this.codes;
  }

  getCodeById(id) {
    return this.codes.find(c => c.id === parseInt(id));
  }

  createCode(codeData) {
    const code = {
      id: this.nextCodeId++,
      ...codeData,
      likes: 0,
      favorites: 0,
      comments: [],
      createTime: new Date().toISOString(),
      updateTime: new Date().toISOString()
    };
    this.codes.push(code);
    this.saveData();
    return code;
  }

  updateCode(id, updates) {
    const index = this.codes.findIndex(c => c.id === parseInt(id));
    if (index !== -1) {
      this.codes[index] = { ...this.codes[index], ...updates, updateTime: new Date().toISOString() };
      this.saveData();
      return this.codes[index];
    }
    return null;
  }

  deleteCode(id) {
    const index = this.codes.findIndex(c => c.id === parseInt(id));
    if (index !== -1) {
      this.codes.splice(index, 1);
      this.saveData();
      return true;
    }
    return false;
  }

  // ========== 下载记录 ==========
  recordDownload(userId, codeId) {
    this.downloads.push({ userId, codeId, downloadTime: new Date().toISOString() });
    this.saveData();
  }

  getDownloadCount(userId) {
    const userDownloads = this.downloads.filter(d => d.userId === parseInt(userId));
    const uniqueCodes = [...new Set(userDownloads.map(d => d.codeId))];
    return uniqueCodes.length;
  }

  hasDownloaded(userId, codeId) {
    return this.downloads.some(d => d.userId === parseInt(userId) && d.codeId === parseInt(codeId));
  }

  // ========== 资源相关 ==========
  getAllResources() {
    return this.resources;
  }

  getResourceById(id) {
    return this.resources.find(r => r.id === parseInt(id));
  }

  createResource(resourceData) {
    const resource = {
      id: this.nextResourceId++,
      ...resourceData,
      likes: 0,
      favorites: 0,
      comments: [],
      createTime: new Date().toISOString(),
      updateTime: new Date().toISOString()
    };
    this.resources.push(resource);
    this.saveData();
    return resource;
  }

  updateResource(id, updates) {
    const index = this.resources.findIndex(r => r.id === parseInt(id));
    if (index !== -1) {
      this.resources[index] = { ...this.resources[index], ...updates, updateTime: new Date().toISOString() };
      this.saveData();
      return this.resources[index];
    }
    return null;
  }

  deleteResource(id) {
    const index = this.resources.findIndex(r => r.id === parseInt(id));
    if (index !== -1) {
      this.resources.splice(index, 1);
      this.saveData();
      return true;
    }
    return false;
  }

  // ========== 社交媒体 ==========
  getSocialInfo() {
    return this.socialInfo;
  }

  updateSocialInfo(updates) {
    this.socialInfo = { ...this.socialInfo, ...updates };
    this.saveData();
    return this.socialInfo;
  }

  getLogoUrl() {
    return this.logoUrl;
  }

  updateLogoUrl(url) {
    this.logoUrl = url;
    this.saveData();
    return this.logoUrl;
  }

  // ========== 主题颜色 ==========
  getThemeColor() {
    if (!this.themeColor) {
      this.themeColor = {
        primary: '#6366f1',
        secondary: '#8b5cf6',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      };
    }
    return this.themeColor;
  }

  updateThemeColor(theme) {
    this.themeColor = { ...this.getThemeColor(), ...theme };
    this.saveData();
    return this.themeColor;
  }

  // ========== 互动功能 ==========
  toggleLike(userId, itemType, itemId) {
    const numericUserId = parseInt(userId);
    const numericItemId = parseInt(itemId);
    const index = this.interactions.likes.findIndex(l => 
      parseInt(l.userId) === numericUserId && l.itemType === itemType && parseInt(l.itemId) === numericItemId
    );
    
    if (index !== -1) {
      this.interactions.likes.splice(index, 1);
      this.updateItemLikes(itemType, numericItemId, -1);
      this.saveData();
      return { liked: false };
    } else {
      this.interactions.likes.push({ userId: numericUserId, itemType, itemId: numericItemId, timestamp: new Date().toISOString() });
      this.updateItemLikes(itemType, numericItemId, 1);
      this.saveData();
      return { liked: true };
    }
  }

  toggleFavorite(userId, itemType, itemId) {
    const numericUserId = parseInt(userId);
    const numericItemId = parseInt(itemId);
    const index = this.interactions.favorites.findIndex(f => 
      parseInt(f.userId) === numericUserId && f.itemType === itemType && parseInt(f.itemId) === numericItemId
    );
    
    if (index !== -1) {
      this.interactions.favorites.splice(index, 1);
      this.updateItemFavorites(itemType, numericItemId, -1);
      this.saveData();
      return { favorited: false };
    } else {
      this.interactions.favorites.push({ userId: numericUserId, itemType, itemId: numericItemId, timestamp: new Date().toISOString() });
      this.updateItemFavorites(itemType, numericItemId, 1);
      this.saveData();
      return { favorited: true };
    }
  }

  addComment(userId, itemType, itemId, content, anonymous = false, parentId = null) {
    const comment = {
      id: this.interactions.comments.length + 1,
      userId: parseInt(userId),
      itemType,
      itemId: parseInt(itemId),
      content,
      anonymous,
      parentId: parentId ? parseInt(parentId) : null,
      timestamp: new Date().toISOString()
    };
    this.interactions.comments.push(comment);
    this.saveData();
    return comment;
  }

  deleteComment(commentId, userId = null, isAdmin = false) {
    const index = this.interactions.comments.findIndex(c => c.id === parseInt(commentId));
    if (index === -1) return { success: false, message: '评论不存在' };
    
    const comment = this.interactions.comments[index];
    if (!isAdmin && comment.userId !== parseInt(userId)) {
      return { success: false, message: '无权删除此评论' };
    }
    
    this.interactions.comments = this.interactions.comments.filter(c => 
      c.id !== parseInt(commentId) && c.parentId !== parseInt(commentId)
    );
    this.saveData();
    return { success: true, message: '删除成功' };
  }

  getComments(itemType, itemId) {
    const numericItemId = parseInt(itemId);
    return this.interactions.comments
      .filter(c => c.itemType === itemType && parseInt(c.itemId) === numericItemId)
      .map(c => {
        const user = this.findUserById(c.userId);
        return { 
          ...c, 
          userName: c.anonymous ? '匿名用户' : (user ? user.name : '未知用户'),
          userAvatar: c.anonymous ? '😀' : (user && user.avatar ? user.avatar : '😀')
        };
      });
  }

  getUserInteractions(userId, itemType, itemId) {
    const numericUserId = parseInt(userId);
    const numericItemId = parseInt(itemId);
    const liked = this.interactions.likes.some(l => 
      parseInt(l.userId) === numericUserId && l.itemType === itemType && parseInt(l.itemId) === numericItemId
    );
    const favorited = this.interactions.favorites.some(f => 
      parseInt(f.userId) === numericUserId && f.itemType === itemType && parseInt(f.itemId) === numericItemId
    );
    return { liked, favorited };
  }

  updateItemLikes(itemType, itemId, delta) {
    const items = itemType === 'code' ? this.codes : this.resources;
    const item = items.find(i => i.id === parseInt(itemId));
    if (item) item.likes = (item.likes || 0) + delta;
  }

  updateItemFavorites(itemType, itemId, delta) {
    const items = itemType === 'code' ? this.codes : this.resources;
    const item = items.find(i => i.id === parseInt(itemId));
    if (item) item.favorites = (item.favorites || 0) + delta;
  }

  // ========== 授权记录 ==========
  getUserLicenseRecords(userId) {
    return (this.licenseRecords || []).filter(r => r.userId === parseInt(userId));
  }

  addLicenseRecord(record) {
    const newRecord = {
      id: this.nextLicenseRecordId++,
      userId: record.userId,
      inputCode: record.inputCode,
      generatedCode: record.generatedCode,
      status: record.status || 'success',
      createTime: new Date().toISOString()
    };
    this.licenseRecords.push(newRecord);
    this.saveData();
    return newRecord.id;
  }

  getAllLicenseRecords() {
    return (this.licenseRecords || []).map(r => {
      const user = this.findUserById(r.userId);
      return { ...r, userName: user ? user.name : '未知用户', userLevel: user ? user.level : 'normal' };
    });
  }

  deleteLicenseRecord(recordId) {
    const index = this.licenseRecords.findIndex(r => r.id === parseInt(recordId));
    if (index !== -1) {
      this.licenseRecords.splice(index, 1);
      this.saveData();
    }
  }

  // ========== 授课预约 ==========
  getUserDuration(userId) {
    const user = this.findUserById(userId);
    if (!user) return { total: 0, used: 0, remaining: 0 };
    if (!user.duration) {
      user.duration = { total: 90, used: 0 };
      this.saveData();
    }
    return { total: user.duration.total, used: user.duration.used, remaining: user.duration.total - user.duration.used };
  }
  
  addUserDuration(userId, minutes) {
    const user = this.findUserById(userId);
    if (!user) return;
    if (!user.duration) user.duration = { total: 90, used: 0 };
    user.duration.total += minutes;
    this.saveData();
  }
  
  deductUserDuration(userId, minutes) {
    const user = this.findUserById(userId);
    if (!user) return;
    if (!user.duration) user.duration = { total: 90, used: 0 };
    user.duration.used += minutes;
    this.saveData();
  }
  
  getAvailableSlots(date) {
    const schedule = this.schedules[date] || {};
    const bookedSlots = (this.bookings || [])
      .filter(b => b.date === date && b.status !== 'cancelled')
      .flatMap(b => b.slots);
    const allSlots = ['20:00-20:30', '20:30-21:00', '21:00-21:30', '21:30-22:00'];
    return allSlots.map(slot => ({ time: slot, available: schedule[slot] === true && !bookedSlots.includes(slot) }));
  }
  
  createBooking(booking) {
    const user = this.findUserById(booking.userId);
    const newBooking = {
      id: this.nextBookingId++,
      userId: booking.userId,
      userName: user ? user.name : '未知用户',
      date: booking.date,
      slots: booking.slots,
      duration: booking.duration,
      actualDuration: 0,
      status: booking.status,
      createTime: new Date().toISOString()
    };
    this.bookings.push(newBooking);
    this.saveData();
    return newBooking.id;
  }
  
  getUserBookings(userId) {
    return (this.bookings || []).filter(b => b.userId === parseInt(userId));
  }
  
  getAllBookings() {
    return this.bookings || [];
  }
  
  getBookingById(bookingId) {
    return (this.bookings || []).find(b => b.id === parseInt(bookingId));
  }
  
  cancelBooking(bookingId) {
    const booking = this.bookings.find(b => b.id === parseInt(bookingId));
    if (booking) {
      booking.status = 'cancelled';
      this.saveData();
    }
  }
  
  confirmBooking(bookingId, actualDuration) {
    const booking = this.bookings.find(b => b.id === parseInt(bookingId));
    if (booking) {
      booking.status = 'completed';
      booking.actualDuration = actualDuration;
      booking.confirmTime = new Date().toISOString();
      this.deductUserDuration(booking.userId, actualDuration);
      this.saveData();
    }
  }
  
  setSchedule(date, slots) {
    this.schedules[date] = slots;
    this.saveData();
  }
  
  getSchedule(date) {
    return this.schedules[date] || {};
  }
  
  addRecharge(recharge) {
    const user = this.findUserById(recharge.userId);
    const newRecharge = {
      id: this.nextRechargeId++,
      userId: recharge.userId,
      userName: user ? user.name : '未知用户',
      duration: recharge.duration,
      amount: recharge.amount,
      status: recharge.status || 'pending',
      createTime: new Date().toISOString()
    };
    this.recharges.push(newRecharge);
    this.saveData();
    return newRecharge.id;
  }
  
  getAllRecharges() {
    return this.recharges || [];
  }
  
  getRechargeById(rechargeId) {
    return (this.recharges || []).find(r => r.id === parseInt(rechargeId));
  }
  
  getUserRechargeCount(userId) {
    return (this.recharges || []).filter(r => r.userId === parseInt(userId) && r.status === 'approved').length;
  }
  
  getRechargeRules() {
    if (!this.rechargeRules) {
      this.rechargeRules = { firstDuration: 60, firstAmount: 20, secondDuration: 30, secondAmount: 20, laterDuration: 30, laterAmount: 20 };
    }
    return this.rechargeRules;
  }
  
  setRechargeRules(rules) {
    this.rechargeRules = rules;
    this.saveData();
  }
  
  updateRechargeStatus(rechargeId, status) {
    const recharge = this.recharges.find(r => r.id === parseInt(rechargeId));
    if (recharge) {
      recharge.status = status;
      recharge.updateTime = new Date().toISOString();
      this.saveData();
    }
  }

  // ========== 定制订单相关 ==========
  createCustomOrder(orderData) {
    if (!this.customOrders) this.customOrders = [];
    if (!this.nextCustomOrderId) this.nextCustomOrderId = 1;
    
    const order = {
      id: this.nextCustomOrderId++,
      ...orderData
    };
    this.customOrders.push(order);
    this.saveData();
    return order;
  }

  getCustomOrdersByUser(userId) {
    if (!this.customOrders) return [];
    return this.customOrders.filter(o => o.userId === userId).sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
  }

  getAllCustomOrders() {
    if (!this.customOrders) return [];
    return this.customOrders.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
  }

  getCustomOrderById(id) {
    if (!this.customOrders) return null;
    return this.customOrders.find(o => o.id === id);
  }

  updateCustomOrder(id, updates) {
    if (!this.customOrders) return null;
    const index = this.customOrders.findIndex(o => o.id === id);
    if (index !== -1) {
      this.customOrders[index] = { ...this.customOrders[index], ...updates };
      this.saveData();
      return this.customOrders[index];
    }
    return null;
  }

  deleteCustomOrder(id) {
    if (!this.customOrders) return false;
    const index = this.customOrders.findIndex(o => o.id === id);
    if (index !== -1) {
      this.customOrders.splice(index, 1);
      this.saveData();
      return true;
    }
    return false;
  }

  getPendingCustomOrdersCount() {
    if (!this.customOrders) return 0;
    return this.customOrders.filter(o => o.status === 'pending').length;
  }

  // ========== 公告相关 ==========
  getAllAnnouncements() {
    if (!this.announcements) this.announcements = [];
    return this.announcements.sort((a, b) => b.priority - a.priority || new Date(b.createTime) - new Date(a.createTime));
  }

  getActiveAnnouncements() {
    if (!this.announcements) this.announcements = [];
    const now = new Date().toISOString();
    return this.announcements
      .filter(a => {
        if (a.status !== 'active') return false;
        if (a.startTime && a.startTime > now) return false;
        if (a.endTime && a.endTime < now) return false;
        return true;
      })
      .sort((a, b) => b.priority - a.priority || new Date(b.createTime) - new Date(a.createTime));
  }

  createAnnouncement(announcementData) {
    if (!this.announcements) this.announcements = [];
    if (!this.nextAnnouncementId) this.nextAnnouncementId = 1;
    
    const announcement = {
      id: this.nextAnnouncementId++,
      ...announcementData,
      createTime: new Date().toISOString(),
      updateTime: new Date().toISOString()
    };
    
    this.announcements.push(announcement);
    this.saveData();
    return announcement;
  }

  updateAnnouncement(id, updates) {
    if (!this.announcements) return null;
    const index = this.announcements.findIndex(a => a.id === id);
    if (index !== -1) {
      this.announcements[index] = {
        ...this.announcements[index],
        ...updates,
        updateTime: new Date().toISOString()
      };
      this.saveData();
      return this.announcements[index];
    }
    return null;
  }

  deleteAnnouncement(id) {
    if (!this.announcements) return false;
    const index = this.announcements.findIndex(a => a.id === id);
    if (index !== -1) {
      this.announcements.splice(index, 1);
      this.saveData();
      return true;
    }
    return false;
  }

  // ========== 邮件设置相关 ==========
  getEmailSettings() {
    if (!this.emailSettings) {
      this.emailSettings = { adminEmails: [] };
    }
    return this.emailSettings;
  }

  addAdminEmail(email) {
    if (!this.emailSettings) {
      this.emailSettings = { adminEmails: [] };
    }
    if (!this.emailSettings.adminEmails.includes(email)) {
      this.emailSettings.adminEmails.push(email);
      this.saveData();
      return true;
    }
    return false;
  }

  removeAdminEmail(email) {
    if (!this.emailSettings || !this.emailSettings.adminEmails) {
      return false;
    }
    const index = this.emailSettings.adminEmails.indexOf(email);
    if (index !== -1) {
      this.emailSettings.adminEmails.splice(index, 1);
      this.saveData();
      return true;
    }
    return false;
  }

  updateEmailSettings(settings) {
    this.emailSettings = { ...this.emailSettings, ...settings };
    this.saveData();
    return this.emailSettings;
  }
}

module.exports = new Database();
