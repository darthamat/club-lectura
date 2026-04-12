import { renderizarEstrellas } from './utils.js'; // O donde decidas poner las estrellas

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
