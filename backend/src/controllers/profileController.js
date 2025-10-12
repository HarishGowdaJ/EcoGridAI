// controllers/profileController.js
const ProfileModel = require('../models/Profile');
const { auth } = require('../config/firebase');

class ProfileController {
  // Get user profile
  async getProfile(req, res) {
    try {
      const userId = req.user.uid; // From auth middleware

      const profile = await ProfileModel.getProfileByUserId(userId);

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Profile not found'
        });
      }

      // Calculate profile completion
      const profileCompletion = ProfileModel.calculateCompletion(profile);

      return res.status(200).json({
        success: true,
        data: {
          ...profile,
          profileCompletion
        }
      });
    } catch (error) {
      console.error('Get profile error:', error);
      return res.status(500).json({
        success: false,
        message: 'Error fetching profile',
        error: error.message
      });
    }
  }

  // Create or update profile
  async saveProfile(req, res) {
    try {
      const userId = req.user.uid; // From auth middleware
      const profileData = req.body;

      // Validate required fields
      const requiredFields = ['name', 'email', 'role'];
      const missingFields = requiredFields.filter(field => !profileData[field]);

      if (missingFields.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Missing required fields: ${missingFields.join(', ')}`
        });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(profileData.email)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format'
        });
      }

      // Save profile
      const result = await ProfileModel.saveProfile(userId, {
        name: profileData.name,
        email: profileData.email,
        role: profileData.role,
        organization: profileData.organization || '',
        location: profileData.location || '',
        capacity: profileData.capacity || '',
        phone: profileData.phone || '',
        preferences: profileData.preferences || {
          emailNotifications: true,
          weeklyReports: true,
          anomalyAlerts: true
        }
      });

      // Calculate profile completion
      const profileCompletion = ProfileModel.calculateCompletion(result.data);

      return res.status(200).json({
        success: true,
        message: 'Profile saved successfully',
        data: {
          ...result.data,
          profileCompletion
        }
      });
    } catch (error) {
      console.error('Save profile error:', error);
      return res.status(500).json({
        success: false,
        message: 'Error saving profile',
        error: error.message
      });
    }
  }

  // Update profile fields
  async updateProfile(req, res) {
    try {
      const userId = req.user.uid;
      const updates = req.body;

      // Validate email if provided
      if (updates.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(updates.email)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid email format'
          });
        }
      }

      const updatedProfile = await ProfileModel.updateProfileFields(userId, updates);

      // Calculate profile completion
      const profileCompletion = ProfileModel.calculateCompletion(updatedProfile);

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: {
          ...updatedProfile,
          profileCompletion
        }
      });
    } catch (error) {
      console.error('Update profile error:', error);
      return res.status(500).json({
        success: false,
        message: 'Error updating profile',
        error: error.message
      });
    }
  }

  // Update preferences
  async updatePreferences(req, res) {
    try {
      const userId = req.user.uid;
      const preferences = req.body;

      const updatedProfile = await ProfileModel.updatePreferences(userId, preferences);

      return res.status(200).json({
        success: true,
        message: 'Preferences updated successfully',
        data: updatedProfile
      });
    } catch (error) {
      console.error('Update preferences error:', error);
      return res.status(500).json({
        success: false,
        message: 'Error updating preferences',
        error: error.message
      });
    }
  }

  // Delete profile
  async deleteProfile(req, res) {
    try {
      const userId = req.user.uid;

      await ProfileModel.deleteProfile(userId);

      return res.status(200).json({
        success: true,
        message: 'Profile deleted successfully'
      });
    } catch (error) {
      console.error('Delete profile error:', error);
      return res.status(500).json({
        success: false,
        message: 'Error deleting profile',
        error: error.message
      });
    }
  }
}

module.exports = new ProfileController();