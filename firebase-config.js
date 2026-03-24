

const firebaseConfig = {
  apiKey: "AIzaSyBodBXotKuIpn5bgibPQw6b6fbLtAGh030",
    authDomain: "websitefirebase-com.firebaseapp.com",
    databaseURL: "https://websitefirebase-com-default-rtdb.firebaseio.com/",
    projectId: "websitefirebase-com",
    storageBucket: "websitefirebase-com.firebasestorage.app",
    messagingSenderId: "32923684306",
    appId: "1:32923684306:web:ff095e4848d0cdd78b4c0b"
};

// Initialize only once
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db   = firebase.database();