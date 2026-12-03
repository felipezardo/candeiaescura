/** Desenho da névoa no canvas #fcv e ocultação de tokens que os jogadores não podem ver. */
import { $ } from '../../../core/dom.js';
import { FOG } from '../../../config/constants.js';
import { VT } from '../../state.js';
import { B, bGM, bAr } from '../core.js';
import { F } from './state.js';
import { isVisible, visionRadius } from './geometry.js';

const FOG_COLOR = '6,5,4';
const GOLD = '224,180,95';

let frame = 0;

/** Agenda um redesenho no próximo quadro (vários pedidos viram um só). */
export function fogDrawSoon() {
  if (!frame) {
    frame = requestAnimationFrame(() => {
      frame = 0;
      drawFog();
    });
  }
}

/** Ajusta a resolução do canvas ao tamanho da imagem exibida. */
export function fogResize(w, h) {
  const cv = $('#fcv');
  if (!cv) return;
  const d = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.max(2, Math.round(w * d));
  cv.height = Math.max(2, Math.round(h * d));
  drawFog();
}

/** Tokens de jogador: eles enxergam e nunca somem. */
const viewers = () => Object.entries(B.tokens).filter(([id]) => id.startsWith('pl_')).map(([, t]) => t);

const cutShape = (g, s, W, H) => {
  if (s.k === 'c') {
    g.beginPath();
    g.arc(s.x * W, s.y * H, s.w * W, 0, Math.PI * 2);
    g.fill();
  } else {
    g.fillRect(s.x * W, s.y * H, s.w * W, s.h * H);
  }
};

const outlineShape = (g, s, W, H) => {
  if (s.k === 'c') {
    g.beginPath();
    g.arc(s.x * W, s.y * H, s.w * W, 0, Math.PI * 2);
    g.stroke();
  } else {
    g.strokeRect(s.x * W, s.y * H, s.w * W, s.h * H);
  }
};

export function drawFog() {
  const cv = $('#fcv');
  if (!cv) return;
  cv.hidden = !F.on;
  applyTokenVisibility();
  if (!F.on) return;

  const g = cv.getContext('2d');
  const W = cv.width;
  const H = cv.height;
  const gmView = bGM() && !F.preview;
  const reach = visionRadius(F.r, B.ts) * W;
  const shapes = [...Object.values(F.shapes), ...(F.draft ? [F.draft] : [])];
  const eyes = viewers();

  g.clearRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = `rgba(${FOG_COLOR},${gmView ? FOG.GM_ALPHA : 1})`;
  g.fillRect(0, 0, W, H);

  // Recorta a névoa: áreas reveladas e visão dos tokens (com borda suave).
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = '#000';
  shapes.forEach((s) => cutShape(g, s, W, H));
  eyes.forEach((t) => {
    const x = t.x * W;
    const y = t.y * H;
    const grad = g.createRadialGradient(x, y, 0, x, y, reach);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(FOG.SOFT_EDGE, 'rgba(0,0,0,1)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(x - reach, y - reach, reach * 2, reach * 2);
  });

  // Guias só para o mestre: contorno das áreas e alcance da visão.
  g.globalCompositeOperation = 'source-over';
  if (gmView) {
    g.lineWidth = Math.max(1, W / 700);
    g.setLineDash([W / 120, W / 160]);
    g.strokeStyle = `rgba(${GOLD},.9)`;
    shapes.forEach((s) => outlineShape(g, s, W, H));
    g.strokeStyle = `rgba(${GOLD},.35)`;
    eyes.forEach((t) => {
      g.beginPath();
      g.arc(t.x * W, t.y * H, reach, 0, Math.PI * 2);
      g.stroke();
    });
    g.setLineDash([]);
  }
}

/** Jogadores (e a prévia do mestre) não veem NPCs/marcadores fora da área visível. */
export function applyTokenVisibility() {
  const box = $('#toks');
  if (!box) return;
  const hide = F.on && (VT.role !== 'gm' || F.preview);
  const ctx = { shapes: F.shapes, viewers: viewers(), radius: visionRadius(F.r, B.ts), ar: bAr() };
  box.querySelectorAll('.tok').forEach((el) => {
    const id = el.dataset.id;
    const t = B.tokens[id];
    el.classList.toggle('fogged', Boolean(hide && t && !id.startsWith('pl_') && !isVisible(t, ctx)));
  });
}
