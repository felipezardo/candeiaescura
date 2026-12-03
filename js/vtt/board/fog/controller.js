/** Controle da névoa pelo mestre: gestos de desenhar/apagar áreas e botões da barra. */
import { FOG } from '../../../config/constants.js';
import { B, bAr, bPt, bGM } from '../core.js';
import { bTools } from '../toolbar.js';
import { F, isFogMode } from './state.js';
import { fogDrawSoon } from './render.js';
import { fogAddShape, fogClearShapes, fogRemoveShape, fogSetOn, fogSetVision, syncVisionSlider } from './sync.js';
import { circleFromDrag, isTooSmall, rectFromDrag, squareFromDrag, topShapeAt } from './geometry.js';

const DRAFT_BY_MODE = { fq: squareFromDrag, fr: (a, b) => rectFromDrag(a, b), fc: circleFromDrag };

function eraseAt(p) {
  const id = topShapeAt(F.shapes, p, bAr());
  if (id) fogRemoveShape(id);
}

export function fogPointerDown(p) {
  if (!F.on) return;
  if (B.mode === 'fe') {
    F.drawing = { erase: true };
    eraseAt(p);
  } else {
    F.drawing = { mode: B.mode, start: p };
    F.draft = null;
  }
}

export function fogPointerMove(e) {
  const d = F.drawing;
  if (!d) return;
  const p = bPt(e);
  if (d.erase) return eraseAt(p);
  F.draft = DRAFT_BY_MODE[d.mode](d.start, p, bAr());
  fogDrawSoon();
}

export function fogPointerUp() {
  const d = F.drawing;
  if (!d) return;
  F.drawing = null;
  const shape = F.draft;
  F.draft = null;
  if (shape && !isTooSmall(shape, bAr())) fogAddShape(shape);
  fogDrawSoon();
}

/** Botões da barra de névoa (data-vt). */
export function fogAct(action) {
  if (!bGM() || !B.sid) return;
  switch (action) {
    case 'fogtog':
      fogSetOn(!F.on);
      if (!F.on && isFogMode(B.mode)) B.mode = 'move';
      break;
    case 'fogundo': {
      const id = F.mine.pop();
      if (id) fogRemoveShape(id);
      break;
    }
    case 'fogclr':
      fogClearShapes();
      break;
    case 'fogpv':
      F.preview = !F.preview;
      fogDrawSoon();
      break;
  }
  bTools();
}

/** Controle deslizante de distância de visão. */
export function initFog() {
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'fogr') return;
    F.r = Math.min(FOG.MAX_VISION, Math.max(FOG.MIN_VISION, +e.target.value));
    syncVisionSlider();
    fogDrawSoon();
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'fogr' && bGM() && B.sid) fogSetVision(F.r);
  });
}
