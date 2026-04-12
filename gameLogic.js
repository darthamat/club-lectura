import { RECOMPENSAS, LOGROS } from "../gameConfig.js";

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
