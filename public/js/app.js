// 当前用户
let currentUser = null;
let currentCodeId = null;

// Toast 提示函数
function showToast(message, type = 'success') {
    // 移除已有的toast
    const existingToast = document.getElementById('globalToast');
    if (existingToast) existingToast.remove();
    
    const bgColor = type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6';
    const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
    
    const toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.innerHTML = '<span style="margin-right:8px;font-weight:bold;">' + icon + '</span>' + message;
    toast.style.cssText = 'position:fixed;top:20px;left:50%;transform:translateX(-50%);background:' + bgColor + ';color:white;padding:12px 24px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.15);z-index:10000;font-size:14px;display:flex;align-items:center;animation:toastIn 0.3s ease;';
    
    document.body.appendChild(toast);
    
    setTimeout(function() {
        toast.style.animation = 'toastOut 0.3s ease';
        setTimeout(function() { toast.remove(); }, 300);
    }, 2500);
}

// 图片预览弹窗（支持下载）
// 图片预览弹窗（支持下载）
function showImagePreview(imgSrc, fileName) {
    // 移除已有的预览
    const existing = document.getElementById('imagePreviewOverlay');
    if (existing) existing.remove();
    
    const overlay = document.createElement('div');
    overlay.id = 'imagePreviewOverlay';
    overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.9);z-index:10001;display:flex;flex-direction:column;align-items:center;justify-content:center;';
    
    // 点击背景关闭
    overlay.onclick = function(e) { 
        if (e.target === overlay) overlay.remove(); 
    };
    
    // 创建按钮容器
    const btnContainer = document.createElement('div');
    btnContainer.style.cssText = 'position:absolute;top:20px;right:20px;display:flex;gap:1rem;';
    
    // 下载按钮
    const downloadBtn = document.createElement('button');
    downloadBtn.innerHTML = '📥 下载图片';
    downloadBtn.style.cssText = 'padding:0.8rem 1.5rem;background:#10b981;color:white;border:none;border-radius:8px;cursor:pointer;font-size:1rem;';
    downloadBtn.onclick = function(e) {
        e.stopPropagation();
        const link = document.createElement('a');
        link.href = imgSrc;
        link.download = (fileName || 'image') + '_' + Date.now() + '.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('图片下载中...', 'success');
    };
    
    // 关闭按钮
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '✕ 关闭';
    closeBtn.style.cssText = 'padding:0.8rem 1.5rem;background:#6b7280;color:white;border:none;border-radius:8px;cursor:pointer;font-size:1rem;';
    closeBtn.onclick = function(e) {
        e.stopPropagation();
        overlay.remove();
    };
    
    btnContainer.appendChild(downloadBtn);
    btnContainer.appendChild(closeBtn);
    
    // 创建图片
    const img = document.createElement('img');
    img.src = imgSrc;
    img.style.cssText = 'max-width:90%;max-height:85%;object-fit:contain;border-radius:8px;';
    img.onclick = function(e) { e.stopPropagation(); };
    
    overlay.appendChild(btnContainer);
    overlay.appendChild(img);
    document.body.appendChild(overlay);
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    currentUser = getUser();
    updateUI();
    showPage('home');
    loadAnnouncements(); // 加载公告
});

// 更新UI
function updateUI() {
    if (currentUser) {
        document.getElementById('userInfo').textContent = `欢迎, ${currentUser.name}`;
        document.getElementById('loginBtn').style.display = 'none';
        document.getElementById('logoutBtn').style.display = 'inline';
        
        if (currentUser.role === 'admin') {
            document.getElementById('adminLink').style.display = 'inline';
        }
    } else {
        document.getElementById('userInfo').textContent = '';
        document.getElementById('loginBtn').style.display = 'inline';
        document.getElementById('logoutBtn').style.display = 'none';
        document.getElementById('adminLink').style.display = 'none';
    }
}

// 显示页面
function showPage(pageName) {
    // 隐藏所有页面
    document.querySelectorAll('.page').forEach(page => {
        page.style.display = 'none';
    });
    
    // 显示指定页面
    const pageMap = {
        'home': 'homePage',
        'login': 'loginPage',
        'register': 'registerPage',
        'forgotPassword': 'forgotPasswordPage',
        'resetPassword': 'resetPasswordPage',
        'codes': 'codesPage',
        'codeDetail': 'codeDetailPage',
        'resources': 'resourcesPage',
        'resourceDetail': 'resourceDetailPage',
        'booking': 'bookingPage',
        'license': 'licensePage',
        'custom': 'customPage',
        'forum': 'forumPage',
        'forumDetail': 'forumDetailPage',
        'profile': 'profilePage',
        'myFavorites': 'myFavoritesPage',
        'myLikes': 'myLikesPage',
        'admin': 'adminPage'
    };
    
    const pageId = pageMap[pageName];
    if (pageId) {
        document.getElementById(pageId).style.display = 'block';
    }
    
    // 加载页面数据
    if (pageName === 'home') {
        loadHomePage();
    } else if (pageName === 'codes') {
        loadCodes();
    } else if (pageName === 'resources') {
        loadResources();
    } else if (pageName === 'profile') {
        loadProfilePage();
    } else if (pageName === 'booking') {
        if (!currentUser) {
            alert('请先登录');
            showPage('login');
            return;
        }
        loadBookingPage();
    } else if (pageName === 'license') {
        if (!currentUser) {
            alert('请先登录');
            showPage('login');
            return;
        }
        loadLicensePage();
    } else if (pageName === 'forum') {
        if (!currentUser) {
            alert('请先登录');
            showPage('login');
            return;
        }
        loadForumPage();
    } else if (pageName === 'custom') {
        if (!currentUser) {
            alert('请先登录');
            showPage('login');
            return;
        }
        loadCustomPage();
    } else if (pageName === 'admin') {
        if (!currentUser || currentUser.role !== 'admin') {
            alert('需要管理员权限');
            showPage('home');
            return;
        }
        showAdminTab('users');
    }
}

// 登录
async function handleLogin(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    
    const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
            username: formData.get('username'),
            password: formData.get('password')
        })
    });
    
    if (result.code === 0) {
        // 保存用户信息
        saveUser(result.data);
        currentUser = result.data;
        
        // 记住密码
        if (document.getElementById('rememberMe').checked) {
            localStorage.setItem('savedUsername', formData.get('username'));
            localStorage.setItem('savedPassword', formData.get('password'));
        } else {
            localStorage.removeItem('savedUsername');
            localStorage.removeItem('savedPassword');
        }
        
        updateUI();
        showToast('登录成功！', 'success');
        showPage('home');
    } else {
        showToast(result.message || '登录失败', 'error');
    }
}

// 快速登录（测试用）
async function quickLogin(username, password) {
    const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
    });
    
    if (result.code === 0) {
        saveUser(result.data);
        currentUser = result.data;
        updateUI();
        showPage('home');
    } else {
        showToast('快速登录失败', 'error');
    }
}

// 100个emoji头像
const AVATAR_EMOJIS = ['😀','😃','😄','😁','😆','😅','🤣','😂','🙂','🙃','😉','😊','😇','🥰','😍','🤩','😘','😗','😚','😙','🥲','😋','😛','😜','🤪','😝','🤑','🤗','🤭','🤫','🤔','🤐','🤨','😐','😑','😶','😏','😒','🙄','😬','🤥','😌','😔','😪','🤤','😴','😷','🤒','🤕','🤢','🤮','🤧','🥵','🥶','🥴','😵','🤯','🤠','🥳','🥸','😎','🤓','🧐','😕','😟','🙁','☹️','😮','😯','😲','😳','🥺','😦','😧','😨','😰','😥','😢','😭','😱','😖','😣','😞','😓','😩','😫','🥱','😤','😡','😠','🤬','😈','👿','💀','☠️','💩','🤡','👹','👺','👻','👽','👾','🤖','😺','😸'];

// 初始化头像选择器
function initAvatarSelector() {
    const container = document.getElementById('avatarSelector');
    if (!container) return;
    
    container.innerHTML = AVATAR_EMOJIS.map(emoji => 
        `<div onclick="selectAvatar('${emoji}')" style="width:40px;height:40px;font-size:28px;cursor:pointer;display:flex;align-items:center;justify-content:center;border:2px solid transparent;border-radius:8px;transition:all 0.2s;" class="avatar-option" data-emoji="${emoji}">${emoji}</div>`
    ).join('');
    
    // 默认选中第一个
    selectAvatar('😀');
}

function selectAvatar(emoji) {
    document.getElementById('selectedAvatar').value = emoji;
    document.querySelectorAll('.avatar-option').forEach(el => {
        if (el.dataset.emoji === emoji) {
            el.style.borderColor = 'var(--primary)';
            el.style.background = '#f0f9ff';
        } else {
            el.style.borderColor = 'transparent';
            el.style.background = 'transparent';
        }
    });
}

// 处理付款凭证上传
function handlePaymentProofUpload(input) {
    const file = input.files[0];
    if (!file) return;
    processPaymentProofFile(file);
}

// 处理拖拽上传
function handleDragOver(event) {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.style.borderColor = 'var(--primary)';
    event.currentTarget.style.background = '#e0e7ff';
}

function handleDragLeave(event) {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.style.borderColor = '#ddd';
    event.currentTarget.style.background = '#f8f9fa';
}

function handlePaymentProofDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.style.borderColor = '#ddd';
    event.currentTarget.style.background = '#f8f9fa';
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        if (file.type.startsWith('image/') || file.name.match(/\.(tif|tiff)$/i)) {
            processPaymentProofFile(file);
        } else {
            showToast('请上传图片文件', 'error');
        }
    }
}

// 处理付款凭证文件
function processPaymentProofFile(file) {
    if (file.size > 5 * 1024 * 1024) {
        showToast('图片不能超过5MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('paymentProofData').value = e.target.result;
        const dropZone = document.getElementById('paymentProofDropZone');
        if (dropZone) {
            dropZone.style.display = 'none';
        }
        document.getElementById('paymentProofPreview').innerHTML = `
            <div style="position:relative;display:inline-block;">
                <img src="${e.target.result}" style="max-width:200px;max-height:150px;border-radius:8px;border:2px solid #ddd;">
                <button type="button" onclick="removePaymentProof()" style="position:absolute;top:-8px;right:-8px;width:24px;height:24px;border-radius:50%;border:none;background:#ef4444;color:white;cursor:pointer;font-size:14px;">×</button>
            </div>
        `;
    };
    reader.readAsDataURL(file);
}

// 移除付款凭证
function removePaymentProof() {
    document.getElementById('paymentProofData').value = '';
    document.getElementById('paymentProofPreview').innerHTML = '';
    const dropZone = document.getElementById('paymentProofDropZone');
    if (dropZone) {
        dropZone.style.display = 'block';
    }
    const input = document.getElementById('paymentProofInput');
    if (input) input.value = '';
}

// 注册
async function handleRegister(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    
    const result = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
            username: formData.get('username'),
            password: formData.get('password'),
            realName: formData.get('realName'),
            phone: formData.get('phone'),
            email: formData.get('email'),
            wechatName: formData.get('wechatName'),
            organization: formData.get('organization'),
            xiaohongshuOrder: formData.get('xiaohongshuOrder'),
            avatar: formData.get('avatar'),
            paymentProof: formData.get('paymentProof')
        })
    });
    
    if (result.code === 0) {
        showToast('注册成功！请等待管理员审核', 'success');
        setTimeout(() => showPage('login'), 1500);
    } else {
        showToast(result.message || '注册失败', 'error');
    }
}

// 忘记密码
function showForgotPassword() {
    showPage('forgotPassword');
}

async function handleForgotPassword(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    
    const result = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({
            username: formData.get('username'),
            phone: formData.get('phone'),
            xiaohongshuOrder: formData.get('xiaohongshuOrder')
        })
    });
    
    if (result.code === 0) {
        document.getElementById('resetUserId').value = result.data.userId;
        document.getElementById('resetToken').value = result.data.resetToken;
        showToast('验证成功，请设置新密码', 'success');
        showPage('resetPassword');
    } else {
        showToast(result.message || '验证失败', 'error');
    }
}

async function handleResetPassword(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    
    const newPassword = formData.get('newPassword');
    const confirmPassword = formData.get('confirmPassword');
    
    if (newPassword !== confirmPassword) {
        showToast('两次密码不一致', 'error');
        return;
    }
    
    const result = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
            userId: document.getElementById('resetUserId').value,
            resetToken: document.getElementById('resetToken').value,
            newPassword: newPassword
        })
    });
    
    if (result.code === 0) {
        showToast('密码重置成功！', 'success');
        setTimeout(() => showPage('login'), 1500);
    } else {
        showToast(result.message || '重置失败', 'error');
    }
}

// 页面加载时恢复保存的密码
window.addEventListener('DOMContentLoaded', () => {
    const savedUsername = localStorage.getItem('savedUsername');
    const savedPassword = localStorage.getItem('savedPassword');
    if (savedUsername && savedPassword) {
        const usernameInput = document.getElementById('loginUsername');
        const passwordInput = document.getElementById('loginPassword');
        const rememberCheckbox = document.getElementById('rememberMe');
        if (usernameInput) usernameInput.value = savedUsername;
        if (passwordInput) passwordInput.value = savedPassword;
        if (rememberCheckbox) rememberCheckbox.checked = true;
    }
    
    // 初始化头像选择器
    initAvatarSelector();
});

// 退出登录
function handleLogout() {
    logout();
    currentUser = null;
    updateUI();
    showPage('home');
}

// 加载代码列表
async function loadCodes() {
    if (!currentUser) {
        alert('请先登录');
        showPage('login');
        return;
    }
    
    const result = await apiRequest(`/codes/list?userId=${currentUser.id}&userLevel=${currentUser.level}`);
    
    if (result.code === 0) {
        allCodes = result.data;
        displayEnhancedCodes(allCodes);
        
        // 清空搜索框
        const searchInput = document.getElementById('codeSearchInput');
        if (searchInput) searchInput.value = '';
    } else {
        alert('加载失败');
    }
}

// 显示代码列表
function displayCodes(codes) {
    const container = document.getElementById('codesList');
    
    if (codes.length === 0) {
        container.innerHTML = '<p class="text-center">暂无代码</p>';
        return;
    }
    
    container.innerHTML = codes.map(code => `
        <div class="code-card" onclick="viewCode(${code.id})">
            <h3>${code.title} ${code.locked ? '🔒' : ''}</h3>
            <p>${code.description || '暂无描述'}</p>
            <div class="code-meta">
                <span class="badge badge-language">${code.language}</span>
                <span class="badge badge-level">${getLevelText(code.requiredLevel)}</span>
                ${code.locked ? '<span class="badge badge-locked">需要升级</span>' : ''}
            </div>
        </div>
    `).join('');
}

// 查看代码详情
async function viewCode(codeId) {
    currentCodeId = codeId;
    
    // 检查下载权限
    const checkResult = await apiRequest(`/codes/check-download?userId=${currentUser.id}&codeId=${codeId}`);
    
    if (checkResult.code === 0 && !checkResult.data.canDownload) {
        alert(`下载次数已用完！\n已下载：${checkResult.data.downloadCount}个\n最大限制：${checkResult.data.maxDownloads}个\n\n升级会员可下载更多文件`);
        return;
    }
    
    // 加载代码详情
    const result = await apiRequest(`/codes/detail/${codeId}`);
    
    if (result.code === 0) {
        await displayEnhancedCodeDetail(result.data, checkResult.data);
        showPage('codeDetail');
    }
}

// 显示代码详情
function displayCodeDetail(code, downloadInfo) {
    // 使用增强版显示
    displayEnhancedCodeDetail(code, downloadInfo);
}

// 下载代码
async function downloadCode() {
    // 使用增强版的复制功能
    await copyCodeToClipboard(currentCodeId);
}

// 管理后台
function showAdminTab(tab) {
    // 更新标签样式
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => {
        const tabAttr = t.getAttribute('data-tab');
        if (tabAttr === tab) {
            t.classList.add('active');
        }
    });
    
    if (tab === 'users') {
        loadUsers();
    } else if (tab === 'codes') {
        loadAdminCodes();
    } else if (tab === 'resources') {
        loadAdminResources();
    } else if (tab === 'social') {
        loadAdminSocial();
    } else if (tab === 'comments') {
        loadAdminComments();
    } else if (tab === 'license') {
        loadAdminLicense();
    } else if (tab === 'booking') {
        loadAdminBooking();
    } else if (tab === 'custom') {
        loadAdminCustom();
    } else if (tab === 'forum') {
        loadAdminForum();
    } else if (tab === 'statistics') {
        loadAdminStatistics();
    } else if (tab === 'announcements') {
        loadAdminAnnouncements();
    } else if (tab === 'email') {
        loadAdminEmail();
    }
    
    // 更新红点通知
    updateAdminBadges();
}

// 更新管理后台红点通知
async function updateAdminBadges() {
    try {
        // 获取待审核用户数量
        const usersResult = await apiRequest('/users/all');
        if (usersResult.code === 0) {
            const pendingUsers = usersResult.data.filter(u => u.status === 'pending').length;
            updateBadge('users', pendingUsers);
        }
        
        // 获取待处理预约数量
        const bookingsResult = await apiRequest('/booking/all-bookings');
        if (bookingsResult.code === 0) {
            const pendingBookings = bookingsResult.data.filter(b => b.status === 'pending').length;
            updateBadge('booking', pendingBookings);
        }
        
        // 获取待审核充值数量
        const rechargesResult = await apiRequest('/booking/all-recharges');
        if (rechargesResult.code === 0) {
            const pendingRecharges = rechargesResult.data.filter(r => r.status === 'pending').length;
            // 将充值待审核数量加到预约管理
            const bookingBadge = document.getElementById('badge-booking');
            if (bookingBadge && pendingRecharges > 0) {
                const currentCount = parseInt(bookingBadge.textContent) || 0;
                updateBadge('booking', currentCount + pendingRecharges);
            }
        }
        
        // 获取待处理定制订单数量
        const customResult = await apiRequest('/custom/all');
        if (customResult.code === 0) {
            const pendingCustom = customResult.data.filter(o => o.status === 'pending').length;
            updateBadge('custom', pendingCustom);
        }
    } catch (error) {
        console.error('更新红点通知失败:', error);
    }
}

