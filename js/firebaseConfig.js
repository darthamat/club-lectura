// 1. Importar las funciones de inicialización
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, enableIndexedDbPersistence } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 2. Tu configuración (Extraída del código original)
const firebaseConfig = {
  apiKey: "AIzaSyDcEUoGcKs6vwoNUF0ok1W-d8F2vVjCqP0",
  authDomain: "club-frinchiken.firebaseapp.com",
  projectId: "club-frinchiken",
  storageBucket: "club-frinchiken.firebasestorage.app",
  messagingSenderId: "993321884320",
  appId: "1:993321884320:web:d4da17ddcc78f0482787c5"
};

// 3. Inicializar App y Servicios
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// 4. Activar persistencia local (Caché para modo offline)
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code == 'failed-precondition') {
    // Múltiples pestañas abiertas, solo una puede tener persistencia
    console.warn("Persistencia fallida: Múltiples pestañas abiertas");
  } else if (err.code == 'unimplemented') {
    // El navegador no soporta persistencia
    console.warn("El navegador no soporta persistencia local");
  }
});

// 5. Exportar las instancias para usarlas en otros archivos
export { app, db, auth };
