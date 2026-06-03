// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA1GE6BDV_LjGgzioZLQrWIfBBjnQcBuWU",
  authDomain: "dailyhabitbuilder-97317.firebaseapp.com",
  databaseURL: "https://dailyhabitbuilder-97317-default-rtdb.firebaseio.com",
  projectId: "dailyhabitbuilder-97317",
  storageBucket: "dailyhabitbuilder-97317.firebasestorage.app",
  messagingSenderId: "614138097790",
  appId: "1:614138097790:web:3add0901b7be37e119282f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);