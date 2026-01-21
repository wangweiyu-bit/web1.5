const express = require('express');
const router = express.Router();
const db = require('./db');

// Get all announcements (public)
router.get('/', (req, res) => {
  try {
    const announcements = db.getAllAnnouncements();
    res.json({ code: 0, data: announcements });
  } catch (error) {
    res.status(500).json({ code: 1, error: error.message });
  }
});

// Get active announcements (public)
router.get('/active', (req, res) => {
  try {
    const announcements = db.getActiveAnnouncements();
    res.json({ code: 0, data: announcements });
  } catch (error) {
    res.status(500).json({ code: 1, error: error.message });
  }
});

// Create announcement (admin only)
router.post('/', (req, res) => {
  try {
    const { title, content, type, priority, startTime, endTime } = req.body;
    
    if (!title || !content) {
      return res.json({ code: 1, message: 'Title and content are required' });
    }
    
    const announcement = db.createAnnouncement({
      title,
      content,
      type: type || 'info',
      priority: priority || 0,
      startTime: startTime || new Date().toISOString(),
      endTime: endTime || null,
      status: 'active'
    });
    
    res.json({ code: 0, message: 'Announcement created', data: announcement });
  } catch (error) {
    res.status(500).json({ code: 1, error: error.message });
  }
});

// Update announcement (admin only)
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const announcement = db.updateAnnouncement(parseInt(id), updates);
    
    if (!announcement) {
      return res.json({ code: 1, message: 'Announcement not found' });
    }
    
    res.json({ code: 0, message: 'Announcement updated', data: announcement });
  } catch (error) {
    res.status(500).json({ code: 1, error: error.message });
  }
});

// Delete announcement (admin only)
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const success = db.deleteAnnouncement(parseInt(id));
    
    if (!success) {
      return res.json({ code: 1, message: 'Announcement not found' });
    }
    
    res.json({ code: 0, message: 'Announcement deleted' });
  } catch (error) {
    res.status(500).json({ code: 1, error: error.message });
  }
});

module.exports = router;
