import { renderizarEstrellas } from './utils.js'; // O donde decidas poner las estrellas
import { reproducirSonido, detenerSonido } from './audio.js';

// --- SELECTORES DEL DOM ---
const elementos = {
  listaLecturas: document.getElementById("listaLecturas"),
  nombre: document.getElementById("nombrePersonaje"),
  nivel: document.getElementById("nivelUsuario"),
  xpBarra: document.getElementById("barraXP"),
  xpTexto: document.getElementById("xpUsuario"),
  prestigio: document.getElementById("usuarioPrestigio"),
  monedas: document.getElementById("usuarioMonedas"),
  formulario: {
    titulo: document.getElementById("titulo"),
    autor: document.getElementById("autor"),
    paginas: document.getElementById("paginas"),
    portada: document.getElementById("portadaLibro"),
    categoria: document.getElementById("comboCategorias")
  }
};

/**
 * Actualiza la interfaz del perfil (Barra de vida/XP)
 */
export function actualizarInterfazPerfil(datos) {
  elementos.nombre.textContent = datos.nombrePersonaje || "Aventurero";
  elementos.nivel.textContent = datos.nivel;
  elementos.prestigio.textContent = datos.prestigio;
  elementos.monedas.textContent = datos.monedas;

  // Cálculo de barra
  const xpNecesaria = datos.nivel * 100; // O usa la función de gameLogic
  const porcentaje = (datos.experiencia / xpNecesaria) * 100;

  elementos.xpBarra.style.width = `${porcentaje}%`;
  elementos.xpTexto.textContent = `${datos.experiencia} / ${xpNecesaria} XP`;
}

/**
 * Limpia el formulario de registro
 */
export function limpiarFormulario() {
  const f = elementos.formulario;
  f.titulo.value = "";
  f.autor.value = "";
  f.paginas.value = "";
  f.portada.src = "https://via.placeholder.com/120x180";
  document.getElementById("btnRegistrar").textContent = "Registrar lectura";
  document.getElementById("btnRegistrar").classList.remove("btn-oro");
}

/**
 * Renderiza la lista de lecturas activas y terminadas
 */
export function pintarLecturas(lecturas, callbacks) {
  elementos.listaLecturas.innerHTML = "";

  lecturas.forEach(l => {
    const card = document.createElement("div");
    card.className = `lectura-card ${l.esReto ? 'reto-card' : ''} ${!l.activa ? 'terminada' : ''}`;

    card.innerHTML = `
      <div class="lectura-info">
        <strong>${l.esReto ? '🏆 RETO' : ''} ${l.titulo}</strong><br>
        <small>${l.autor}</small>
        <div class="stars-container">${renderizarEstrellas(l.valoracion)}</div>
      </div>

      ${l.activa ? `
        <div class="lectura-progreso">
          <div class="barra"><div class="fill" style="width:${l.progreso}%"></div></div>
          <span>${l.progreso}%</span>
        </div>
        <div class="lectura-acciones">
          <button class="btn-update" data-id="${l.id}" data-delta="10">+10%</button>
          <button class="btn-terminar" data-id="${l.id}">Terminar</button>
        </div>
      ` : `<p class="fecha-fin">Completado ✅</p>`}
    `;

    // Asignar eventos a los botones usando los callbacks pasados desde main.js
    if (l.activa) {
      card.querySelector(".btn-update").onclick = () => callbacks.onProgreso(l, 10);
      card.querySelector(".btn-terminar").onclick = () => callbacks.onTerminar(l);
    }

    elementos.listaLecturas.appendChild(card);
  });
}

/**
 * Rellena el formulario con datos de un libro (útil para el botón Reto Actual)
 */
export function precargarFormulario(libro) {
  elementos.formulario.titulo.value = libro.titulo;
  elementos.formulario.autor.value = libro.autor;
  elementos.formulario.paginas.value = libro.paginas;
  elementos.formulario.portada.src = libro.portadaUrl || "https://via.placeholder.com/120x180";
}

