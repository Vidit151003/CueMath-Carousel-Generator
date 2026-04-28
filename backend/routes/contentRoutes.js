const express = require('express');
const { generateContent, generateImage, regenerateSlide } = require('../controllers/contentController');

const router = express.Router();

router.post('/generate-content', generateContent);
router.post('/generate-image', generateImage);
router.post('/regenerate-slide', regenerateSlide);

// Projects mock CRUD
router.get('/projects', (req, res) => res.json([]));
router.post('/projects', (req, res) => res.json({ id: '1' }));

module.exports = router;

