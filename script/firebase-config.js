

// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-firestore.js";


const firebaseConfig = {
    apiKey: "AIzaSyBcjjuX3qK1yN-Z-kp7uWmC5sUsetoMTFo",
    authDomain: "studio-6360464294-56d02.firebaseapp.com",
    projectId: "studio-6360464294-56d02",
    storageBucket: "studio-6360464294-56d02.appspot.com",
    messagingSenderId: "528522157907",
    appId: "1:528522157907:web:320c884bbf85e3bf09cba6"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

