import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { app } from "./firebaseConfig.js";

const db = getFirestore(app);

// ---------------- LECTURAS ----------------

/**
 * Guarda una lectura en la colección del usuario.
 * @param {string} uid - ID del usuario.
 * @param {Object} libro - Datos del libro (titulo, autor, paginas, etc).
 * @param {boolean} esReto - Define si es un libro de reto o normal.
 */
export async function registrarLecturaDB(uid, libro, esReto = false) {
  const lecturaData = {
    ...libro,
    activa: true,
    progreso: 0,
    esReto: esReto,
    fechaInicio: serverTimestamp(),
  };
  return await addDoc(collection(db, "users", uid, "lecturas"), lecturaData);
}

/**
 * Obtiene todas las lecturas de un usuario.
 */
export async function obtenerLecturasDB(uid) {
  const q = query(collection(db, "users", uid, "lecturas"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Actualiza el progreso de un libro.
 */
export async function actualizarProgresoDB(uid, lecturaId, nuevoProgreso) {
  const ref = doc(db, "users", uid, "lecturas", lecturaId);
  return await updateDoc(ref, { progreso: nuevoProgreso });
}

// ---------------- RETOS (ADMIN) ----------------

/**
 * Obtiene el reto global actual del mes.
 */
export async function obtenerRetoActualDB() {
  const snap = await getDoc(doc(db, "retos", "reto-actual"));
  return snap.exists() ? snap.data() : null;
}

/**
 * (Solo Admin) Publica un nuevo reto global.
 */
export async function publicarNuevoRetoDB(uid, datosReto) {
  const idHistorico = `reto_${Date.now()}`;
  const data = {
    ...datosReto,
    creadoPor: uid,
    fechaCreacion: serverTimestamp()
  };

  // Actualizar el actual y guardar en histórico
  await setDoc(doc(db, "retos", "reto-actual"), data);
  await setDoc(doc(db, "retos", idHistorico), data);
}

// ---------------- USUARIO / RPG ----------------

/**
 * Actualiza los datos RPG del usuario (XP, Nivel, Monedas).
 */
export async function actualizarPerfilUsuarioDB(uid, actualizaciones) {
  const userRef = doc(db, "users", uid);
  return await updateDoc(userRef, actualizaciones);
}

/**
 * Obtiene los datos de perfil de un usuario.
 */
export async function obtenerDatosUsuarioDB(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? snap.data() : null;
}

// ---------------- GOOGLE BOOKS ----------------

/**
 * Busca libros en la API de Google.
 */
export async function buscarLibrosAPI(query) {
  const API_KEY = "AIzaSyDcEUoGcKs6vwoNUF0ok1W-d8F2vVjCqP0";
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=8&key=${API_KEY}`;

  const res = await fetch(url);
  const data = await res.json();
  return data.items || [];
}
