// ========== 增强的代码管理功能 ==========

// 预设标签
const PRESET_TAGS = [
    '免疫荧光', '免疫组化', 'WB', '面积分析', '计数',
    '图像处理', '数据分析', '统计分析', '细胞培养', '分子克隆'
];

// 标签颜色映射
const TAG_COLORS = {
    '免疫荧光': '#9333ea',
    '免疫组化': '#3b82f6',
    'WB': '#10b981',
    '面积分析': '#f97316',
    '计数': '#ef4444',
    '图像处理': '#06b6d4',
    '数据分析': '#ec4899',
    '统计分析': '#eab308',
    '细胞培养': '#8b5cf6',
    '分子克隆': '#14b8a6'
};

// 拖拽上传代码（前端读取，不上传到服务器）
function setupCodeDragDrop() {
    const dropZone = document.getElementById('codeDropZone');
    if (!dropZone) return;
    
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.add('drag-over');
        }, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.remove('drag-over');
        }, false);
    });
    
    dropZone.addEventListener('drop', handleCodeDrop, false);
}

async function handleCodeDrop(e) {
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        await readCodeFile(files[0]);
    }
}

// 前端读取代码文件
async function readCodeFile(file) {
    // 检查文件扩展名
    const fileName = file.name;
    const ext = fileName.substring(fileName.lastIndexOf('.')).toLowerCase();
    
    if (ext !== '.ijm') {
        alert('只支持 .ijm 格式的 ImageJ Macro 文件');
        return;
    }
    
    // 检查文件大小（限制1MB）
    if (file.size > 1024 * 1024) {
        alert('文件大小不能超过 1MB');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const content = e.target.result;
        
        // 自动填充表单
        const title = fileName.replace('.ijm', '');
        document.getElementById('codeTitle').value = title;
        document.getElementById('codeContent').value = content;
        
        // 尝试从代码注释中提取描述
        const lines = content.split('\n');
        const commentLines = lines.filter(line => line.trim().startsWith('//')).slice(0, 3);
        if (commentLines.length > 0) {
            const description = commentLines.map(line => line.replace('//', '').trim()).join(' ');
            document.getElementById('codeDescription').value = description;
        }
        
        alert('文件读取成功！已自动识别标题和内容');
    };
    
    reader.onerror = function() {
        alert('文件读取失败，请重试');
    };
    
    reader.readAsText(file, 'UTF-8');
}

// 选择文件上传
function selectCodeFile() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.ijm';
    input.onchange = (e) => {
        if (e.target.files.length > 0) {
            readCodeFile(e.target.files[0]);
        }
    };
    input.click();
}

// 渲染标签选择器
function renderTagSelector() {
    const container = document.getElementById('tagSelector');
    if (!container) return;
    
    const html = `
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;">
            ${PRESET_TAGS.map(tag => `
                <label style="display:inline-flex;align-items:center;gap:0.3rem;padding:0.5rem 1rem;border:2px solid ${TAG_COLORS[tag] || '#999'};border-radius:20px;cursor:pointer;transition:all 0.3s;">
                    <input type="checkbox" value="${tag}" onchange="updateSelectedTags()" style="margin:0;">
                    <span style="font-weight:600;color:${TAG_COLORS[tag] || '#999'};">${tag}</span>
                </label>
            `).join('')}
        </div>
        <div style="display:flex;gap:0.5rem;align-items:center;">
            <input type="text" id="customTag" placeholder="自定义标签" onkeypress="addCustomTag(event)" style="flex:1;padding:0.8rem;border:2px solid #ddd;border-radius:8px;">
            <button onclick="addCustomTagButton()" class="btn btn-primary" style="padding:0.8rem 1.5rem;">添加</button>
        </div>
        <p style="font-size:0.85rem;color:#666;margin:0.5rem 0 0 0;">💡 按回车或点击"添加"按钮添加自定义标签</p>
        <div id="selectedTagsDisplay" style="margin-top:1rem;"></div>
    `;
    
    container.innerHTML = html;
}

function updateSelectedTags() {
    const checkboxes = document.querySelectorAll('#tagSelector input[type="checkbox"]:checked');
    const tags = Array.from(checkboxes).map(cb => cb.value);
    displaySelectedTags(tags);
}