export function pintarInventario(objetosIds) {
  const panel = document.getElementById("panelMochila");
  if (!panel) return;

  panel.innerHTML = "";
  const todosLosItems = [...OBJETOS_RAROS, ...OBJETOS_LEGENDARIOS];

  const misObjetos = todosLosItems.filter(item => objetosIds?.includes(item.id));

  misObjetos.forEach(obj => {
    const div = document.createElement("div");
    div.className = "item-mochila";
    div.title = obj.descripcion;
    div.innerHTML = `
      <span class="item-icono">${obj.icono || '✨'}</span>
      <span class="item-nombre">${obj.titulo}</span>
    `;
    panel.appendChild(div);
  });
}

/**
 * Muestra una animación de dados/cofre y revela el botín
 */
export function animarResultadoBotin(botin) {
  return new Promise((resolve) => {
    // 1. Iniciar sonido de dados
    reproducirSonido('dados');

    // 2. Crear el overlay de la animación
    const overlay = document.createElement("div");
    overlay.className = "loot-overlay";
    overlay.innerHTML = `
      <div class="loot-box-anim">
        <div class="dice">🎲🎲</div>
        <p class="anim-text">Consultando al destino...</p>
      </div>
    `;
    document.body.appendChild(overlay);

    // 3. Esperar 2.5 segundos (la "animación de suspenso")
    setTimeout(() => {
      // Detener sonido de dados
      detenerSonido('dados');

      const box = overlay.querySelector(".loot-box-anim");
      let claseBrillo = "";

      if (botin.objeto) {
        // --- GANÓ UN OBJETO ---
        const rareza = botin.objeto.rareza; // 'raro' o 'legendario'
        claseBrillo = rareza === 'legendario' ? 'brillo-legendario' : 'brillo-raro';

        // Sonido de fanfarria según rareza
        reproducirSonido(rareza === 'legendario' ? 'objetoLegendario' : 'objetoRaro');

        // Lanzar confeti/brillos con canvas-confetti
        lanzarEfectoVisual(rareza);

        box.innerHTML = `
          <div class="prize-reveal ${claseBrillo}">
            <span class="prize-icon ${rareza === 'legendario' ? 'icon-anim-pulse' : ''}">
              ${botin.objeto.icono}
            </span>
            <h3>¡HAS ENCONTRADO UN TESORO!</h3>
            <p class="prize-rareza">Rareza: ${rareza.toUpperCase()}</p>
            <p class="prize-titulo">${botin.objeto.titulo}</p>
            <button id="btnCerrarLoot" class="btn-mochila btn-${rareza}">¡A la mochila!</button>
          </div>
        `;
      } else {
        // --- SOLO MONEDAS ---
        reproducirSonido('monedas');

        // Efecto visual más simple (un poco de confeti dorado)
        lanzarConfetiMonedas();

        box.innerHTML = `
          <div class="prize-reveal">
            <span class="prize-icon pulse">💰💰💰</span>
            <h3>+${botin.monedas} Marcapáginas</h3>
            <p>Tu prestigio aumenta...</p>
            <button id="btnCerrarLoot" class="btn-continuar">Continuar</button>
          </div>
        `;
      }

      document.getElementById("btnCerrarLoot").onclick = () => {
        overlay.remove();
        resolve(); // Avisamos que la animación terminó
      };
    }, 2500);
  });
}

// -------------------------------------------------------------------
// --- FUNCIONES AUXILIARES PARA EFECTOS VISUALES (Canvas-Confetti) ---
// -------------------------------------------------------------------

function lanzarEfectoVisual(rareza) {
  if (!window.confetti) return;

  if (rareza === 'legendario') {
    // Brillos masivos y dorados
    var duration = 2 * 1000;
    var end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 10,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#ffd700', '#ffffff', '#ff00ff'] // Oro, blanco, purpura
      });
      confetti({
        particleCount: 10,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#ffd700', '#ffffff', '#ff00ff']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  } else {
    // Confeti púrpuras/azules para objetos raros
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#9933ff', '#3366ff', '#ffffff']
    });
  }
}

function lanzarConfetiMonedas() {
  if (!window.confetti) return;
  // Solo unas pocas partículas amarillas/doradas
  confetti({
    particleCount: 40,
    angle: 90,
    spread: 30,
    origin: { y: 0.8 },
    colors: ['#ffd700', '#ffff99']
  });
}
