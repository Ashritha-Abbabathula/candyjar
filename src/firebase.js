import { initializeApp } from "firebase/app"
import { getFirestore } from "firebase/firestore"
import { getAuth } from "firebase/auth"


const firebaseConfig = {
  apiKey: "AIzaSyDfImLH_5cw26G7dowS24i3X6JhCsuSDGU",
  authDomain: "focusflow-1c1af.firebaseapp.com",
  projectId: "focusflow-1c1af",
  storageBucket: "focusflow-1c1af.firebasestorage.app",
  messagingSenderId: "510279300016",
  appId: "1:510279300016:web:ed84c3326c4dcc230c9c75"
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const auth = getAuth(app)
