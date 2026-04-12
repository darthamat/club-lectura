import { auth } from './firebaseConfig.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import * as api from './api.js';
import * as ui from './ui.js';
import * as game from './gameLogic.js';

// --- ESTADO GLOBAL DE LA APP ---
let usuarioActual = null;
let datosUsuario = null;
let lecturasCache = [];
let modoCrearReto = false;
let lecturaEnFoco = null; // Para el modal de valoración

// --- 1. GESTIÓN DE USUARIO ---
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  usuarioActual = user;
  await refrescarTodo();
});

async function refrescarTodo() {
  // Cargar datos
  datosUsuario = await api.obtenerDatosUsuarioDB(usuarioActual.uid);
  lecturasCache = await api.obtenerLecturasDB(usuarioActual.uid);

  // Actualizar Interfaz
  ui.actualizarInterfazPerfil(datosUsuario);
  ui.pintarLecturas(lecturasCache, {
    onProgreso: manejarCambioProgreso,
    onTerminar: abrirModalValoracion
  });
}

// --- 2. LOGICA DE REGISTRO ---
const btnRegistrar = document.getElementById("btnRegistrar");
btnRegistrar.onclick = async () => {
  const libroData = {
    titulo: document.getElementById("titulo").value.trim(),
    autor: document.getElementById("autor").value.trim(),
    paginas: Number(document.getElementById("paginas").value) || 0,
    portadaUrl: document.getElementById("portadaLibro").src,
    categoria: document.getElementById("comboCategorias").value
  };

  if (!libroData.titulo) return alert("El título es obligatorio");

  try {
    if (modoCrearReto) {
      await api.publicarNuevoRetoDB(usuarioActual.uid, libroData);
      modoCrearReto = false;
      alert("👑 Reto global publicado");
    } else {
      // ¿Es un reto aceptado o lectura normal?
      // Si el botón dice "Aceptar Reto", es que lecturaEnFoco tiene el reto mensual
      const esReto = (btnRegistrar.textContent.includes("Reto"));
      await api.registrarLecturaDB(usuarioActual.uid, libroData, esReto);
    }

    ui.limpiarFormulario();
    await refrescarTodo();
  } catch (e) {
    console.error(e);
  }
};

// --- 3. LOGICA DE ACCIONES (CALLBACKS) ---
async function manejarCambioProgreso(libro, delta) {
  let nuevo = (libro.progreso || 0) + delta;
  nuevo = Math.max(0, Math.min(100, nuevo));

  await api.actualizarProgresoDB(usuarioActual.uid, libro.id, nuevo);

  if (nuevo === 100) {
    abrirModalValoracion(libro);
  } else {
    await refrescarTodo();
  }
}

function abrirModalValoracion(libro) {
  lecturaEnFoco = libro;
  document.getElementById("modalValoracion").classList.remove("hidden");
}

// --- 4. FINALIZAR LECTURA (RECOMPENSAS) ---
document.getElementById("btnConfirmarValoracion").onclick = async () => {
  const valoracion = 8; // Aquí iría la lógica de tus estrellas
  const comentario = document.getElementById("comentarioLectura").value;

  // 1. Calcular Recompensas RPG
  const resultadoRPG = game.calcularProgresoRPG(
    lecturaEnFoco.paginas,
    datosUsuario,
    lecturaEnFoco.esReto
  );

  const botin = game.generarBotin(lecturaEnFoco.paginas);

    await ui.animarResultadoBotin(botin);

  // 2. Guardar en Base de Datos
  await api.actualizarPerfilUsuarioDB(usuarioActual.uid, {
    ...resultadoRPG,
    monedas: datosUsuario.monedas + botin.monedas
  });

  // 3. Cerrar y avisar
  document.getElementById("modalValoracion").classList.add("hidden");
  if (resultadoRPG.subioDeNivel) alert(`✨ ¡Nivel ${resultadoRPG.nivel}!`);
  if (botin.objeto) alert(`🎁 ¡Encontraste: ${botin.objeto.titulo}!`);

  await refrescarTodo();
};

// --- 5. BOTÓN RETO MENSUAL ---
document.getElementById("btnReto").onclick = async () => {
  const reto = await api.obtenerRetoActualDB();
  if (reto) {
    ui.precargarFormulario(reto);
    btnRegistrar.textContent = "🔥 ¡Aceptar Reto!";
    btnRegistrar.classList.add("btn-oro");
  }
};

// --- LÓGICA DE NAVEGACIÓN DEL INDEX ---

document.addEventListener("DOMContentLoaded", () => {
  // Botón "Acceder"
  const btnLogin = document.getElementById("btnLoginPage");
  if (btnLogin) {
    btnLogin.onclick = () => {
      window.location.href = "login.html";
    };
  }

  // Botón "Registrar nueva cuenta"
  const btnRegister = document.getElementById("btnRegisterPage");
  if (btnRegister) {
    btnRegister.onclick = () => {
      window.location.href = "registro.html";
    };
  }

  // Botón "¡Quiero apuntarme!" o "Aceptar Reto" del Index
  const btnApuntar = document.getElementById("btnIrAlLector") || document.getElementById("btnReto");
  if (btnApuntar) {
    btnApuntar.onclick = () => {
      // Si el usuario no está logueado, lo mandamos a registro
      // Si está logueado, lo mandamos al lector
      // Por ahora, para la V2, mandémoslo a registro para que cree su personaje
      window.location.href = "registro.html";
    };
  }
});
