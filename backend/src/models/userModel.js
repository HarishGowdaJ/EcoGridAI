const { db } = require('../config/firebase');

const usersCollection = db.collection('users');

class UserModel {
  static async getAll() {
    const snapshot = await usersCollection.get();
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  }

  static async getById(id) {
    const doc = await usersCollection.doc(id).get();
    if (!doc.exists) {
      return null;
    }
    return {
      id: doc.id,
      ...doc.data()
    };
  }

  static async create(data) {
    const docRef = await usersCollection.add({
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    return {
      id: docRef.id,
      ...data
    };
  }

  static async update(id, data) {
    await usersCollection.doc(id).update({
      ...data,
      updatedAt: new Date().toISOString()
    });
    return {
      id,
      ...data
    };
  }

  static async delete(id) {
    await usersCollection.doc(id).delete();
    return { id };
  }
}

module.exports = UserModel;