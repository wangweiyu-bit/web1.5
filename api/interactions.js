const express = require('express');
const router = express.Router();
const db = require('./db');

// 点赞/取消点赞
router.post('/like', (req, res) => {
  const { userId, itemType, itemId } = req.body;
  const result = db.toggleLike(userId, itemType, itemId);
  res.json({ code: 0, data: result });
});

// 收藏/取消收藏
router.post('/favorite', (req, res) => {
  const { userId, itemType, itemId } = req.body;
  const result = db.toggleFavorite(userId, itemType, itemId);
  res.json({ code: 0, data: result });
});

// 添加评论
router.post('/comment', (req, res) => {
  const { userId, itemType, itemId, content, anonymous, parentId } = req.body;
  const comment = db.addComment(userId, itemType, itemId, content, anonymous, parentId);
  res.json({ code: 0, data: comment });
});

// 删除评论
router.delete('/comment/:commentId', (req, res) => {
  const { commentId } = req.params;
  const { userId, isAdmin } = req.body;
  const result = db.deleteComment(commentId, userId, isAdmin);
  res.json({ code: result.success ? 0 : 1, message: result.message });
});

// 获取评论列表
router.get('/comments', (req, res) => {
  const { itemType, itemId } = req.query;
  console.log(`[API /comments] 收到请求 - itemType: ${itemType}, itemId: ${itemId}`);
  const comments = db.getComments(itemType, itemId);
  console.log(`[API /comments] 返回 ${comments.length} 条评论`);
  res.json({ code: 0, data: comments });
});

// 获取所有评论（管理员）
router.get('/all-comments', (req, res) => {
  const allComments = db.interactions.comments.map(c => {
    const user = db.findUserById(c.userId);
    return {
      ...c,
      userName: c.anonymous ? '匿名用户' : (user ? user.name : '未知用户')
    };
  });
  res.json({ code: 0, data: allComments });
});

// 获取用户互动状态
router.get('/status', (req, res) => {
  const { userId, itemType, itemId } = req.query;
  const status = db.getUserInteractions(userId, itemType, itemId);
  res.json({ code: 0, data: status });
});

module.exports = router;


// 获取用户的收藏列表
router.get('/my-favorites', (req, res) => {
  const { userId } = req.query;
  
  const favorites = db.interactions.favorites
    .filter(f => f.userId === parseInt(userId))
    .map(f => {
      if (f.itemType === 'code') {
        const code = db.getCodeById(f.itemId);
        return code ? { ...code, type: 'code', favoriteTime: f.timestamp } : null;
      } else if (f.itemType === 'resource') {
        const resource = db.getResourceById(f.itemId);
        return resource ? { ...resource, type: 'resource', favoriteTime: f.timestamp } : null;
      }
      return null;
    })
    .filter(item => item !== null)
    .sort((a, b) => new Date(b.favoriteTime) - new Date(a.favoriteTime));
  
  res.json({ code: 0, data: favorites });
});

// 获取用户的点赞列表
router.get('/my-likes', (req, res) => {
  const { userId } = req.query;
  
  const likes = db.interactions.likes
    .filter(l => l.userId === parseInt(userId))
    .map(l => {
      if (l.itemType === 'code') {
        const code = db.getCodeById(l.itemId);
        return code ? { ...code, type: 'code', likeTime: l.timestamp } : null;
      } else if (l.itemType === 'resource') {
        const resource = db.getResourceById(l.itemId);
        return resource ? { ...resource, type: 'resource', likeTime: l.timestamp } : null;
      }
      return null;
    })
    .filter(item => item !== null)
    .sort((a, b) => new Date(b.likeTime) - new Date(a.likeTime));
  
  res.json({ code: 0, data: likes });
});
