const firebaseConfig = {
  apiKey: "AIzaSyAlX6DPtvvUZJ1OjQgBGYLcBO5RTyv8PcI",
  authDomain: "appj-b1d56.firebaseapp.com",
  projectId: "appj-b1d56",
  storageBucket: "appj-b1d56.firebasestorage.app",
  messagingSenderId: "29674335124",
  appId: "1:29674335124:web:ae508506a29a15f52a3d81"
};

// مفتاح VAPID الخاص بإشعارات الويب (اختياري — من Cloud Messaging)
const VAPID_KEY = "";

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

db.enablePersistence({ synchronizeTabs: true }).catch(() => {});