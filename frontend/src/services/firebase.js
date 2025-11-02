import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
 apiKey: "AIzaSyCmHV2UW79pZMH7sJxDzZs6RC5_LtplPfc",
  authDomain: "movie-review-app-ffd4d.firebaseapp.com",
  projectId: "movie-review-app-ffd4d",
  storageBucket: "movie-review-app-ffd4d.firebasestorage.app",
  messagingSenderId: "249940071501",
  appId: "1:249940071501:web:84b3af64dbe3602b35f804",
  measurementId: "G-2TNYW9B7MH"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;