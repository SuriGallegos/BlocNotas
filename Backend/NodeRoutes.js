const express = require('express');
const router = express.Router();
const Note = require('./Note');
const User = require('./user');
const auth = require('./auth');

router.post('/', auth, async (req, res) => {
  try {
    const { title, content, tags, category, isPublic } = req.body;
    const note = new Note({
      title,
      content,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      category: category || 'General',
      isPublic: isPublic || false,
      owner: req.user.id
    });
    await note.save();
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/search', async (req, res) => {
  try {
    const { query, tag, category, startDate, endDate, userId } = req.query;
    
    let accessFilter = { isPublic: true };
    if (userId) {
      accessFilter = {
        $or: [
          { isPublic: true },
          { owner: userId },
          { sharedWith: userId }
        ]
      };
    }

    let filter = { $and: [accessFilter] };

    if (query) {
      filter.$and.push({ $text: { $search: query } });
    }

    if (tag) {
      filter.$and.push({ tags: tag.toLowerCase() });
    }

    if (category) {
      filter.$and.push({ category: category });
    }

    if (startDate || endDate) {
      let dateFilter = {};
      if (startDate) dateFilter.$gte = new Date(startDate);
      if (endDate) dateFilter.$lte = new Date(endDate);
      filter.$and.push({ createdAt: dateFilter });
    }

    const notes = await Note.find(filter)
      .populate('owner', 'username')
      .sort({ createdAt: -1 });

    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/share', auth, async (req, res) => {
  try {
    const { targetUsername } = req.body;
    const note = await Note.findOne({ _id: req.params.id, owner: req.user.id });

    if (!note) {
      return res.status(404).json({ error: 'Nota no encontrada o no eres el dueño' });
    }

    const targetUser = await User.findOne({ username: targetUsername.toLowerCase() });
    if (!targetUser) {
      return res.status(404).json({ error: 'El usuario a compartir no existe' });
    }

    if (!note.sharedWith.includes(targetUser._id)) {
      note.sharedWith.push(targetUser._id);
      await note.save();
    }

    res.json({ message: `Nota compartida con ${targetUser.username}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;