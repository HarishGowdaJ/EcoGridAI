// models/Profile.js
const { db } = require('../config/firebase');

class ProfileModel {
  constructor() {
    this.collection = db.collection('users'); // Changed from 'profiles' to 'users'
  }

  // Create or update profile
  async saveProfile(userId, profileData) {
    try {
      const profileRef = this.collection.doc(userId);
      
      // Check if profile exists
      const existingProfile = await profileRef.get();
      const now = new Date().toISOString();
      
      const profile = {
        ...profileData,
        userId,
        updatedAt: now,
        createdAt: existingProfile.exists ? existingProfile.data().createdAt : now
      };

      await profileRef.set(profile, { merge: true });
      
      console.log(`Profile saved for user: ${userId}`);
      return { success: true, data: profile };
    } catch (error) {
      console.error('Save profile error:', error);
      throw new Error(`Error saving profile: ${error.message}`);
    }
  }

  // Get profile by user ID
  async getProfileByUserId(userId) {
    try {
      const profileDoc = await this.collection.doc(userId).get();
      
      if (!profileDoc.exists) {
        console.log(`Profile not found for user: ${userId}`);
        return null;
      }

      return profileDoc.data();
    } catch (error) {
      console.error('Get profile error:', error);
      throw new Error(`Error fetching profile: ${error.message}`);
    }
  }

  // Update specific fields
  async updateProfileFields(userId, fields) {
    try {
      const profileRef = this.collection.doc(userId);
      
      // Check if profile exists
      const profileDoc = await profileRef.get();
      if (!profileDoc.exists) {
        throw new Error('Profile does not exist');
      }
      
      const updateData = {
        ...fields,
        updatedAt: new Date().toISOString()
      };

      await profileRef.update(updateData);
      
      const updatedDoc = await profileRef.get();
      console.log(`Profile updated for user: ${userId}`);
      return updatedDoc.data();
    } catch (error) {
      console.error('Update profile fields error:', error);
      throw new Error(`Error updating profile: ${error.message}`);
    }
  }

  // Update preferences
  async updatePreferences(userId, preferences) {
    try {
      const profileRef = this.collection.doc(userId);
      
      await profileRef.update({
        preferences,
        updatedAt: new Date().toISOString()
      });

      const updatedDoc = await profileRef.get();
      console.log(`Preferences updated for user: ${userId}`);
      return updatedDoc.data();
    } catch (error) {
      console.error('Update preferences error:', error);
      throw new Error(`Error updating preferences: ${error.message}`);
    }
  }

  // Delete profile
  async deleteProfile(userId) {
    try {
      await this.collection.doc(userId).delete();
      console.log(`Profile deleted for user: ${userId}`);
      return { success: true, message: 'Profile deleted successfully' };
    } catch (error) {
      console.error('Delete profile error:', error);
      throw new Error(`Error deleting profile: ${error.message}`);
    }
  }

  // Calculate profile completion percentage
  calculateCompletion(profileData) {
    const requiredFields = ['name', 'email', 'role', 'organization', 'location', 'capacity', 'phone'];
    const completedFields = requiredFields.filter(field => {
      const value = profileData[field];
      return value && value.toString().trim() !== '' && value !== 0;
    });
    
    const completion = Math.round((completedFields.length / requiredFields.length) * 100);
    console.log(`Profile completion: ${completion}% (${completedFields.length}/${requiredFields.length} fields)`);
    return completion;
  }
}

module.exports = new ProfileModel();