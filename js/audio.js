// --- BIBLIOTECA DE SONIDOS DEL CLUB ---

// 1. Cargar los archivos de audio (Asegúrate de tener estos archivos en una carpeta /sounds)
const sonidos = {
  dados: new Audio('sounds/dice_roll.mp3'),
  monedas: new Audio('sounds/coins_gain.mp3'),
  objetoRaro: new Audio('sounds/rare_item_fanfare.mp3'),
  objetoLegendario: new Audio('sounds/legendary_item_fanfare.mp3')
};

// Configuración base (bajar volumen, etc.)
Object.values(sonidos).forEach(s => s.volume = 0.6);
sonidos.dados.loop = true; // El sonido de dados se repite

/**
 * Reproduce un sonido específico.
 */
export function reproducirSonido(nombre) {
  const s = sonidos[nombre];
  if (s) {
    s.currentTime = 0; // Reiniciar
    s.play().catch(e => console.warn("Audio bloqueado por el navegador:", e));
  }
}

/**
 * Detiene un sonido específico.
 */
export function detenerSonido(nombre) {
  const s = sonidos[nombre];
  if (s) {
    s.pause();
    s.currentTime = 0;
  }
}