// 更新单个红点
function updateBadge(tabName, count) {
    const badge = document.getElementById('badge-' + tabName);
    if (badge) {
        if (count > 0) {
            badge.textContent = count > 99 ? '99+' : count;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    }
}

// 加载用户列表
async function loadUsers() {
    const result = await apiRequest('/users/all');
    
    if (result.code === 0) {
        displayUsers(result.data);
    }
}

// 显示用户列表
async function displayUsers(users) {
    const container = document.getElementById('adminContent');
    
    // 获取重复用户信息
    const duplicatesResult = await apiRequest('/users/duplicates');
    const duplicates = duplicatesResult.code === 0 ? duplicatesResult.data : [];
    
    // 创建重复用户映射
    const duplicateMap = {};
    duplicates.forEach(dup => {
        dup.userIds.forEach(userId => {
            if (!duplicateMap[userId]) duplicateMap[userId] = [];
            duplicateMap[userId].push({ type: dup.type, value: dup.value });
        });
    });
    
    // 重复类型映射
    const duplicateTypeMap = {
        'wechat': '微信',
        'xiaohongshu': '订单',
        'phone': '手机',
        'email': '邮箱'
    };
    
    // 统计待审核数量
    const pendingCount = users.filter(u => u.status === 'pending').length;
    
    container.innerHTML = `
        <h3>用户管理</h3>
        <div style="margin-bottom:1rem;display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;">
            <button onclick="toggleUserFilter('all')" class="btn btn-secondary">全部 (${users.length})</button>
            <button onclick="toggleUserFilter('pending')" class="btn btn-secondary" style="position:relative;">
                待审核
                ${pendingCount > 0 ? `<span style="position:absolute;top:-5px;right:-5px;background:#ef4444;color:white;font-size:0.7rem;padding:0.1rem 0.4rem;border-radius:10px;min-width:18px;text-align:center;">${pendingCount}</span>` : ''}
            </button>
            <button onclick="toggleUserFilter('approved')" class="btn btn-secondary">已通过</button>
            <button onclick="toggleUserFilter('duplicates')" class="btn btn-secondary">重复用户</button>
            <div style="flex:1;min-width:200px;">
                <input type="text" id="userSearchInput" placeholder="🔍 搜索用户名、姓名、手机、微信..." 
                       onkeyup="searchUsersCards()" 
                       style="width:100%;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
            </div>
        </div>
        <div id="usersCardContainer" style="display:grid;grid-template-columns:repeat(2,1fr);gap:1rem;">
            ${users.map(user => {
                const isDuplicate = duplicateMap[user.id];
                const duplicateInfo = isDuplicate ? isDuplicate.map(d => duplicateTypeMap[d.type]).join('/') + '重复' : '';
                const isAdmin = user.role === 'admin';
                
                return `
                <div class="user-card" data-search="${(user.username + ' ' + user.name + ' ' + user.phone + ' ' + user.wechatName + ' ' + user.email).toLowerCase()}" 
                     style="background:white;border-radius:12px;padding:1rem;border:2px solid ${isDuplicate ? '#f59e0b' : '#ddd'};${isDuplicate ? 'background:#fffbeb;' : ''}">
                    <div style="display:flex;gap:1rem;align-items:flex-start;">
                        <div style="font-size:2.5rem;">${user.avatar || '😀'}</div>
                        <div style="flex:1;min-width:0;">
                            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.3rem;">
                                <strong style="font-size:1.1rem;">${user.name || user.username}</strong>
                                <span style="padding:0.2rem 0.5rem;border-radius:4px;font-size:0.75rem;background:${user.status === 'pending' ? '#fef3c7' : user.status === 'approved' ? '#dcfce7' : '#fee2e2'};color:${user.status === 'pending' ? '#92400e' : user.status === 'approved' ? '#166534' : '#991b1b'};">
                                    ${getStatusText(user.status)}
                                </span>
                            </div>
                            <div style="font-size:0.85rem;color:#666;">@${user.username} · ${getLevelText(user.level)}${isAdmin ? ' · 👑管理员' : ''}</div>
                            <div style="font-size:0.85rem;color:#666;margin-top:0.3rem;">📱 ${user.phone || '-'} · 💬 ${user.wechatName || '-'}</div>
                            ${isDuplicate ? `<div style="font-size:0.8rem;color:#d97706;margin-top:0.3rem;">⚠️ ${duplicateInfo}</div>` : ''}
                        </div>
                    </div>
                    <div style="display:flex;gap:0.5rem;margin-top:0.8rem;padding-top:0.8rem;border-top:1px solid #eee;flex-wrap:wrap;">
                        <select onchange="changeLevel(${user.id}, this.value)" style="padding:0.4rem;border:1px solid #ddd;border-radius:6px;font-size:0.85rem;">
                            <option value="normal" ${user.level === 'normal' ? 'selected' : ''}>普通</option>
                            <option value="vip" ${user.level === 'vip' ? 'selected' : ''}>VIP</option>
                            <option value="svip" ${user.level === 'svip' ? 'selected' : ''}>SVIP</option>
                        </select>
                        <button onclick="showUserDetails(${user.id})" class="btn btn-secondary" style="padding:0.4rem 0.8rem;font-size:0.85rem;">详情</button>
                        ${user.status === 'pending' ? `
                            <button onclick="auditUser(${user.id}, 'approved')" class="btn btn-primary" style="padding:0.4rem 0.8rem;font-size:0.85rem;">✅ 通过</button>
                            <button onclick="auditUser(${user.id}, 'rejected')" style="padding:0.4rem 0.8rem;font-size:0.85rem;background:#ef4444;color:white;border:none;border-radius:6px;cursor:pointer;">❌</button>
                        ` : ''}
                        ${!isAdmin ? `<button onclick="deleteUser(${user.id}, '${user.name || user.username}')" style="padding:0.4rem 0.8rem;font-size:0.85rem;background:#dc2626;color:white;border:none;border-radius:6px;cursor:pointer;">🗑️</button>` : ''}
                    </div>
                </div>
            `;
            }).join('')}
        </div>
    `;
}

// 删除用户
async function deleteUser(userId, userName) {
    if (!confirm(`确定要删除用户 "${userName}" 吗？此操作不可恢复！`)) {
        return;
    }
    
    const result = await apiRequest(`/users/delete/${userId}`, {
        method: 'DELETE'
    });
    
    if (result.code === 0) {
        showToast('用户已删除', 'success');
        loadUsers();
        updateAdminBadges();
    } else {
        showToast(result.message || '删除失败', 'error');
    }
}

// 搜索用户卡片
function searchUsersCards() {
    const searchText = document.getElementById('userSearchInput').value.toLowerCase();
    const cards = document.querySelectorAll('#usersCardContainer .user-card');
    
    cards.forEach(card => {
        const searchData = card.getAttribute('data-search') || '';
        if (searchData.includes(searchText)) {
            card.style.display = '';
        } else {
            card.style.display = 'none';
        }
    });
}

// 搜索管理后台代码
function searchAdminCodes() {
    const searchText = document.getElementById('adminCodeSearch').value.toLowerCase();
    const rows = document.querySelectorAll('#adminCodesTable tbody tr');
    rows.forEach(row => {
        const searchData = row.getAttribute('data-search') || '';
        row.style.display = searchData.includes(searchText) ? '' : 'none';
    });
}

// 搜索管理后台资源
function searchAdminResources() {
    const searchText = document.getElementById('adminResourceSearch').value.toLowerCase();
    const rows = document.querySelectorAll('#adminResourcesTable tbody tr');
    rows.forEach(row => {
        const searchData = row.getAttribute('data-search') || '';
        row.style.display = searchData.includes(searchText) ? '' : 'none';
    });
}

// 搜索管理后台预约
function searchAdminBookings() {
    const searchText = document.getElementById('adminBookingSearch').value.toLowerCase();
    const rows = document.querySelectorAll('#adminBookingsTable tbody tr');
    rows.forEach(row => {
        const searchData = row.getAttribute('data-search') || '';
        row.style.display = searchData.includes(searchText) ? '' : 'none';
    });
}

// 搜索管理后台授权
function searchAdminLicense() {
    const searchText = document.getElementById('adminLicenseSearch').value.toLowerCase();
    const rows = document.querySelectorAll('#adminLicenseTable tbody tr');
    rows.forEach(row => {
        const searchData = row.getAttribute('data-search') || '';
        row.style.display = searchData.includes(searchText) ? '' : 'none';
    });
}

// 搜索管理后台评论
function searchAdminComments() {
    const searchText = document.getElementById('adminCommentSearch').value.toLowerCase();
    const rows = document.querySelectorAll('#adminCommentsTable tbody tr');
    rows.forEach(row => {
        const searchData = row.getAttribute('data-search') || '';
        row.style.display = searchData.includes(searchText) ? '' : 'none';
    });
}

// 审核用户
async function auditUser(userId, status) {
    const result = await apiRequest('/users/audit', {
        method: 'POST',
        body: JSON.stringify({ userId, status })
    });
    
    if (result.code === 0) {
        showToast('审核成功', 'success');
        loadUsers();
        updateAdminBadges(); // 更新红点
    } else {
        showToast('操作失败', 'error');
    }
}

// 显示用户详情
async function showUserDetails(userId) {
    const result = await apiRequest(`/users/detail/${userId}`);
    
    if (result.code !== 0) {
        showToast('获取用户信息失败', 'error');
        return;
    }
    
    const user = result.data;
    const loginAttempts = user.loginAttempts || [];
    const recentLogins = loginAttempts.slice(-10).reverse();
    
    const dialog = document.createElement('div');
    dialog.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:1000;display:flex;align-items:center;justify-content:center;';
    dialog.innerHTML = `
        <div style="background:white;padding:2rem;border-radius:12px;max-width:700px;width:90%;max-height:85vh;overflow-y:auto;">
            <h3 style="margin:0 0 1.5rem 0;">👤 用户详情</h3>
            
            <div style="display:flex;gap:1.5rem;margin-bottom:1.5rem;">
                <div style="font-size:5rem;text-align:center;">${user.avatar || '😀'}</div>
                <div style="flex:1;">
                    <table style="width:100%;font-size:0.95rem;">
                        <tr><td style="padding:0.3rem 0;color:#666;width:100px;">用户名：</td><td style="padding:0.3rem 0;"><strong>${user.username}</strong></td></tr>
                        <tr><td style="padding:0.3rem 0;color:#666;">密码：</td><td style="padding:0.3rem 0;font-family:monospace;">${user.password} <button onclick="copyToClipboard('${user.password}')" style="padding:0.1rem 0.4rem;font-size:0.8rem;border:1px solid #ddd;border-radius:4px;background:white;cursor:pointer;">📋</button></td></tr>
                        <tr><td style="padding:0.3rem 0;color:#666;">姓名：</td><td style="padding:0.3rem 0;">${user.name || '-'}</td></tr>
                        <tr><td style="padding:0.3rem 0;color:#666;">等级：</td><td style="padding:0.3rem 0;">${getLevelText(user.level)}</td></tr>
                        <tr><td style="padding:0.3rem 0;color:#666;">状态：</td><td style="padding:0.3rem 0;">${getStatusText(user.status)}</td></tr>
                    </table>
                </div>
            </div>
            
            <div style="background:#f8f9fa;padding:1rem;border-radius:8px;margin-bottom:1rem;">
                <h4 style="margin:0 0 0.8rem 0;font-size:0.95rem;">📱 联系信息</h4>
                <table style="width:100%;font-size:0.9rem;">
                    <tr><td style="padding:0.3rem 0;color:#666;width:100px;">手机号：</td><td style="padding:0.3rem 0;">${user.phone || '-'}</td></tr>
                    <tr><td style="padding:0.3rem 0;color:#666;">邮箱：</td><td style="padding:0.3rem 0;">${user.email || '-'}</td></tr>
                    <tr><td style="padding:0.3rem 0;color:#666;">微信昵称：</td><td style="padding:0.3rem 0;">${user.wechatName || '-'}</td></tr>
                    <tr><td style="padding:0.3rem 0;color:#666;">院校/单位：</td><td style="padding:0.3rem 0;">${user.organization || '-'}</td></tr>
                    <tr><td style="padding:0.3rem 0;color:#666;">小红书订单：</td><td style="padding:0.3rem 0;">${user.xiaohongshuOrder || '-'}</td></tr>
                </table>
            </div>
            
            <div style="background:#f0f9ff;padding:1rem;border-radius:8px;margin-bottom:1rem;">
                <h4 style="margin:0 0 0.8rem 0;font-size:0.95rem;">📝 注册信息</h4>
                <table style="width:100%;font-size:0.9rem;">
                    <tr><td style="padding:0.3rem 0;color:#666;width:100px;">注册时间：</td><td style="padding:0.3rem 0;">${user.createTime ? new Date(user.createTime).toLocaleString('zh-CN') : '-'}</td></tr>
                    <tr><td style="padding:0.3rem 0;color:#666;">注册IP：</td><td style="padding:0.3rem 0;">${user.registerIp || '-'}</td></tr>
                    <tr><td style="padding:0.3rem 0;color:#666;">最后登录：</td><td style="padding:0.3rem 0;">${user.lastLoginTime ? new Date(user.lastLoginTime).toLocaleString('zh-CN') : '-'}</td></tr>
                </table>
            </div>
            
            ${user.paymentProof ? `
                <div style="margin-bottom:1rem;">
                    <h4 style="margin:0 0 0.5rem 0;font-size:0.95rem;">💳 付款凭证</h4>
                    <div style="border:2px solid #ddd;border-radius:8px;overflow:hidden;background:#f8f9fa;padding:0.5rem;">
                        <img src="${user.paymentProof}" style="max-width:100%;max-height:400px;display:block;margin:0 auto;cursor:pointer;" onclick="showImagePreview(this.src, '付款凭证_${user.username}')" title="点击查看大图">
                    </div>
                </div>
            ` : '<div style="margin-bottom:1rem;padding:1rem;background:#fef3c7;border-radius:8px;text-align:center;color:#92400e;">⚠️ 未上传付款凭证</div>'}
            
            <div style="margin-bottom:1rem;">
                <h4 style="margin:0 0 0.5rem 0;font-size:0.95rem;">📊 登录记录（最近10次）</h4>
                <div style="max-height:180px;overflow-y:auto;border:1px solid #ddd;border-radius:8px;">
                    ${recentLogins.length > 0 ? `
                        <table style="width:100%;font-size:0.85rem;border-collapse:collapse;">
                            <thead style="background:#f3f4f6;position:sticky;top:0;">
                                <tr>
                                    <th style="padding:0.5rem;text-align:left;">时间</th>
                                    <th style="padding:0.5rem;text-align:center;">状态</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${recentLogins.map(log => `
                                    <tr style="border-top:1px solid #eee;">
                                        <td style="padding:0.5rem;">${new Date(log.time).toLocaleString('zh-CN')}</td>
                                        <td style="padding:0.5rem;text-align:center;">${log.success ? '✅ 成功' : '❌ 失败'}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    ` : '<p style="color:#999;text-align:center;padding:1rem;">暂无登录记录</p>'}
                </div>
            </div>
            
            <button onclick="this.closest('div[style*=fixed]').remove()" class="btn btn-primary" style="width:100%;">关闭</button>
        </div>
    `;
    
    document.body.appendChild(dialog);
}

// 用户筛选
let currentUserFilter = 'all';
async function toggleUserFilter(filter) {
    currentUserFilter = filter;
    const result = await apiRequest('/users/all');
    
    if (result.code === 0) {
        let users = result.data;
        
        if (filter === 'pending') {
            users = users.filter(u => u.status === 'pending');
        } else if (filter === 'approved') {
            users = users.filter(u => u.status === 'approved');
        } else if (filter === 'duplicates') {
            const duplicatesResult = await apiRequest('/users/duplicates');
            if (duplicatesResult.code === 0) {
                const duplicateUserIds = new Set();
                duplicatesResult.data.forEach(dup => {
                    dup.userIds.forEach(id => duplicateUserIds.add(id));
                });
                users = users.filter(u => duplicateUserIds.has(u.id));
            }
        }
        
        displayUsers(users);
    }
}

// 复制到剪贴板
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('已复制到剪贴板', 'success');
    }).catch(() => {
        showToast('复制失败', 'error');
    });
}

// 获取等级文本
function getLevelText(level) {
    const levelMap = {
        'normal': '普通用户',
        'vip': '会员',
        'svip': '超级会员'
    };
    return levelMap[level] || level;
}

// 修改权限
async function changeLevel(userId, level) {
    if (!level) return;
    
    const result = await apiRequest('/users/update-level', {
        method: 'POST',
        body: JSON.stringify({ userId, level })
    });
    
    if (result.code === 0) {
        showToast('权限更新成功', 'success');
        loadUsers();
    } else {
        showToast('操作失败', 'error');
    }
}

// 加载管理员代码列表
async function loadAdminCodes() {
    const result = await apiRequest('/codes/list?userLevel=svip');
    
    if (result.code === 0) {
        displayAdminCodes(result.data);
    }
}

// 显示管理员代码列表
function displayAdminCodes(codes) {
    const container = document.getElementById('adminContent');
    
    container.innerHTML = `
        <h3>代码管理</h3>
        <div style="display:flex;gap:1rem;margin-bottom:1rem;flex-wrap:wrap;align-items:center;">
            <button onclick="toggleAddCodeForm()" class="btn btn-primary" id="toggleAddCodeBtn">➕ 添加代码</button>
            <div style="flex:1;min-width:200px;">
                <input type="text" id="adminCodeSearch" placeholder="🔍 搜索代码标题、标签..." 
                       onkeyup="searchAdminCodes()" 
                       style="width:100%;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
            </div>
        </div>
        
        <!-- 添加代码表单 -->
        <div id="addCodeForm" style="display:none;background:white;padding:2rem;border-radius:12px;margin-bottom:2rem;border:2px solid var(--primary);">
            <h4 style="margin:0 0 1.5rem 0;">添加新代码</h4>
            
            <!-- 拖拽上传区域 -->
            <div id="codeDropZone" class="code-drop-zone" onclick="selectCodeFile()">
                <div class="code-drop-zone-icon">📁</div>
                <p style="font-size:1.1rem;font-weight:600;margin:0 0 0.5rem 0;">拖拽 ImageJ Macro 文件到这里</p>
                <p style="color:#666;margin:0;">或点击选择文件</p>
                <p style="font-size:0.9rem;color:#999;margin-top:1rem;">只支持 .ijm 格式，文件大小限制 1MB</p>
                <p style="font-size:0.85rem;color:#f97316;margin-top:0.5rem;">💡 代码将存储在数据库中，不会上传到服务器</p>
            </div>
            
            <div style="display:grid;gap:1rem;margin-top:2rem;">
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">代码标题</label>
                    <input type="text" id="codeTitle" placeholder="例如：ImageJ 免疫荧光分析脚本" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
                </div>
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">简短描述</label>
                    <textarea id="codeDescription" placeholder="一句话描述..." rows="2" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;"></textarea>
                </div>
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">详细用途</label>
                    <textarea id="codePurpose" placeholder="详细说明代码的功能和使用场景..." rows="4" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;"></textarea>
                </div>
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">代码内容</label>
                    <textarea id="codeContent" placeholder="粘贴代码内容..." rows="8" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;font-family:monospace;"></textarea>
                </div>
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">选择标签</label>
                    <div id="tagSelector"></div>
                </div>
                <div style="display:grid;grid-template-columns:1fr;gap:1rem;">
                    <div>
                        <label style="display:block;margin-bottom:0.5rem;font-weight:600;">所需权限</label>
                        <select id="codeLevel" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
                            <option value="normal">普通用户</option>
                            <option value="vip">会员</option>
                            <option value="svip">超级会员</option>
                        </select>
                    </div>
                </div>
            </div>
            <div style="display:flex;gap:1rem;margin-top:1.5rem;">
                <button onclick="submitEnhancedCode()" class="btn btn-primary">保存代码</button>
                <button onclick="toggleAddCodeForm()" class="btn btn-secondary">取消</button>
            </div>
        </div>
        
        <!-- 代码列表 -->
        <div style="max-height:500px;overflow-y:auto;border:1px solid #eee;border-radius:8px;">
        <table id="adminCodesTable">
            <thead style="position:sticky;top:0;background:white;z-index:1;">
                <tr>
                    <th>标题</th>
                    <th>标签</th>
                    <th>权限</th>
                    <th>互动</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
                ${codes.map(code => `
                    <tr${code.pinned ? ' style="background:#fef3c7;"' : ''} data-search="${(code.title + ' ' + (code.tags || []).join(' ')).toLowerCase()}">
                        <td>${code.pinned ? '📌 ' : ''}${code.title}</td>
                        <td>${code.tags && code.tags.length > 0 ? code.tags.slice(0, 2).join(', ') : '-'}</td>
                        <td>${getLevelText(code.requiredLevel)}</td>
                        <td>❤️${code.likes || 0} ⭐${code.favorites || 0} 💬${code.comments ? code.comments.length : 0}</td>
                        <td>
                            <button onclick="togglePinCode(${code.id}, ${!code.pinned})" class="btn ${code.pinned ? 'btn-secondary' : 'btn-primary'}" style="padding:0.3rem 0.8rem;font-size:0.9rem;">${code.pinned ? '取消置顶' : '置顶'}</button>
                            <button onclick="viewCodeAdmin(${code.id})" class="btn btn-primary" style="padding:0.3rem 0.8rem;font-size:0.9rem;">查看</button>
                            <button onclick="editCode(${code.id})" class="btn btn-primary" style="padding:0.3rem 0.8rem;font-size:0.9rem;">编辑</button>
                            <button onclick="deleteCode(${code.id})" class="btn btn-secondary" style="padding:0.3rem 0.8rem;font-size:0.9rem;">删除</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        </div>
    `;
    
    // 初始化拖拽和标签选择器
    setTimeout(() => {
        if (typeof setupCodeDragDrop === 'function') setupCodeDragDrop();
        if (typeof renderTagSelector === 'function') renderTagSelector();
    }, 100);
}

// 切换添加代码表单
function toggleAddCodeForm() {
    const form = document.getElementById('addCodeForm');
    const btn = document.getElementById('toggleAddCodeBtn');
    
    if (form.style.display === 'none') {
        form.style.display = 'block';
        btn.textContent = '✖️ 取消添加';
        
        // 清空表单
        document.getElementById('codeTitle').value = '';
        document.getElementById('codeDescription').value = '';
        document.getElementById('codePurpose').value = '';
        document.getElementById('codeContent').value = '';
        document.getElementById('codeLevel').value = 'normal';
        
        // 清空编辑ID
        const formTitle = form.querySelector('h4');
        if (formTitle) {
            formTitle.textContent = '添加新代码';
            formTitle.removeAttribute('data-edit-id');
        }
        
        // 清空标签选择
        const checkboxes = document.querySelectorAll('#tagSelector input[type="checkbox"]');
        checkboxes.forEach(cb => cb.checked = false);
        displaySelectedTags([]);
    } else {
        form.style.display = 'none';
        btn.textContent = '➕ 添加代码';
    }
}

// 提交添加代码
async function submitAddCode() {
    const title = document.getElementById('codeTitle').value.trim();
    const description = document.getElementById('codeDescription').value.trim();
    const code = document.getElementById('codeContent').value.trim();
    const language = document.getElementById('codeLanguage').value;
    const requiredLevel = document.getElementById('codeLevel').value;
    
    if (!title) {
        alert('请输入代码标题');
        return;
    }
    
    if (!code) {
        alert('请输入代码内容');
        return;
    }
    
    const result = await apiRequest('/codes/add', {
        method: 'POST',
        body: JSON.stringify({
            title,
            description,
            code,
            language,
            category: '其他',
            requiredLevel
        })
    });
    
    if (result.code === 0) {
        alert('添加成功！');
        loadAdminCodes();
    } else {
        alert('添加失败');
    }
}

// 删除代码
async function deleteCode(id) {
    if (!confirm('确定要删除吗？')) return;
    
    const result = await apiRequest(`/codes/delete/${id}`, {
        method: 'DELETE'
    });
    
    if (result.code === 0) {
        alert('删除成功');
        loadAdminCodes();
    } else {
        alert('删除失败');
    }
}

// 置顶/取消置顶代码
async function togglePinCode(id, pinned) {
    const result = await apiRequest(`/codes/pin/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ pinned: pinned })
    });
    
    if (result.code === 0) {
        loadAdminCodes();
    } else {
        alert(result.message || '操作失败');
    }
}

// 工具函数
function getLevelText(level) {
    const map = {
        'normal': '普通用户',
        'vip': '会员',
        'svip': '超级会员'
    };
    return map[level] || level;
}

function getStatusText(status) {
    const map = {
        'pending': '待审核',
        'approved': '已通过',
        'rejected': '已拒绝'
    };
    return map[status] || status;
}

function getFileExtension(language) {
    const map = {
        'JavaScript': 'js',
        'Python': 'py',
        'Java': 'java',
        'C++': 'cpp',
        'Go': 'go',
        'PHP': 'php',
        'HTML': 'html',
        'CSS': 'css',
        'SQL': 'sql'
    };
    return map[language] || 'txt';
}

// ========== 资源管理功能 ==========

// 加载资源列表
async function loadResources() {
    if (!currentUser) {
        alert('请先登录');
        showPage('login');
        return;
    }
    
    const result = await apiRequest(`/resources/list?userId=${currentUser.id}&userLevel=${currentUser.level}`);
    
    if (result.code === 0) {
        allResources = result.data;
        displayResources(allResources);
        
        // 清空搜索框
        const searchInput = document.getElementById('resourceSearchInput');
        if (searchInput) searchInput.value = '';
    } else {
        alert('加载失败');
    }
}

// 显示资源列表
function displayResources(resources) {
    const container = document.getElementById('resourcesList');
    
    if (resources.length === 0) {
        container.innerHTML = '<p class="text-center">暂无资源</p>';
        return;
    }
    
    container.innerHTML = resources.map(resource => `
        <div class="code-card" onclick="viewResource(${resource.id})">
            <h3>${resource.title} ${resource.locked ? '🔒' : ''}</h3>
            <p>${resource.description || '暂无描述'}</p>
            <div class="code-meta">
                <span class="badge badge-language">${resource.fileType.toUpperCase()}</span>
                <span class="badge">${resource.fileSize}</span>
                <span class="badge badge-level">${getLevelText(resource.requiredLevel)}</span>
                ${resource.locked ? '<span class="badge badge-locked">需要升级</span>' : ''}
            </div>
        </div>
    `).join('');
}

// 查看资源详情
async function viewResource(resourceId) {
    const result = await apiRequest(`/resources/detail/${resourceId}`);
    
    if (result.code === 0) {
        displayResourceDetail(result.data);
        showPage('resourceDetail');
    }
}

// 显示资源详情
function displayResourceDetail(resource) {
    const container = document.getElementById('resourceDetail');
    
    container.innerHTML = `
        <div class="code-detail">
            <h2>${resource.title}</h2>
            <p>${resource.description || '暂无描述'}</p>
            <div class="code-meta">
                <span class="badge badge-language">${resource.fileType.toUpperCase()}</span>
                <span class="badge">${resource.fileSize}</span>
                <span class="badge badge-level">${getLevelText(resource.requiredLevel)}</span>
            </div>
            
            <div class="file-preview">
                <div class="file-icon">📦</div>
                <h3>${resource.title}.${resource.fileType}</h3>
                <p>资源文件</p>
                <a href="${resource.fileUrl}" target="_blank" class="btn btn-primary mt-2">⬇️ 下载资源</a>
                <p style="margin-top:1rem;color:#666;">点击后将在新窗口打开下载链接</p>
            </div>
        </div>
    `;
}

// 加载管理员资源列表
async function loadAdminResources() {
    const result = await apiRequest('/resources/list?userLevel=svip');
    
    if (result.code === 0) {
        displayAdminResources(result.data);
    }
}

// 显示管理员资源列表
function displayAdminResources(resources) {
    const container = document.getElementById('adminContent');
    
    // 资源类别
    const RESOURCE_CATEGORIES = ['教学链接', '方法', '实验', '数据处理', '其他'];
    
    // 资源预设标签
    const RESOURCE_PRESET_TAGS = [
        '教程', '入门', '进阶', '视频', '文档',
        '实验方法', '数据分析', '图像处理', '统计', '工具'
    ];
    
    container.innerHTML = `
        <h3>资源管理</h3>
        <div style="display:flex;gap:1rem;margin-bottom:1rem;flex-wrap:wrap;align-items:center;">
            <button onclick="toggleAddResourceForm()" class="btn btn-primary" id="toggleAddResourceBtn">➕ 添加资源</button>
            <div style="flex:1;min-width:200px;">
                <input type="text" id="adminResourceSearch" placeholder="🔍 搜索资源标题、类别、标签..." 
                       onkeyup="searchAdminResources()" 
                       style="width:100%;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
            </div>
        </div>
        
        <!-- 添加/编辑资源表单 -->
        <div id="addResourceForm" style="display:none;background:white;padding:2rem;border-radius:12px;margin-bottom:2rem;border:2px solid var(--primary);">
            <h4 style="margin:0 0 1.5rem 0;" id="resourceFormTitle">添加新资源</h4>
            <input type="hidden" id="editResourceId" value="">
            <div style="display:grid;gap:1rem;">
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">资源标题</label>
                    <input type="text" id="resourceTitle" placeholder="例如：ImageJ 教学视频" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
                </div>
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">资源描述</label>
                    <textarea id="resourceDescription" placeholder="简单描述这个资源..." rows="3" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;"></textarea>
                </div>
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">资源链接</label>
                    <input type="url" id="resourceUrl" placeholder="https://example.com/tutorial" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
                    <p style="font-size:0.9rem;color:#666;margin-top:0.5rem;">💡 可以是教学视频、文档、网盘链接等</p>
                </div>
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">封面图片（可选）</label>
                    <div id="resourceImageDropZone" style="border:2px dashed #ddd;border-radius:8px;padding:1.5rem;text-align:center;cursor:pointer;transition:all 0.3s;" onclick="document.getElementById('resourceImageInput').click()">
                        <input type="file" id="resourceImageInput" accept="image/*" style="display:none" onchange="handleResourceImageUpload(event)">
                        <div id="resourceImagePreview" style="display:none;margin-bottom:0.5rem;"></div>
                        <p id="resourceImageHint" style="color:#666;margin:0;">📷 点击上传或拖拽图片到此处</p>
                    </div>
                    <input type="hidden" id="resourceImage">
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                    <div>
                        <label style="display:block;margin-bottom:0.5rem;font-weight:600;">资源类别</label>
                        <select id="resourceCategory" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
                            ${RESOURCE_CATEGORIES.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label style="display:block;margin-bottom:0.5rem;font-weight:600;">所需权限</label>
                        <select id="resourceLevel" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
                            <option value="normal">普通用户</option>
                            <option value="vip">会员</option>
                            <option value="svip">超级会员</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">选择标签</label>
                    <div id="resourceTagSelector"></div>
                </div>
            </div>
            <div style="display:flex;gap:1rem;margin-top:1.5rem;">
                <button onclick="submitAddResource()" class="btn btn-primary">保存资源</button>
                <button onclick="toggleAddResourceForm()" class="btn btn-secondary">取消</button>
            </div>
        </div>
        
        <!-- 资源列表 -->
        <div style="max-height:500px;overflow-y:auto;border:1px solid #eee;border-radius:8px;">
        <table id="adminResourcesTable">
            <thead style="position:sticky;top:0;background:white;z-index:1;">
                <tr>
                    <th>标题</th>
                    <th>类别</th>
                    <th>标签</th>
                    <th>权限</th>
                    <th>互动</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
                ${resources.map(resource => `
                    <tr${resource.pinned ? ' style="background:#fef3c7;"' : ''} data-search="${(resource.title + ' ' + (resource.category || '') + ' ' + (resource.tags || []).join(' ')).toLowerCase()}">
                        <td>${resource.pinned ? '📌 ' : ''}${resource.title}</td>
                        <td>${resource.category || '其他'}</td>
                        <td>${resource.tags && resource.tags.length > 0 ? resource.tags.slice(0, 2).join(', ') : '-'}</td>
                        <td>${getLevelText(resource.requiredLevel)}</td>
                        <td>❤️${resource.likes || 0} ⭐${resource.favorites || 0}</td>
                        <td>
                            <button onclick="togglePinResource(${resource.id}, ${!resource.pinned})" class="btn ${resource.pinned ? 'btn-secondary' : 'btn-primary'}" style="padding:0.3rem 0.8rem;font-size:0.9rem;">${resource.pinned ? '取消置顶' : '置顶'}</button>
                            <button onclick="viewResourceAdmin(${resource.id})" class="btn btn-primary" style="padding:0.3rem 0.8rem;font-size:0.9rem;">查看</button>
                            <button onclick="editResource(${resource.id})" class="btn btn-primary" style="padding:0.3rem 0.8rem;font-size:0.9rem;">编辑</button>
                            <button onclick="deleteResource(${resource.id})" class="btn btn-secondary" style="padding:0.3rem 0.8rem;font-size:0.9rem;">删除</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        </div>
    `;
    
    // 初始化资源标签选择器
    setTimeout(() => {
        renderResourceTagSelector();
    }, 100);
}

// 切换添加资源表单
function toggleAddResourceForm() {
    const form = document.getElementById('addResourceForm');
    const btn = document.getElementById('toggleAddResourceBtn');
    const formTitle = document.getElementById('resourceFormTitle');
    
    if (form.style.display === 'none') {
        form.style.display = 'block';
        btn.textContent = '✖️ 取消添加';
        formTitle.textContent = '添加新资源';
        // 清空表单
        document.getElementById('editResourceId').value = '';
        document.getElementById('resourceTitle').value = '';
        document.getElementById('resourceDescription').value = '';
        document.getElementById('resourceUrl').value = '';
        document.getElementById('resourceImage').value = '';
        document.getElementById('resourceCategory').value = '教学链接';
        document.getElementById('resourceLevel').value = 'normal';
        // 清空图片预览
        clearResourceImagePreview();
        // 初始化拖拽
        setupResourceImageDragDrop();
        
        // 清空标签选择
        const checkboxes = document.querySelectorAll('#resourceTagSelector input[type="checkbox"]');
        checkboxes.forEach(cb => cb.checked = false);
        displayResourceSelectedTags([]);
    } else {
        form.style.display = 'none';
        btn.textContent = '➕ 添加资源';
    }
}

// 资源封面图片上传处理
function handleResourceImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
        alert('请选择图片文件');
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
        alert('图片大小不能超过5MB');
        return;
    }
    const reader = new FileReader();
    reader.onload = function(e) {
        const base64 = e.target.result;
        document.getElementById('resourceImage').value = base64;
        showResourceImagePreview(base64);
    };
    reader.readAsDataURL(file);
}

// 显示资源封面图片预览
function showResourceImagePreview(src) {
    const preview = document.getElementById('resourceImagePreview');
    const hint = document.getElementById('resourceImageHint');
    const dropZone = document.getElementById('resourceImageDropZone');
    preview.innerHTML = '<div style="position:relative;display:inline-block;"><img src="' + src + '" style="max-width:200px;max-height:150px;border-radius:8px;"><button type="button" onclick="clearResourceImagePreview()" style="position:absolute;top:-8px;right:-8px;background:#ef4444;color:white;border:none;border-radius:50%;width:24px;height:24px;cursor:pointer;font-size:14px;">✕</button></div>';
    preview.style.display = 'block';
    hint.style.display = 'none';
    dropZone.style.borderColor = '#10b981';
}

// 清空资源封面图片预览
function clearResourceImagePreview() {
    const preview = document.getElementById('resourceImagePreview');
    const hint = document.getElementById('resourceImageHint');
    const dropZone = document.getElementById('resourceImageDropZone');
    const input = document.getElementById('resourceImageInput');
    if (preview) { preview.innerHTML = ''; preview.style.display = 'none'; }
    if (hint) hint.style.display = 'block';
    if (dropZone) dropZone.style.borderColor = '#ddd';
    if (input) input.value = '';
    document.getElementById('resourceImage').value = '';
}

// 设置资源封面图片拖拽
function setupResourceImageDragDrop() {
    const dropZone = document.getElementById('resourceImageDropZone');
    if (!dropZone || dropZone.dataset.dragSetup) return;
    dropZone.dataset.dragSetup = 'true';
    
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, function(e) { e.preventDefault(); e.stopPropagation(); }, false);
    });
    dropZone.addEventListener('dragenter', function() { dropZone.style.borderColor = '#3b82f6'; dropZone.style.background = '#f0f9ff'; });
    dropZone.addEventListener('dragover', function() { dropZone.style.borderColor = '#3b82f6'; dropZone.style.background = '#f0f9ff'; });
    dropZone.addEventListener('dragleave', function() { dropZone.style.borderColor = '#ddd'; dropZone.style.background = 'transparent'; });
    dropZone.addEventListener('drop', function(e) {
        dropZone.style.borderColor = '#ddd';
        dropZone.style.background = 'transparent';
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            document.getElementById('resourceImageInput').files = files;
            handleResourceImageUpload({ target: { files: files } });
        }
    });
}

// 编辑资源
async function editResource(id) {
    const result = await apiRequest(`/resources/detail/${id}`);
    
    if (result.code === 0) {
        const resource = result.data;
        
        // 显示表单
        document.getElementById('addResourceForm').style.display = 'block';
        document.getElementById('toggleAddResourceBtn').textContent = '✖️ 取消编辑';
        document.getElementById('resourceFormTitle').textContent = '编辑资源';
        
        // 填充数据
        document.getElementById('editResourceId').value = resource.id;
        document.getElementById('resourceTitle').value = resource.title;
        document.getElementById('resourceDescription').value = resource.description || '';
        document.getElementById('resourceUrl').value = resource.fileUrl || resource.url || '';
        document.getElementById('resourceImage').value = resource.imageUrl || '';
        document.getElementById('resourceCategory').value = resource.category || '教学链接';
        document.getElementById('resourceLevel').value = resource.requiredLevel;
        
        // 显示已有封面图片
        setupResourceImageDragDrop();
        if (resource.imageUrl) {
            showResourceImagePreview(resource.imageUrl);
        } else {
            clearResourceImagePreview();
        }
        
        // 填充标签
        if (resource.tags && resource.tags.length > 0) {
            setTimeout(() => {
                const checkboxes = document.querySelectorAll('#resourceTagSelector input[type="checkbox"]');
                checkboxes.forEach(cb => {
                    if (resource.tags.includes(cb.value)) {
                        cb.checked = true;
                    }
                });
                displayResourceSelectedTags(resource.tags);
            }, 200);
        }
        
        // 滚动到表单
        document.getElementById('addResourceForm').scrollIntoView({ behavior: 'smooth' });
    }
}

// 提交添加/编辑资源
async function submitAddResource() {
    const id = document.getElementById('editResourceId').value;
    const title = document.getElementById('resourceTitle').value.trim();
    const description = document.getElementById('resourceDescription').value.trim();
    const url = document.getElementById('resourceUrl').value.trim();
    const imageUrl = document.getElementById('resourceImage').value.trim();
    const category = document.getElementById('resourceCategory').value;
    const requiredLevel = document.getElementById('resourceLevel').value;
    const tags = getResourceSelectedTags();
    
    if (!title) {
        alert('请输入资源标题');
        return;
    }
    
    if (!url) {
        alert('请输入资源链接');
        return;
    }
    
    const resourceData = {
        title,
        description,
        url,
        fileUrl: url, // 兼容旧字段
        imageUrl,
        category,
        requiredLevel,
        tags,
        fileType: 'link', // 标记为链接类型
        fileSize: '-'
    };
    
    let result;
    if (id) {
        // 编辑
        result = await apiRequest(`/resources/update/${id}`, {
            method: 'PUT',
            body: JSON.stringify(resourceData)
        });
    } else {
        // 添加
        result = await apiRequest('/resources/add', {
            method: 'POST',
            body: JSON.stringify(resourceData)
        });
    }
    
    if (result.code === 0) {
        alert(id ? '编辑成功！' : '添加成功！');
        toggleAddResourceForm();
        loadAdminResources();
    } else {
        alert(id ? '编辑失败' : '添加失败');
    }
}

// 删除资源
async function deleteResource(id) {
    if (!confirm('确定要删除吗？')) return;
    
    const result = await apiRequest(`/resources/delete/${id}`, {
        method: 'DELETE'
    });
    
    if (result.code === 0) {
        alert('删除成功');
        loadAdminResources();
    } else {
        alert('删除失败');
    }
}

// 置顶/取消置顶资源
async function togglePinResource(id, pinned) {
    const result = await apiRequest(`/resources/pin/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ pinned: pinned })
    });
    
    if (result.code === 0) {
        loadAdminResources();
    } else {
        alert(result.message || '操作失败');
    }
}


// ========== 刷新功能 ==========

// 刷新代码列表
function refreshCodes() {
    const icon = document.getElementById('codesRefreshIcon');
    icon.classList.add('spinning');
    
    loadCodes().then(() => {
        setTimeout(() => {
            icon.classList.remove('spinning');
        }, 600);
    });
}

// 刷新资源列表
function refreshResources() {
    const icon = document.getElementById('resourcesRefreshIcon');
    icon.classList.add('spinning');
    
    loadResources().then(() => {
        setTimeout(() => {
            icon.classList.remove('spinning');
        }, 600);
    });
}

// 刷新管理后台
function refreshAdmin() {
    const icon = document.getElementById('adminRefreshIcon');
    icon.classList.add('spinning');
    
    // 获取当前激活的标签
    const activeTab = document.querySelector('.tab.active');
    let currentTab = 'users';
    
    if (activeTab) {
        const tabText = activeTab.textContent;
        if (tabText.includes('用户管理')) {
            currentTab = 'users';
        } else if (tabText.includes('代码管理')) {
            currentTab = 'codes';
        } else if (tabText.includes('资源管理')) {
            currentTab = 'resources';
        } else if (tabText.includes('评论管理')) {
            currentTab = 'comments';
        } else if (tabText.includes('授权管理')) {
            currentTab = 'license';
        } else if (tabText.includes('预约管理')) {
            currentTab = 'booking';
        } else if (tabText.includes('论坛管理')) {
            currentTab = 'forum';
        }
    }
    
    // 重新加载当前标签的数据
    var refreshPromise;
    if (currentTab === 'users') {
        refreshPromise = loadUsers();
    } else if (currentTab === 'codes') {
        refreshPromise = loadAdminCodes();
    } else if (currentTab === 'resources') {
        refreshPromise = loadAdminResources();
    } else if (currentTab === 'comments') {
        refreshPromise = loadAdminComments();
    } else if (currentTab === 'license') {
        refreshPromise = loadAdminLicense();
    } else if (currentTab === 'booking') {
        refreshPromise = loadAdminBooking();
    } else if (currentTab === 'forum') {
        refreshPromise = loadAdminForum();
    } else {
        refreshPromise = Promise.resolve();
    }
    
    refreshPromise.then(function() {
        setTimeout(function() {
            icon.classList.remove('spinning');
        }, 600);
    }).catch(function() {
        icon.classList.remove('spinning');
    });
}


// ========== 首页功能 ==========

// 加载首页
function loadHomePage() {
    if (currentUser) {
        // 显示登录后的首页
        document.getElementById('homeGuest').style.display = 'none';
        document.getElementById('homeUser').style.display = 'block';
        
        // 更新用户信息
        document.getElementById('welcomeUserName').textContent = currentUser.name;
        
        // 加载统计数据
        loadUserStats();
        
        // 加载最新代码和资源
        loadRecentCodesForHome();
        loadRecentResourcesForHome();
    } else {
        // 显示未登录的首页
        document.getElementById('homeGuest').style.display = 'block';
        document.getElementById('homeUser').style.display = 'none';
    }
}

// 加载用户统计
async function loadUserStats() {
    try {
        // 获取下载统计
        const downloadResult = await apiRequest(`/codes/check-download?userId=${currentUser.id}&codeId=1`);
        if (downloadResult.code === 0) {
            const { downloadCount, remainingDownloads } = downloadResult.data;
            document.getElementById('dashboardDownloaded').textContent = downloadCount;
            document.getElementById('dashboardRemaining').textContent = remainingDownloads;
        }
        
        // 获取授权统计（剩余授权次数）
        const licenseResult = await apiRequest(`/license/stats?userId=${currentUser.id}`);
        if (licenseResult.code === 0) {
            const { remainingAttempts } = licenseResult.data;
            document.getElementById('dashboardLicense').textContent = remainingAttempts === -1 ? '不限' : remainingAttempts;
        }
        
        // 获取预约统计（待处理的预约数量）
        const bookingResult = await apiRequest(`/booking/my-bookings?userId=${currentUser.id}`);
        if (bookingResult.code === 0) {
            const pendingBookings = bookingResult.data.filter(b => b.status === 'pending' || b.status === 'confirmed').length;
            document.getElementById('dashboardBooking').textContent = pendingBookings;
        }
        
        // 获取剩余授课时长
        const durationResult = await apiRequest(`/booking/user-duration?userId=${currentUser.id}`);
        if (durationResult.code === 0) {
            document.getElementById('dashboardDuration').textContent = durationResult.data.remaining || 0;
        }
    } catch (error) {
        console.error('加载统计失败:', error);
    }
}

// 加载首页最新代码
async function loadRecentCodesForHome() {
    try {
        const result = await apiRequest(`/codes/list?userId=${currentUser.id}&userLevel=${currentUser.level}`);
        
        if (result.code === 0) {
            const recentCodes = result.data.slice(0, 3); // 只显示前3个
            displayRecentCodes(recentCodes);
        }
    } catch (error) {
        console.error('加载最新代码失败:', error);
    }
}

// 显示最新代码
function displayRecentCodes(codes) {
    const container = document.getElementById('recentCodesList');
    
    if (codes.length === 0) {
        container.innerHTML = '<p class="text-center">暂无代码</p>';
        return;
    }
    
    container.innerHTML = codes.map(code => `
        <div class="code-card" onclick="viewCode(${code.id})">
            <h3>${code.title} ${code.locked ? '🔒' : ''}</h3>
            <p>${code.description || '暂无描述'}</p>
            <div class="code-meta">
                <span class="badge badge-language">${code.language}</span>
                <span class="badge badge-level">${getLevelText(code.requiredLevel)}</span>
                ${code.locked ? '<span class="badge badge-locked">需要升级</span>' : ''}
            </div>
        </div>
    `).join('');
}

// 快速入口 - 最新代码
function loadRecentCodes() {
    showPage('codes');
}

// 快速入口 - 热门资源
function loadRecentResources() {
    showPage('resources');
}


// 加载首页最新资源
async function loadRecentResourcesForHome() {
    try {
        const result = await apiRequest(`/resources/list?userId=${currentUser.id}&userLevel=${currentUser.level}`);
        
        if (result.code === 0) {
            const recentResources = result.data.slice(0, 3);
            displayRecentResources(recentResources);
        }
    } catch (error) {
        console.error('加载最新资源失败:', error);
    }
}

// 显示最新资源
function displayRecentResources(resources) {
    const container = document.getElementById('recentResourcesList');
    
    if (resources.length === 0) {
        container.innerHTML = '<p class="text-center">暂无资源</p>';
        return;
    }
    
    container.innerHTML = resources.map(resource => `
        <div class="code-card" onclick="viewResource(${resource.id})">
            <h3>${resource.title} ${resource.locked ? '🔒' : ''}</h3>
            <p>${resource.description || '暂无描述'}</p>
            <div class="code-meta">
                <span class="badge badge-language">${resource.fileType.toUpperCase()}</span>
                <span class="badge">${resource.fileSize}</span>
                <span class="badge badge-level">${getLevelText(resource.requiredLevel)}</span>
                ${resource.locked ? '<span class="badge badge-locked">需要升级</span>' : ''}
            </div>
        </div>
    `).join('');
}

// 加载个人中心页面
function loadProfilePage() {
    if (!currentUser) {
        alert('请先登录');
        showPage('login');
        return;
    }
    
    // 更新个人信息
    document.getElementById('profileUserName').textContent = currentUser.name;
    document.getElementById('profileUserLevel').textContent = getLevelText(currentUser.level);
    document.getElementById('profilePhone').textContent = currentUser.phone || '-';
    document.getElementById('profileCreateTime').textContent = currentUser.createTime ? new Date(currentUser.createTime).toLocaleDateString() : '-';
    
    // 更新头像显示
    const avatarElement = document.querySelector('.profile-avatar');
    if (avatarElement) {
        avatarElement.textContent = currentUser.avatar || '😀';
        avatarElement.style.cursor = 'pointer';
        avatarElement.title = '点击更换头像';
        avatarElement.onclick = showAvatarChangeDialog;
    }
    
    // 加载统计数据
    loadProfileStats();
    
    // 加载互动统计
    loadProfileInteractions();
}

// 显示更换头像对话框
function showAvatarChangeDialog() {
    const emojis = ['😀','😃','😄','😁','😆','😅','🤣','😂','🙂','🙃','😉','😊','😇','🥰','😍','🤩','😘','😗','😚','😙','🥲','😋','😛','😜','🤪','😝','🤑','🤗','🤭','🤫','🤔','🤐','🤨','😐','😑','😶','😏','😒','🙄','😬','🤥','😌','😔','😪','🤤','😴','😷','🤒','🤕','🤢','🤮','🤧','🥵','🥶','🥴','😵','🤯','🤠','🥳','🥸','😎','🤓','🧐','😕','😟','🙁','☹️','😮','😯','😲','😳','🥺','😦','😧','😨','😰','😥','😢','😭','😱','😖','😣','😞','😓','😩','😫','🥱','😤','😡','😠','🤬','😈','👿','💀','☠️','💩','🤡','👹','👺','👻','👽','👾','🤖'];
    
    const dialog = document.createElement('div');
    dialog.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:1000;display:flex;align-items:center;justify-content:center;';
    dialog.innerHTML = `
        <div style="background:white;padding:2rem;border-radius:12px;max-width:500px;width:90%;max-height:80vh;overflow-y:auto;">
            <h3 style="margin:0 0 1rem 0;">选择新头像</h3>
            <p style="color:#666;margin-bottom:1rem;">当前头像：<span style="font-size:3rem;">${currentUser.avatar || '😀'}</span></p>
            <div style="display:flex;flex-wrap:wrap;gap:8px;max-height:300px;overflow-y:auto;padding:8px;border:2px solid #ddd;border-radius:8px;background:#f8f9fa;">
                ${emojis.map(emoji => `
                    <div onclick="selectNewAvatar('${emoji}')" 
                         style="width:50px;height:50px;display:flex;align-items:center;justify-content:center;font-size:2rem;cursor:pointer;border:2px solid transparent;border-radius:8px;transition:all 0.2s;"
                         onmouseover="this.style.borderColor='var(--primary)';this.style.background='#e0e7ff';"
                         onmouseout="this.style.borderColor='transparent';this.style.background='transparent';">
                        ${emoji}
                    </div>
                `).join('')}
            </div>
            <button onclick="this.closest('div[style*=fixed]').remove()" class="btn btn-secondary" style="width:100%;margin-top:1rem;">取消</button>
        </div>
    `;
    
    document.body.appendChild(dialog);
}

// 选择新头像
async function selectNewAvatar(avatar) {
    const result = await apiRequest('/auth/update-avatar', {
        method: 'POST',
        body: JSON.stringify({ userId: currentUser.id, avatar })
    });
    
    if (result.code === 0) {
        currentUser.avatar = avatar;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showToast('头像更新成功', 'success');
        
        // 关闭对话框
        const dialog = document.querySelector('div[style*="position:fixed"]');
        if (dialog) dialog.remove();
        
        // 刷新页面显示
        loadProfilePage();
    } else {
        showToast('头像更新失败', 'error');
    }
}

// 加载个人中心统计
async function loadProfileStats() {
    try {
        // 获取下载统计
        const downloadResult = await apiRequest(`/codes/check-download?userId=${currentUser.id}&codeId=1`);
        if (downloadResult.code === 0) {
            const { downloadCount, remainingDownloads } = downloadResult.data;
            document.getElementById('profileDownloaded').textContent = downloadCount;
            document.getElementById('profileRemaining').textContent = remainingDownloads;
        }
        
        // 获取授权统计（剩余授权次数）
        const licenseResult = await apiRequest(`/license/stats?userId=${currentUser.id}`);
        if (licenseResult.code === 0) {
            const { remainingAttempts } = licenseResult.data;
            document.getElementById('profileLicense').textContent = remainingAttempts === -1 ? '不限' : remainingAttempts;
        }
        
        // 获取预约统计（待处理的预约数量）
        const bookingResult = await apiRequest(`/booking/my-bookings?userId=${currentUser.id}`);
        if (bookingResult.code === 0) {
            const pendingBookings = bookingResult.data.filter(b => b.status === 'pending' || b.status === 'confirmed').length;
            document.getElementById('profileBooking').textContent = pendingBookings;
        }
        
        // 获取剩余授课时长
        const durationResult = await apiRequest(`/booking/user-duration?userId=${currentUser.id}`);
        if (durationResult.code === 0) {
            document.getElementById('profileDuration').textContent = durationResult.data.remaining || 0;
        }
    } catch (error) {
        console.error('加载统计失败:', error);
    }
}

// ========== 授课预约功能 ==========

let selectedSlots = [];

// 加载预约页面
async function loadBookingPage() {
    if (!currentUser) {
        alert('请先登录');
        showPage('login');
        return;
    }
    
    await loadBookingDuration();
    await loadBookingRecords();
    await loadBookingDates();
    await loadRechargeRules();
}

// 加载用户时长
async function loadBookingDuration() {
    try {
        const result = await apiRequest(`/booking/user-duration?userId=${currentUser.id}`);
        
        if (result.code === 0) {
            const { total, used, remaining } = result.data;
            document.getElementById('bookingTotalDuration').textContent = total;
            document.getElementById('bookingUsedDuration').textContent = used;
            document.getElementById('bookingRemainingDuration').textContent = remaining;
        }
    } catch (error) {
        console.error('加载时长失败:', error);
    }
}

// 加载日期列表（未来14天的工作日）
async function loadBookingDates() {
    const container = document.getElementById('datesList');
    const dates = [];
    const today = new Date();
    
    // 获取未来14天的工作日
    for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const dayOfWeek = date.getDay();
        
        // 只添加周一到周五
        if (dayOfWeek !== 0 && dayOfWeek !== 6) {
            dates.push(date);
            if (dates.length >= 14) break;
        }
    }
    
    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
    
    container.innerHTML = dates.map(date => {
        const dateStr = date.toISOString().split('T')[0];
        const dayName = weekDays[date.getDay()];
        const month = date.getMonth() + 1;
        const day = date.getDate();
        
        return `
            <div class="date-card" onclick="selectDate('${dateStr}')" id="date-${dateStr}">
                <div style="font-size:0.85rem;color:#666;">周${dayName}</div>
                <div style="font-size:1.3rem;font-weight:bold;margin:0.3rem 0;">${day}</div>
                <div style="font-size:0.85rem;color:#666;">${month}月</div>
            </div>
        `;
    }).join('');
}

// 滚动日期
function scrollDates(direction) {
    const slider = document.getElementById('dateSlider');
    const scrollAmount = 300;
    
    if (direction === 'left') {
        slider.scrollLeft -= scrollAmount;
    } else {
        slider.scrollLeft += scrollAmount;
    }
}

// 选择日期
let selectedDate = null;

async function selectDate(dateStr) {
    selectedDate = dateStr;
    
    // 更新日期卡片样式
    document.querySelectorAll('.date-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.getElementById(`date-${dateStr}`).classList.add('selected');
    
    // 加载该日期的时间段
    await loadAvailableSlots(dateStr);
}

// 加载可用时间段
async function loadAvailableSlots(date) {
    try {
        const result = await apiRequest(`/booking/available-slots?date=${date}`);
        
        if (result.code === 0) {
            displayTimeSlots(result.data);
            document.getElementById('timeSlotsContainer').style.display = 'block';
        }
    } catch (error) {
        console.error('加载时间段失败:', error);
    }
}

// 显示时间段
function displayTimeSlots(slots) {
    const container = document.getElementById('timeSlotsList');
    selectedSlots = [];
    
    container.innerHTML = slots.map(slot => `
        <div class="time-slot ${slot.available ? 'available' : 'unavailable'}" 
             ${slot.available ? `onclick="toggleSlot('${slot.time}')"` : ''}
             id="slot-${slot.time.replace(':', '-')}">
            <div style="font-weight:600;">${slot.time}</div>
            <div style="font-size:0.85rem;margin-top:0.3rem;">
                ${slot.available ? '可预约' : '已预约'}
            </div>
        </div>
    `).join('');
}

// 切换时间段选择
function toggleSlot(time) {
    const index = selectedSlots.indexOf(time);
    const slotElement = document.getElementById(`slot-${time.replace(':', '-')}`);
    
    if (index > -1) {
        // 取消选择
        selectedSlots.splice(index, 1);
        slotElement.classList.remove('selected');
        slotElement.innerHTML = `
            <div style="font-weight:600;">${time}</div>
            <div style="font-size:0.85rem;margin-top:0.3rem;">可预约</div>
        `;
    } else {
        // 选择
        if (selectedSlots.length >= 2) {
            alert('最多只能选择2个时间段');
            return;
        }
        selectedSlots.push(time);
        slotElement.classList.add('selected');
        slotElement.innerHTML = `
            <div style="font-weight:600;">${time}</div>
            <div style="font-size:0.85rem;margin-top:0.3rem;">✅ 已选择</div>
        `;
    }
}

// 提交预约
async function submitBooking() {
    if (!selectedDate) {
        alert('请先选择日期');
        return;
    }
    
    if (selectedSlots.length === 0) {
        alert('请选择至少一个时间段');
        return;
    }
    
    try {
        const result = await apiRequest('/booking/submit', {
            method: 'POST',
            body: JSON.stringify({
                userId: currentUser.id,
                date: selectedDate,
                slots: selectedSlots
            })
        });
        
        if (result.code === 0) {
            alert('预约成功！等待管理员确认');
            selectedSlots = [];
            selectedDate = null;
            document.getElementById('timeSlotsContainer').style.display = 'none';
            await loadBookingDuration();
            await loadBookingRecords();
            await loadBookingDates();
        } else {
            alert(result.message || '预约失败');
        }
    } catch (error) {
        console.error('提交预约失败:', error);
        alert('提交失败，请重试');
    }
}

// 加载预约记录
async function loadBookingRecords() {
    try {
        const result = await apiRequest(`/booking/my-bookings?userId=${currentUser.id}`);
        
        if (result.code === 0) {
            displayBookingRecords(result.data);
        }
    } catch (error) {
        console.error('加载预约记录失败:', error);
    }
}

// 显示预约记录
function displayBookingRecords(bookings) {
    const container = document.getElementById('bookingRecordsList');
    
    if (bookings.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:#999;padding:2rem;">暂无预约记录</p>';
        return;
    }
    
    // 按日期倒序排列
    bookings.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const statusMap = {
        'pending': { text: '待确认', color: '#f59e0b', icon: '⏳' },
        'confirmed': { text: '已确认', color: '#3b82f6', icon: '✅' },
        'completed': { text: '已完成', color: '#10b981', icon: '✔️' },
        'cancelled': { text: '已取消', color: '#ef4444', icon: '❌' }
    };
    
    container.innerHTML = `
        <div style="max-height:400px;overflow-y:auto;border:1px solid #eee;border-radius:8px;">
        <table style="width:100%;border-collapse:collapse;">
            <thead style="position:sticky;top:0;background:white;z-index:1;">
                <tr style="border-bottom:2px solid #ddd;">
                    <th style="padding:1rem;text-align:left;">日期</th>
                    <th style="padding:1rem;text-align:left;">时间段</th>
                    <th style="padding:1rem;text-align:left;">预约时长</th>
                    <th style="padding:1rem;text-align:left;">实际时长</th>
                    <th style="padding:1rem;text-align:left;">状态</th>
                    <th style="padding:1rem;text-align:center;">操作</th>
                </tr>
            </thead>
            <tbody>
                ${bookings.map(booking => {
                    const status = statusMap[booking.status];
                    return `
                        <tr style="border-bottom:1px solid #eee;">
                            <td style="padding:1rem;">${booking.date}</td>
                            <td style="padding:1rem;font-size:0.9rem;">${booking.slots.join('<br>')}</td>
                            <td style="padding:1rem;">${booking.duration} 分钟</td>
                            <td style="padding:1rem;">${booking.actualDuration > 0 ? booking.actualDuration + ' 分钟' : '-'}</td>
                            <td style="padding:1rem;">
                                <span style="padding:0.3rem 0.8rem;background:${status.color};color:white;border-radius:12px;font-size:0.85rem;">
                                    ${status.icon} ${status.text}
                                </span>
                            </td>
                            <td style="padding:1rem;text-align:center;">
                                ${booking.status === 'pending' ? `
                                    <button onclick="cancelBooking(${booking.id})" class="btn btn-secondary" style="padding:0.5rem 1rem;font-size:0.9rem;">
                                        取消预约
                                    </button>
                                ` : '-'}
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
        </div>
    `;
}

// 取消预约
async function cancelBooking(bookingId) {
    if (!confirm('确定要取消这个预约吗？')) return;
    
    try {
        const result = await apiRequest('/booking/cancel', {
            method: 'POST',
            body: JSON.stringify({
                userId: currentUser.id,
                bookingId: bookingId
            })
        });
        
        if (result.code === 0) {
            alert('预约已取消');
            await loadBookingRecords();
        } else {
            alert(result.message || '取消失败');
        }
    } catch (error) {
        console.error('取消预约失败:', error);
        alert('取消失败，请重试');
    }
}

// 显示充值对话框
async function showRechargeDialog() {
    // 获取用户充值次数
    try {
        const result = await apiRequest(`/booking/recharge-count?userId=${currentUser.id}`);
        
        if (result.code === 0) {
            const count = result.data.count + 1; // 下一次充值次数
            document.getElementById('rechargeCount').textContent = count;
            
            // 根据规则计算本次充值
            const rules = await loadRechargeRules();
            let duration, amount;
            
            if (count === 1) {
                duration = rules.firstDuration;
                amount = rules.firstAmount;
            } else {
                duration = rules.laterDuration;
                amount = rules.laterAmount;
            }
            
            document.getElementById('currentRechargeDuration').textContent = duration;
            document.getElementById('currentRechargeAmount').textContent = amount;
        }
    } catch (error) {
        console.error('加载充值信息失败:', error);
    }
    
    document.getElementById('rechargeDialog').style.display = 'flex';
}

// 关闭充值对话框
function closeRechargeDialog() {
    document.getElementById('rechargeDialog').style.display = 'none';
}

// 加载充值规则
async function loadRechargeRules() {
    try {
        const result = await apiRequest('/booking/recharge-rules');
        
        if (result.code === 0) {
            const rules = result.data;
            
            // 显示规则
            document.getElementById('rechargeRules').innerHTML = `
                <p style="margin:0.5rem 0;">
                    <strong>第一次购买：</strong>${rules.firstDuration} 分钟 / ${rules.firstAmount} 元
                </p>
                <p style="margin:0.5rem 0;">
                    <strong>第二次购买：</strong>${rules.secondDuration} 分钟 / ${rules.secondAmount} 元
                </p>
                <p style="margin:0.5rem 0;">
                    <strong>之后每次：</strong>${rules.laterDuration} 分钟 / ${rules.laterAmount} 元
                </p>
            `;
            
            return rules;
        }
    } catch (error) {
        console.error('加载充值规则失败:', error);
        return {
            firstDuration: 60,
            firstAmount: 20,
            secondDuration: 30,
            secondAmount: 20,
            laterDuration: 30,
            laterAmount: 20
        };
    }
}

// 确认充值
// 确认充值
async function confirmRecharge() {
    const duration = parseInt(document.getElementById('currentRechargeDuration').textContent);
    const amount = parseFloat(document.getElementById('currentRechargeAmount').textContent);
    
    try {
        const result = await apiRequest('/booking/recharge', {
            method: 'POST',
            body: JSON.stringify({
                userId: currentUser.id,
                duration: duration,
                amount: amount
            })
        });
        
        if (result.code === 0) {
            alert('充值申请已提交，等待管理员审核');
            closeRechargeDialog();
            await loadBookingDuration();
        } else {
            alert(result.message || '提交失败');
        }
    } catch (error) {
        console.error('提交充值失败:', error);
        alert('提交失败，请重试');
    }
}

// 刷新预约页面
function refreshBooking() {
    const icon = document.getElementById('bookingRefreshIcon');
    icon.classList.add('spinning');
    
    loadBookingPage().then(() => {
        setTimeout(() => {
            icon.classList.remove('spinning');
        }, 600);
    });
}

// ========== 授权中心功能 ==========

// 加载授权中心页面
async function loadLicensePage() {
    if (!currentUser) {
        alert('请先登录');
        showPage('login');
        return;
    }
    
    await loadLicenseStats();
}

// 加载授权统计
async function loadLicenseStats() {
    try {
        const result = await apiRequest(`/license/stats?userId=${currentUser.id}`);
        
        if (result.code === 0) {
            const { maxAttempts, usedAttempts, remainingAttempts, canSubmit, records } = result.data;
            
            // 更新统计显示
            document.getElementById('licenseMaxAttempts').textContent = maxAttempts === -1 ? '无限' : maxAttempts;
            document.getElementById('licenseUsedAttempts').textContent = usedAttempts;
            document.getElementById('licenseRemainingAttempts').textContent = remainingAttempts === -1 ? '无限' : remainingAttempts;
            
            // 更新输入框状态
            const input = document.getElementById('licenseInput');
            const submitBtn = document.getElementById('licenseSubmitBtn');
            
            if (!canSubmit) {
                input.disabled = true;
                input.placeholder = '授权次数已用尽，请联系管理员';
                submitBtn.disabled = true;
                submitBtn.textContent = '次数已用尽';
                submitBtn.style.background = '#999';
                submitBtn.style.cursor = 'not-allowed';
            } else {
                input.disabled = false;
                input.placeholder = '请输入三段式数字串（例如：123-456-789）';
                submitBtn.disabled = false;
                submitBtn.textContent = '生成授权码';
                submitBtn.style.background = '';
                submitBtn.style.cursor = 'pointer';
            }
            
            // 显示授权记录
            displayLicenseRecords(records);
        }
    } catch (error) {
        console.error('加载授权统计失败:', error);
    }
}

// 显示授权记录
function displayLicenseRecords(records) {
    const container = document.getElementById('licenseRecordsList');
    
    if (records.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:#999;padding:2rem;">暂无记录</p>';
        return;
    }
    
    container.innerHTML = `
        <table style="width:100%;border-collapse:collapse;">
            <thead>
                <tr style="border-bottom:2px solid #ddd;">
                    <th style="padding:1rem;text-align:left;">序号</th>
                    <th style="padding:1rem;text-align:left;">输入码</th>
                    <th style="padding:1rem;text-align:left;">授权码</th>
                    <th style="padding:1rem;text-align:left;">生成时间</th>
                </tr>
            </thead>
            <tbody>
                ${records.map((record, index) => `
                    <tr style="border-bottom:1px solid #eee;">
                        <td style="padding:1rem;">${index + 1}</td>
                        <td style="padding:1rem;font-family:monospace;">${escapeHtml(record.inputCode)}</td>
                        <td style="padding:1rem;font-family:monospace;color:#0284c7;font-weight:bold;">${escapeHtml(record.generatedCode)}</td>
                        <td style="padding:1rem;color:#666;">${formatDate(record.createTime)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// 提交授权码
async function submitLicenseCode() {
    const input = document.getElementById('licenseInput');
    const inputCode = input.value.trim();
    
    if (!inputCode) {
        alert('请输入三段式数字串');
        return;
    }
    
    // 验证格式
    const pattern = /^(\d+)-(\d+)-(\d+)$/;
    if (!pattern.test(inputCode)) {
        alert('输入格式错误！\n\n请使用三段式数字串格式，例如：123-456-789\n每段可以是任意位数的数字');
        return;
    }
    
    try {
        const result = await apiRequest('/license/submit', {
            method: 'POST',
            body: JSON.stringify({
                userId: currentUser.id,
                inputCode: inputCode
            })
        });
        
        if (result.code === 0) {
            // 显示生成的授权码
            document.getElementById('generatedCode').textContent = result.data.generatedCode;
            document.getElementById('licenseResult').style.display = 'block';
            
            // 清空输入框
            input.value = '';
            
            // 刷新统计
            await loadLicenseStats();
            
            // 不弹窗，只显示在页面上
            // alert(`✅ 授权码生成成功！\n\n授权码：${result.data.generatedCode}\n剩余次数：${result.data.remainingAttempts === -1 ? '无限' : result.data.remainingAttempts}`);
        } else {
            // 只在次数用尽或其他错误时弹窗警告
            alert(result.message || '生成失败');
        }
    } catch (error) {
        console.error('提交授权码失败:', error);
        alert('提交失败，请重试');
    }
}

// 复制授权码
function copyLicenseCode() {
    const code = document.getElementById('generatedCode').textContent;
    
    navigator.clipboard.writeText(code).then(() => {
        alert('✅ 授权码已复制到剪贴板！');
    }).catch(() => {
        alert('复制失败，请手动复制');
    });
}

// 刷新授权中心
function refreshLicense() {
    const icon = document.getElementById('licenseRefreshIcon');
    icon.classList.add('spinning');
    
    loadLicenseStats().then(() => {
        setTimeout(() => {
            icon.classList.remove('spinning');
        }, 600);
    });
}

// 刷新论坛
function refreshForum() {
    const icon = document.getElementById('forumRefreshIcon');
    icon.classList.add('spinning');
    setTimeout(() => {
        icon.classList.remove('spinning');
    }, 600);
}

// ========== 管理员授权管理 ==========

// 加载授权管理（管理员）
async function loadAdminLicense() {
    const result = await apiRequest('/license/all-records');
    
    if (result.code === 0) {
        displayAdminLicense(result.data);
    }
}

// 显示授权管理（管理员）
function displayAdminLicense(records) {
    const container = document.getElementById('adminContent');
    
    // 按时间倒序排列
    records.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
    
    container.innerHTML = `
        <h3>授权管理</h3>
        <div style="display:flex;gap:1rem;margin-bottom:1rem;flex-wrap:wrap;align-items:center;">
            <p style="color:#666;margin:0;">共 ${records.length} 条授权记录</p>
            <div style="flex:1;min-width:200px;">
                <input type="text" id="adminLicenseSearch" placeholder="🔍 搜索用户名、授权码..." 
                       onkeyup="searchAdminLicense()" 
                       style="width:100%;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
            </div>
        </div>
        
        <div style="background:white;padding:1.5rem;border-radius:12px;border:2px solid #ddd;">
            ${records.length > 0 ? `
                <div style="max-height:500px;overflow-y:auto;border:1px solid #eee;border-radius:8px;">
                <table id="adminLicenseTable" style="width:100%;border-collapse:collapse;">
                    <thead style="position:sticky;top:0;background:white;z-index:1;">
                        <tr style="border-bottom:2px solid #ddd;">
                            <th style="padding:1rem;text-align:left;">用户</th>
                            <th style="padding:1rem;text-align:left;">等级</th>
                            <th style="padding:1rem;text-align:left;">输入码</th>
                            <th style="padding:1rem;text-align:left;">授权码</th>
                            <th style="padding:1rem;text-align:left;">生成时间</th>
                            <th style="padding:1rem;text-align:center;">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${records.map(record => `
                            <tr style="border-bottom:1px solid #eee;" data-search="${(record.userName + ' ' + record.inputCode + ' ' + record.generatedCode).toLowerCase()}">
                                <td style="padding:1rem;">
                                    <strong>${escapeHtml(record.userName)}</strong>
                                    <div style="font-size:0.85rem;color:#666;">ID: ${record.userId}</div>
                                </td>
                                <td style="padding:1rem;">
                                    <span style="padding:0.3rem 0.8rem;background:#e3f2fd;color:#1976d2;border-radius:12px;font-size:0.85rem;">
                                        ${getLevelText(record.userLevel)}
                                    </span>
                                </td>
                                <td style="padding:1rem;font-family:monospace;color:#666;">
                                    ${escapeHtml(record.inputCode)}
                                </td>
                                <td style="padding:1rem;font-family:monospace;color:#0284c7;font-weight:bold;">
                                    ${escapeHtml(record.generatedCode)}
                                </td>
                                <td style="padding:1rem;color:#666;font-size:0.9rem;">
                                    ${formatDate(record.createTime)}
                                </td>
                                <td style="padding:1rem;text-align:center;">
                                    <button onclick="editLicenseRecord(${record.id}, '${escapeHtml(record.inputCode)}')" class="btn btn-primary" style="padding:0.5rem 1rem;font-size:0.9rem;margin-right:0.5rem;">
                                        ✏️ 编辑
                                    </button>
                                    <button onclick="deleteLicenseRecord(${record.id})" class="btn btn-danger" style="padding:0.5rem 1rem;font-size:0.9rem;">
                                        🗑️ 删除
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                </div>
            ` : '<p style="text-align:center;color:#999;padding:2rem;">暂无授权记录</p>'}
        </div>
    `;
}

// 编辑授权记录（管理员）
async function editLicenseRecord(recordId, currentInputCode) {
    const newInputCode = prompt('请输入新的输入码（三段式数字串，例如：123-456-789）：', currentInputCode);
    
    if (!newInputCode || newInputCode === currentInputCode) {
        return;
    }
    
    // 验证格式
    const pattern = /^(\d+)-(\d+)-(\d+)$/;
    if (!pattern.test(newInputCode.trim())) {
        alert('输入格式错误！请使用三段式数字串格式，例如：123-456-789');
        return;
    }
    
    const result = await apiRequest(`/license/record/${recordId}`, {
        method: 'PUT',
        body: JSON.stringify({
            inputCode: newInputCode.trim()
        })
    });
    
    if (result.code === 0) {
        alert(`✅ 更新成功！\n\n新授权码：${result.data.generatedCode}`);
        loadAdminLicense();
    } else {
        alert(result.message || '更新失败');
    }
}

// 删除授权记录（管理员）
async function deleteLicenseRecord(recordId) {
    if (!confirm('确定要删除这条授权记录吗？\n\n删除后用户的授权次数将会增加。')) {
        return;
    }
    
    const result = await apiRequest(`/license/record/${recordId}`, {
        method: 'DELETE'
    });
    
    if (result.code === 0) {
        alert('删除成功！');
        loadAdminLicense();
    } else {
        alert(result.message || '删除失败');
    }
}

// ========== 管理员预约管理 ==========

// 加载预约管理
async function loadAdminBooking() {
    const result = await apiRequest('/booking/all-bookings');
    const rechargesResult = await apiRequest('/booking/all-recharges');
    
    if (result.code === 0) {
        displayAdminBooking(result.data, rechargesResult.code === 0 ? rechargesResult.data : []);
    }
}

// 显示预约管理
function displayAdminBooking(bookings, recharges) {
    const container = document.getElementById('adminContent');
    
    // 按日期倒序排列
    bookings.sort((a, b) => new Date(b.date) - new Date(a.date));
    recharges.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
    
    const statusMap = {
        'pending': { text: '待确认', color: '#f59e0b' },
        'confirmed': { text: '已确认', color: '#3b82f6' },
        'completed': { text: '已完成', color: '#10b981' },
        'cancelled': { text: '已取消', color: '#ef4444' }
    };
    
    container.innerHTML = `
        <h3>预约管理</h3>
        
        <!-- 充值规则设置 -->
        <div style="background:white;padding:1.5rem;border-radius:12px;border:2px solid var(--primary);margin-bottom:2rem;overflow-x:auto;">
            <h4 style="margin:0 0 1rem 0;">💰 充值规则设置</h4>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:1rem;margin-bottom:1rem;">
                <div style="min-width:0;">
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">第一次购买</label>
                    <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;">
                        <input type="number" id="firstDuration" value="60" min="1" placeholder="时长" style="width:70px;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
                        <span>分钟 /</span>
                        <input type="number" id="firstAmount" value="20" min="1" placeholder="金额" style="width:70px;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
                        <span>元</span>
                    </div>
                </div>
                <div style="min-width:0;">
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">第二次购买</label>
                    <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;">
                        <input type="number" id="secondDuration" value="30" min="1" placeholder="时长" style="width:70px;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
                        <span>分钟 /</span>
                        <input type="number" id="secondAmount" value="20" min="1" placeholder="金额" style="width:70px;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
                        <span>元</span>
                    </div>
                </div>
                <div style="min-width:0;">
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">之后每次</label>
                    <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;">
                        <input type="number" id="laterDuration" value="30" min="1" placeholder="时长" style="width:70px;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
                        <span>分钟 /</span>
                        <input type="number" id="laterAmount" value="20" min="1" placeholder="金额" style="width:70px;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
                        <span>元</span>
                    </div>
                </div>
            </div>
            <button onclick="saveRechargeRules()" class="btn btn-primary" style="width:100%;">保存规则</button>
        </div>
        
        <!-- 充值审核 -->
        <div style="background:white;padding:1.5rem;border-radius:12px;border:2px solid #f59e0b;margin-bottom:2rem;overflow-x:auto;">
            <h4 style="margin:0 0 1rem 0;">💳 充值审核（${recharges.filter(r => r.status === 'pending').length} 条待审核）</h4>
            ${recharges.length > 0 ? `
                <div style="overflow-x:auto;">
                <table style="width:100%;border-collapse:collapse;min-width:600px;">
                    <thead>
                        <tr style="border-bottom:2px solid #ddd;">
                            <th style="padding:0.8rem;text-align:left;">用户</th>
                            <th style="padding:0.8rem;text-align:left;">充值时长</th>
                            <th style="padding:0.8rem;text-align:left;">支付金额</th>
                            <th style="padding:0.8rem;text-align:left;">申请时间</th>
                            <th style="padding:0.8rem;text-align:left;">状态</th>
                            <th style="padding:0.8rem;text-align:center;">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${recharges.map(recharge => `
                            <tr style="border-bottom:1px solid #eee;">
                                <td style="padding:0.8rem;">
                                    <strong>${escapeHtml(recharge.userName)}</strong>
                                    <div style="font-size:0.85rem;color:#666;">ID: ${recharge.userId}</div>
                                </td>
                                <td style="padding:0.8rem;">${recharge.duration} 分钟</td>
                                <td style="padding:0.8rem;">¥${recharge.amount}</td>
                                <td style="padding:0.8rem;font-size:0.9rem;">${formatDate(recharge.createTime)}</td>
                                <td style="padding:0.8rem;">
                                    <span style="padding:0.3rem 0.8rem;background:${recharge.status === 'pending' ? '#f59e0b' : recharge.status === 'approved' ? '#10b981' : '#ef4444'};color:white;border-radius:12px;font-size:0.85rem;white-space:nowrap;">
                                        ${recharge.status === 'pending' ? '待审核' : recharge.status === 'approved' ? '已通过' : '已拒绝'}
                                    </span>
                                </td>
                                <td style="padding:0.8rem;text-align:center;white-space:nowrap;">
                                    ${recharge.status === 'pending' ? `
                                        <button onclick="approveRecharge(${recharge.id})" class="btn btn-primary" style="padding:0.4rem 0.8rem;font-size:0.85rem;margin-right:0.3rem;">
                                            ✅ 通过
                                        </button>
                                        <button onclick="rejectRecharge(${recharge.id})" class="btn btn-danger" style="padding:0.4rem 0.8rem;font-size:0.85rem;">
                                            ❌ 拒绝
                                        </button>
                                    ` : '-'}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                </div>
            ` : '<p style="text-align:center;color:#999;padding:2rem;">暂无充值记录</p>'}
        </div>
        
        <!-- 排班设置 -->
        <div style="background:white;padding:1.5rem;border-radius:12px;border:2px solid var(--primary);margin-bottom:2rem;">
            <h4 style="margin:0 0 1rem 0;">📅 设置排班</h4>
            <div style="margin-bottom:1rem;">
                <label style="display:block;margin-bottom:0.5rem;font-weight:600;">日期滑块</label>
                <div style="position:relative;">
                    <button onclick="scrollAdminDates('left')" style="position:absolute;left:0;top:50%;transform:translateY(-50%);z-index:10;background:white;border:2px solid #ddd;border-radius:50%;width:40px;height:40px;cursor:pointer;">
                        ◀
                    </button>
                    <div id="adminDateSlider" style="overflow-x:auto;white-space:nowrap;padding:0.5rem 50px;scroll-behavior:smooth;">
                        <div id="adminDatesList" style="display:inline-flex;gap:1rem;">
                            <!-- 日期将动态加载 -->
                        </div>
                    </div>
                    <button onclick="scrollAdminDates('right')" style="position:absolute;right:0;top:50%;transform:translateY(-50%);z-index:10;background:white;border:2px solid #ddd;border-radius:50%;width:40px;height:40px;cursor:pointer;">
                        ▶
                    </button>
                </div>
            </div>
            <div id="adminScheduleSlots" style="display:none;margin-top:1rem;">
                <label style="display:block;margin-bottom:0.5rem;font-weight:600;">可授课时间段</label>
                <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.5rem;margin-bottom:1rem;">
                    <label style="display:flex;align-items:center;gap:0.5rem;padding:0.5rem;border:2px solid #ddd;border-radius:8px;cursor:pointer;">
                        <input type="checkbox" value="20:00-20:30" class="schedule-slot">
                        <span>20:00-20:30</span>
                    </label>
                    <label style="display:flex;align-items:center;gap:0.5rem;padding:0.5rem;border:2px solid #ddd;border-radius:8px;cursor:pointer;">
                        <input type="checkbox" value="20:30-21:00" class="schedule-slot">
                        <span>20:30-21:00</span>
                    </label>
                    <label style="display:flex;align-items:center;gap:0.5rem;padding:0.5rem;border:2px solid #ddd;border-radius:8px;cursor:pointer;">
                        <input type="checkbox" value="21:00-21:30" class="schedule-slot">
                        <span>21:00-21:30</span>
                    </label>
                    <label style="display:flex;align-items:center;gap:0.5rem;padding:0.5rem;border:2px solid #ddd;border-radius:8px;cursor:pointer;">
                        <input type="checkbox" value="21:30-22:00" class="schedule-slot">
                        <span>21:30-22:00</span>
                    </label>
                </div>
                <button onclick="saveSchedule()" class="btn btn-primary" style="width:100%;">保存排班</button>
            </div>
        </div>
        
        <!-- 预约列表 -->
        <div style="background:white;padding:1.5rem;border-radius:12px;border:2px solid #ddd;">
            <div style="display:flex;gap:1rem;margin-bottom:1rem;flex-wrap:wrap;align-items:center;">
                <h4 style="margin:0;">📋 预约列表（${bookings.length} 条）</h4>
                <div style="flex:1;min-width:200px;">
                    <input type="text" id="adminBookingSearch" placeholder="🔍 搜索用户名、日期..." 
                           onkeyup="searchAdminBookings()" 
                           style="width:100%;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
                </div>
            </div>
            ${bookings.length > 0 ? `
                <div style="max-height:400px;overflow-y:auto;border:1px solid #eee;border-radius:8px;">
                <table id="adminBookingsTable" style="width:100%;border-collapse:collapse;">
                    <thead style="position:sticky;top:0;background:white;z-index:1;">
                        <tr style="border-bottom:2px solid #ddd;">
                            <th style="padding:1rem;text-align:left;">用户</th>
                            <th style="padding:1rem;text-align:left;">日期</th>
                            <th style="padding:1rem;text-align:left;">时间段</th>
                            <th style="padding:1rem;text-align:left;">预约时长</th>
                            <th style="padding:1rem;text-align:left;">实际时长</th>
                            <th style="padding:1rem;text-align:left;">状态</th>
                            <th style="padding:1rem;text-align:center;">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${bookings.map(booking => {
                            const status = statusMap[booking.status];
                            return `
                                <tr style="border-bottom:1px solid #eee;" data-search="${(booking.userName + ' ' + booking.date).toLowerCase()}">
                                    <td style="padding:1rem;">
                                        <strong>${escapeHtml(booking.userName)}</strong>
                                        <div style="font-size:0.85rem;color:#666;">ID: ${booking.userId}</div>
                                    </td>
                                    <td style="padding:1rem;">${booking.date}</td>
                                    <td style="padding:1rem;font-size:0.9rem;">${booking.slots.join('<br>')}</td>
                                    <td style="padding:1rem;">${booking.duration} 分钟</td>
                                    <td style="padding:1rem;">${booking.actualDuration > 0 ? booking.actualDuration + ' 分钟' : '-'}</td>
                                    <td style="padding:1rem;">
                                        <span style="padding:0.3rem 0.8rem;background:${status.color};color:white;border-radius:12px;font-size:0.85rem;">
                                            ${status.text}
                                        </span>
                                    </td>
                                    <td style="padding:1rem;text-align:center;">
                                        ${booking.status === 'pending' ? `
                                            <div style="display:flex;gap:0.5rem;align-items:center;justify-content:center;">
                                                <input type="number" id="duration-${booking.id}" value="30" min="1" step="5" 
                                                       style="width:80px;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
                                                <button onclick="confirmBookingAdmin(${booking.id})" class="btn btn-primary" style="padding:0.5rem 1rem;font-size:0.9rem;">
                                                    ✅ 确认
                                                </button>
                                            </div>
                                        ` : booking.status === 'completed' ? `
                                            <span style="color:#10b981;">已完成</span>
                                        ` : '-'}
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
                </div>
            ` : '<p style="text-align:center;color:#999;padding:2rem;">暂无预约记录</p>'}
        </div>
    `;
    
    // 加载管理员日期列表
    loadAdminDates();
    // 加载当前规则
    loadCurrentRechargeRules();
}

// 保存排班
let selectedAdminDate = null;

async function loadAdminDates() {
    const container = document.getElementById('adminDatesList');
    const dates = [];
    const today = new Date();
    
    // 获取未来14天的工作日
    for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const dayOfWeek = date.getDay();
        
        if (dayOfWeek !== 0 && dayOfWeek !== 6) {
            dates.push(date);
            if (dates.length >= 14) break;
        }
    }
    
    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
    
    container.innerHTML = dates.map(date => {
        const dateStr = date.toISOString().split('T')[0];
        const dayName = weekDays[date.getDay()];
        const month = date.getMonth() + 1;
        const day = date.getDate();
        
        return `
            <div class="date-card" onclick="selectAdminDate('${dateStr}')" id="admin-date-${dateStr}">
                <div style="font-size:0.85rem;color:#666;">周${dayName}</div>
                <div style="font-size:1.3rem;font-weight:bold;margin:0.3rem 0;">${day}</div>
                <div style="font-size:0.85rem;color:#666;">${month}月</div>
            </div>
        `;
    }).join('');
}

function scrollAdminDates(direction) {
    const slider = document.getElementById('adminDateSlider');
    const scrollAmount = 300;
    
    if (direction === 'left') {
        slider.scrollLeft -= scrollAmount;
    } else {
        slider.scrollLeft += scrollAmount;
    }
}

function selectAdminDate(dateStr) {
    selectedAdminDate = dateStr;
    
    document.querySelectorAll('#adminDatesList .date-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.getElementById(`admin-date-${dateStr}`).classList.add('selected');
    
    document.getElementById('adminScheduleSlots').style.display = 'block';
}

async function saveSchedule() {
    if (!selectedAdminDate) {
        alert('请先选择日期');
        return;
    }
    
    const checkboxes = document.querySelectorAll('.schedule-slot');
    const slots = {};
    
    checkboxes.forEach(cb => {
        slots[cb.value] = cb.checked;
    });
    
    try {
        const result = await apiRequest('/booking/set-schedule', {
            method: 'POST',
            body: JSON.stringify({
                date: selectedAdminDate,
                slots: slots
            })
        });
        
        if (result.code === 0) {
            alert('排班设置成功！');
            selectedAdminDate = null;
            document.getElementById('adminScheduleSlots').style.display = 'none';
            checkboxes.forEach(cb => cb.checked = false);
            loadAdminDates();
        } else {
            alert(result.message || '设置失败');
        }
    } catch (error) {
        console.error('保存排班失败:', error);
        alert('保存失败，请重试');
    }
}

// 加载当前充值规则
async function loadCurrentRechargeRules() {
    try {
        const result = await apiRequest('/booking/recharge-rules');
        
        if (result.code === 0) {
            const rules = result.data;
            document.getElementById('firstDuration').value = rules.firstDuration;
            document.getElementById('firstAmount').value = rules.firstAmount;
            document.getElementById('secondDuration').value = rules.secondDuration;
            document.getElementById('secondAmount').value = rules.secondAmount;
            document.getElementById('laterDuration').value = rules.laterDuration;
            document.getElementById('laterAmount').value = rules.laterAmount;
        }
    } catch (error) {
        console.error('加载充值规则失败:', error);
    }
}

// 保存充值规则
async function saveRechargeRules() {
    const rules = {
        firstDuration: parseInt(document.getElementById('firstDuration').value),
        firstAmount: parseFloat(document.getElementById('firstAmount').value),
        secondDuration: parseInt(document.getElementById('secondDuration').value),
        secondAmount: parseFloat(document.getElementById('secondAmount').value),
        laterDuration: parseInt(document.getElementById('laterDuration').value),
        laterAmount: parseFloat(document.getElementById('laterAmount').value)
    };
    
    if (Object.values(rules).some(v => isNaN(v) || v < 1)) {
        alert('请输入有效的数值');
        return;
    }
    
    try {
        const result = await apiRequest('/booking/set-recharge-rules', {
            method: 'POST',
            body: JSON.stringify(rules)
        });
        
        if (result.code === 0) {
            alert('充值规则保存成功！');
        } else {
            alert(result.message || '保存失败');
        }
    } catch (error) {
        console.error('保存充值规则失败:', error);
        alert('保存失败，请重试');
    }
}

// 审核充值
async function approveRecharge(rechargeId) {
    if (!confirm('确认通过此充值申请？')) return;
    
    try {
        const result = await apiRequest('/booking/approve-recharge', {
            method: 'POST',
            body: JSON.stringify({
                rechargeId: rechargeId,
                status: 'approved'
            })
        });
        
        if (result.code === 0) {
            showToast('充值已通过！', 'success');
            loadAdminBooking();
        } else {
            showToast(result.message || '操作失败', 'error');
        }
    } catch (error) {
        console.error('审核充值失败:', error);
        showToast('操作失败，请重试', 'error');
    }
}

async function rejectRecharge(rechargeId) {
    if (!confirm('确认拒绝此充值申请？')) return;
    
    try {
        const result = await apiRequest('/booking/approve-recharge', {
            method: 'POST',
            body: JSON.stringify({
                rechargeId: rechargeId,
                status: 'rejected'
            })
        });
        
        if (result.code === 0) {
            showToast('充值已拒绝', 'info');
            loadAdminBooking();
        } else {
            showToast(result.message || '操作失败', 'error');
        }
    } catch (error) {
        console.error('审核充值失败:', error);
        showToast('操作失败，请重试', 'error');
    }
}

// 确认预约（管理员）
async function confirmBookingAdmin(bookingId) {
    const durationInput = document.getElementById(`duration-${bookingId}`);
    const duration = parseInt(durationInput.value);
    
    if (isNaN(duration) || duration < 1) {
        showToast('请输入有效的时长', 'error');
        return;
    }
    
    if (!confirm(`确认授课时长为 ${duration} 分钟？`)) return;
    
    try {
        const result = await apiRequest('/booking/confirm', {
            method: 'POST',
            body: JSON.stringify({
                bookingId: bookingId,
                actualDuration: duration
            })
        });
        
        if (result.code === 0) {
            showToast(`预约已确认！已扣除 ${duration} 分钟`, 'success');
            loadAdminBooking();
        } else {
            showToast(result.message || '确认失败', 'error');
        }
    } catch (error) {
        console.error('确认预约失败:', error);
        showToast('确认失败，请重试', 'error');
    }
}


// ========== 社交媒体功能 ==========

let socialData = null;

async function loadSocialInfo() {
    try {
        const result = await apiRequest('/social/info');
        if (result.code === 0) {
            socialData = result.data;
            renderSocialLinks();
            // 应用保存的主题颜色
            if (result.data.themeColor) {
                applyTheme(result.data.themeColor);
            }
        }
    } catch (error) {
        console.error('加载社交媒体信息失败:', error);
    }
}

function renderSocialLinks() {
    const container = document.getElementById('socialLinks');
    if (!container || !socialData) return;
    
    const platforms = [
        { key: 'xiaohongshu', icon: '📕', name: '小红书' },
        { key: 'douyin', icon: '🎵', name: '抖音' },
        { key: 'weixin', icon: '📱', name: '视频号' },
        { key: 'bilibili', icon: '📺', name: 'B站' }
    ];
    
    const links = platforms
        .filter(p => socialData[p.key] && socialData[p.key].enabled)
        .map(p => {
            const data = socialData[p.key];
            return `
                <a href="${data.url}" target="_blank" class="social-link">
                    <div class="social-icon">${p.icon}</div>
                    <div class="social-info">
                        <div class="social-name">${p.name}</div>
                        <div class="social-stats">
                            <span>👥 ${formatNumber(data.fans)}</span>
                            <span>❤️ ${formatNumber(data.likes)}</span>
                        </div>
                    </div>
                </a>
            `;
        }).join('');
    
    container.innerHTML = links || '<p style="text-align:center;color:#999;">暂无社交媒体</p>';
}

function formatNumber(num) {
    if (num >= 10000) {
        return (num / 10000).toFixed(1) + 'w';
    }
    return num.toString();
}

function showSocialCard() {
    const card = document.getElementById('socialCard');
    if (card) {
        card.classList.add('show');
    }
}

function hideSocialCard() {
    const card = document.getElementById('socialCard');
    if (card) {
        card.classList.remove('show');
    }
}

async function loadAdminSocial() {
    const result = await apiRequest('/social/info');
    if (result.code === 0) {
        displayAdminSocial(result.data);
    }
}

function displayAdminSocial(data) {
    const container = document.getElementById('adminContent');
    const theme = data.themeColor || { primary: '#6366f1', secondary: '#8b5cf6', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' };
    
    container.innerHTML = `
        <h3>社交媒体管理</h3>
        <p style="color:#666;margin-bottom:2rem;">配置你的社交媒体信息、Logo和主题颜色</p>
        
        <!-- 主题颜色设置 -->
        <div style="background:white;padding:1.5rem;border-radius:12px;border:2px solid var(--primary);margin-bottom:2rem;">
            <h4 style="margin:0 0 1rem 0;">🎨 主题颜色设置</h4>
            <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:1.5rem;">
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">主色调</label>
                    <div style="display:flex;align-items:center;gap:0.5rem;">
                        <input type="color" id="themePrimary" value="${theme.primary}" style="width:50px;height:40px;border:none;cursor:pointer;">
                        <input type="text" id="themePrimaryText" value="${theme.primary}" style="flex:1;padding:0.5rem;border:2px solid #ddd;border-radius:8px;" onchange="document.getElementById('themePrimary').value=this.value">
                    </div>
                </div>
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">辅助色</label>
                    <div style="display:flex;align-items:center;gap:0.5rem;">
                        <input type="color" id="themeSecondary" value="${theme.secondary}" style="width:50px;height:40px;border:none;cursor:pointer;">
                        <input type="text" id="themeSecondaryText" value="${theme.secondary}" style="flex:1;padding:0.5rem;border:2px solid #ddd;border-radius:8px;" onchange="document.getElementById('themeSecondary').value=this.value">
                    </div>
                </div>
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">预设背景</label>
                    <select id="themeBackground" style="width:100%;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
                        <option value="linear-gradient(135deg, #667eea 0%, #764ba2 100%)" ${theme.background.includes('667eea') ? 'selected' : ''}>紫色渐变</option>
                        <option value="linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)" ${theme.background.includes('1e3c72') ? 'selected' : ''}>深蓝渐变</option>
                        <option value="linear-gradient(135deg, #11998e 0%, #38ef7d 100%)" ${theme.background.includes('11998e') ? 'selected' : ''}>绿色渐变</option>
                        <option value="linear-gradient(135deg, #ee0979 0%, #ff6a00 100%)" ${theme.background.includes('ee0979') ? 'selected' : ''}>橙红渐变</option>
                        <option value="linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%)" ${theme.background.includes('2c3e50') ? 'selected' : ''}>青灰渐变</option>
                        <option value="linear-gradient(135deg, #834d9b 0%, #d04ed6 100%)" ${theme.background.includes('834d9b') ? 'selected' : ''}>粉紫渐变</option>
                    </select>
                </div>
            </div>
            <div style="margin-top:1rem;display:flex;gap:1rem;align-items:center;">
                <button onclick="previewTheme()" class="btn btn-secondary">👁️ 预览效果</button>
                <button onclick="saveThemeColor()" class="btn btn-primary">💾 保存主题</button>
                <button onclick="resetTheme()" class="btn btn-secondary">🔄 恢复默认</button>
            </div>
        </div>
        
        <!-- Logo设置 -->
        <div style="background:white;padding:1.5rem;border-radius:12px;border:2px solid var(--primary);margin-bottom:2rem;">
            <h4 style="margin:0 0 1rem 0;">🖼️ Logo设置</h4>
            <div style="display:grid;gap:1rem;">
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">方式1：上传图片</label>
                    <input type="file" id="logoFile" accept="image/*" onchange="handleLogoUpload(this)" style="padding:0.8rem;border:2px solid #ddd;border-radius:8px;width:100%;">
                    <p style="font-size:0.85rem;color:#666;margin-top:0.5rem;">💡 图片会转换为 Base64 格式保存，推荐 60x60px</p>
                </div>
                <div style="text-align:center;color:#999;">或</div>
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">方式2：使用图片链接</label>
                    <input type="url" id="logoUrl" value="${data.logoUrl || ''}" placeholder="https://example.com/logo.png" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
                    <button onclick="saveLogoUrl()" class="btn btn-primary" style="margin-top:0.5rem;">保存链接</button>
                </div>
                ${data.logoUrl ? `
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">当前Logo预览</label>
                    <img src="${data.logoUrl}" alt="Logo预览" style="width:60px;height:60px;border-radius:8px;border:2px solid #ddd;" onerror="this.style.display='none';this.nextElementSibling.style.display='block';">
                    <p style="display:none;color:#f44336;font-size:0.9rem;">图片加载失败，请检查链接是否正确</p>
                </div>
                ` : ''}
            </div>
        </div>
        
        <!-- 社交媒体设置 -->
        <h4 style="margin:0 0 1rem 0;">📱 社交媒体设置</h4>
        <div style="display:grid;gap:2rem;">
            ${renderSocialForm('xiaohongshu', '📕 小红书', data.xiaohongshu)}
            ${renderSocialForm('douyin', '🎵 抖音', data.douyin)}
            ${renderSocialForm('weixin', '📱 视频号', data.weixin)}
            ${renderSocialForm('bilibili', '📺 B站', data.bilibili)}
        </div>
        
        <button onclick="saveSocialInfo()" class="btn btn-primary" style="margin-top:2rem;">保存社交媒体设置</button>
    `;
    
    // 同步颜色选择器和文本框
    document.getElementById('themePrimary').onchange = function() {
        document.getElementById('themePrimaryText').value = this.value;
    };
    document.getElementById('themeSecondary').onchange = function() {
        document.getElementById('themeSecondaryText').value = this.value;
    };
}

function renderSocialForm(key, title, data) {
    return `
        <div style="background:white;padding:1.5rem;border-radius:12px;border:2px solid ${data.enabled ? 'var(--primary)' : '#ddd'};">
            <h4 style="margin:0 0 1rem 0;">${title}</h4>
            <div style="display:grid;gap:1rem;">
                <label style="display:flex;align-items:center;gap:0.5rem;">
                    <input type="checkbox" id="${key}_enabled" ${data.enabled ? 'checked' : ''}>
                    <span>启用显示</span>
                </label>
                <div>
                    <label style="display:block;margin-bottom:0.5rem;font-weight:600;">主页链接</label>
                    <input type="url" id="${key}_url" value="${data.url || ''}" placeholder="https://..." style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                    <div>
                        <label style="display:block;margin-bottom:0.5rem;font-weight:600;">粉丝数</label>
                        <input type="number" id="${key}_fans" value="${data.fans || 0}" placeholder="0" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
                    </div>
                    <div>
                        <label style="display:block;margin-bottom:0.5rem;font-weight:600;">点赞数</label>
                        <input type="number" id="${key}_likes" value="${data.likes || 0}" placeholder="0" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
                    </div>
                </div>
            </div>
        </div>
    `;
}

async function saveSocialInfo() {
    const platforms = ['xiaohongshu', 'douyin', 'weixin', 'bilibili'];
    const data = {};
    
    platforms.forEach(key => {
        data[key] = {
            enabled: document.getElementById(`${key}_enabled`).checked,
            url: document.getElementById(`${key}_url`).value,
            fans: parseInt(document.getElementById(`${key}_fans`).value) || 0,
            likes: parseInt(document.getElementById(`${key}_likes`).value) || 0
        };
    });
    
    const result = await apiRequest('/social/update', {
        method: 'POST',
        body: JSON.stringify(data)
    });
    
    if (result.code === 0) {
        showToast('保存成功！', 'success');
        loadSocialInfo();
        loadAdminSocial();
    } else {
        showToast('保存失败', 'error');
    }
}

// ========== 主题颜色管理 ==========

function previewTheme() {
    const primary = document.getElementById('themePrimaryText').value;
    const secondary = document.getElementById('themeSecondaryText').value;
    const background = document.getElementById('themeBackground').value;
    
    applyTheme({ primary, secondary, background });
    showToast('预览中，刷新页面可恢复', 'info');
}

async function saveThemeColor() {
    const primary = document.getElementById('themePrimaryText').value;
    const secondary = document.getElementById('themeSecondaryText').value;
    const background = document.getElementById('themeBackground').value;
    
    const result = await apiRequest('/social/update-theme', {
        method: 'POST',
        body: JSON.stringify({ primary, secondary, background })
    });
    
    if (result.code === 0) {
        applyTheme({ primary, secondary, background });
        showToast('主题颜色已保存！', 'success');
    } else {
        showToast('保存失败', 'error');
    }
}

function resetTheme() {
    const defaultTheme = {
        primary: '#6366f1',
        secondary: '#8b5cf6',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    };
    
    document.getElementById('themePrimary').value = defaultTheme.primary;
    document.getElementById('themePrimaryText').value = defaultTheme.primary;
    document.getElementById('themeSecondary').value = defaultTheme.secondary;
    document.getElementById('themeSecondaryText').value = defaultTheme.secondary;
    document.getElementById('themeBackground').value = defaultTheme.background;
    
    applyTheme(defaultTheme);
    showToast('已恢复默认主题', 'info');
}

function applyTheme(theme) {
    document.documentElement.style.setProperty('--primary', theme.primary);
    document.documentElement.style.setProperty('--primary-dark', adjustColor(theme.primary, -20));
    document.documentElement.style.setProperty('--secondary', theme.secondary);
    document.body.style.background = theme.background;
    document.body.style.backgroundAttachment = 'fixed';
}

function adjustColor(color, amount) {
    const hex = color.replace('#', '');
    const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
    const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
    const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
    return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
}

// 页面加载时获取社交媒体信息
window.addEventListener('DOMContentLoaded', () => {
    loadSocialInfo();
});


// ========== Logo管理功能 ==========

async function loadLogo() {
    try {
        const result = await apiRequest('/social/info');
        if (result.code === 0 && result.data.logoUrl) {
            const logoImg = document.getElementById('logoImage');
            if (logoImg) {
                logoImg.src = result.data.logoUrl;
                logoImg.style.display = 'block';
            }
        }
    } catch (error) {
        console.error('加载Logo失败:', error);
    }
}

async function updateLogo(logoUrl) {
    const result = await apiRequest('/social/update-logo', {
        method: 'POST',
        body: JSON.stringify({ logoUrl })
    });
    
    if (result.code === 0) {
        loadLogo();
        return true;
    }
    return false;
}

// 页面加载时获取Logo
window.addEventListener('DOMContentLoaded', () => {
    loadLogo();
});


// 处理 Logo 上传（Base64）
async function handleLogoUpload(input) {
    const file = input.files[0];
    
    if (!file) return;
    
    // 检查文件类型
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
        alert('只支持 JPG、PNG、GIF、WebP 格式的图片');
        input.value = '';
        return;
    }
    
    // 读取文件并转换为 Base64
    const reader = new FileReader();
    reader.onload = async function(e) {
        const base64Data = e.target.result;
        
        // 保存 Base64 数据
        const success = await updateLogo(base64Data);
        
        if (success) {
            alert('Logo 上传成功！');
            loadAdminSocial();
        } else {
            alert('Logo 保存失败');
        }
        
        input.value = '';
    };
    
    reader.onerror = function() {
        alert('图片读取失败，请重试');
        input.value = '';
    };
    
    reader.readAsDataURL(file);
}

async function saveLogoUrl() {
    const logoUrl = document.getElementById('logoUrl').value.trim();
    
    if (!logoUrl) {
        alert('请输入 Logo 图片链接');
        return;
    }
    
    const success = await updateLogo(logoUrl);
    
    if (success) {
        alert('Logo 保存成功！');
        loadAdminSocial();
    } else {
        alert('Logo 保存失败');
    }
}


// ========== 我的收藏和点赞功能 ==========

// 加载个人中心时更新互动统计
async function loadProfileInteractions() {
    try {
        // 获取收藏数量
        const favoritesResult = await apiRequest(`/interactions/my-favorites?userId=${currentUser.id}`);
        if (favoritesResult.code === 0) {
            const count = favoritesResult.data.length;
            document.getElementById('myFavoritesCount').textContent = `${count} 个收藏`;
        }
        
        // 获取点赞数量
        const likesResult = await apiRequest(`/interactions/my-likes?userId=${currentUser.id}`);
        if (likesResult.code === 0) {
            const count = likesResult.data.length;
            document.getElementById('myLikesCount').textContent = `${count} 个点赞`;
        }
    } catch (error) {
        console.error('加载互动统计失败:', error);
    }
}

// 显示我的收藏页面
async function showMyFavorites() {
    const result = await apiRequest(`/interactions/my-favorites?userId=${currentUser.id}`);
    
    if (result.code === 0) {
        displayMyFavorites(result.data);
        showPage('myFavorites');
    } else {
        alert('加载失败');
    }
}

// 显示收藏列表
function displayMyFavorites(items) {
    const container = document.getElementById('myFavoritesList');
    
    if (items.length === 0) {
        container.innerHTML = '<p class="text-center" style="padding:2rem;color:#999;">还没有收藏任何内容</p>';
        return;
    }
    
    container.innerHTML = items.map(item => {
        if (item.type === 'code') {
            return `
                <div class="enhanced-code-card" onclick="viewEnhancedCode(${item.id})">
                    <div class="code-card-header">
                        <h3>${item.title}</h3>
                        <span class="badge badge-level">${getLevelText(item.requiredLevel)}</span>
                    </div>
                    <div class="code-card-purpose">
                        <strong>功能：</strong>${item.purpose || item.description || '暂无描述'}
                    </div>
                    ${item.tags && item.tags.length > 0 ? `
                        <div class="code-card-tags">
                            ${item.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                        </div>
                    ` : ''}
                    <div class="code-card-meta">
                        <span>⭐ 收藏于 ${formatDate(item.favoriteTime)}</span>
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="code-card" onclick="viewResource(${item.id})">
                    <h3>${item.title}</h3>
                    <p>${item.description || '暂无描述'}</p>
                    <div class="code-meta">
                        <span class="badge">${item.fileType.toUpperCase()}</span>
                        <span class="badge">${item.fileSize}</span>
                    </div>
                    <div class="code-card-meta">
                        <span>⭐ 收藏于 ${formatDate(item.favoriteTime)}</span>
                    </div>
                </div>
            `;
        }
    }).join('');
}

// 显示我的点赞页面
async function showMyLikes() {
    const result = await apiRequest(`/interactions/my-likes?userId=${currentUser.id}`);
    
    if (result.code === 0) {
        displayMyLikes(result.data);
        showPage('myLikes');
    } else {
        alert('加载失败');
    }
}

// 显示点赞列表
function displayMyLikes(items) {
    const container = document.getElementById('myLikesList');
    
    if (items.length === 0) {
        container.innerHTML = '<p class="text-center" style="padding:2rem;color:#999;">还没有点赞任何内容</p>';
        return;
    }
    
    container.innerHTML = items.map(item => {
        if (item.type === 'code') {
            return `
                <div class="enhanced-code-card" onclick="viewEnhancedCode(${item.id})">
                    <div class="code-card-header">
                        <h3>${item.title}</h3>
                        <span class="badge badge-level">${getLevelText(item.requiredLevel)}</span>
                    </div>
                    <div class="code-card-purpose">
                        <strong>功能：</strong>${item.purpose || item.description || '暂无描述'}
                    </div>
                    ${item.tags && item.tags.length > 0 ? `
                        <div class="code-card-tags">
                            ${item.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                        </div>
                    ` : ''}
                    <div class="code-card-meta">
                        <span>❤️ 点赞于 ${formatDate(item.likeTime)}</span>
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="code-card" onclick="viewResource(${item.id})">
                    <h3>${item.title}</h3>
                    <p>${item.description || '暂无描述'}</p>
                    <div class="code-meta">
                        <span class="badge">${item.fileType.toUpperCase()}</span>
                        <span class="badge">${item.fileSize}</span>
                    </div>
                    <div class="code-card-meta">
                        <span>❤️ 点赞于 ${formatDate(item.likeTime)}</span>
                    </div>
                </div>
            `;
        }
    }).join('');
}


// ========== 评论管理功能 ==========

// 加载所有评论（管理员）
async function loadAdminComments() {
    const result = await apiRequest('/interactions/all-comments');
    
    if (result.code === 0) {
        displayAdminComments(result.data);
    }
}

// 显示评论列表（管理员）
function displayAdminComments(comments) {
    const container = document.getElementById('adminContent');
    
    // 按时间倒序排列
    comments.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    container.innerHTML = `
        <h3>评论管理</h3>
        <div style="display:flex;gap:1rem;margin-bottom:1rem;flex-wrap:wrap;align-items:center;">
            <p style="color:#666;margin:0;">共 ${comments.length} 条评论</p>
            <div style="flex:1;min-width:200px;">
                <input type="text" id="adminCommentSearch" placeholder="🔍 搜索用户名、评论内容..." 
                       onkeyup="searchAdminComments()" 
                       style="width:100%;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
            </div>
        </div>
        
        <div style="background:white;padding:1.5rem;border-radius:12px;border:2px solid #ddd;">
            ${comments.length > 0 ? `
                <div style="max-height:500px;overflow-y:auto;border:1px solid #eee;border-radius:8px;">
                <table id="adminCommentsTable" style="width:100%;border-collapse:collapse;">
                    <thead style="position:sticky;top:0;background:white;z-index:1;">
                        <tr style="border-bottom:2px solid #ddd;">
                            <th style="padding:1rem;text-align:left;">用户</th>
                            <th style="padding:1rem;text-align:left;">评论内容</th>
                            <th style="padding:1rem;text-align:left;">类型</th>
                            <th style="padding:1rem;text-align:left;">时间</th>
                            <th style="padding:1rem;text-align:center;">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${comments.map(comment => `
                            <tr style="border-bottom:1px solid #eee;" data-search="${(comment.userName + ' ' + comment.content).toLowerCase()}">
                                <td style="padding:1rem;">
                                    <strong>${escapeHtml(comment.userName)}</strong>
                                    ${comment.anonymous ? '<span style="color:#999;font-size:0.85rem;">(匿名)</span>' : ''}
                                </td>
                                <td style="padding:1rem;max-width:300px;">
                                    ${comment.parentId ? '<span style="color:#5a9fd4;">↳ 回复：</span>' : ''}
                                    ${escapeHtml(comment.content)}
                                </td>
                                <td style="padding:1rem;">
                                    <span style="padding:0.3rem 0.8rem;background:#e3f2fd;color:#1976d2;border-radius:12px;font-size:0.85rem;">
                                        ${comment.itemType === 'code' ? '代码' : '资源'}
                                    </span>
                                </td>
                                <td style="padding:1rem;color:#666;font-size:0.9rem;">
                                    ${formatDate(comment.timestamp)}
                                </td>
                                <td style="padding:1rem;text-align:center;">
                                    <button onclick="adminDeleteComment(${comment.id})" class="btn btn-danger" style="padding:0.5rem 1rem;font-size:0.9rem;">
                                        🗑️ 删除
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                </div>
            ` : '<p style="text-align:center;color:#999;padding:2rem;">暂无评论</p>'}
        </div>
    `;
}

// 管理员删除评论
async function adminDeleteComment(commentId) {
    if (!confirm('确定要删除这条评论吗？此操作不可恢复！')) {
        return;
    }
    
    const result = await apiRequest(`/interactions/comment/${commentId}`, {
        method: 'DELETE',
        body: JSON.stringify({
            userId: currentUser.id,
            isAdmin: true
        })
    });
    
    if (result.code === 0) {
        alert('删除成功！');
        loadAdminComments();
    } else {
        alert(result.message || '删除失败');
    }
}


// 编辑代码
async function editCode(id) {
    const result = await apiRequest(`/codes/detail/${id}`);
    
    if (result.code === 0) {
        const code = result.data;
        
        // 显示表单
        const form = document.getElementById('addCodeForm');
        const btn = document.getElementById('toggleAddCodeBtn');
        form.style.display = 'block';
        btn.textContent = '✖️ 取消编辑';
        
        // 修改表单标题
        const formTitle = form.querySelector('h4');
        if (formTitle) {
            formTitle.textContent = '编辑代码';
            formTitle.setAttribute('data-edit-id', code.id);
        }
        
        // 填充数据
        document.getElementById('codeTitle').value = code.title;
        document.getElementById('codeDescription').value = code.description || '';
        document.getElementById('codePurpose').value = code.purpose || '';
        document.getElementById('codeContent').value = code.code;
        document.getElementById('codeLevel').value = code.requiredLevel;
        
        // 填充标签
        if (code.tags && code.tags.length > 0) {
            setTimeout(() => {
                const checkboxes = document.querySelectorAll('#tagSelector input[type="checkbox"]');
                const presetTags = [];
                const customTags = [];
                
                // 分离预设标签和自定义标签
                code.tags.forEach(tag => {
                    let isPreset = false;
                    checkboxes.forEach(cb => {
                        if (cb.value === tag) {
                            cb.checked = true;
                            presetTags.push(tag);
                            isPreset = true;
                        }
                    });
                    if (!isPreset) {
                        customTags.push(tag);
                    }
                });
                
                // 显示所有标签（包括自定义标签）
                displaySelectedTags([...presetTags, ...customTags]);
            }, 200);
        }
        
        // 滚动到表单
        form.scrollIntoView({ behavior: 'smooth' });
    }
}

// 查看代码（管理员）
async function viewCodeAdmin(id) {
    const result = await apiRequest(`/codes/detail/${id}`);
    
    if (result.code === 0) {
        const code = result.data;
        const codePreview = code.code.substring(0, 200) + (code.code.length > 200 ? '...' : '');
        
        alert(`代码详情：\n\n标题：${code.title}\n用途：${code.purpose || '无'}\n描述：${code.description || '无'}\n权限：${getLevelText(code.requiredLevel)}\n标签：${code.tags ? code.tags.join(', ') : '无'}\n代码行数：${code.code.split('\n').length}\n\n代码预览：\n${codePreview}`);
    }
}

// 修改 submitEnhancedCode 函数以支持编辑
async function submitEnhancedCodeOriginal() {
    const formTitle = document.querySelector('#addCodeForm h4');
    const editId = formTitle ? formTitle.getAttribute('data-edit-id') : null;
    
    const title = document.getElementById('codeTitle').value.trim();
    const description = document.getElementById('codeDescription').value.trim();
    const purpose = document.getElementById('codePurpose').value.trim();
    const code = document.getElementById('codeContent').value.trim();
    const requiredLevel = document.getElementById('codeLevel').value;
    const tags = getSelectedTags();
    
    if (!title) {
        alert('请输入代码标题');
        return;
    }
    
    if (!code) {
        alert('请输入代码内容或上传代码文件');
        return;
    }
    
    if (!purpose) {
        alert('请输入代码用途');
        return;
    }
    
    const codeData = {
        title,
        description,
        purpose,
        code,
        language: 'ImageJ',
        tags,
        category: '其他',
        requiredLevel
    };
    
    let result;
    if (editId) {
        // 编辑
        result = await apiRequest(`/codes/update/${editId}`, {
            method: 'PUT',
            body: JSON.stringify(codeData)
        });
    } else {
        // 添加
        result = await apiRequest('/codes/add', {
            method: 'POST',
            body: JSON.stringify(codeData)
        });
    }
    
    if (result.code === 0) {
        alert(editId ? '编辑成功！' : '添加成功！');
        toggleAddCodeForm();
        loadAdminCodes();
    } else {
        alert(editId ? '编辑失败' : '添加失败');
    }
}


// 全局变量存储所有代码和资源
let allCodes = [];
let allResources = [];

// 搜索代码
function searchCodes() {
    const searchInput = document.getElementById('codeSearchInput');
    if (!searchInput) return;
    
    const keyword = searchInput.value.trim().toLowerCase();
    
    if (!keyword) {
        // 显示所有代码
        displayEnhancedCodes(allCodes);
        return;
    }
    
    // 模糊搜索
    const filtered = allCodes.filter(code => {
        const title = (code.title || '').toLowerCase();
        const purpose = (code.purpose || '').toLowerCase();
        const description = (code.description || '').toLowerCase();
        const tags = (code.tags || []).join(' ').toLowerCase();
        
        return title.includes(keyword) || 
               purpose.includes(keyword) || 
               description.includes(keyword) || 
               tags.includes(keyword);
    });
    
    displayEnhancedCodes(filtered);
    
    // 显示搜索结果提示
    if (filtered.length === 0) {
        document.getElementById('codesList').innerHTML = `
            <div style="text-align:center;padding:3rem;color:#999;">
                <p style="font-size:3rem;margin:0;">🔍</p>
                <p style="font-size:1.2rem;margin:1rem 0 0 0;">未找到匹配的代码</p>
                <p style="font-size:0.9rem;margin:0.5rem 0 0 0;">尝试使用其他关键词</p>
            </div>
        `;
    }
}

// 搜索资源
function searchResources() {
    const searchInput = document.getElementById('resourceSearchInput');
    if (!searchInput) return;
    
    const keyword = searchInput.value.trim().toLowerCase();
    
    if (!keyword) {
        // 显示所有资源
        displayResources(allResources);
        return;
    }
    
    // 模糊搜索
    const filtered = allResources.filter(resource => {
        const title = (resource.title || '').toLowerCase();
        const description = (resource.description || '').toLowerCase();
        const category = (resource.category || '').toLowerCase();
        const tags = (resource.tags || []).join(' ').toLowerCase();
        
        return title.includes(keyword) || 
               description.includes(keyword) || 
               category.includes(keyword) || 
               tags.includes(keyword);
    });
    
    displayResources(filtered);
    
    // 显示搜索结果提示
    if (filtered.length === 0) {
        document.getElementById('resourcesList').innerHTML = `
            <div style="text-align:center;padding:3rem;color:#999;">
                <p style="font-size:3rem;margin:0;">🔍</p>
                <p style="font-size:1.2rem;margin:1rem 0 0 0;">未找到匹配的资源</p>
                <p style="font-size:0.9rem;margin:0.5rem 0 0 0;">尝试使用其他关键词</p>
            </div>
        `;
    }
}




// ========== 资源标签选择器 ==========

// 资源预设标签
const RESOURCE_PRESET_TAGS = [
    '教程', '入门', '进阶', '视频', '文档',
    '实验方法', '数据分析', '图像处理', '统计', '工具'
];

// 资源标签颜色
const RESOURCE_TAG_COLORS = {
    '教程': '#3b82f6',
    '入门': '#10b981',
    '进阶': '#f97316',
    '视频': '#ef4444',
    '文档': '#06b6d4',
    '实验方法': '#8b5cf6',
    '数据分析': '#ec4899',
    '图像处理': '#eab308',
    '统计': '#14b8a6',
    '工具': '#9333ea'
};

// 渲染资源标签选择器
function renderResourceTagSelector() {
    const container = document.getElementById('resourceTagSelector');
    if (!container) return;
    
    const html = `
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;">
            ${RESOURCE_PRESET_TAGS.map(tag => `
                <label style="display:inline-flex;align-items:center;gap:0.3rem;padding:0.5rem 1rem;border:2px solid ${RESOURCE_TAG_COLORS[tag] || '#999'};border-radius:20px;cursor:pointer;transition:all 0.3s;">
                    <input type="checkbox" value="${tag}" onchange="updateResourceSelectedTags()" style="margin:0;">
                    <span style="font-weight:600;color:${RESOURCE_TAG_COLORS[tag] || '#999'};">${tag}</span>
                </label>
            `).join('')}
        </div>
        <div style="display:flex;gap:0.5rem;align-items:center;">
            <input type="text" id="customResourceTag" placeholder="自定义标签" onkeypress="addCustomResourceTag(event)" style="flex:1;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
            <button onclick="addCustomResourceTagButton()" class="btn btn-primary" style="padding:0.8rem 1.5rem;">添加</button>
        </div>
        <p style="font-size:0.85rem;color:#666;margin:0.5rem 0 0 0;">💡 按回车或点击"添加"按钮添加自定义标签</p>
        <div id="resourceSelectedTagsDisplay" style="margin-top:1rem;"></div>
    `;
    
    container.innerHTML = html;
}

// 更新资源选中的标签
function updateResourceSelectedTags() {
    const checkboxes = document.querySelectorAll('#resourceTagSelector input[type="checkbox"]:checked');
    const tags = Array.from(checkboxes).map(cb => cb.value);
    displayResourceSelectedTags(tags);
}

// 添加自定义资源标签（回车）
function addCustomResourceTag(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        addCustomResourceTagButton();
    }
}

// 添加自定义资源标签（按钮）
function addCustomResourceTagButton() {
    const input = document.getElementById('customResourceTag');
    const tag = input.value.trim();
    
    if (tag) {
        const checkboxes = document.querySelectorAll('#resourceTagSelector input[type="checkbox"]');
        const tags = Array.from(checkboxes).filter(cb => cb.checked).map(cb => cb.value);
        
        // 检查是否已存在
        if (!tags.includes(tag)) {
            tags.push(tag);
            displayResourceSelectedTags(tags);
        }
        
        input.value = '';
    }
}

// 显示资源选中的标签
function displayResourceSelectedTags(tags) {
    const display = document.getElementById('resourceSelectedTagsDisplay');
    if (!display) return;
    
    if (tags.length === 0) {
        display.innerHTML = '<p style="color:#999;">未选择标签</p>';
        return;
    }
    
    display.innerHTML = `
        <p style="font-weight:600;margin-bottom:0.5rem;">已选择的标签：</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
            ${tags.map(tag => `
                <span style="display:inline-flex;align-items:center;gap:0.5rem;padding:0.4rem 1rem;background:${RESOURCE_TAG_COLORS[tag] || '#999'};color:white;border-radius:20px;font-weight:600;">
                    ${tag}
                    <button onclick="removeResourceTag('${tag}')" style="background:none;border:none;color:white;cursor:pointer;padding:0;font-size:1.2rem;line-height:1;">×</button>
                </span>
            `).join('')}
        </div>
    `;
}

// 删除资源标签
function removeResourceTag(tagToRemove) {
    // 取消勾选对应的复选框
    const checkboxes = document.querySelectorAll('#resourceTagSelector input[type="checkbox"]');
    checkboxes.forEach(cb => {
        if (cb.value === tagToRemove) {
            cb.checked = false;
        }
    });
    
    // 更新显示
    const tags = Array.from(checkboxes).filter(cb => cb.checked).map(cb => cb.value);
    displayResourceSelectedTags(tags);
}

// 获取资源选中的标签
function getResourceSelectedTags() {
    const checkboxes = document.querySelectorAll('#resourceTagSelector input[type="checkbox"]:checked');
    const tags = Array.from(checkboxes).map(cb => cb.value);
    
    // 添加自定义标签（从显示区域获取）
    const display = document.getElementById('resourceSelectedTagsDisplay');
    if (display) {
        const customTags = Array.from(display.querySelectorAll('span')).map(span => {
            const text = span.textContent.trim();
            return text.substring(0, text.length - 1); // 移除最后的 ×
        });
        
        // 合并并去重
        return [...new Set([...tags, ...customTags])];
    }
    
    return tags;
}


// ========== 论坛功能 ==========

// 转义HTML防止XSS
function escapeHtml(text) {
    if (!text) return '';
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 格式化日期
function formatDate(dateStr) {
    if (!dateStr) return '-';
    var date = new Date(dateStr);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// 显示选中的标签
function displaySelectedTags(tags) {
    var display = document.getElementById('selectedTagsDisplay');
    if (!display) return;
    if (!tags || tags.length === 0) {
        display.innerHTML = '<p style="color:#999;">未选择标签</p>';
        return;
    }
    var html = '<p style="font-weight:600;margin-bottom:0.5rem;">已选择的标签：</p><div style="display:flex;flex-wrap:wrap;gap:0.5rem;">';
    for (var i = 0; i < tags.length; i++) {
        html += '<span style="display:inline-flex;align-items:center;gap:0.5rem;padding:0.4rem 1rem;background:#6366f1;color:white;border-radius:20px;font-weight:600;">' + escapeHtml(tags[i]) + '</span>';
    }
    html += '</div>';
    display.innerHTML = html;
}

var currentPostId = null;
var currentSort = 'latest';
var uploadedImages = [];
var replyUploadedImages = [];
var FORUM_CATEGORIES = ['综合讨论', '技术交流', '问题求助', '经验分享', '资源推荐', '闲聊灌水'];
var FORUM_PRESET_TAGS = ['JavaScript', 'Python', 'Java', 'C++', 'HTML/CSS', '前端', '后端', '数据库', 'AI', '工具', '教程', '问答', '分享', '求助', '讨论'];

async function loadForumPage() {
    await loadForumPosts();
}

async function loadForumPosts(sort) {
    sort = sort || 'latest';
    currentSort = sort;
    var result = await apiRequest('/forum/posts?userId=' + currentUser.id + '&sort=' + sort);
    if (result.code === 0) {
        displayForumPosts(result.data);
    } else {
        alert('加载失败');
    }
}

function displayForumPosts(posts) {
    var container = document.getElementById('forumPostsList');
    if (!posts || posts.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:3rem;color:#999;"><div style="font-size:3rem;margin-bottom:1rem;">📝</div><p>还没有帖子，快来发布第一个吧！</p></div>';
        return;
    }
    var html = '';
    for (var i = 0; i < posts.length; i++) {
        var post = posts[i];
        var authorLevel = post.author ? post.author.level : 'normal';
        var authorName = post.author ? post.author.name : '未知用户';
        var authorAvatar = post.author && post.author.avatar ? post.author.avatar : '😀';
        var tagsHtml = '';
        if (post.tags && post.tags.length > 0) {
            tagsHtml = '<div class="forum-post-tags">';
            for (var j = 0; j < post.tags.length; j++) {
                tagsHtml += '<span class="forum-tag">' + escapeHtml(post.tags[j]) + '</span>';
            }
            tagsHtml += '</div>';
        }
        // 显示图片缩略图
        var imagesHtml = '';
        if (post.images && post.images.length > 0) {
            imagesHtml = '<div class="forum-post-images" style="display:flex;gap:8px;margin:0.8rem 0;flex-wrap:wrap;">';
            var showCount = Math.min(post.images.length, 3);
            for (var j = 0; j < showCount; j++) {
                imagesHtml += '<div style="width:80px;height:80px;border-radius:8px;overflow:hidden;flex-shrink:0;"><img src="' + post.images[j] + '" style="width:100%;height:100%;object-fit:cover;"></div>';
            }
            if (post.images.length > 3) {
                imagesHtml += '<div style="width:80px;height:80px;border-radius:8px;background:#f0f0f0;display:flex;align-items:center;justify-content:center;color:#666;font-size:14px;">+' + (post.images.length - 3) + '</div>';
            }
            imagesHtml += '</div>';
        }
        var pinnedBadge = post.pinned ? '<span style="background:#f59e0b;color:white;padding:0.2rem 0.5rem;border-radius:4px;font-size:0.75rem;margin-right:0.5rem;">📌 置顶</span>' : '';
        var pinnedStyle = post.pinned ? ' style="border:2px solid #f59e0b;background:linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);"' : '';
        html += '<div class="forum-post-card"' + pinnedStyle + ' onclick="viewForumPost(' + post.id + ')">' +
            '<div class="forum-post-header"><div class="forum-post-category">' + pinnedBadge + post.category + '</div>' +
            '<div class="forum-post-meta">' +
            '<span class="forum-author" style="display:flex;align-items:center;gap:0.5rem;">' +
            '<span style="font-size:1.5rem;">' + authorAvatar + '</span>' +
            '<span><span class="author-badge ' + authorLevel + '">' + getLevelText(authorLevel) + '</span> ' + authorName + '</span>' +
            '</span>' +
            '<span class="forum-time">' + formatForumTime(post.createTime) + '</span></div></div>' +
            '<h3 class="forum-post-title">' + escapeHtml(post.title) + '</h3>' + tagsHtml +
            '<div class="forum-post-preview">' + escapeHtml(post.content.substring(0, 150)) + (post.content.length > 150 ? '...' : '') + '</div>' + imagesHtml +
            '<div class="forum-post-stats"><span>👁️ ' + (post.views || 0) + '</span><span>❤️ ' + (post.likes || 0) + '</span><span>💬 ' + (post.replyCount || 0) + '</span></div></div>';
    }
    container.innerHTML = html;
}

function formatForumTime(timeStr) {
    var time = new Date(timeStr);
    var now = new Date();
    var diff = now - time;
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
    if (diff < 604800000) return Math.floor(diff / 86400000) + '天前';
    return time.toLocaleDateString('zh-CN');
}

async function viewForumPost(postId) {
    currentPostId = postId;
    var result = await apiRequest('/forum/posts/' + postId + '?userId=' + currentUser.id);
    if (result.code === 0) {
        displayForumPostDetail(result.data);
        showPage('forumDetail');
    } else {
        alert('加载失败');
    }
}


function displayForumPostDetail(post) {
    var container = document.getElementById('forumPostDetail');
    var isAuthor = currentUser && post.userId === currentUser.id;
    var isAdmin = currentUser && currentUser.role === 'admin';
    var canDelete = isAuthor || isAdmin;
    var authorLevel = post.author ? post.author.level : 'normal';
    var authorName = post.author ? post.author.name : '未知用户';
    var authorAvatar = post.author && post.author.avatar ? post.author.avatar : '😀';
    var repliesLength = post.replies ? post.replies.length : 0;
    
    var tagsHtml = '';
    if (post.tags && post.tags.length > 0) {
        tagsHtml = '<div class="forum-detail-tags">';
        for (var i = 0; i < post.tags.length; i++) {
            tagsHtml += '<span class="forum-tag">' + escapeHtml(post.tags[i]) + '</span>';
        }
        tagsHtml += '</div>';
    }
    
    var imagesHtml = '';
    if (post.images && post.images.length > 0) {
        imagesHtml = '<div class="forum-images-gallery">';
        for (var i = 0; i < post.images.length; i++) {
            imagesHtml += '<div class="forum-image-item" onclick="showForumImagePreview(\'' + post.images[i] + '\')"><img src="' + post.images[i] + '"></div>';
        }
        imagesHtml += '</div>';
    }
    
    var actionsHtml = '<div class="forum-actions">';
    if (isAuthor) actionsHtml += '<button onclick="editForumPost(' + post.id + ')" class="btn-icon">✏️</button>';
    if (canDelete) actionsHtml += '<button onclick="deleteForumPost(' + post.id + ')" class="btn-icon">🗑️</button>';
    actionsHtml += '</div>';
    
    var repliesHtml = '';
    if (post.replies && post.replies.length > 0) {
        for (var i = 0; i < post.replies.length; i++) {
            var reply = post.replies[i];
            var rLevel = reply.author ? reply.author.level : 'normal';
            var rName = reply.author ? reply.author.name : '未知用户';
            var rAvatar = reply.author && reply.author.avatar ? reply.author.avatar : '😀';
            var canDelReply = currentUser.id === reply.userId || currentUser.role === 'admin';
            var rLikedBy = reply.likedBy || [];
            var isLiked = rLikedBy.indexOf(currentUser.id) > -1;
            var rImgHtml = '';
            if (reply.images && reply.images.length > 0) {
                rImgHtml = '<div class="forum-reply-images">';
                for (var j = 0; j < reply.images.length; j++) {
                    rImgHtml += '<div class="forum-reply-image" onclick="showForumImagePreview(\'' + reply.images[j] + '\')"><img src="' + reply.images[j] + '"></div>';
                }
                rImgHtml += '</div>';
            }
            // 检查是否是回复其他评论
            var replyToHtml = '';
            if (reply.replyToId) {
                var parentReply = post.replies.find(function(r) { return r.id === reply.replyToId; });
                if (parentReply) {
                    var parentName = parentReply.author ? parentReply.author.name : '未知用户';
                    replyToHtml = '<div class="reply-to-info" style="background:#f0f9ff;padding:0.5rem;border-radius:4px;margin-bottom:0.5rem;font-size:0.85rem;color:#666;">回复 <strong>' + parentName + '</strong>: ' + escapeHtml(parentReply.content.substring(0, 50)) + (parentReply.content.length > 50 ? '...' : '') + '</div>';
                }
            }
            repliesHtml += '<div class="forum-reply-item" id="reply-' + reply.id + '">' +
                '<div class="forum-reply-header">' +
                '<div class="forum-author-info" style="display:flex;align-items:center;gap:0.5rem;">' +
                '<span style="font-size:1.5rem;">' + rAvatar + '</span>' +
                '<span><span class="author-badge ' + rLevel + '">' + getLevelText(rLevel) + '</span><span class="author-name">' + rName + '</span></span>' +
                '</div>' +
                '<div class="forum-reply-actions"><span class="forum-time">' + formatForumTime(reply.createTime) + '</span>' + (canDelReply ? '<button onclick="deleteForumReply(' + reply.id + ')" class="btn-icon-small">🗑️</button>' : '') + '</div></div>' +
                replyToHtml +
                '<div class="forum-reply-content">' + escapeHtml(reply.content).replace(/\n/g, '<br>') + '</div>' + rImgHtml +
                '<div class="forum-reply-footer"><button onclick="toggleForumReplyLike(' + reply.id + ')" class="forum-like-btn ' + (isLiked ? 'liked' : '') + '" id="replyLikeBtn-' + reply.id + '"><span>' + (isLiked ? '❤️' : '🤍') + '</span><span id="replyLikeCount-' + reply.id + '">' + (reply.likes || 0) + '</span></button>' +
                '<button onclick="showReplyToReply(' + reply.id + ', \'' + escapeHtml(rName).replace(/'/g, "\\'") + '\')" class="btn btn-secondary" style="padding:0.2rem 0.6rem;font-size:0.8rem;margin-left:0.5rem;">💬 回复</button></div></div>';
        }
    } else {
        repliesHtml = '<p style="text-align:center;color:#999;padding:2rem;">暂无回复</p>';
    }
    
    container.innerHTML = '<div class="forum-detail-container"><div class="forum-detail-post">' +
        '<div class="forum-detail-header"><div class="forum-post-category">' + post.category + '</div>' + actionsHtml + '</div>' +
        '<h2 class="forum-detail-title">' + escapeHtml(post.title) + '</h2>' + tagsHtml +
        '<div class="forum-detail-meta">' +
        '<div class="forum-author-info" style="display:flex;align-items:center;gap:0.5rem;">' +
        '<span style="font-size:2rem;">' + authorAvatar + '</span>' +
        '<span><span class="author-badge ' + authorLevel + '">' + getLevelText(authorLevel) + '</span><span class="author-name">' + authorName + '</span></span>' +
        '</div>' +
        '<div class="forum-time-info"><span>发布于 ' + formatForumTime(post.createTime) + '</span></div></div>' +
        '<div class="forum-detail-content">' + escapeHtml(post.content).replace(/\n/g, '<br>') + '</div>' + imagesHtml +
        '<div class="forum-detail-stats"><button onclick="toggleForumPostLike(' + post.id + ')" class="forum-stat-btn ' + (post.userLiked ? 'liked' : '') + '" id="postLikeBtn"><span class="stat-icon">' + (post.userLiked ? '❤️' : '🤍') + '</span><span class="stat-text" id="postLikeCount">' + (post.likes || 0) + '</span></button>' +
        '<span class="forum-stat-item"><span class="stat-icon">👁️</span><span class="stat-text">' + (post.views || 0) + '</span></span>' +
        '<span class="forum-stat-item"><span class="stat-icon">💬</span><span class="stat-text">' + repliesLength + '</span></span></div></div>' +
        '<div class="forum-replies-section"><h3 class="forum-replies-title">全部回复 (' + repliesLength + ')</h3>' +
        '<div class="forum-reply-form"><textarea id="replyContent" placeholder="写下你的回复..." rows="4"></textarea>' +
        '<div class="reply-image-upload"><input type="file" id="replyImageInput" accept="image/*" multiple style="display:none" onchange="handleForumReplyImageUpload(event)">' +
        '<button type="button" onclick="document.getElementById(\'replyImageInput\').click()" class="btn btn-secondary" style="margin-right:0.5rem;">📷 添加图片</button><span id="replyImageCount"></span></div>' +
        '<div id="replyImagePreview" class="image-preview-container"></div><button onclick="submitForumReply()" class="btn btn-primary">发表回复</button></div>' +
        '<div id="forumRepliesList">' + repliesHtml + '</div></div></div>';
    replyUploadedImages = [];
}


function showNewPostDialog() {
    uploadedImages = [];
    var presetTagsHtml = '';
    for (var i = 0; i < FORUM_PRESET_TAGS.length; i++) {
        presetTagsHtml += '<span class="preset-tag" onclick="toggleForumTag(this)">' + FORUM_PRESET_TAGS[i] + '</span>';
    }
    var categoriesHtml = '';
    for (var i = 0; i < FORUM_CATEGORIES.length; i++) {
        categoriesHtml += '<option value="' + FORUM_CATEGORIES[i] + '">' + FORUM_CATEGORIES[i] + '</option>';
    }
    var dialogHTML = '<div id="newPostDialog" class="forum-dialog-overlay" onclick="closeNewPostDialog(event)">' +
        '<div class="forum-dialog" onclick="event.stopPropagation()" style="max-width:700px;">' +
        '<div class="forum-dialog-header"><h3>发布新帖</h3><button onclick="closeNewPostDialog()" class="btn-close">✕</button></div>' +
        '<div class="forum-dialog-body" style="max-height:70vh;overflow-y:auto;">' +
        '<div class="form-group"><label>分类</label><select id="postCategory" class="form-control">' + categoriesHtml + '</select></div>' +
        '<div class="form-group"><label>标题</label><input type="text" id="postTitle" class="form-control" placeholder="请输入标题..." maxlength="100"></div>' +
        '<div class="form-group"><label>标签 <span style="color:#999;font-size:0.85rem;">(可选)</span></label>' +
        '<div class="tags-selector"><div class="preset-tags">' + presetTagsHtml + '</div>' +
        '<div style="margin-top:0.5rem;"><input type="text" id="customTagInput" class="form-control" placeholder="自定义标签，按回车添加" style="display:inline-block;width:calc(100% - 80px);">' +
        '<button type="button" onclick="addForumCustomTag()" class="btn btn-secondary" style="padding:0.5rem 1rem;">添加</button></div>' +
        '<div id="selectedTags" class="selected-tags" style="margin-top:0.5rem;"></div></div></div>' +
        '<div class="form-group"><label>内容</label><textarea id="postContent" class="form-control" placeholder="请输入内容..." rows="8"></textarea></div>' +
        '<div class="form-group"><label>图片 <span style="color:#999;font-size:0.85rem;">(可选，最多9张)</span></label>' +
        '<div id="postImageDropZone" style="border:2px dashed #ddd;border-radius:8px;padding:1.5rem;text-align:center;cursor:pointer;transition:all 0.3s;margin-bottom:0.5rem;">' +
        '<input type="file" id="postImageInput" accept="image/*" multiple style="display:none" onchange="handleForumPostImageUpload(event)">' +
        '<p style="color:#666;margin:0;">📷 点击选择或拖拽图片到此处</p></div>' +
        '<div id="postImagePreview" class="image-preview-container"></div></div></div>' +
        '<div class="forum-dialog-footer"><button onclick="submitNewForumPost()" class="btn btn-primary">发布</button>' +
        '<button onclick="closeNewPostDialog()" class="btn btn-secondary">取消</button></div></div></div>';
    document.body.insertAdjacentHTML('beforeend', dialogHTML);
    document.getElementById('customTagInput').onkeypress = function(e) { if (e.key === 'Enter') { e.preventDefault(); addForumCustomTag(); } };
    // 初始化图片拖拽
    setupForumImageDragDrop('postImageDropZone', 'postImageInput', false);
}

function closeNewPostDialog(event) {
    if (event && event.target.id !== 'newPostDialog') return;
    var dialog = document.getElementById('newPostDialog');
    if (dialog) dialog.remove();
}

async function submitNewForumPost() {
    var category = document.getElementById('postCategory').value;
    var title = document.getElementById('postTitle').value.trim();
    var content = document.getElementById('postContent').value.trim();
    var tags = getForumSelectedTags();
    if (!title) { alert('请输入标题'); return; }
    if (!content) { alert('请输入内容'); return; }
    var result = await apiRequest('/forum/posts', {
        method: 'POST',
        body: JSON.stringify({ userId: currentUser.id, title: title, content: content, category: category, tags: tags, images: uploadedImages })
    });
    if (result.code === 0) {
        alert('发布成功！');
        closeNewPostDialog();
        uploadedImages = [];
        loadForumPosts(currentSort);
    } else {
        alert(result.message || '发布失败');
    }
}

async function editForumPost(postId) {
    var result = await apiRequest('/forum/posts/' + postId + '?userId=' + currentUser.id);
    if (result.code !== 0) { alert('加载失败'); return; }
    var post = result.data;
    uploadedImages = post.images || [];
    var presetTagsHtml = '';
    for (var i = 0; i < FORUM_PRESET_TAGS.length; i++) {
        var sel = post.tags && post.tags.indexOf(FORUM_PRESET_TAGS[i]) > -1;
        presetTagsHtml += '<span class="preset-tag ' + (sel ? 'selected' : '') + '" onclick="toggleForumTag(this)">' + FORUM_PRESET_TAGS[i] + '</span>';
    }
    var categoriesHtml = '';
    for (var i = 0; i < FORUM_CATEGORIES.length; i++) {
        categoriesHtml += '<option value="' + FORUM_CATEGORIES[i] + '"' + (FORUM_CATEGORIES[i] === post.category ? ' selected' : '') + '>' + FORUM_CATEGORIES[i] + '</option>';
    }
    var customTagsHtml = '';
    if (post.tags) {
        for (var i = 0; i < post.tags.length; i++) {
            if (FORUM_PRESET_TAGS.indexOf(post.tags[i]) === -1) {
                customTagsHtml += '<span class="selected-tag">' + escapeHtml(post.tags[i]) + ' <span onclick="removeForumCustomTag(this)" style="cursor:pointer;">✕</span></span>';
            }
        }
    }
    var imagesHtml = '';
    for (var i = 0; i < uploadedImages.length; i++) {
        imagesHtml += '<div class="image-preview-item"><img src="' + uploadedImages[i] + '"><button type="button" onclick="removeForumUploadedImage(' + i + ', true)" class="image-remove-btn">✕</button></div>';
    }
    var dialogHTML = '<div id="editPostDialog" class="forum-dialog-overlay" onclick="closeEditPostDialog(event)">' +
        '<div class="forum-dialog" onclick="event.stopPropagation()" style="max-width:700px;">' +
        '<div class="forum-dialog-header"><h3>编辑帖子</h3><button onclick="closeEditPostDialog()" class="btn-close">✕</button></div>' +
        '<div class="forum-dialog-body" style="max-height:70vh;overflow-y:auto;">' +
        '<div class="form-group"><label>分类</label><select id="editPostCategory" class="form-control">' + categoriesHtml + '</select></div>' +
        '<div class="form-group"><label>标题</label><input type="text" id="editPostTitle" class="form-control" value="' + escapeHtml(post.title) + '" maxlength="100"></div>' +
        '<div class="form-group"><label>标签</label><div class="tags-selector"><div class="preset-tags">' + presetTagsHtml + '</div>' +
        '<div style="margin-top:0.5rem;"><input type="text" id="customTagInput" class="form-control" placeholder="自定义标签" style="display:inline-block;width:calc(100% - 80px);">' +
        '<button type="button" onclick="addForumCustomTag()" class="btn btn-secondary" style="padding:0.5rem 1rem;">添加</button></div>' +
        '<div id="selectedTags" class="selected-tags" style="margin-top:0.5rem;">' + customTagsHtml + '</div></div></div>' +
        '<div class="form-group"><label>内容</label><textarea id="editPostContent" class="form-control" rows="8">' + escapeHtml(post.content) + '</textarea></div>' +
        '<div class="form-group"><label>图片</label><div><input type="file" id="editPostImageInput" accept="image/*" multiple style="display:none" onchange="handleForumPostImageUpload(event, true)">' +
        '<button type="button" onclick="document.getElementById(\'editPostImageInput\').click()" class="btn btn-secondary">📷 添加图片</button></div>' +
        '<div id="editPostImagePreview" class="image-preview-container">' + imagesHtml + '</div></div></div>' +
        '<div class="forum-dialog-footer"><button onclick="submitEditForumPost(' + postId + ')" class="btn btn-primary">保存</button>' +
        '<button onclick="closeEditPostDialog()" class="btn btn-secondary">取消</button></div></div></div>';
    document.body.insertAdjacentHTML('beforeend', dialogHTML);
}

function closeEditPostDialog(event) {
    if (event && event.target.id !== 'editPostDialog') return;
    var dialog = document.getElementById('editPostDialog');
    if (dialog) dialog.remove();
}

async function submitEditForumPost(postId) {
    var category = document.getElementById('editPostCategory').value;
    var title = document.getElementById('editPostTitle').value.trim();
    var content = document.getElementById('editPostContent').value.trim();
    var tags = getForumSelectedTags();
    if (!title || !content) { alert('标题和内容不能为空'); return; }
    var result = await apiRequest('/forum/posts/' + postId, {
        method: 'PUT',
        body: JSON.stringify({ userId: currentUser.id, title: title, content: content, category: category, tags: tags, images: uploadedImages })
    });
    if (result.code === 0) {
        alert('编辑成功！');
        closeEditPostDialog();
        uploadedImages = [];
        viewForumPost(postId);
    } else {
        alert(result.message || '编辑失败');
    }
}


async function deleteForumPost(postId) {
    if (!confirm('确定要删除这个帖子吗？')) return;
    var result = await apiRequest('/forum/posts/' + postId + '?userId=' + currentUser.id, { method: 'DELETE' });
    if (result.code === 0) {
        alert('删除成功');
        showPage('forum');
        loadForumPosts(currentSort);
    } else {
        alert(result.message || '删除失败');
    }
}

async function toggleForumPostLike(postId) {
    var result = await apiRequest('/forum/posts/' + postId + '/like', { method: 'POST', body: JSON.stringify({ userId: currentUser.id }) });
    if (result.code === 0) {
        var btn = document.getElementById('postLikeBtn');
        var count = document.getElementById('postLikeCount');
        if (result.data.userLiked) {
            btn.classList.add('liked');
            btn.querySelector('.stat-icon').textContent = '❤️';
        } else {
            btn.classList.remove('liked');
            btn.querySelector('.stat-icon').textContent = '🤍';
        }
        count.textContent = result.data.likes;
    }
}

var replyToReplyId = null;

function showReplyToReply(replyId, authorName) {
    replyToReplyId = replyId;
    var textarea = document.getElementById('replyContent');
    textarea.placeholder = '回复 ' + authorName + '...';
    textarea.focus();
    // 显示取消回复按钮
    var cancelBtn = document.getElementById('cancelReplyTo');
    if (!cancelBtn) {
        var replyForm = document.querySelector('.forum-reply-form');
        var hint = document.createElement('div');
        hint.id = 'replyToHint';
        hint.innerHTML = '<span style="background:#e0f2fe;padding:0.3rem 0.8rem;border-radius:4px;font-size:0.85rem;">正在回复 <strong>' + authorName + '</strong> <button id="cancelReplyTo" onclick="cancelReplyTo()" style="background:none;border:none;color:#ef4444;cursor:pointer;font-size:0.9rem;">✕ 取消</button></span>';
        hint.style.marginBottom = '0.5rem';
        replyForm.insertBefore(hint, textarea);
    } else {
        document.getElementById('replyToHint').innerHTML = '<span style="background:#e0f2fe;padding:0.3rem 0.8rem;border-radius:4px;font-size:0.85rem;">正在回复 <strong>' + authorName + '</strong> <button id="cancelReplyTo" onclick="cancelReplyTo()" style="background:none;border:none;color:#ef4444;cursor:pointer;font-size:0.9rem;">✕ 取消</button></span>';
    }
    // 滚动到回复框
    textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function cancelReplyTo() {
    replyToReplyId = null;
    var textarea = document.getElementById('replyContent');
    textarea.placeholder = '写下你的回复...';
    var hint = document.getElementById('replyToHint');
    if (hint) hint.remove();
}

async function submitForumReply() {
    var content = document.getElementById('replyContent').value.trim();
    if (!content) { alert('请输入回复内容'); return; }
    var result = await apiRequest('/forum/replies', { method: 'POST', body: JSON.stringify({ userId: currentUser.id, postId: currentPostId, content: content, images: replyUploadedImages, replyToId: replyToReplyId }) });
    if (result.code === 0) {
        document.getElementById('replyContent').value = '';
        replyUploadedImages = [];
        replyToReplyId = null;
        var hint = document.getElementById('replyToHint');
        if (hint) hint.remove();
        document.getElementById('replyContent').placeholder = '写下你的回复...';
        viewForumPost(currentPostId);
    } else {
        alert(result.message || '回复失败');
    }
}

async function deleteForumReply(replyId) {
    if (!confirm('确定要删除这条回复吗？')) return;
    var result = await apiRequest('/forum/replies/' + replyId + '?userId=' + currentUser.id, { method: 'DELETE' });
    if (result.code === 0) { viewForumPost(currentPostId); } else { alert(result.message || '删除失败'); }
}

async function toggleForumReplyLike(replyId) {
    var result = await apiRequest('/forum/replies/' + replyId + '/like', { method: 'POST', body: JSON.stringify({ userId: currentUser.id }) });
    if (result.code === 0) {
        var btn = document.getElementById('replyLikeBtn-' + replyId);
        var count = document.getElementById('replyLikeCount-' + replyId);
        if (result.data.userLiked) { btn.classList.add('liked'); btn.querySelector('span:first-child').textContent = '❤️'; }
        else { btn.classList.remove('liked'); btn.querySelector('span:first-child').textContent = '🤍'; }
        count.textContent = result.data.likes;
    }
}

async function refreshForum() {
    var icon = document.getElementById('forumRefreshIcon');
    if (icon) icon.style.animation = 'spin 0.5s linear';
    await loadForumPosts(currentSort);
    if (icon) setTimeout(function() { icon.style.animation = ''; }, 500);
}

function searchForumPosts() {
    var keyword = document.getElementById('forumSearchInput').value.trim().toLowerCase();
    var cards = document.querySelectorAll('.forum-post-card');
    for (var i = 0; i < cards.length; i++) {
        var title = cards[i].querySelector('.forum-post-title').textContent.toLowerCase();
        var content = cards[i].querySelector('.forum-post-preview').textContent.toLowerCase();
        cards[i].style.display = (title.indexOf(keyword) > -1 || content.indexOf(keyword) > -1) ? 'block' : 'none';
    }
}

// 论坛图片拖拽初始化
function setupForumImageDragDrop(dropZoneId, inputId, isEdit) {
    var dropZone = document.getElementById(dropZoneId);
    var input = document.getElementById(inputId);
    if (!dropZone || !input) return;
    
    dropZone.onclick = function() { input.click(); };
    
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(function(eventName) {
        dropZone.addEventListener(eventName, function(e) { e.preventDefault(); e.stopPropagation(); }, false);
    });
    
    dropZone.addEventListener('dragenter', function() { dropZone.style.borderColor = '#3b82f6'; dropZone.style.background = '#f0f9ff'; });
    dropZone.addEventListener('dragover', function() { dropZone.style.borderColor = '#3b82f6'; dropZone.style.background = '#f0f9ff'; });
    dropZone.addEventListener('dragleave', function() { dropZone.style.borderColor = '#ddd'; dropZone.style.background = 'transparent'; });
    dropZone.addEventListener('drop', function(e) {
        dropZone.style.borderColor = '#ddd';
        dropZone.style.background = 'transparent';
        var files = e.dataTransfer.files;
        if (files.length > 0) {
            handleForumPostImageUpload({ target: { files: files } }, isEdit);
        }
    });
}

function handleForumPostImageUpload(event, isEdit) {
    var files = event.target.files;
    if (!files.length) return;
    if (uploadedImages.length + files.length > 9) { alert('最多只能上传9张图片'); return; }
    for (var i = 0; i < files.length; i++) {
        (function(file) {
            if (file.size > 5242880) { alert('图片超过5MB限制'); return; }
            var reader = new FileReader();
            reader.onload = function(e) { uploadedImages.push(e.target.result); updateForumPostImagePreview(isEdit); };
            reader.readAsDataURL(file);
        })(files[i]);
    }
}

function updateForumPostImagePreview(isEdit) {
    var container = document.getElementById(isEdit ? 'editPostImagePreview' : 'postImagePreview');
    if (!container) return;
    var html = '';
    for (var i = 0; i < uploadedImages.length; i++) {
        html += '<div class="image-preview-item"><img src="' + uploadedImages[i] + '"><button type="button" onclick="removeForumUploadedImage(' + i + ', ' + isEdit + ')" class="image-remove-btn">✕</button></div>';
    }
    container.innerHTML = html;
}

function removeForumUploadedImage(index, isEdit) {
    uploadedImages.splice(index, 1);
    updateForumPostImagePreview(isEdit);
}

function handleForumReplyImageUpload(event) {
    var files = event.target.files;
    if (!files.length) return;
    if (replyUploadedImages.length + files.length > 3) { alert('回复最多上传3张图片'); return; }
    for (var i = 0; i < files.length; i++) {
        (function(file) {
            if (file.size > 5242880) { alert('图片超过5MB限制'); return; }
            var reader = new FileReader();
            reader.onload = function(e) { replyUploadedImages.push(e.target.result); updateForumReplyImagePreview(); };
            reader.readAsDataURL(file);
        })(files[i]);
    }
}

function updateForumReplyImagePreview() {
    var container = document.getElementById('replyImagePreview');
    var countSpan = document.getElementById('replyImageCount');
    if (!container) return;
    var html = '';
    for (var i = 0; i < replyUploadedImages.length; i++) {
        html += '<div class="image-preview-item"><img src="' + replyUploadedImages[i] + '"><button type="button" onclick="removeForumReplyImage(' + i + ')" class="image-remove-btn">✕</button></div>';
    }
    container.innerHTML = html;
    if (countSpan) countSpan.textContent = replyUploadedImages.length > 0 ? '已选择 ' + replyUploadedImages.length + ' 张图片' : '';
}

function removeForumReplyImage(index) {
    replyUploadedImages.splice(index, 1);
    updateForumReplyImagePreview();
}

function showForumImagePreview(imgSrc) {
    var overlay = document.createElement('div');
    overlay.className = 'image-preview-overlay';
    overlay.innerHTML = '<div class="image-preview-modal" onclick="event.stopPropagation()"><img src="' + imgSrc + '"><button onclick="this.parentElement.parentElement.remove()" class="image-preview-close">✕</button></div>';
    overlay.onclick = function() { this.remove(); };
    document.body.appendChild(overlay);
}

function toggleForumTag(element) {
    element.classList.toggle('selected');
}

function getForumSelectedTags() {
    var tags = [];
    var presetTags = document.querySelectorAll('.preset-tag.selected');
    for (var i = 0; i < presetTags.length; i++) tags.push(presetTags[i].textContent.trim());
    var customTags = document.querySelectorAll('.selected-tag');
    for (var i = 0; i < customTags.length; i++) {
        var t = customTags[i].textContent.replace('✕', '').trim();
        if (t && tags.indexOf(t) === -1) tags.push(t);
    }
    return tags;
}

function addForumCustomTag() {
    var input = document.getElementById('customTagInput');
    var tag = input.value.trim();
    if (!tag) return;
    if (tag.length > 20) { alert('标签长度不能超过20个字符'); return; }
    var existing = getForumSelectedTags();
    if (existing.indexOf(tag) > -1) { alert('标签已存在'); return; }
    var container = document.getElementById('selectedTags');
    var el = document.createElement('span');
    el.className = 'selected-tag';
    el.innerHTML = escapeHtml(tag) + ' <span onclick="removeForumCustomTag(this)" style="cursor:pointer;">✕</span>';
    container.appendChild(el);
    input.value = '';
}

function removeForumCustomTag(element) {
    element.parentElement.remove();
}


async function loadAdminForum() {
    var container = document.getElementById('adminContent');
    container.innerHTML = '<h3>论坛管理</h3><div style="margin-bottom:1.5rem;"><button class="btn btn-primary" onclick="loadAdminForumPosts()" id="adminForumPostsBtn" style="margin-right:0.5rem;">📝 帖子管理</button><button class="btn btn-secondary" onclick="loadAdminForumReplies()" id="adminForumRepliesBtn">💬 回复管理</button></div><div id="adminForumContent"></div>';
    loadAdminForumPosts();
}

async function loadAdminForumPosts() {
    document.getElementById('adminForumPostsBtn').className = 'btn btn-primary';
    document.getElementById('adminForumRepliesBtn').className = 'btn btn-secondary';
    var result = await apiRequest('/forum/admin/posts');
    if (result.code === 0) displayAdminForumPosts(result.data); else alert('加载失败');
}

function displayAdminForumPosts(posts) {
    var container = document.getElementById('adminForumContent');
    if (!posts || posts.length === 0) { container.innerHTML = '<p style="text-align:center;color:#999;padding:2rem;">暂无帖子</p>'; return; }
    var html = '<div style="overflow-x:auto;"><table><thead><tr><th style="width:35%;">标题</th><th>作者</th><th>分类</th><th>统计</th><th>发布时间</th><th>操作</th></tr></thead><tbody>';
    for (var i = 0; i < posts.length; i++) {
        var p = posts[i];
        var pinnedStyle = p.pinned ? ' style="background:#fef3c7;"' : '';
        var pinnedIcon = p.pinned ? '📌 ' : '';
        var pinBtnClass = p.pinned ? 'btn-secondary' : 'btn-primary';
        var pinBtnText = p.pinned ? '取消置顶' : '置顶';
        html += '<tr' + pinnedStyle + '><td><div style="max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + pinnedIcon + escapeHtml(p.title) + '</div></td><td>' + (p.author ? p.author.name : '未知') + '</td><td><span class="badge">' + p.category + '</span></td><td style="font-size:0.85rem;">👁️' + (p.views||0) + ' ❤️' + (p.likes||0) + ' 💬' + (p.replyCount||0) + '</td><td style="font-size:0.85rem;">' + new Date(p.createTime).toLocaleString('zh-CN') + '</td><td><button onclick="togglePinForumPost(' + p.id + ', ' + !p.pinned + ')" class="btn ' + pinBtnClass + '" style="padding:0.3rem 0.8rem;font-size:0.9rem;margin-right:0.3rem;">' + pinBtnText + '</button><button onclick="viewAdminForumPost(' + p.id + ')" class="btn btn-primary" style="padding:0.3rem 0.8rem;font-size:0.9rem;margin-right:0.3rem;">查看</button><button onclick="deleteAdminForumPost(' + p.id + ')" class="btn btn-secondary" style="padding:0.3rem 0.8rem;font-size:0.9rem;">删除</button></td></tr>';
    }
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

// 置顶/取消置顶论坛帖子
async function togglePinForumPost(postId, pinned) {
    var result = await apiRequest('/forum/admin/posts/' + postId + '/pin', {
        method: 'PUT',
        body: JSON.stringify({ pinned: pinned })
    });
    if (result.code === 0) {
        loadAdminForumPosts();
    } else {
        alert(result.message || '操作失败');
    }
}

async function viewAdminForumPost(postId) {
    var result = await apiRequest('/forum/posts/' + postId + '?userId=' + currentUser.id);
    if (result.code !== 0) { alert('加载失败'); return; }
    var p = result.data;
    var repliesHtml = '';
    if (p.replies && p.replies.length > 0) {
        repliesHtml = '<div><h4>回复列表 (' + p.replies.length + ')</h4><div style="max-height:300px;overflow-y:auto;">';
        for (var i = 0; i < p.replies.length; i++) {
            var r = p.replies[i];
            repliesHtml += '<div style="padding:0.8rem;background:#f8f9fa;border-radius:4px;margin-bottom:0.5rem;"><div style="display:flex;justify-content:space-between;font-size:0.85rem;color:#666;"><span><strong>' + (r.author ? r.author.name : '未知') + '</strong></span><span>' + new Date(r.createTime).toLocaleString('zh-CN') + '</span></div><div style="white-space:pre-wrap;">' + escapeHtml(r.content) + '</div></div>';
        }
        repliesHtml += '</div></div>';
    }
    var dialogHTML = '<div id="adminPostDialog" class="forum-dialog-overlay" onclick="closeAdminPostDialog(event)"><div class="forum-dialog" onclick="event.stopPropagation()" style="max-width:800px;"><div class="forum-dialog-header"><h3>帖子详情</h3><button onclick="closeAdminPostDialog()" class="btn-close">✕</button></div><div class="forum-dialog-body" style="max-height:70vh;overflow-y:auto;"><div style="background:#f8f9fa;padding:1rem;border-radius:8px;margin-bottom:1rem;"><div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;font-size:0.9rem;"><div><strong>作者：</strong>' + (p.author ? p.author.name : '未知') + '</div><div><strong>分类：</strong>' + p.category + '</div><div><strong>发布时间：</strong>' + new Date(p.createTime).toLocaleString('zh-CN') + '</div><div><strong>统计：</strong>👁️' + p.views + ' ❤️' + p.likes + ' 💬' + (p.replies ? p.replies.length : 0) + '</div></div></div><div style="margin-bottom:1rem;"><h4>标题</h4><div style="padding:0.8rem;background:#f8f9fa;border-radius:4px;">' + escapeHtml(p.title) + '</div></div><div style="margin-bottom:1rem;"><h4>内容</h4><div style="padding:1rem;background:#f8f9fa;border-radius:4px;white-space:pre-wrap;">' + escapeHtml(p.content) + '</div></div>' + repliesHtml + '</div><div class="forum-dialog-footer"><button onclick="closeAdminPostDialog()" class="btn btn-secondary">关闭</button></div></div></div>';
    document.body.insertAdjacentHTML('beforeend', dialogHTML);
}

function closeAdminPostDialog(event) {
    if (event && event.target.id !== 'adminPostDialog') return;
    var dialog = document.getElementById('adminPostDialog');
    if (dialog) dialog.remove();
}

async function deleteAdminForumPost(postId) {
    if (!confirm('确定要删除这个帖子吗？')) return;
    var result = await apiRequest('/forum/posts/' + postId + '?userId=' + currentUser.id, { method: 'DELETE' });
    if (result.code === 0) { alert('删除成功'); loadAdminForumPosts(); } else { alert(result.message || '删除失败'); }
}

async function loadAdminForumReplies() {
    document.getElementById('adminForumPostsBtn').className = 'btn btn-secondary';
    document.getElementById('adminForumRepliesBtn').className = 'btn btn-primary';
    var result = await apiRequest('/forum/admin/replies');
    if (result.code === 0) displayAdminForumReplies(result.data); else alert('加载失败');
}

function displayAdminForumReplies(replies) {
    var container = document.getElementById('adminForumContent');
    if (!replies || replies.length === 0) { container.innerHTML = '<p style="text-align:center;color:#999;padding:2rem;">暂无回复</p>'; return; }
    var html = '<div style="overflow-x:auto;"><table><thead><tr><th style="width:35%;">回复内容</th><th style="width:25%;">所属帖子</th><th>作者</th><th>点赞</th><th>回复时间</th><th>操作</th></tr></thead><tbody>';
    for (var i = 0; i < replies.length; i++) {
        var r = replies[i];
        html += '<tr><td><div style="max-width:250px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(r.content) + '</div></td><td><div style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(r.postTitle) + '</div></td><td>' + (r.author ? r.author.name : '未知') + '</td><td>❤️ ' + (r.likes||0) + '</td><td style="font-size:0.85rem;">' + new Date(r.createTime).toLocaleString('zh-CN') + '</td><td><button onclick="deleteAdminForumReply(' + r.id + ')" class="btn btn-secondary" style="padding:0.3rem 0.8rem;font-size:0.9rem;">删除</button></td></tr>';
    }
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

async function deleteAdminForumReply(replyId) {
    if (!confirm('确定要删除这条回复吗？')) return;
    var result = await apiRequest('/forum/replies/' + replyId + '?userId=' + currentUser.id, { method: 'DELETE' });
    if (result.code === 0) { alert('删除成功'); loadAdminForumReplies(); } else { alert(result.message || '删除失败'); }
}

// ========== 定制服务功能 ==========

// 定制图片临时存储
let customImages = [];

// 加载定制服务页面
async function loadCustomPage() {
    customImages = [];
    document.getElementById('customImagePreview').innerHTML = '';
    document.getElementById('customTitle').value = '';
    document.getElementById('customDescription').value = '';
    document.getElementById('customContact').value = '';
    document.getElementById('customUrgent').checked = false;
    
    await loadMyCustomOrders();
}

// 刷新定制订单
async function refreshCustomOrders() {
    const icon = document.getElementById('customRefreshIcon');
    icon.style.animation = 'spin 0.6s linear';
    setTimeout(() => icon.style.animation = '', 600);
    await loadMyCustomOrders();
}

// 加载我的定制订单
async function loadMyCustomOrders() {
    const result = await apiRequest(`/custom/my-orders/${currentUser.id}`);
    
    if (result.code === 0) {
        displayMyCustomOrders(result.data);
    }
}

// 显示我的定制订单
function displayMyCustomOrders(orders) {
    const container = document.getElementById('myCustomOrdersList');
    
    if (!orders || orders.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:#999;padding:2rem;">暂无订单</p>';
        return;
    }
    
    const statusMap = {
        'pending': { text: '待报价', color: '#f59e0b', icon: '⏳' },
        'quoted': { text: '已报价', color: '#3b82f6', icon: '💰' },
        'accepted': { text: '进行中', color: '#8b5cf6', icon: '🔧' },
        'completed': { text: '已完成', color: '#10b981', icon: '✅' },
        'cancelled': { text: '已取消', color: '#6b7280', icon: '❌' }
    };
    
    container.innerHTML = `
        <div style="max-height:500px;overflow-y:auto;">
        ${orders.map(order => {
            const status = statusMap[order.status] || statusMap['pending'];
            return `
                <div style="border:2px solid ${order.urgent ? '#f59e0b' : '#ddd'};border-radius:12px;padding:1.5rem;margin-bottom:1rem;${order.urgent ? 'background:#fffbeb;' : ''}">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1rem;">
                        <div>
                            <h4 style="margin:0 0 0.5rem 0;">${order.urgent ? '🚀 ' : ''}${escapeHtml(order.title)}</h4>
                            <span style="padding:0.3rem 0.8rem;background:${status.color};color:white;border-radius:12px;font-size:0.85rem;">
                                ${status.icon} ${status.text}
                            </span>
                        </div>
                        <div style="text-align:right;font-size:0.85rem;color:#666;">
                            ${formatDate(order.createTime)}
                        </div>
                    </div>
                    <p style="color:#666;margin:0 0 1rem 0;white-space:pre-wrap;">${escapeHtml(order.description)}</p>
                    ${order.images && order.images.length > 0 ? `
                        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;">
                            ${order.images.map((img, idx) => `
                                <img src="${img}" style="width:80px;height:80px;object-fit:cover;border-radius:8px;cursor:pointer;border:2px solid #ddd;" onclick="showImagePreview(this.src, '定制图片_${order.id}_${idx+1}')">
                            `).join('')}
                        </div>
                    ` : ''}
                    ${order.price !== null && order.price !== undefined ? `
                        <div style="background:#dcfce7;padding:1rem;border-radius:8px;margin-bottom:1rem;">
                            <div style="font-weight:600;color:#166534;">💰 报价：¥${order.price}</div>
                            ${order.adminReply ? `<div style="color:#166534;margin-top:0.5rem;">${escapeHtml(order.adminReply)}</div>` : ''}
                        </div>
                    ` : ''}
                    ${order.status === 'pending' || order.status === 'quoted' ? `
                        <button onclick="cancelCustomOrder(${order.id})" class="btn btn-secondary" style="padding:0.5rem 1rem;font-size:0.9rem;">取消订单</button>
                    ` : ''}
                </div>
            `;
        }).join('')}
        </div>
    `;
}

// 处理定制图片拖拽
function handleCustomImageDragOver(event) {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.style.borderColor = 'var(--primary)';
    event.currentTarget.style.background = '#e0e7ff';
}

function handleCustomImageDragLeave(event) {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.style.borderColor = '#ddd';
    event.currentTarget.style.background = '#f8f9fa';
}

function handleCustomImageDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.style.borderColor = '#ddd';
    event.currentTarget.style.background = '#f8f9fa';
    
    const files = event.dataTransfer.files;
    handleCustomImageFiles(files);
}

function handleCustomImageSelect(input) {
    handleCustomImageFiles(input.files);
    input.value = '';
}

function handleCustomImageFiles(files) {
    for (let i = 0; i < files.length && customImages.length < 3; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/') && !file.name.match(/\.(tif|tiff)$/i)) {
            showToast('请上传图片文件', 'error');
            continue;
        }
        if (file.size > 5 * 1024 * 1024) {
            showToast('图片不能超过5MB', 'error');
            continue;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            customImages.push(e.target.result);
            updateCustomImagePreview();
        };
        reader.readAsDataURL(file);
    }
    
    if (customImages.length >= 3) {
        showToast('最多上传3张图片', 'info');
    }
}

function updateCustomImagePreview() {
    const container = document.getElementById('customImagePreview');
    container.innerHTML = customImages.map((img, index) => `
        <div style="position:relative;display:inline-block;">
            <img src="${img}" style="width:100px;height:100px;object-fit:cover;border-radius:8px;border:2px solid #ddd;">
            <button type="button" onclick="removeCustomImage(${index})" style="position:absolute;top:-8px;right:-8px;width:24px;height:24px;border-radius:50%;border:none;background:#ef4444;color:white;cursor:pointer;font-size:14px;">×</button>
        </div>
    `).join('');
}

function removeCustomImage(index) {
    customImages.splice(index, 1);
    updateCustomImagePreview();
}

// 提交定制订单
async function submitCustomOrder() {
    const title = document.getElementById('customTitle').value.trim();
    const description = document.getElementById('customDescription').value.trim();
    const contactInfo = document.getElementById('customContact').value.trim();
    const urgent = document.getElementById('customUrgent').checked;
    
    if (!title) {
        showToast('请填写需求标题', 'error');
        return;
    }
    if (!description) {
        showToast('请填写详细描述', 'error');
        return;
    }
    
    const result = await apiRequest('/custom/submit', {
        method: 'POST',
        body: JSON.stringify({
            userId: currentUser.id,
            userName: currentUser.name || currentUser.username,
            title,
            description,
            images: customImages,
            urgent,
            contactInfo
        })
    });
    
    if (result.code === 0) {
        showToast('提交成功，请等待报价', 'success');
        // 清空表单
        document.getElementById('customTitle').value = '';
        document.getElementById('customDescription').value = '';
        document.getElementById('customContact').value = '';
        document.getElementById('customUrgent').checked = false;
        customImages = [];
        updateCustomImagePreview();
        // 刷新订单列表
        loadMyCustomOrders();
    } else {
        showToast(result.message || '提交失败', 'error');
    }
}

// 取消定制订单
async function cancelCustomOrder(orderId) {
    if (!confirm('确定要取消这个订单吗？')) return;
    
    const result = await apiRequest('/custom/cancel', {
        method: 'POST',
        body: JSON.stringify({
            orderId,
            userId: currentUser.id
        })
    });
    
    if (result.code === 0) {
        showToast('订单已取消', 'success');
        loadMyCustomOrders();
    } else {
        showToast(result.message || '取消失败', 'error');
    }
}

// ========== 管理员定制管理 ==========

async function loadAdminCustom() {
    const result = await apiRequest('/custom/all');
    
    if (result.code === 0) {
        displayAdminCustom(result.data);
    }
}

function displayAdminCustom(orders) {
    const container = document.getElementById('adminContent');
    
    const statusMap = {
        'pending': { text: '待报价', color: '#f59e0b' },
        'quoted': { text: '已报价', color: '#3b82f6' },
        'accepted': { text: '进行中', color: '#8b5cf6' },
        'completed': { text: '已完成', color: '#10b981' },
        'cancelled': { text: '已取消', color: '#6b7280' }
    };
    
    const pendingCount = orders.filter(o => o.status === 'pending').length;
    
    container.innerHTML = `
        <h3>定制管理</h3>
        <div style="display:flex;gap:1rem;margin-bottom:1rem;flex-wrap:wrap;align-items:center;">
            <p style="color:#666;margin:0;">共 ${orders.length} 条订单，${pendingCount} 条待处理</p>
            <div style="flex:1;min-width:200px;">
                <input type="text" id="adminCustomSearch" placeholder="🔍 搜索用户名、标题..." 
                       onkeyup="searchAdminCustom()" 
                       style="width:100%;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
            </div>
        </div>
        
        <div style="max-height:600px;overflow-y:auto;">
        ${orders.length > 0 ? orders.map(order => {
            const status = statusMap[order.status] || statusMap['pending'];
            return `
                <div class="custom-order-card" data-search="${(order.userName + ' ' + order.title).toLowerCase()}" style="background:white;border:2px solid ${order.urgent ? '#f59e0b' : '#ddd'};border-radius:12px;padding:1.5rem;margin-bottom:1rem;${order.urgent ? 'background:#fffbeb;' : ''}">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1rem;">
                        <div>
                            <h4 style="margin:0 0 0.5rem 0;">${order.urgent ? '🚀 加急 ' : ''}${escapeHtml(order.title)}</h4>
                            <div style="font-size:0.9rem;color:#666;">
                                用户：<strong>${escapeHtml(order.userName)}</strong> (ID: ${order.userId})
                                ${order.contactInfo ? ` · 联系方式：${escapeHtml(order.contactInfo)}` : ''}
                            </div>
                        </div>
                        <div style="text-align:right;">
                            <span style="padding:0.3rem 0.8rem;background:${status.color};color:white;border-radius:12px;font-size:0.85rem;">
                                ${status.text}
                            </span>
                            <div style="font-size:0.85rem;color:#666;margin-top:0.5rem;">${formatDate(order.createTime)}</div>
                        </div>
                    </div>
                    <p style="color:#666;margin:0 0 1rem 0;white-space:pre-wrap;background:#f8f9fa;padding:1rem;border-radius:8px;">${escapeHtml(order.description)}</p>
                    ${order.images && order.images.length > 0 ? `
                        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;">
                            ${order.images.map((img, idx) => `
                                <img src="${img}" style="width:100px;height:100px;object-fit:cover;border-radius:8px;cursor:pointer;border:2px solid #ddd;" onclick="showImagePreview(this.src, '定制图片_${order.id}_${idx+1}')">
                            `).join('')}
                        </div>
                    ` : ''}
                    ${order.price !== null && order.price !== undefined ? `
                        <div style="background:#dcfce7;padding:1rem;border-radius:8px;margin-bottom:1rem;">
                            <div style="font-weight:600;color:#166534;">当前报价：¥${order.price}</div>
                            ${order.adminReply ? `<div style="color:#166534;margin-top:0.5rem;">备注：${escapeHtml(order.adminReply)}</div>` : ''}
                        </div>
                    ` : ''}
                    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;padding-top:1rem;border-top:1px solid #eee;">
                        <input type="number" id="price-${order.id}" value="${order.price || ''}" placeholder="报价金额" min="0" style="width:100px;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
                        <input type="text" id="reply-${order.id}" value="${order.adminReply || ''}" placeholder="备注说明" style="flex:1;min-width:150px;padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
                        <button onclick="replyCustomOrder(${order.id})" class="btn btn-primary" style="padding:0.5rem 1rem;font-size:0.9rem;">💰 报价</button>
                        <select onchange="updateCustomStatus(${order.id}, this.value)" style="padding:0.5rem;border:2px solid #ddd;border-radius:8px;">
                            <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>待报价</option>
                            <option value="quoted" ${order.status === 'quoted' ? 'selected' : ''}>已报价</option>
                            <option value="accepted" ${order.status === 'accepted' ? 'selected' : ''}>进行中</option>
                            <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>已完成</option>
                            <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>已取消</option>
                        </select>
                        <button onclick="deleteCustomOrder(${order.id})" class="btn btn-danger" style="padding:0.5rem 1rem;font-size:0.9rem;">🗑️</button>
                    </div>
                </div>
            `;
        }).join('') : '<p style="text-align:center;color:#999;padding:2rem;">暂无定制订单</p>'}
        </div>
    `;
}

// 搜索定制订单
function searchAdminCustom() {
    const searchText = document.getElementById('adminCustomSearch').value.toLowerCase();
    const cards = document.querySelectorAll('.custom-order-card');
    cards.forEach(card => {
        const searchData = card.getAttribute('data-search') || '';
        card.style.display = searchData.includes(searchText) ? '' : 'none';
    });
}

// 回复/报价定制订单
async function replyCustomOrder(orderId) {
    const price = document.getElementById(`price-${orderId}`).value;
    const adminReply = document.getElementById(`reply-${orderId}`).value;
    
    if (!price && !adminReply) {
        showToast('请填写报价或备注', 'error');
        return;
    }
    
    const result = await apiRequest('/custom/reply', {
        method: 'POST',
        body: JSON.stringify({
            orderId,
            price: price ? parseFloat(price) : undefined,
            adminReply,
            status: 'quoted'
        })
    });
    
    if (result.code === 0) {
        showToast('报价成功', 'success');
        loadAdminCustom();
        updateAdminBadges();
    } else {
        showToast(result.message || '操作失败', 'error');
    }
}

// 更新定制订单状态
async function updateCustomStatus(orderId, status) {
    const result = await apiRequest('/custom/update-status', {
        method: 'POST',
        body: JSON.stringify({ orderId, status })
    });
    
    if (result.code === 0) {
        showToast('状态已更新', 'success');
        updateAdminBadges();
    } else {
        showToast(result.message || '更新失败', 'error');
    }
}

// 删除定制订单
async function deleteCustomOrder(orderId) {
    if (!confirm('确定要删除这个订单吗？此操作不可恢复！')) return;
    
    const result = await apiRequest(`/custom/delete/${orderId}`, {
        method: 'DELETE'
    });
    
    if (result.code === 0) {
        showToast('订单已删除', 'success');
        loadAdminCustom();
        updateAdminBadges();
    } else {
        showToast(result.message || '删除失败', 'error');
    }
}

// ==================== 数据统计功能 ====================

let statisticsChart = null;
let allStatisticsUsers = [];

async function loadAdminStatistics() {
    const container = document.getElementById('adminContent');
    container.innerHTML = `
        <div class="statistics-container">
            <div class="statistics-tabs">
                <button class="stat-tab active" onclick="showStatisticsTab('overview')">总览</button>
                <button class="stat-tab" onclick="showStatisticsTab('users')">用户详情</button>
                <button class="stat-tab" onclick="showStatisticsTab('charts')">图表分析</button>
                <button class="stat-tab" onclick="showStatisticsTab('timeline')">时间线</button>
            </div>
            <div id="statisticsContent"></div>
        </div>
    `;
    
    showStatisticsTab('overview');
}

function showStatisticsTab(tab) {
    document.querySelectorAll('.stat-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    if (tab === 'overview') loadStatisticsOverview();
    else if (tab === 'users') loadStatisticsUsers();
    else if (tab === 'charts') loadStatisticsCharts();
    else if (tab === 'timeline') loadStatisticsTimeline();
}

async function loadStatisticsOverview() {
    try {
        const result = await apiRequest('/statistics/overview');
        console.log('Statistics overview result:', result);
        
        if (result.code !== 0) {
            document.getElementById('statisticsContent').innerHTML = '<p>加载失败: ' + (result.error || '未知错误') + '</p>';
            return;
        }
        
        const stats = result.data;
        const content = document.getElementById('statisticsContent');
        content.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <h3>👥 用户统计</h3>
                    <div class="stat-number">${stats.users.total}</div>
                    <div class="stat-details">
                        待审核: ${stats.users.pending} | 已批准: ${stats.users.approved} | 已拒绝: ${stats.users.rejected}
                        <br>
                        普通: ${stats.users.byLevel.normal} | VIP: ${stats.users.byLevel.vip} | SVIP: ${stats.users.byLevel.svip}
                    </div>
                </div>
                
                <div class="stat-card">
                    <h3>⬇️ 下载统计</h3>
                    <div class="stat-number">${stats.downloads.total}</div>
                    <div class="stat-details">独立用户: ${stats.downloads.unique}</div>
                </div>
                
                <div class="stat-card">
                    <h3>📝 代码统计</h3>
                    <div class="stat-number">${stats.codes.total}</div>
                    <div class="stat-details">
                        普通: ${stats.codes.byLevel.normal} | VIP: ${stats.codes.byLevel.vip} | SVIP: ${stats.codes.byLevel.svip}
                    </div>
                </div>
                
                <div class="stat-card">
                    <h3>📦 资源统计</h3>
                    <div class="stat-number">${stats.resources.total}</div>
                    <div class="stat-details">
                        ${Object.entries(stats.resources.byCategory).map(([k,v]) => `${k}: ${v}`).join(' | ') || '暂无分类'}
                    </div>
                </div>
                
                <div class="stat-card">
                    <h3>🔑 授权统计</h3>
                    <div class="stat-number">${stats.licenses.total}</div>
                </div>
                
                <div class="stat-card">
                    <h3>📅 预约统计</h3>
                    <div class="stat-number">${stats.bookings.total}</div>
                    <div class="stat-details">
                        待确认: ${stats.bookings.pending} | 已确认: ${stats.bookings.confirmed} | 
                        已完成: ${stats.bookings.completed} | 已取消: ${stats.bookings.cancelled}
                    </div>
                </div>
                
                <div class="stat-card">
                    <h3>💰 充值统计</h3>
                    <div class="stat-number">${stats.recharges.total}</div>
                    <div class="stat-details">
                        待审核: ${stats.recharges.pending} | 已批准: ${stats.recharges.approved}
                        <br>
                        总金额: ¥${stats.recharges.totalAmount.toFixed(2)}
                    </div>
                </div>
                
                <div class="stat-card">
                    <h3>🎨 定制订单</h3>
                    <div class="stat-number">${stats.customOrders.total}</div>
                    <div class="stat-details">
                        待处理: ${stats.customOrders.pending} | 已报价: ${stats.customOrders.quoted} | 
                        已接受: ${stats.customOrders.accepted} | 已完成: ${stats.customOrders.completed}
                    </div>
                </div>
                
                <div class="stat-card">
                    <h3>💬 论坛统计</h3>
                    <div class="stat-number">${stats.forumPosts.total}</div>
                    <div class="stat-details">总回复: ${stats.forumPosts.totalReplies}</div>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('加载统计总览失败:', error);
        const content = document.getElementById('statisticsContent');
        if (content) {
            content.innerHTML = '<p style="padding:20px;text-align:center;">加载失败: ' + error.message + '</p>';
        }
    }
}

async function loadStatisticsUsers() {
    const content = document.getElementById('statisticsContent');
    content.innerHTML = `
        <div class="statistics-filters">
            <input type="text" id="statSearchUser" placeholder="搜索用户..." onkeyup="filterStatisticsUsers()">
            <select id="statFilterLevel" onchange="filterStatisticsUsers()">
                <option value="">所有等级</option>
                <option value="normal">普通</option>
                <option value="vip">VIP</option>
                <option value="svip">SVIP</option>
            </select>
            <select id="statFilterStatus" onchange="filterStatisticsUsers()">
                <option value="">所有状态</option>
                <option value="pending">待审核</option>
                <option value="approved">已批准</option>
                <option value="rejected">已拒绝</option>
            </select>
            <select id="statSortBy" onchange="filterStatisticsUsers()">
                <option value="createTime">注册时间</option>
                <option value="stats.downloads">下载数</option>
                <option value="stats.licenses">授权数</option>
                <option value="stats.bookings">预约数</option>
                <option value="stats.totalRechargeAmount">充值金额</option>
            </select>
            <select id="statSortOrder" onchange="filterStatisticsUsers()">
                <option value="desc">降序</option>
                <option value="asc">升序</option>
            </select>
        </div>
        <div class="statistics-table">
            <table>
                <thead>
                    <tr>
                        <th>姓名</th>
                        <th>等级</th>
                        <th>状态</th>
                        <th>下载</th>
                        <th>授权</th>
                        <th>预约</th>
                        <th>时长</th>
                        <th>充值</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody id="statUsersTableBody"></tbody>
            </table>
        </div>
    `;
    
    await filterStatisticsUsers();
}

async function filterStatisticsUsers() {
    try {
        const search = document.getElementById('statSearchUser')?.value || '';
        const level = document.getElementById('statFilterLevel')?.value || '';
        const status = document.getElementById('statFilterStatus')?.value || '';
        const sortBy = document.getElementById('statSortBy')?.value || 'createTime';
        const order = document.getElementById('statSortOrder')?.value || 'desc';
        
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (level) params.append('level', level);
        if (status) params.append('status', status);
        if (sortBy) params.append('sortBy', sortBy);
        if (order) params.append('order', order);
        
        const result = await apiRequest(`/statistics/users?${params}`);
        console.log('Statistics users result:', result);
        
        if (result.code === 0) {
            allStatisticsUsers = result.data || [];
        } else {
            allStatisticsUsers = [];
        }
        
        renderStatisticsUsersTable();
    } catch (error) {
        console.error('加载用户统计失败:', error);
        allStatisticsUsers = [];
        renderStatisticsUsersTable();
    }
}

function renderStatisticsUsersTable() {
    const tbody = document.getElementById('statUsersTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = allStatisticsUsers.map(user => `
        <tr>
            <td>${user.name || user.username}</td>
            <td><span class="badge badge-${user.level}">${user.level.toUpperCase()}</span></td>
            <td><span class="badge badge-${user.status}">${user.status === 'approved' ? '已批准' : user.status === 'pending' ? '待审核' : '已拒绝'}</span></td>
            <td>${user.stats.downloads} (${user.stats.uniqueDownloads})</td>
            <td>${user.stats.licenses}</td>
            <td>${user.stats.bookings} (${user.stats.completedBookings})</td>
            <td>${user.stats.usedDuration}/${user.stats.totalDuration}分</td>
            <td>¥${user.stats.totalRechargeAmount.toFixed(2)}</td>
            <td><button class="btn-small" onclick="viewStatisticsUserDetail(${user.id})">查看</button></td>
        </tr>
    `).join('');
}

async function viewStatisticsUserDetail(userId) {
    try {
        const result = await apiRequest(`/statistics/users/${userId}`);
        console.log('User detail result:', result);
        
        if (result.code !== 0) {
            alert('加载失败: ' + (result.error || '未知错误'));
            return;
        }
        
        const data = result.data;
        
        const detail = `
用户: ${data.user.name} (${data.user.username})
等级: ${data.user.level} | 状态: ${data.user.status}
手机: ${data.user.phone || '无'} | 邮箱: ${data.user.email || '无'}
注册时间: ${data.user.createTime || '无'}
最后登录: ${data.user.lastLoginTime || '无'}

时长: ${data.duration.used}/${data.duration.total} 分钟 (剩余: ${data.duration.remaining} 分钟)

下载: ${data.downloads.length} 次
授权: ${data.licenses.length} 次
预约: ${data.bookings.length} 次
充值: ${data.recharges.length} 次
定制订单: ${data.customOrders.length} 个
论坛帖子: ${data.forumPosts.length} 个
        `;
        
        alert(detail);
    } catch (error) {
        console.error('查看用户详情失败:', error);
        alert('加载失败');
    }
}

async function loadStatisticsCharts() {
    const content = document.getElementById('statisticsContent');
    content.innerHTML = `
        <div class="statistics-filters">
            <label>图表类型:</label>
            <select id="chartType" onchange="updateStatisticsChart()">
                <option value="users">用户注册</option>
                <option value="downloads">下载统计</option>
                <option value="bookings">预约统计</option>
                <option value="recharges">充值统计</option>
                <option value="customOrders">定制订单</option>
            </select>
            <label>时间范围:</label>
            <select id="chartDays" onchange="updateStatisticsChart()">
                <option value="7">最近7天</option>
                <option value="14">最近14天</option>
                <option value="30" selected>最近30天</option>
                <option value="60">最近60天</option>
                <option value="90">最近90天</option>
            </select>
        </div>
        <div class="chart-wrapper">
            <canvas id="statisticsChart"></canvas>
        </div>
    `;
    
    await updateStatisticsChart();
}

async function updateStatisticsChart() {
    const type = document.getElementById('chartType')?.value || 'users';
    const days = document.getElementById('chartDays')?.value || 30;
    
    try {
        const result = await apiRequest(`/statistics/charts/${type}?days=${days}`);
        console.log('Chart data result:', result);
        
        if (result.code !== 0) {
            console.error('Chart load failed:', result.error);
            return;
        }
        
        const chartData = result.data;
        
        if (statisticsChart) {
            statisticsChart.destroy();
        }
        
        const ctx = document.getElementById('statisticsChart');
        if (!ctx) return;
        
        statisticsChart = new Chart(ctx.getContext('2d'), {
            type: 'line',
            data: {
                labels: chartData.labels,
                datasets: chartData.datasets.map((ds, idx) => ({
                    ...ds,
                    borderColor: idx === 0 ? '#6366f1' : '#8b5cf6',
                    backgroundColor: idx === 0 ? 'rgba(99, 102, 241, 0.1)' : 'rgba(139, 92, 246, 0.1)',
                    tension: 0.4,
                    fill: true
                }))
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: true, position: 'top' },
                    title: { display: true, text: `${type.toUpperCase()} - 最近 ${days} 天` }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    } catch (error) {
        console.error('加载图表失败:', error);
    }
}

async function loadStatisticsTimeline() {
    const content = document.getElementById('statisticsContent');
    content.innerHTML = `
        <div class="statistics-filters">
            <label>活动类型:</label>
            <select id="timelineType" onchange="updateStatisticsTimeline()">
                <option value="">全部活动</option>
                <option value="users">用户注册</option>
                <option value="downloads">代码下载</option>
                <option value="licenses">授权记录</option>
                <option value="bookings">课程预约</option>
                <option value="recharges">充值记录</option>
                <option value="customOrders">定制订单</option>
            </select>
            <label>开始日期:</label>
            <input type="date" id="startDate" onchange="updateStatisticsTimeline()">
            <label>结束日期:</label>
            <input type="date" id="endDate" onchange="updateStatisticsTimeline()">
        </div>
        <div class="timeline-container" id="timelineContainer"></div>
    `;
    
    await updateStatisticsTimeline();
}

async function updateStatisticsTimeline() {
    const type = document.getElementById('timelineType')?.value || '';
    const startDate = document.getElementById('startDate')?.value || '';
    const endDate = document.getElementById('endDate')?.value || '';
    
    try {
        const params = new URLSearchParams();
        if (type) params.append('type', type);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        
        const result = await apiRequest(`/statistics/timeline?${params}`);
        console.log('Timeline result:', result);
        
        const timeline = (result.code === 0 ? result.data : []) || [];
        
        const container = document.getElementById('timelineContainer');
        if (!container) return;
        
        container.innerHTML = timeline.map(item => `
            <div class="timeline-item">
                <div class="timeline-date">${item.date || '无日期'}</div>
                <div class="timeline-type">${item.type}</div>
                <div class="timeline-user"><strong>${item.user || '未知用户'}</strong></div>
                ${item.details ? `<div class="timeline-details">${item.details}</div>` : ''}
            </div>
        `).join('') || '<p style="text-align:center;padding:20px;">暂无数据</p>';
    } catch (error) {
        console.error('加载时间线失败:', error);
    }
}


// ==================== 公告系统 ====================

let allAnnouncements = [];

async function loadAnnouncements() {
    try {
        const result = await apiRequest('/announcements/active');
        if (result.code === 0) {
            // 获取已关闭的公告ID列表
            const closedAnnouncements = JSON.parse(localStorage.getItem('closedAnnouncements') || '[]');
            // 过滤掉已关闭的公告和不展示的公告
            allAnnouncements = (result.data || []).filter(ann => 
                !closedAnnouncements.includes(ann.id) && ann.visible !== false
            );
            displayAnnouncements();
        }
    } catch (error) {
        console.error('加载公告失败:', error);
    }
}

function displayAnnouncements() {
    const container = document.getElementById('announcementsContainer');
    if (!container) return;
    
    if (allAnnouncements.length === 0) {
        container.innerHTML = '';
        container.style.display = 'none';
        return;
    }
    
    const html = allAnnouncements.map(ann => `
        <div class="announcement announcement-${ann.type || 'info'}">
            <div class="announcement-icon">${getAnnouncementIcon(ann.type)}</div>
            <div class="announcement-content">
                <div class="announcement-title">${escapeHtml(ann.title)}</div>
                <div class="announcement-text">${renderMarkdown(ann.content)}</div>
                <div class="announcement-time">${formatTime(ann.createTime)}</div>
            </div>
            <button class="announcement-close" onclick="closeAnnouncement(${ann.id})">×</button>
        </div>
    `).join('');
    
    container.innerHTML = html;
    container.style.display = 'block';
}

function getAnnouncementIcon(type) {
    const icons = {
        info: '📢',
        warning: '⚠️',
        success: '✅',
        error: '❌'
    };
    return icons[type] || icons.info;
}

function closeAnnouncement(id) {
    const closedAnnouncements = JSON.parse(localStorage.getItem('closedAnnouncements') || '[]');
    if (!closedAnnouncements.includes(id)) {
        closedAnnouncements.push(id);
        localStorage.setItem('closedAnnouncements', JSON.stringify(closedAnnouncements));
    }
    
    allAnnouncements = allAnnouncements.filter(a => a.id !== id);
    displayAnnouncements();
}

// 简单的Markdown渲染函数 - 自动识别格式
function renderMarkdown(text) {
    if (!text) return '';
    
    let html = escapeHtml(text);
    
    // 自动识别URL并转换为链接
    html = html.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" style="color:#3b82f6;text-decoration:underline;">$1</a>');
    
    // 标题 (## 标题)
    html = html.replace(/^### (.+)$/gm, '<h4 style="margin:12px 0 8px 0;font-size:1.05em;font-weight:700;color:#1f2937;">$1</h4>');
    html = html.replace(/^## (.+)$/gm, '<h3 style="margin:12px 0 8px 0;font-size:1.15em;font-weight:700;color:#1f2937;">$1</h3>');
    html = html.replace(/^# (.+)$/gm, '<h2 style="margin:12px 0 8px 0;font-size:1.3em;font-weight:700;color:#1f2937;">$1</h2>');
    
    // 粗体 **文字** 或 __文字__
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong style="font-weight:700;color:#1f2937;">$1</strong>');
    html = html.replace(/__(.+?)__/g, '<strong style="font-weight:700;color:#1f2937;">$1</strong>');
    
    // 斜体 *文字* 或 _文字_
    html = html.replace(/\*(.+?)\*/g, '<em style="font-style:italic;">$1</em>');
    html = html.replace(/_(.+?)_/g, '<em style="font-style:italic;">$1</em>');
    
    // 删除线 ~~文字~~
    html = html.replace(/~~(.+?)~~/g, '<del style="text-decoration:line-through;opacity:0.7;">$1</del>');
    
    // 行内代码 `代码`
    html = html.replace(/`(.+?)`/g, '<code style="background:rgba(0,0,0,0.05);padding:2px 6px;border-radius:4px;font-family:\'Consolas\',\'Monaco\',\'Courier New\',monospace;font-size:0.9em;">$1</code>');
    
    // Markdown链接 [文字](url)
    html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" style="color:#3b82f6;text-decoration:underline;">$1</a>');
    
    // 无序列表 - 项目 或 * 项目
    html = html.replace(/^[\-\*] (.+)$/gm, '<li style="margin:5px 0;">$1</li>');
    html = html.replace(/(<li.*?<\/li>\s*)+/g, '<ul style="margin:10px 0;padding-left:20px;list-style-type:disc;">$&</ul>');
    
    // 有序列表 1. 项目
    html = html.replace(/^\d+\. (.+)$/gm, '<li style="margin:5px 0;">$1</li>');
    
    // 分隔线 --- 或 ***
    html = html.replace(/^(---|\*\*\*)$/gm, '<hr style="border:none;border-top:2px solid #e5e7eb;margin:15px 0;">');
    
    // 引用 > 文字
    html = html.replace(/^&gt; (.+)$/gm, '<blockquote style="border-left:4px solid #3b82f6;padding-left:15px;margin:10px 0;color:#6b7280;font-style:italic;">$1</blockquote>');
    
    // 换行（两个空格+换行 或 直接换行）
    html = html.replace(/\n/g, '<br>');
    
    return html;
}

// HTML转义函数
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatTime(timeStr) {
    if (!timeStr) return '';
    const date = new Date(timeStr);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return '今天';
    if (days === 1) return '昨天';
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString('zh-CN');
}

// ==================== 管理后台 - 公告管理 ====================

async function loadAdminAnnouncements() {
    const container = document.getElementById('adminContent');
    container.innerHTML = `
        <div class="admin-announcements">
            <div class="admin-header">
                <h3>公告管理</h3>
                <button class="btn" onclick="showAnnouncementDialog()">+ 新建公告</button>
            </div>
            <div class="announcements-list" id="announcementsList"></div>
        </div>
    `;
    
    await refreshAnnouncementsList();
}

async function refreshAnnouncementsList() {
    try {
        const result = await apiRequest('/announcements');
        if (result.code === 0) {
            const announcements = result.data || [];
            renderAnnouncementsList(announcements);
        }
    } catch (error) {
        console.error('加载公告列表失败:', error);
    }
}

function renderAnnouncementsList(announcements) {
    const container = document.getElementById('announcementsList');
    if (!container) return;
    
    if (announcements.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:40px;color:#999;">暂无公告</p>';
        return;
    }
    
    container.innerHTML = announcements.map(ann => `
        <div class="announcement-item announcement-${ann.type}">
            <div class="announcement-item-header">
                <span class="announcement-badge">${getAnnouncementIcon(ann.type)} ${ann.type.toUpperCase()}</span>
                <div style="display:flex;gap:8px;align-items:center;">
                    ${ann.visible !== false ? '<span style="padding:4px 8px;background:#dcfce7;color:#166534;border-radius:4px;font-size:0.75rem;">👁️ 展示中</span>' : '<span style="padding:4px 8px;background:#fee2e2;color:#991b1b;border-radius:4px;font-size:0.75rem;">🔒 仅后台</span>'}
                    <span class="announcement-status ${ann.status}">${ann.status === 'active' ? '活动中' : '已停用'}</span>
                </div>
            </div>
            <h4>${escapeHtml(ann.title)}</h4>
            <p>${escapeHtml(ann.content.substring(0, 100))}${ann.content.length > 100 ? '...' : ''}</p>
            <div class="announcement-meta">
                <span>优先级: ${ann.priority || 0}</span>
                <span>创建时间: ${formatTime(ann.createTime)}</span>
            </div>
            <div class="announcement-actions">
                <button class="btn-small" onclick="editAnnouncement(${ann.id})">编辑</button>
                <button class="btn-small btn-danger" onclick="deleteAnnouncement(${ann.id})">删除</button>
            </div>
        </div>
    `).join('');
}

function showAnnouncementDialog(announcement = null) {
    const isEdit = !!announcement;
    const dialogHTML = `
        <div class="dialog-overlay" id="announcementDialog" onclick="if(event.target===this) closeAnnouncementDialog()">
            <div class="dialog-content" style="max-width:800px;">
                <div class="dialog-header">
                    <h3>${isEdit ? '编辑公告' : '新建公告'}</h3>
                    <button class="dialog-close" onclick="closeAnnouncementDialog()">×</button>
                </div>
                <div class="dialog-body">
                    <div class="form-group">
                        <label>标题 *</label>
                        <input type="text" id="annTitle" value="${announcement?.title || ''}" placeholder="请输入公告标题">
                    </div>
                    <div class="form-group">
                        <label>内容 * <span style="color:#999;font-size:0.85rem;font-weight:normal;">（支持Markdown格式，也可直接输入文本）</span></label>
                        <textarea id="annContent" rows="8" placeholder="请输入公告内容，支持Markdown格式&#10;&#10;示例：&#10;**粗体** *斜体* ~~删除线~~ \`代码\`&#10;[链接文字](网址)&#10;- 列表项&#10;## 标题">${announcement?.content || ''}</textarea>
                        <div style="margin-top:8px;padding:12px;background:#f8f9fa;border-radius:6px;font-size:0.85rem;color:#666;">
                            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                                <strong>💡 Markdown语法提示</strong>
                                <button type="button" onclick="toggleMarkdownHelp()" style="background:none;border:none;color:#3b82f6;cursor:pointer;font-size:0.9rem;">查看示例</button>
                            </div>
                            <div id="markdownHelp" style="display:none;">
                                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
                                    <div><code>**粗体**</code> → <strong>粗体</strong></div>
                                    <div><code>*斜体*</code> → <em>斜体</em></div>
                                    <div><code>~~删除~~</code> → <del>删除</del></div>
                                    <div><code>\`代码\`</code> → <code>代码</code></div>
                                    <div><code>[链接](url)</code> → <a href="#">链接</a></div>
                                    <div><code>- 列表</code> → • 列表</div>
                                    <div><code>## 标题</code> → <strong>标题</strong></div>
                                    <div><code>网址</code> → 自动转链接</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>类型</label>
                            <select id="annType">
                                <option value="info" ${announcement?.type === 'info' ? 'selected' : ''}>📢 信息</option>
                                <option value="warning" ${announcement?.type === 'warning' ? 'selected' : ''}>⚠️ 警告</option>
                                <option value="success" ${announcement?.type === 'success' ? 'selected' : ''}>✅ 成功</option>
                                <option value="error" ${announcement?.type === 'error' ? 'selected' : ''}>❌ 错误</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>优先级 <span style="color:#999;font-size:0.85rem;font-weight:normal;">(数字越大越靠前)</span></label>
                            <input type="number" id="annPriority" value="${announcement?.priority || 0}" min="0" max="100">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>开始时间 <span style="color:#999;font-size:0.85rem;font-weight:normal;">(可选)</span></label>
                            <input type="datetime-local" id="annStartTime" value="${announcement?.startTime ? announcement.startTime.slice(0, 16) : ''}">
                        </div>
                        <div class="form-group">
                            <label>结束时间 <span style="color:#999;font-size:0.85rem;font-weight:normal;">(可选)</span></label>
                            <input type="datetime-local" id="annEndTime" value="${announcement?.endTime ? announcement.endTime.slice(0, 16) : ''}">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>状态</label>
                            <select id="annStatus">
                                <option value="active" ${announcement?.status === 'active' ? 'selected' : ''}>✅ 活动中</option>
                                <option value="inactive" ${announcement?.status === 'inactive' ? 'selected' : ''}>⏸️ 已停用</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="checkbox" id="annVisible" ${announcement?.visible !== false ? 'checked' : ''} style="width:auto;margin-right:8px;">
                                <span>在首页展示</span>
                                <span style="color:#999;font-size:0.85rem;font-weight:normal;margin-left:8px;">(取消勾选则仅在管理后台可见)</span>
                            </label>
                        </div>
                    </div>
                </div>
                <div class="dialog-footer">
                    <button class="btn btn-secondary" onclick="closeAnnouncementDialog()">取消</button>
                    <button class="btn btn-primary" onclick="saveAnnouncement(${isEdit ? announcement.id : 'null'})">${isEdit ? '💾 保存' : '✨ 创建'}</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', dialogHTML);
}

function toggleMarkdownHelp() {
    const help = document.getElementById('markdownHelp');
    if (help) {
        help.style.display = help.style.display === 'none' ? 'block' : 'none';
    }
}

function closeAnnouncementDialog() {
    const dialog = document.getElementById('announcementDialog');
    if (dialog) dialog.remove();
}

async function saveAnnouncement(id) {
    const title = document.getElementById('annTitle').value.trim();
    const content = document.getElementById('annContent').value.trim();
    const type = document.getElementById('annType').value;
    const priority = parseInt(document.getElementById('annPriority').value) || 0;
    const startTime = document.getElementById('annStartTime').value;
    const endTime = document.getElementById('annEndTime').value;
    const status = document.getElementById('annStatus').value;
    const visible = document.getElementById('annVisible').checked;
    
    if (!title || !content) {
        showToast('请填写标题和内容', 'error');
        return;
    }
    
    const data = {
        title,
        content,
        type,
        priority,
        startTime: startTime ? new Date(startTime).toISOString() : new Date().toISOString(),
        endTime: endTime ? new Date(endTime).toISOString() : null,
        status,
        visible
    };
    
    try {
        const result = id 
            ? await apiRequest(`/announcements/${id}`, { method: 'PUT', body: JSON.stringify(data) })
            : await apiRequest('/announcements', { method: 'POST', body: JSON.stringify(data) });
        
        if (result.code === 0) {
            showToast(id ? '公告已更新' : '公告已创建', 'success');
            closeAnnouncementDialog();
            await refreshAnnouncementsList();
            // 刷新首页公告显示
            await loadAnnouncements();
        } else {
            showToast('操作失败: ' + (result.message || result.error), 'error');
        }
    } catch (error) {
        console.error('保存公告失败:', error);
        showToast('保存失败', 'error');
    }
}

async function editAnnouncement(id) {
    try {
        const result = await apiRequest('/announcements');
        if (result.code === 0) {
            const announcement = result.data.find(a => a.id === id);
            if (announcement) {
                showAnnouncementDialog(announcement);
            }
        }
    } catch (error) {
        console.error('加载公告失败:', error);
    }
}

async function deleteAnnouncement(id) {
    if (!confirm('确定要删除这条公告吗？删除后用户将不再看到此公告。')) return;
    
    try {
        const result = await apiRequest(`/announcements/${id}`, { method: 'DELETE' });
        if (result.code === 0) {
            showToast('公告已删除', 'success');
            await refreshAnnouncementsList();
            // 从localStorage中移除该公告的关闭记录
            const closedAnnouncements = JSON.parse(localStorage.getItem('closedAnnouncements') || '[]');
            const newClosed = closedAnnouncements.filter(annId => annId !== id);
            localStorage.setItem('closedAnnouncements', JSON.stringify(newClosed));
            // 刷新首页公告显示
            await loadAnnouncements();
        } else {
            showToast('删除失败: ' + (result.message || result.error), 'error');
        }
    } catch (error) {
        console.error('删除公告失败:', error);
        showToast('删除失败', 'error');
    }
}


// ==================== 视图模式切换 ====================

let viewMode = localStorage.getItem('viewMode') || 'auto';

function initViewMode() {
    applyViewMode();
    addViewModeToggle();
}

function applyViewMode() {
    const body = document.body;
    body.classList.remove('desktop-mode', 'mobile-mode');
    
    if (viewMode === 'desktop') {
        body.classList.add('desktop-mode');
    } else if (viewMode === 'mobile') {
        body.classList.add('mobile-mode');
    } else {
        // Auto mode - based on screen size
        if (window.innerWidth <= 768) {
            body.classList.add('mobile-mode');
        } else {
            body.classList.add('desktop-mode');
        }
    }
}

function addViewModeToggle() {
    const header = document.querySelector('.header-actions');
    if (!header) return;
    
    const toggle = document.createElement('button');
    toggle.className = 'view-mode-toggle';
    toggle.innerHTML = getViewModeIcon();
    toggle.title = 'Switch View Mode';
    toggle.onclick = toggleViewMode;
    
    header.insertBefore(toggle, header.firstChild);
}

function getViewModeIcon() {
    if (viewMode === 'desktop') return '🖥️';
    if (viewMode === 'mobile') return '📱';
    return '🔄';
}

function toggleViewMode() {
    const modes = ['auto', 'desktop', 'mobile'];
    const currentIndex = modes.indexOf(viewMode);
    viewMode = modes[(currentIndex + 1) % modes.length];
    
    localStorage.setItem('viewMode', viewMode);
    applyViewMode();
    
    const toggle = document.querySelector('.view-mode-toggle');
    if (toggle) {
        toggle.innerHTML = getViewModeIcon();
    }
    
    // Show notification
    showNotification(`View mode: ${viewMode}`);
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Initialize view mode on load
window.addEventListener('load', initViewMode);
window.addEventListener('resize', () => {
    if (viewMode === 'auto') {
        applyViewMode();
    }
});


// ==================== 邮件通知管理 ====================

async function loadAdminEmail() {
    const container = document.getElementById('adminContent');
    container.innerHTML = `
        <div style="max-width:800px;margin:0 auto;">
            <h3 style="margin-bottom:2rem;">📧 邮件通知管理</h3>
            
            <!-- 管理员邮箱列表 -->
            <div style="background:white;padding:2rem;border-radius:12px;margin-bottom:2rem;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
                    <h4 style="margin:0;">管理员邮箱列表</h4>
                    <button onclick="showAddEmailDialog()" class="btn btn-primary">+ 添加邮箱</button>
                </div>
                <p style="color:#666;margin-bottom:1.5rem;">
                    💡 添加的邮箱将接收新用户注册通知、预约提醒等管理员通知
                </p>
                <div id="adminEmailsList"></div>
            </div>
            
            <!-- 测试邮件 -->
            <div style="background:white;padding:2rem;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
                <h4 style="margin:0 0 1rem 0;">测试邮件发送</h4>
                <p style="color:#666;margin-bottom:1.5rem;">
                    发送一封测试邮件，检查邮件服务是否正常工作
                </p>
                <div style="display:flex;gap:1rem;">
                    <input type="email" id="testEmailInput" placeholder="输入测试邮箱地址" style="flex:1;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
                    <button onclick="sendTestEmail()" class="btn btn-primary">发送测试邮件</button>
                </div>
            </div>
        </div>
    `;
    
    await refreshAdminEmailsList();
}

async function refreshAdminEmailsList() {
    try {
        const result = await apiRequest('/email-settings');
        if (result.code === 0) {
            renderAdminEmailsList(result.data.adminEmails || []);
        }
    } catch (error) {
        console.error('加载管理员邮箱失败:', error);
    }
}

function renderAdminEmailsList(emails) {
    const container = document.getElementById('adminEmailsList');
    if (!container) return;
    
    if (emails.length === 0) {
        container.innerHTML = `
            <div style="text-align:center;padding:3rem;color:#999;background:#f8f9fa;border-radius:8px;">
                <div style="font-size:3rem;margin-bottom:1rem;">📭</div>
                <p>还没有添加管理员邮箱</p>
                <p style="font-size:0.9rem;">点击上方"添加邮箱"按钮开始添加</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div style="display:grid;gap:1rem;">
            ${emails.map((email, index) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:1rem;background:#f8f9fa;border-radius:8px;border-left:4px solid #3b82f6;">
                    <div style="display:flex;align-items:center;gap:1rem;">
                        <span style="font-size:1.5rem;">📧</span>
                        <div>
                            <div style="font-weight:600;color:#333;">${email}</div>
                            <div style="font-size:0.85rem;color:#666;">管理员邮箱 #${index + 1}</div>
                        </div>
                    </div>
                    <button onclick="removeAdminEmail('${email}')" style="padding:0.5rem 1rem;background:#ef4444;color:white;border:none;border-radius:6px;cursor:pointer;transition:all 0.2s;">
                        🗑️ 删除
                    </button>
                </div>
            `).join('')}
        </div>
    `;
}

function showAddEmailDialog() {
    const dialogHTML = `
        <div class="dialog-overlay" id="addEmailDialog" onclick="if(event.target===this) closeAddEmailDialog()">
            <div class="dialog-content" style="max-width:500px;">
                <div class="dialog-header">
                    <h3>添加管理员邮箱</h3>
                    <button class="dialog-close" onclick="closeAddEmailDialog()">×</button>
                </div>
                <div class="dialog-body">
                    <div class="form-group">
                        <label>邮箱地址 *</label>
                        <input type="email" id="newAdminEmail" placeholder="请输入邮箱地址" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
                    </div>
                    <div style="background:#eff6ff;padding:1rem;border-radius:8px;margin-top:1rem;">
                        <p style="margin:0;color:#1e40af;font-size:0.9rem;">
                            💡 <strong>提示：</strong>该邮箱将接收以下通知：
                        </p>
                        <ul style="margin:0.5rem 0 0 1.5rem;color:#1e40af;font-size:0.9rem;">
                            <li>新用户注册通知</li>
                            <li>预约申请通知</li>
                            <li>充值申请通知</li>
                            <li>定制订单通知</li>
                        </ul>
                    </div>
                </div>
                <div class="dialog-footer">
                    <button class="btn btn-secondary" onclick="closeAddEmailDialog()">取消</button>
                    <button class="btn btn-primary" onclick="addAdminEmail()">添加</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', dialogHTML);
    setTimeout(() => document.getElementById('newAdminEmail').focus(), 100);
}

function closeAddEmailDialog() {
    const dialog = document.getElementById('addEmailDialog');
    if (dialog) dialog.remove();
}

async function addAdminEmail() {
    const email = document.getElementById('newAdminEmail').value.trim();
    
    if (!email) {
        showToast('请输入邮箱地址', 'error');
        return;
    }
    
    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showToast('邮箱格式不正确', 'error');
        return;
    }
    
    try {
        const result = await apiRequest('/email-settings/add-admin-email', {
            method: 'POST',
            body: JSON.stringify({ email })
        });
        
        if (result.code === 0) {
            showToast('添加成功', 'success');
            closeAddEmailDialog();
            await refreshAdminEmailsList();
        } else {
            showToast(result.message || '添加失败', 'error');
        }
    } catch (error) {
        console.error('添加管理员邮箱失败:', error);
        showToast('添加失败', 'error');
    }
}

async function removeAdminEmail(email) {
    if (!confirm(`确定要删除邮箱 "${email}" 吗？`)) return;
    
    try {
        const result = await apiRequest('/email-settings/remove-admin-email', {
            method: 'DELETE',
            body: JSON.stringify({ email })
        });
        
        if (result.code === 0) {
            showToast('删除成功', 'success');
            await refreshAdminEmailsList();
        } else {
            showToast(result.message || '删除失败', 'error');
        }
    } catch (error) {
        console.error('删除管理员邮箱失败:', error);
        showToast('删除失败', 'error');
    }
}

async function sendTestEmail() {
    const email = document.getElementById('testEmailInput').value.trim();
    
    if (!email) {
        showToast('请输入测试邮箱地址', 'error');
        return;
    }
    
    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showToast('邮箱格式不正确', 'error');
        return;
    }
    
    showToast('正在发送测试邮件...', 'info');
    
    try {
        const result = await apiRequest('/email-settings/test-email', {
            method: 'POST',
            body: JSON.stringify({ email })
        });
        
        if (result.code === 0) {
            showToast('测试邮件发送成功，请查收', 'success');
            document.getElementById('testEmailInput').value = '';
        } else {
            showToast(result.message || '发送失败', 'error');
        }
    } catch (error) {
        console.error('发送测试邮件失败:', error);
        showToast('发送失败', 'error');
    }
}
