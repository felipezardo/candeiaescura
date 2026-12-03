/**
 * Geometria da névoa — funções puras, sem DOM nem Firebase.
 *
 * Coordenadas são normalizadas (0–1) em relação à imagem da cena.
 * `ar` é a proporção altura/largura da imagem. Distâncias são medidas em
 * "unidades de largura": dx = Δx e dy = Δy * ar, o que mantém círculos redondos.
 *
 * Áreas reveladas:
 *   { k: 'r', x, y, w, h }  retângulo (x,y = canto superior esquerdo)
 *   { k: 'c', x, y, w }     círculo (x,y = centro; w = raio em unidades de largura)
 */
import { FOG } from '../../../config/constants.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const round4 = (v) => Math.round(v * 10000) / 10000;

export function rectFromDrag(a, b) {
  return { k: 'r', x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
}

/** Quadrado visualmente perfeito a partir do ponto inicial, limitado pelas bordas da imagem. */
export function squareFromDrag(a, b, ar) {
  const dx = b.x - a.x;
  const dy = (b.y - a.y) * ar;
  const sx = dx < 0 ? -1 : 1;
  const sy = dy < 0 ? -1 : 1;
  const roomX = sx > 0 ? 1 - a.x : a.x;
  const roomY = (sy > 0 ? 1 - a.y : a.y) * ar;
  const side = Math.min(Math.max(Math.abs(dx), Math.abs(dy)), roomX, roomY);
  return rectFromDrag(a, { x: a.x + sx * side, y: a.y + (sy * side) / ar });
}

/** Círculo com centro no ponto inicial e raio até o ponteiro. */
export function circleFromDrag(a, b, ar) {
  return { k: 'c', x: a.x, y: a.y, w: Math.hypot(b.x - a.x, (b.y - a.y) * ar) };
}

export function isTooSmall(s, ar, min = FOG.MIN_SHAPE) {
  const size = s.k === 'c' ? s.w * 2 : Math.min(s.w, s.h * ar);
  return size < min;
}

export function hitShape(s, p, ar) {
  if (s.k === 'c') return Math.hypot(p.x - s.x, (p.y - s.y) * ar) <= s.w;
  return p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h;
}

/** Id da área mais recente (a "de cima") sob o ponto, ou null. */
export function topShapeAt(shapes, p, ar) {
  const ids = Object.keys(shapes);
  for (let i = ids.length - 1; i >= 0; i--) if (hitShape(shapes[ids[i]], p, ar)) return ids[i];
  return null;
}

/** Raio de visão em unidades de largura: `casas` larguras de token (`tokenSize` em % da largura). */
export const visionRadius = (casas, tokenSize) => (casas * tokenSize) / 100;

/**
 * Um ponto é visível se estiver perto de um token de jogador (até o meio da borda suave)
 * ou dentro de uma área revelada.
 */
export function isVisible(p, { shapes, viewers, radius, ar }) {
  const near = viewers.some((v) => Math.hypot(p.x - v.x, (p.y - v.y) * ar) <= (radius * (1 + FOG.SOFT_EDGE)) / 2);
  return near || Object.values(shapes).some((s) => hitShape(s, p, ar));
}

/** Valida e arredonda uma área vinda da rede; devolve null se for inválida. */
export function parseShape(v) {
  if (!v || typeof v !== 'object') return null;
  const n = (k) => (Number.isFinite(+v[k]) ? +v[k] : NaN);
  if (v.k === 'c') {
    const s = { k: 'c', x: n('x'), y: n('y'), w: n('w') };
    return [s.x, s.y, s.w].every(Number.isFinite) && s.w >= 0 ? roundShape(s) : null;
  }
  if (v.k === 'r') {
    const s = { k: 'r', x: n('x'), y: n('y'), w: n('w'), h: n('h') };
    return [s.x, s.y, s.w, s.h].every(Number.isFinite) && s.w >= 0 && s.h >= 0 ? roundShape(s) : null;
  }
  return null;
}

export function roundShape(s) {
  const o = { k: s.k, x: round4(clamp01(s.x)), y: round4(clamp01(s.y)), w: round4(s.w) };
  if (s.k === 'r') o.h = round4(s.h);
  return o;
}
