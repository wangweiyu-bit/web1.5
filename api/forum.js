const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// 数据文件路径
const dataFile = path.join(__dirname, '../data/database.json');

// 读取数据
function readData() {
    try {
        const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
        if (!data.forumPosts) data.forumPosts = [];
        if (!data.forumReplies) data.forumReplies = [];
        if (!data.nextForumPostId) data.nextForumPostId = 1;
        if (!data.nextForumReplyId) data.nextForumReplyId = 1;
        return data;
    } catch (error) {
        console.error('读取数据失败:', error);
        return { forumPosts: [], forumReplies: [], users: [], nextForumPostId: 1, nextForumReplyId: 1 };
    }
}

// 保存数据
function saveData(data) {
    try {
        fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
        console.error('保存数据失败:', error);
    }
}

// 获取所有帖子列表
router.get('/posts', (req, res) => {
    try {
        const { userId, sort = 'latest' } = req.query;
        const data = readData();
        let posts = data.forumPosts || [];
        
        // 为每个帖子添加用户信息和统计
        posts = posts.map(post => {
            const author = data.users.find(u => u.id === post.userId);
            const replies = data.forumReplies.filter(r => r.postId === post.id);
            
            return {
                ...post,
                author: author ? {
                    id: author.id,
                    name: author.name,
                    level: author.level,
                    avatar: author.avatar || '😀'
                } : null,
                replyCount: replies.length,
                lastReplyTime: replies.length > 0 
                    ? replies[replies.length - 1].createTime 
                    : post.createTime
            };
        });
        
        // 排序
        if (sort === 'latest') {
            posts.sort((a, b) => new Date(b.lastReplyTime) - new Date(a.lastReplyTime));
        } else if (sort === 'hot') {
            posts.sort((a, b) => ((b.views || 0) + (b.likes || 0) * 10) - ((a.views || 0) + (a.likes || 0) * 10));
        } else if (sort === 'likes') {
            posts.sort((a, b) => (b.likes || 0) - (a.likes || 0));
        }
        
        // 置顶帖子排在最前面
        posts.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
        
        res.json({ code: 0, data: posts });
    } catch (error) {
        console.error('获取帖子列表失败:', error);
        res.json({ code: -1, message: '获取失败' });
    }
});

// 获取帖子详情
router.get('/posts/:id', (req, res) => {
    try {
        const postId = parseInt(req.params.id);
        const { userId } = req.query;
        
        const data = readData();
        const post = data.forumPosts.find(p => p.id === postId);
        
        if (!post) {
            return res.json({ code: -1, message: '帖子不存在' });
        }
        
        // 增加浏览量
        post.views = (post.views || 0) + 1;
        saveData(data);
        
        // 获取作者信息
        const author = data.users.find(u => u.id === post.userId);
        
        // 获取回复列表
        let replies = data.forumReplies.filter(r => r.postId === postId);
        
        // 为每个回复添加用户信息
        replies = replies.map(reply => {
            const replyAuthor = data.users.find(u => u.id === reply.userId);
            return {
                ...reply,
                author: replyAuthor ? {
                    id: replyAuthor.id,
                    name: replyAuthor.name,
                    level: replyAuthor.level,
                    avatar: replyAuthor.avatar || '😀'
                } : null
            };
        });
        
        // 检查当前用户是否点赞
        const userLiked = post.likedBy && post.likedBy.includes(parseInt(userId));
        
        res.json({
            code: 0,
            data: {
                ...post,
                author: author ? {
                    id: author.id,
                    name: author.name,
                    level: author.level,
                    avatar: author.avatar || '😀'
                } : null,
                replies,
                userLiked
            }
        });
    } catch (error) {
        console.error('获取帖子详情失败:', error);
        res.json({ code: -1, message: '获取失败' });
    }
});

// 发布新帖子
router.post('/posts', (req, res) => {
    try {
        const { userId, title, content, category, tags, images } = req.body;
        
        if (!userId || !title || !content) {
            return res.json({ code: -1, message: '参数不完整' });
        }
        
        const data = readData();
        
        const newPost = {
            id: data.nextForumPostId++,
            userId: parseInt(userId),
            title: title.trim(),
            content: content.trim(),
            category: category || '综合讨论',
            tags: tags || [],
            images: images || [],
            views: 0,
            likes: 0,
            likedBy: [],
            status: 'published',
            createTime: new Date().toISOString(),
            updateTime: new Date().toISOString()
        };
        
        data.forumPosts.push(newPost);
        saveData(data);
        
        res.json({ code: 0, message: '发布成功', data: newPost });
    } catch (error) {
        console.error('发布帖子失败:', error);
        res.json({ code: -1, message: '发布失败' });
    }
});

