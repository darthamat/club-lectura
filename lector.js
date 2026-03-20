// ================== FIREBASE SETUP ==================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getFirestore, doc, getDoc, setDoc, collection, addDoc,
  updateDoc, deleteDoc, query, getDocs, where,
  serverTimestamp, increment, enableIndexedDbPersistence
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDcEUoGcKs6vwoNUF0ok1W-d8F2vVjCqP0",
  authDomain: "club-frinchiken.firebaseapp.com",
  projectId: "club-frinchiken"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth();

enableIndexedDbPersistence(db).catch(() => {
  console.warn("Persistencia local no disponible");
});

// ================== ESTADO GLOBAL ==================
const state = {
  user: null,
  userData: null,
  lecturas: [],
  reto: null
};

// ================== DOM ==================
const UI = {
  nombre: document.getElementById("nombrePersonaje"),
  nivel: document.getElementById("nivelUsuario"),
  xpBar: document.getElementById("barraXP"),
  xpText: document.getElementById("xpUsuario"),
  lista: document.getElementById("listaLecturas"),
  btnLogout: document.getElementById("btnLogout"),
  btnRegistrar: document.getElementById("btnRegistrar")
};

// ================== AUTH ==================
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  state.user = user;

  await loadUser();
  await loadLecturas();
});

// ================== USER ==================
async function loadUser() {
  const snap = await getDoc(doc(db, "users", state.user.uid));
  if (!snap.exists()) return;

  const data = snap.data();

  state.userData = {
    nivel: data.nivel ?? 1,
    experiencia: data.experiencia ?? 0,
    experienciaNecesaria: data.experienciaNecesaria ?? 500
  };

  renderUser();
}

function renderUser() {
  UI.nombre.textContent = state.userData.nombrePersonaje || "Jugador";
  UI.nivel.textContent = state.userData.nivel;

  const porcentaje = (state.userData.experiencia / state.userData.experienciaNecesaria) * 100;
  UI.xpBar.style.width = `${porcentaje}%`;
  UI.xpText.textContent = `${state.userData.experiencia} / ${state.userData.experienciaNecesaria}`;
}

// ================== LECTURAS ==================
async function loadLecturas() {
  const snap = await getDocs(collection(db, "users", state.user.uid, "lecturas"));

  state.lecturas = snap.docs.map(d => ({ id: d.id, ...d.data() }));

  renderLecturas();
}

function renderLecturas() {
  UI.lista.innerHTML = "";

  state.lecturas.forEach(l => {
    const div = document.createElement("div");
    div.className = "lectura-card";

    div.innerHTML = `
      <strong>${l.titulo}</strong><br>
      <small>${l.autor}</small><br>
      <button data-id="${l.id}">Eliminar</button>
    `;

    div.querySelector("button").onclick = () => deleteLectura(l.id);

    UI.lista.appendChild(div);
  });
}

async function addLectura(data) {
  const ref = await addDoc(collection(db, "users", state.user.uid, "lecturas"), data);
  state.lecturas.unshift({ id: ref.id, ...data });
  renderLecturas();
}

async function deleteLectura(id) {
  await deleteDoc(doc(db, "users", state.user.uid, "lecturas", id));
  state.lecturas = state.lecturas.filter(l => l.id !== id);
  renderLecturas();
}

// ================== XP ==================
function addXP(amount) {
  state.userData.experiencia += amount;

  while (state.userData.experiencia >= state.userData.experienciaNecesaria) {
    state.userData.experiencia -= state.userData.experienciaNecesaria;
    state.userData.nivel++;
  }

  renderUser();
}

// ================== EVENTOS ==================
UI.btnLogout.onclick = async () => {
  await signOut(auth);
  window.location.href = "index.html";
};

UI.btnRegistrar.onclick = async () => {
  const lectura = {
    titulo: document.getElementById("titulo").value,
    autor: document.getElementById("autor").value,
    activa: true,
    fechaInicio: new Date()
  };

  if (!lectura.titulo || !lectura.autor) {
    alert("Faltan datos");
    return;
  }

  await addLectura(lectura);
};

// ================== UTIL ==================
function formatDate(date) {
  return new Date(date).toLocaleDateString("es-ES");
}