function addCustomTag(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        addCustomTagButton();
    }
}

// 添加自定义标签（按钮）
function addCustomTagButton() {
    const input = document.getElementById('customTag');
    const tag = input.value.trim();
    
    if (tag) {
        const checkboxes = document.querySelectorAll('#tagSelector input[type="checkbox"]');
        const tags = Array.from(checkboxes).filter(cb => cb.checked).map(cb => cb.value);
        
        // 检查是否已存在
        if (!tags.includes(tag)) {
            tags.push(tag);
            displaySelectedTags(tags);
        }
        
        input.value = '';
    }
}

function displaySelectedTags(tags) {
    const display = document.getElementById('selectedTagsDisplay');
    if (!display) return;
    
    if (tags.length === 0) {
        display.innerHTML = '<p style="color:#999;">未选择标签</p>';
        return;
    }
    
    display.innerHTML = `
        <p style="font-weight:600;margin-bottom:0.5rem;">已选择的标签：</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
            ${tags.map(tag => `
                <span style="display:inline-flex;align-items:center;gap:0.5rem;padding:0.4rem 1rem;background:${TAG_COLORS[tag] || '#999'};color:white;border-radius:20px;font-weight:600;">
                    ${tag}
                    <button onclick="removeTag('${tag}')" style="background:none;border:none;color:white;cursor:pointer;padding:0;font-size:1.2rem;line-height:1;">×</button>
                </span>
            `).join('')}
        </div>
    `;
}

// 删除标签
function removeTag(tagToRemove) {
    // 取消勾选对应的复选框
    const checkboxes = document.querySelectorAll('#tagSelector input[type="checkbox"]');
    checkboxes.forEach(cb => {
        if (cb.value === tagToRemove) {
            cb.checked = false;
        }
    });
    
    // 更新显示
    const tags = Array.from(checkboxes).filter(cb => cb.checked).map(cb => cb.value);
    displaySelectedTags(tags);
}