// 编辑帖子
router.put('/posts/:id', (req, res) => {
    try {
        const postId = parseInt(req.params.id);
        const { userId, title, content, category, tags, images } = req.body;
        
        const data = readData();
        const post = data.forumPosts.find(p => p.id === postId);
        
        if (!post) {
            return res.json({ code: -1, message: '帖子不存在' });
        }
        
        // 检查权限（只有作者或管理员可以编辑）
        const user = data.users.find(u => u.id === parseInt(userId));
        if (post.userId !== parseInt(userId) && user.role !== 'admin') {
            return res.json({ code: -1, message: '无权限编辑' });
        }
        
        post.title = title.trim();
        post.content = content.trim();
        post.category = category || post.category;
        post.tags = tags || post.tags || [];
        post.images = images || post.images || [];
        post.updateTime = new Date().toISOString();
        
        saveData(data);
        
        res.json({ code: 0, message: '编辑成功', data: post });
    } catch (error) {
        console.error('编辑帖子失败:', error);
        res.json({ code: -1, message: '编辑失败' });
    }
});

// 删除帖子
router.delete('/posts/:id', (req, res) => {
    try {
        const postId = parseInt(req.params.id);
        const { userId } = req.query;
        
        const data = readData();
        const postIndex = data.forumPosts.findIndex(p => p.id === postId);
        
        if (postIndex === -1) {
            return res.json({ code: -1, message: '帖子不存在' });
        }
        
        const post = data.forumPosts[postIndex];
        
        // 检查权限
        const user = data.users.find(u => u.id === parseInt(userId));
        if (post.userId !== parseInt(userId) && user.role !== 'admin') {
            return res.json({ code: -1, message: '无权限删除' });
        }
        
        data.forumPosts.splice(postIndex, 1);
        
        // 同时删除该帖子的所有回复
        data.forumReplies = data.forumReplies.filter(r => r.postId !== postId);
        
        saveData(data);
        
        res.json({ code: 0, message: '删除成功' });
    } catch (error) {
        console.error('删除帖子失败:', error);
        res.json({ code: -1, message: '删除失败' });
    }
});

// 点赞/取消点赞帖子
router.post('/posts/:id/like', (req, res) => {
    try {
        const postId = parseInt(req.params.id);
        const { userId } = req.body;
        
        const data = readData();
        const post = data.forumPosts.find(p => p.id === postId);
        
        if (!post) {
            return res.json({ code: -1, message: '帖子不存在' });
        }
        
        if (!post.likedBy) {
            post.likedBy = [];
        }
        
        const userIdInt = parseInt(userId);
        const likedIndex = post.likedBy.indexOf(userIdInt);
        
        if (likedIndex > -1) {
            // 取消点赞
            post.likedBy.splice(likedIndex, 1);
            post.likes = Math.max(0, (post.likes || 0) - 1);
        } else {
            // 点赞
            post.likedBy.push(userIdInt);
            post.likes = (post.likes || 0) + 1;
        }
        
        saveData(data);
        
        res.json({ 
            code: 0, 
            message: likedIndex > -1 ? '取消点赞' : '点赞成功',
            data: { 
                likes: post.likes,
                userLiked: likedIndex === -1
            }
        });
    } catch (error) {
        console.error('点赞失败:', error);
        res.json({ code: -1, message: '操作失败' });
    }
});

// 发布回复
router.post('/replies', (req, res) => {
    try {
        const { userId, postId, content, replyToId, images } = req.body;
        
        if (!userId || !postId || !content) {
            return res.json({ code: -1, message: '参数不完整' });
        }
        
        const data = readData();
        
        const newReply = {
            id: data.nextForumReplyId++,
            postId: parseInt(postId),
            userId: parseInt(userId),
            content: content.trim(),
            replyToId: replyToId ? parseInt(replyToId) : null,
            images: images || [],
            likes: 0,
            likedBy: [],
            createTime: new Date().toISOString()
        };
        
        data.forumReplies.push(newReply);
        saveData(data);
        
        res.json({ code: 0, message: '回复成功', data: newReply });
    } catch (error) {
        console.error('发布回复失败:', error);
        res.json({ code: -1, message: '回复失败' });
    }
});

