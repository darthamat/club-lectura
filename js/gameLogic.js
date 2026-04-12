import { RECOMPENSAS, OBJETOS_RAROS, OBJETOS_LEGENDARIOS } from "../gameConfig.js";

/**
 * Calcula la XP necesaria para subir al siguiente nivel.
 * Fórmula: Nivel actual * 100 (ajustable)
 */
export function xpNecesariaParaNivel(nivel) {
  return nivel * 100;
}

/**
 * Procesa la subida de nivel.
 * Devuelve un objeto con el nuevo nivel y si hubo cambios.
 */
export function calcularProgresoRPG(puntosNuevos, datosUsuario, esReto) {
  let { experiencia, nivel, prestigio, monedas } = datosUsuario;
  let subioDeNivel = false;

  if (esReto) {
    // Los retos dan Experiencia (XP)
    experiencia += puntosNuevos;

    let xpNecesaria = xpNecesariaParaNivel(nivel);
    while (experiencia >= xpNecesaria) {
      experiencia -= xpNecesaria;
      nivel++;
      subioDeNivel = true;
      xpNecesaria = xpNecesariaParaNivel(nivel);
    }
  } else {
    // Las lecturas normales dan Prestigio
    prestigio += puntosNuevos;
  }

  return {
    experiencia,
    nivel,
    prestigio,
    subioDeNivel
  };
}

/**
 * Genera recompensas aleatorias (monedas o items).
 * Basado en las páginas leídas.
 */
export function generarBotin(paginas) {
  let monedasGanadas = Math.floor(paginas / 10); // 1 moneda por cada 10 páginas
  let objetoEncontrado = null;

  // Probabilidad de encontrar un objeto (ej: 10%)
  if (Math.random() < 0.10) {
    const randomIdx = Math.floor(Math.random() * RECOMPENSAS.length);
    objetoEncontrado = RECOMPENSAS[randomIdx];
  }

  return {
    monedas: monedasGanadas,
    objeto: objetoEncontrado
  };
}

/**
 * Comprueba si el usuario ha desbloqueado algún logro nuevo.
 */
export function verificarLogros(datosUsuario, lecturasTotales) {
  const nuevosLogros = [];

  // Ejemplo: Logro por leer 5 libros
  if (lecturasTotales.length >= 5 && !datosUsuario.logros['lector_constante']) {
    nuevosLogros.push('lector_constante');
  }

  return nuevosLogros;
}

export function calcularRecompensasFinales(libro, datosUsuario) {
  let xpBase = libro.esReto ? RECOMPENSAS.retoCompletado.xp : RECOMPENSAS.lecturaNormal.xp;
  let monedasBase = libro.esReto ? RECOMPENSAS.retoCompletado.monedas : RECOMPENSAS.lecturaNormal.monedas;
  let prestigioBase = libro.esReto ? RECOMPENSAS.retoCompletado.prestigio : 0;

  // Si tienes el sistema de páginas: 1 XP por página
  xpBase += libro.paginas;

  // --- APLICAR EFECTOS DE OBJETOS ---
  // Supongamos que datosUsuario.objetosEquipados es un array de IDs
  const items = [...OBJETOS_RAROS, ...OBJETOS_LEGENDARIOS];
  const objetosActivos = items.filter(obj => datosUsuario.objetosIds?.includes(obj.id));

  objetosActivos.forEach(obj => {
    if (!obj.efectos) return;

    // Multiplicadores (Ej: Capa invisibilidad 1.2x XP)
    if (obj.efectos.multiplicadorXP) xpBase *= obj.efectos.multiplicadorXP;
    if (obj.efectos.multiplicadorP) prestigioBase *= obj.efectos.multiplicadorP;

    // Bonus directos (Ej: Marcapáginas dragón +100 monedas)
    if (obj.efectos.monedas) monedasBase += obj.efectos.monedas;
    if (obj.efectos.xp) xpBase += obj.efectos.xp;
  });

  return {
    xpGanada: Math.floor(xpBase),
    monedasGanadas: Math.floor(monedasBase),
    prestigioGanado: Math.floor(prestigioBase)
  };
}

/**
 * Probabilidad de encontrar un objeto raro al terminar un libro
 */
export function tirarDadoBotin(libro) {
  const chance = 0.15; // 15% de probabilidad
  if (Math.random() < chance) {
    // Unir todas las listas de objetos
    const posibles = [...OBJETOS_RAROS, ...OBJETOS_LEGENDARIOS.filter(o => typeof o === 'object')];
    return posibles[Math.floor(Math.random() * posibles.length)];
  }
  return null;
}
//2. Actualizar main.js (La Conexión)
//Cuando confirmas la valoración, usamos la nueva lógica para sumar los puntos.

//JavaScript
// Dentro de btnConfirmarValoracion.onclick en main.js
const recompensas = game.calcularRecompensasFinales(lecturaEnFoco, datosUsuario);

// Ver si cae objeto nuevo
const nuevoObjeto = game.tirarDadoBotin(lecturaEnFoco);
let nuevosObjetosIds = [...(datosUsuario.objetosIds || [])];

if (nuevoObjeto && !nuevosObjetosIds.includes(nuevoObjeto.id)) {
    nuevosObjetosIds.push(nuevoObjeto.id);
    alert(`🎁 ¡HAS ENCONTRADO: ${nuevoObjeto.icono} ${nuevoObjeto.titulo}!`);
}

// Actualizar en Firebase
await api.actualizarPerfilUsuarioDB(usuarioActual.uid, {
    experiencia: datosUsuario.experiencia + recompensas.xpGanada,
    monedas: datosUsuario.monedas + recompensas.monedasGanadas,
    prestigio: datosUsuario.prestigio + recompensas.prestigioGanado,
    objetosIds: nuevosObjetosIds
});

export function chequearLogros(lecturaTerminada, statsGlobales) {
  return LOGROS.filter(logro => {
    // Si el logro depende de la lectura actual (ej: categoría terror)
    // o de las estadísticas globales (ej: total libros > 10)
    return logro.condicion(lecturaTerminada) || logro.condicion(statsGlobales);
  });
}
