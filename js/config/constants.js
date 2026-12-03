/** Constantes da névoa de guerra (fog). Distâncias de visão são medidas em "casas" (larguras de token). */
export const FOG = Object.freeze({
  /** Distância de visão padrão a partir de cada token de jogador, em larguras de token. */
  DEFAULT_VISION: 4,
  MIN_VISION: 0.5,
  MAX_VISION: 20,
  VISION_STEP: 0.5,
  /** Opacidade da névoa vista pelo mestre (jogadores veem opaca). */
  GM_ALPHA: 0.55,
  /** Fração do raio de visão que é totalmente nítida; o resto é a borda suave. */
  SOFT_EDGE: 0.7,
  /** Áreas menores que isso (em larguras da imagem) são ignoradas, para evitar cliques acidentais. */
  MIN_SHAPE: 0.006,
});
