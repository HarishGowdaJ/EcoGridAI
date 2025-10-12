// Firebase configuration and initialization
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyALKK-I9DP3rgYCSOMFBkfMYwu2pHrf9DQ",
  authDomain: "ecogrid-98fb9.firebaseapp.com",
  projectId: "ecogrid-98fb9",
  storageBucket: "ecogrid-98fb9.firebasestorage.app",
  messagingSenderId: "532296821691",
  appId: "1:532296821691:web:09d95bd68cc78cbd6b329e",
  measurementId: "G-HZM8WPJ269"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export default app;