function getSelectedTags() {
    const checkboxes = document.querySelectorAll('#tagSelector input[type="checkbox"]:checked');
    const tags = Array.from(checkboxes).map(cb => cb.value);
    
    // 添加自定义标签（从显示区域获取）
    const display = document.getElementById('selectedTagsDisplay');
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

// 提交增强的代码
async function submitEnhancedCode() {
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

// 显示增强的代码列表（用户端）
function displayEnhancedCodes(codes) {
    const container = document.getElementById('codesList');
    
    if (codes.length === 0) {
        container.innerHTML = '<p class="text-center">暂无代码</p>';
        return;
    }
    
    container.innerHTML = codes.map(code => `
        <div class="enhanced-code-card" onclick="viewEnhancedCode(${code.id})">
            <div class="code-card-header">
                <h3>${code.title} ${code.locked ? '🔒' : ''}</h3>
                <span class="badge badge-level">${getLevelText(code.requiredLevel)}</span>
            </div>
            
            <div class="code-card-purpose">
                <strong>功能：</strong>${code.purpose || code.description || '暂无描述'}
            </div>
            
            ${code.tags && code.tags.length > 0 ? `
                <div class="code-card-tags">
                    ${code.tags.map(tag => `
                        <span class="tag" style="background:${TAG_COLORS[tag] || '#999'};">${tag}</span>
                    `).join('')}
                </div>
            ` : ''}
            
            <div class="code-card-meta">
                <span>🕒 ${formatDate(code.updateTime || code.createTime)}</span>
            </div>
            
            <div class="code-card-stats">
                <span>❤️ ${code.likes || 0}</span>
                <span>⭐ ${code.favorites || 0}</span>
                <span>💬 ${code.comments ? code.comments.length : 0}</span>
            </div>
            
            ${code.locked ? '<div class="locked-overlay">需要升级</div>' : ''}
        </div>
    `).join('');
}

// HTML 转义函数（全局）
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return '今天';
    if (days === 1) return '昨天';
    if (days < 7) return `${days}天前`;
    if (days < 30) return `${Math.floor(days / 7)}周前`;
    if (days < 365) return `${Math.floor(days / 30)}个月前`;
    return date.toLocaleDateString();
}

// 查看增强的代码详情
async function viewEnhancedCode(codeId) {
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

async function displayEnhancedCodeDetail(code, downloadInfo) {
    console.log('=== displayEnhancedCodeDetail 被调用 ===');
    console.log('代码数据:', code);
    console.log('下载信息:', downloadInfo);
    
    const container = document.getElementById('codeDetail');
    
    if (!container) {
        console.error('❌ 找不到 codeDetail 容器！');
        return;
    }
    
    // 获取互动状态
    const interactionResult = await apiRequest(`/interactions/status?userId=${currentUser.id}&itemType=code&itemId=${code.id}`);
    const { liked, favorited } = interactionResult.data || { liked: false, favorited: false };
    
    // 获取评论
    const commentsResult = await apiRequest(`/interactions/comments?itemType=code&itemId=${code.id}`);
    const allComments = commentsResult.data || [];
    
    const fileName = `${code.title}.ijm`;
    
    // 确保代码内容存在
    const codeContent = code.code || '';
    
    console.log('代码内容长度:', codeContent.length);
    
    // 代码预览（只显示前10行）
    const codeLines = codeContent.split('\n');
    const previewLines = codeLines.slice(0, 10);
    const hasMore = codeLines.length > 10;
    
    // 转义代码预览内容
    const escapedPreview = escapeHtml(previewLines.join('\n'));
    
    // 分离主评论和回复
    const mainComments = allComments.filter(c => !c.parentId);
    const replies = allComments.filter(c => c.parentId);
    
    // 构建评论HTML
    function buildCommentHTML(comment, isReply = false) {
        const commentReplies = replies.filter(r => r.parentId === comment.id);
        const canDelete = currentUser && (currentUser.id === comment.userId || currentUser.role === 'admin');
        const userAvatar = comment.userAvatar || '😀';
        
        return `
            <div class="comment-item ${isReply ? 'comment-reply' : ''}" style="${isReply ? 'margin-left:2rem;border-left:3px solid #e0e0e0;padding-left:1rem;' : ''}">
                <div class="comment-header" style="display:flex;align-items:center;gap:0.5rem;">
                    <span style="font-size:1.5rem;">${userAvatar}</span>
                    <strong>${escapeHtml(comment.userName)}</strong>
                    <span>${formatDate(comment.timestamp)}</span>
                </div>
                <div class="comment-content">${escapeHtml(comment.content)}</div>
                <div class="comment-actions" style="margin-top:0.5rem;display:flex;gap:1rem;font-size:0.85rem;">
                    <button onclick="replyToComment(${comment.id}, '${escapeHtml(comment.userName)}', 'code', ${code.id})" style="background:none;border:none;color:#5a9fd4;cursor:pointer;padding:0;">
                        💬 回复
                    </button>
                    ${canDelete ? `
                        <button onclick="deleteComment(${comment.id}, 'code', ${code.id})" style="background:none;border:none;color:#e74c3c;cursor:pointer;padding:0;">
                            🗑️ 删除
                        </button>
                    ` : ''}
                </div>
                ${commentReplies.length > 0 ? `
                    <div class="comment-replies" style="margin-top:1rem;">
                        ${commentReplies.map(reply => buildCommentHTML(reply, true)).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }
    
    container.innerHTML = `
        <div class="enhanced-code-detail">
            <div class="detail-header">
                <h2>${code.title}</h2>
                <div class="detail-tags">
                    ${code.tags && code.tags.length > 0 ? code.tags.map(tag => `
                        <span class="tag" style="background:${TAG_COLORS[tag] || '#999'};">${tag}</span>
                    `).join('') : ''}
                </div>
            </div>
            
            <div class="detail-info">
                <p><strong>功能用途：</strong>${code.purpose || code.description || '暂无描述'}</p>
                <p><strong>所需权限：</strong>${getLevelText(code.requiredLevel)}</p>
                <p><strong>更新时间：</strong>${formatDate(code.updateTime || code.createTime)}</p>
                <p><strong>代码行数：</strong>${codeLines.length} 行</p>
            </div>
            
            <div class="download-info">
                <p><strong>已下载/复制：</strong>${downloadInfo.downloadCount} / ${downloadInfo.maxDownloads === -1 ? '不限' : downloadInfo.maxDownloads}</p>
                <p><strong>剩余次数：</strong>${downloadInfo.remainingDownloads}</p>
                <p style="font-size:0.9rem;margin-top:1rem;">💡 ${downloadInfo.hasDownloaded ? '此代码已下载过，可重复复制/下载' : '复制或下载将消耗1次下载次数'}</p>
            </div>
            
            <!-- 代码预览 -->
            <div class="code-preview-box">
                <div class="code-preview-header">
                    <h4>📄 ${escapeHtml(fileName)}</h4>
                    <span class="code-preview-hint">代码预览（前10行）</span>
                </div>
                <pre class="code-preview-content"><code>${escapedPreview}</code></pre>
                ${hasMore ? `<div class="code-preview-more">... 还有 ${codeLines.length - 10} 行代码</div>` : ''}
            </div>
            
            <!-- 操作按钮 -->
            <div class="code-actions">
                <button onclick="copyCodeToClipboard(${code.id})" class="btn btn-primary">
                    📋 复制完整代码
                </button>
                <button onclick="downloadCodeAsFile(${code.id}, '${fileName}')" class="btn btn-primary">
                    ⬇️ 下载为 .ijm 文件
                </button>
            </div>
            
            <!-- 互动按钮 -->
            <div class="interaction-buttons">
                <button onclick="toggleLike('code', ${code.id})" class="btn-interaction ${liked ? 'active' : ''}" id="likeBtn">
                    ❤️ <span id="likeCount">${code.likes || 0}</span>
                </button>
                <button onclick="toggleFavorite('code', ${code.id})" class="btn-interaction ${favorited ? 'active' : ''}" id="favoriteBtn">
                    ⭐ <span id="favoriteCount">${code.favorites || 0}</span>
                </button>
                <button onclick="showCommentBox()" class="btn-interaction">
                    💬 <span id="commentCount">${allComments.length}</span>
                </button>
            </div>
            
            <!-- 评论区 -->
            <div class="comment-section">
                <div id="commentBox" style="display:none;margin-bottom:2rem;">
                    <h4>发表评论</h4>
                    <textarea id="commentContent" placeholder="写下你的评论..." rows="4" style="width:100%;padding:0.8rem;border:2px solid #ddd;border-radius:8px;"></textarea>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:1rem;">
                        <label style="display:flex;align-items:center;gap:0.5rem;">
                            <input type="checkbox" id="anonymousComment">
                            <span>匿名评论</span>
                        </label>
                        <div style="display:flex;gap:1rem;">
                            <button onclick="submitComment('code', ${code.id})" class="btn btn-primary">发表</button>
                            <button onclick="hideCommentBox()" class="btn btn-secondary">取消</button>
                        </div>
                    </div>
                </div>
                
                <div id="commentsList">
                    <h4>评论 (${allComments.length})</h4>
                    ${mainComments.length > 0 ? mainComments.map(comment => buildCommentHTML(comment)).join('') : '<p style="color:#999;text-align:center;">暂无评论</p>'}
                </div>
            </div>
        </div>
    `;
    
    console.log('✅ HTML 已渲染到页面');
    console.log('容器内容长度:', container.innerHTML.length);
    
    // 检查按钮是否存在
    setTimeout(() => {
        const copyBtn = document.querySelector('button[onclick*="copyCodeToClipboard"]');
        const downloadBtn = document.querySelector('button[onclick*="downloadCodeAsFile"]');
        const likeBtn = document.getElementById('likeBtn');
        
        console.log('复制按钮存在:', !!copyBtn);
        console.log('下载按钮存在:', !!downloadBtn);
        console.log('点赞按钮存在:', !!likeBtn);
    }, 100);
}

// 复制代码到剪贴板
async function copyCodeToClipboard(codeId) {
    const result = await apiRequest(`/codes/detail/${codeId}`);
    
    if (result.code !== 0 || !result.data) {
        alert('获取代码失败');
        return;
    }
    
    const codeContent = result.data.code || '';
    
    if (!codeContent) {
        alert('代码内容为空');
        return;
    }
    
    // 记录下载
    const downloadResult = await apiRequest('/codes/download', {
        method: 'POST',
        body: JSON.stringify({
            userId: currentUser.id,
            codeId: codeId
        })
    });
    
    if (downloadResult.code === 0) {
        // 复制到剪贴板
        navigator.clipboard.writeText(codeContent).then(() => {
            alert(`✅ 代码已复制到剪贴板！\n\n使用方法：\n1. 打开 ImageJ\n2. 新建脚本（Ctrl+N）\n3. 粘贴代码（Ctrl+V）\n4. 保存为 .ijm 文件\n\n剩余次数：${downloadResult.data.remainingDownloads}\n\n💡 提示：复制和下载共用次数限制`);
        }).catch(() => {
            alert('复制失败，请手动复制代码');
        });
    } else {
        alert(downloadResult.message || '下载失败');
    }
}

// 下载代码为文件
async function downloadCodeAsFile(codeId, fileName) {
    const result = await apiRequest(`/codes/detail/${codeId}`);
    
    if (result.code !== 0 || !result.data) {
        alert('获取代码失败');
        return;
    }
    
    const codeContent = result.data.code || '';
    
    if (!codeContent) {
        alert('代码内容为空');
        return;
    }
    
    // 记录下载
    const downloadResult = await apiRequest('/codes/download', {
        method: 'POST',
        body: JSON.stringify({
            userId: currentUser.id,
            codeId: codeId
        })
    });
    
    if (downloadResult.code === 0) {
        // 创建 Blob 并下载
        const blob = new Blob([codeContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        alert(`✅ 文件下载成功！\n\n文件名：${fileName}\n剩余次数：${downloadResult.data.remainingDownloads}\n\n💡 提示：复制和下载共用次数限制`);
    } else {
        alert(downloadResult.message || '下载失败');
    }
}

// 互动功能
async function toggleLike(itemType, itemId) {
    const result = await apiRequest('/interactions/like', {
        method: 'POST',
        body: JSON.stringify({
            userId: currentUser.id,
            itemType,
            itemId
        })
    });
    
    if (result.code === 0) {
        const btn = document.getElementById('likeBtn');
        const count = document.getElementById('likeCount');
        
        if (result.data.liked) {
            btn.classList.add('active');
            count.textContent = parseInt(count.textContent) + 1;
        } else {
            btn.classList.remove('active');
            count.textContent = parseInt(count.textContent) - 1;
        }
    }
}

async function toggleFavorite(itemType, itemId) {
    const result = await apiRequest('/interactions/favorite', {
        method: 'POST',
        body: JSON.stringify({
            userId: currentUser.id,
            itemType,
            itemId
        })
    });
    
    if (result.code === 0) {
        const btn = document.getElementById('favoriteBtn');
        const count = document.getElementById('favoriteCount');
        
        if (result.data.favorited) {
            btn.classList.add('active');
            count.textContent = parseInt(count.textContent) + 1;
        } else {
            btn.classList.remove('active');
            count.textContent = parseInt(count.textContent) - 1;
        }
    }
}

function showCommentBox() {
    document.getElementById('commentBox').style.display = 'block';
}

function hideCommentBox() {
    document.getElementById('commentBox').style.display = 'none';
    document.getElementById('commentContent').value = '';
    document.getElementById('anonymousComment').checked = false;
}

async function submitComment(itemType, itemId, parentId = null) {
    const content = document.getElementById('commentContent').value.trim();
    const anonymous = document.getElementById('anonymousComment').checked;
    
    if (!content) {
        alert('请输入评论内容');
        return;
    }
    
    console.log('提交评论:', { itemType, itemId, content, anonymous, parentId });
    
    const result = await apiRequest('/interactions/comment', {
        method: 'POST',
        body: JSON.stringify({
            userId: currentUser.id,
            itemType,
            itemId,
            content,
            anonymous,
            parentId
        })
    });
    
    console.log('评论提交结果:', result);
    
    if (result.code === 0) {
        // 清空输入框
        document.getElementById('commentContent').value = '';
        document.getElementById('anonymousComment').checked = false;
        hideCommentBox();
        
        // 等待一下再刷新，确保数据已保存
        setTimeout(async () => {
            await refreshComments(itemType, itemId);
            alert(parentId ? '回复成功！' : '评论成功！');
        }, 100);
    } else {
        alert('评论失败: ' + (result.message || '未知错误'));
    }
}

// 删除评论
async function deleteComment(commentId, itemType, itemId) {
    if (!confirm('确定要删除这条评论吗？')) {
        return;
    }
    
    const result = await apiRequest(`/interactions/comment/${commentId}`, {
        method: 'DELETE',
        body: JSON.stringify({
            userId: currentUser.id,
            isAdmin: currentUser.role === 'admin'
        })
    });
    
    if (result.code === 0) {
        alert('删除成功！');
        await refreshComments(itemType, itemId);
    } else {
        alert(result.message || '删除失败');
    }
}

// 回复评论
function replyToComment(commentId, userName, itemType, itemId) {
    showCommentBox();
    const textarea = document.getElementById('commentContent');
    textarea.placeholder = `回复 @${userName}...`;
    textarea.focus();
    
    // 修改提交按钮，传入 parentId
    const commentBox = document.getElementById('commentBox');
    const submitBtn = commentBox.querySelector('button[onclick*="submitComment"]');
    submitBtn.setAttribute('onclick', `submitComment('${itemType}', ${itemId}, ${commentId})`);
}

// 刷新评论列表
async function refreshComments(itemType, itemId) {
    console.log('刷新评论列表:', itemType, itemId);
    
    // 获取最新评论
    const commentsResult = await apiRequest(`/interactions/comments?itemType=${itemType}&itemId=${itemId}`);
    const allComments = commentsResult.data || [];
    
    console.log('获取到评论数量:', allComments.length);
    
    // 分离主评论和回复
    const mainComments = allComments.filter(c => !c.parentId);
    const replies = allComments.filter(c => c.parentId);
    
    // 更新评论数量
    const countElement = document.getElementById('commentCount');
    if (countElement) {
        countElement.textContent = allComments.length;
        console.log('更新评论数量显示:', allComments.length);
    }
    
    // 构建评论树
    function buildCommentHTML(comment, isReply = false) {
        const commentReplies = replies.filter(r => r.parentId === comment.id);
        const canDelete = currentUser && (currentUser.id === comment.userId || currentUser.role === 'admin');
        const userAvatar = comment.userAvatar || '😀';
        
        return `
            <div class="comment-item ${isReply ? 'comment-reply' : ''}" style="${isReply ? 'margin-left:2rem;border-left:3px solid #e0e0e0;padding-left:1rem;' : ''}">
                <div class="comment-header" style="display:flex;align-items:center;gap:0.5rem;">
                    <span style="font-size:1.5rem;">${userAvatar}</span>
                    <strong>${escapeHtml(comment.userName)}</strong>
                    <span>${formatDate(comment.timestamp)}</span>
                </div>
                <div class="comment-content">${escapeHtml(comment.content)}</div>
                <div class="comment-actions" style="margin-top:0.5rem;display:flex;gap:1rem;font-size:0.85rem;">
                    <button onclick="replyToComment(${comment.id}, '${escapeHtml(comment.userName)}', '${itemType}', ${itemId})" style="background:none;border:none;color:#5a9fd4;cursor:pointer;padding:0;">
                        💬 回复
                    </button>
                    ${canDelete ? `
                        <button onclick="deleteComment(${comment.id}, '${itemType}', ${itemId})" style="background:none;border:none;color:#e74c3c;cursor:pointer;padding:0;">
                            🗑️ 删除
                        </button>
                    ` : ''}
                </div>
                ${commentReplies.length > 0 ? `
                    <div class="comment-replies" style="margin-top:1rem;">
                        ${commentReplies.map(reply => buildCommentHTML(reply, true)).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }
    
    // 更新评论列表
    const commentsList = document.getElementById('commentsList');
    if (commentsList) {
        commentsList.innerHTML = `
            <h4>评论 (${allComments.length})</h4>
            ${mainComments.length > 0 ? mainComments.map(comment => buildCommentHTML(comment)).join('') : '<p style="color:#999;text-align:center;">暂无评论</p>'}
        `;
        console.log('评论列表已更新');
    } else {
        console.error('找不到 commentsList 元素');
    }
}