// 删除回复
router.delete('/replies/:id', (req, res) => {
    try {
        const replyId = parseInt(req.params.id);
        const { userId } = req.query;
        
        const data = readData();
        const replyIndex = data.forumReplies.findIndex(r => r.id === replyId);
        
        if (replyIndex === -1) {
            return res.json({ code: -1, message: '回复不存在' });
        }
        
        const reply = data.forumReplies[replyIndex];
        
        // 检查权限
        const user = data.users.find(u => u.id === parseInt(userId));
        if (reply.userId !== parseInt(userId) && user.role !== 'admin') {
            return res.json({ code: -1, message: '无权限删除' });
        }
        
        data.forumReplies.splice(replyIndex, 1);
        saveData(data);
        
        res.json({ code: 0, message: '删除成功' });
    } catch (error) {
        console.error('删除回复失败:', error);
        res.json({ code: -1, message: '删除失败' });
    }
});

// 点赞/取消点赞回复
router.post('/replies/:id/like', (req, res) => {
    try {
        const replyId = parseInt(req.params.id);
        const { userId } = req.body;
        
        const data = readData();
        const reply = data.forumReplies.find(r => r.id === replyId);
        
        if (!reply) {
            return res.json({ code: -1, message: '回复不存在' });
        }
        
        if (!reply.likedBy) {
            reply.likedBy = [];
        }
        
        const userIdInt = parseInt(userId);
        const likedIndex = reply.likedBy.indexOf(userIdInt);
        
        if (likedIndex > -1) {
            // 取消点赞
            reply.likedBy.splice(likedIndex, 1);
            reply.likes = Math.max(0, (reply.likes || 0) - 1);
        } else {
            // 点赞
            reply.likedBy.push(userIdInt);
            reply.likes = (reply.likes || 0) + 1;
        }
        
        saveData(data);
        
        res.json({ 
            code: 0, 
            message: likedIndex > -1 ? '取消点赞' : '点赞成功',
            data: { 
                likes: reply.likes,
                userLiked: likedIndex === -1
            }
        });
    } catch (error) {
        console.error('点赞失败:', error);
        res.json({ code: -1, message: '操作失败' });
    }
});

// 管理员：获取所有帖子
router.get('/admin/posts', (req, res) => {
    try {
        const data = readData();
        let posts = data.forumPosts || [];
        
        posts = posts.map(post => {
            const author = data.users.find(u => u.id === post.userId);
            const replies = data.forumReplies.filter(r => r.postId === post.id);
            
            return {
                ...post,
                author: author ? {
                    id: author.id,
                    name: author.name,
                    username: author.username,
                    avatar: author.avatar || '😀'
                } : null,
                replyCount: replies.length
            };
        });
        
        posts.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
        
        res.json({ code: 0, data: posts });
    } catch (error) {
        console.error('获取帖子列表失败:', error);
        res.json({ code: -1, message: '获取失败' });
    }
});

// 管理员：获取所有回复
router.get('/admin/replies', (req, res) => {
    try {
        const data = readData();
        let replies = data.forumReplies || [];
        
        replies = replies.map(reply => {
            const author = data.users.find(u => u.id === reply.userId);
            const post = data.forumPosts.find(p => p.id === reply.postId);
            
            return {
                ...reply,
                author: author ? {
                    id: author.id,
                    name: author.name,
                    username: author.username,
                    avatar: author.avatar || '😀'
                } : null,
                postTitle: post ? post.title : '已删除的帖子'
            };
        });
        
        replies.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
        
        res.json({ code: 0, data: replies });
    } catch (error) {
        console.error('获取回复列表失败:', error);
        res.json({ code: -1, message: '获取失败' });
    }
});

// 管理员：更新帖子状态
router.put('/admin/posts/:id/status', (req, res) => {
    try {
        const postId = parseInt(req.params.id);
        const { status } = req.body;
        
        const data = readData();
        const post = data.forumPosts.find(p => p.id === postId);
        
        if (!post) {
            return res.json({ code: -1, message: '帖子不存在' });
        }
        
        post.status = status;
        post.updateTime = new Date().toISOString();
        
        saveData(data);
        
        res.json({ code: 0, message: '状态更新成功' });
    } catch (error) {
        console.error('更新状态失败:', error);
        res.json({ code: -1, message: '更新失败' });
    }
});

// 管理员：置顶/取消置顶帖子
router.put('/admin/posts/:id/pin', (req, res) => {
    try {
        const postId = parseInt(req.params.id);
        const { pinned } = req.body;
        
        const data = readData();
        const post = data.forumPosts.find(p => p.id === postId);
        
        if (!post) {
            return res.json({ code: -1, message: '帖子不存在' });
        }
        
        post.pinned = pinned;
        post.updateTime = new Date().toISOString();
        
        saveData(data);
        
        res.json({ code: 0, message: pinned ? '置顶成功' : '取消置顶成功' });
    } catch (error) {
        console.error('置顶操作失败:', error);
        res.json({ code: -1, message: '操作失败' });
    }
});

module.exports = router;
