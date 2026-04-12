import { auth, db } from './firebaseConfig.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// --- 1. REGISTRO DE NUEVOS HÉROES ---
const formRegistro = document.getElementById("registerForm");
if (formRegistro) {
  formRegistro.onsubmit = async (e) => {
    e.preventDefault();

    const nombre = document.getElementById("regNombre").value;
    const email = document.getElementById("regEmail").value;
    const pass = document.getElementById("regPassword").value;

    try {
      // Crear usuario en la base de autenticación
      const credenciales = await createUserWithEmailAndPassword(auth, email, pass);
      const user = credenciales.user;

      // Crear la "Ficha de Personaje" inicial en Firestore
      await setDoc(doc(db, "usuarios", user.uid), {
        nombrePersonaje: nombre,
        nivel: 1,
        experiencia: 0,
        prestigio: 0,
        monedas: 50, // Regalo de bienvenida
        objetosIds: [], // Inventario vacío
        stats: {
          fuerza: 10,
          agilidad: 10,
          inteligencia: 10,
          sabiduria: 10,
          mente: 100,
          corazon: 100,
          fatiga: 0
        },
        fechaRegistro: new Date()
      });

      alert("¡Personaje forjado con éxito!");
      window.location.href = "lector.html"; // Directos a la aventura

    } catch (error) {
      console.error("Error al registrar:", error);
      alert("Error: " + error.message);
    }
  };
}

// --- 2. ACCESO DE AVENTUREROS (LOGIN) ---
const formLogin = document.getElementById("loginForm");
if (formLogin) {
  formLogin.onsubmit = async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const pass = document.getElementById("loginPassword").value;

    try {
      await signInWithEmailAndPassword(auth, email, pass);
      window.location.href = "lector.html";
    } catch (error) {
      console.error("Error al entrar:", error);
      alert("Credenciales incorrectas o usuario no encontrado.");
    }
  };
}
