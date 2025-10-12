const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const authMiddleware = require('../middleware/authMiddleware');

// Apply auth middleware to all routes
router.use(authMiddleware);

// Profile routes
// Base route is already /api/profile from server.js
// So these become: /api/profile, /api/profile/preferences, etc.

router.get('/', (req, res) => profileController.getProfile(req, res));
router.post('/', (req, res) => profileController.saveProfile(req, res));
router.patch('/', (req, res) => profileController.updateProfile(req, res));
router.put('/preferences', (req, res) => profileController.updatePreferences(req, res));
router.delete('/', (req, res) => profileController.deleteProfile(req, res));

module.exports = router;