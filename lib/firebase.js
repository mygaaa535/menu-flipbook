// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDP4XgjogF8FZVf3vWmvaeoiMIOAYpD0Tc",
  authDomain: "my-menu-app-ad253.firebaseapp.com",
  projectId: "my-menu-app-ad253",
  storageBucket: "my-menu-app-ad253.firebasestorage.app",
  messagingSenderId: "469579200068",
  appId: "1:469579200068:web:aaaeff3b076cd1f876ae11",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
