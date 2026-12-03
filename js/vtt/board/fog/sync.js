/** Sincronização da névoa com o Firebase (boards/{cena}/fog) — o mestre escreve, todos leem. */
import { $ } from '../../../core/dom.js';
import { FOG } from '../../../config/constants.js';
import { bRef } from '../core.js';
import { F } from './state.js';
import { fogDrawSoon } from './render.js';
import { fogTools } from './toolbar.js';
import { parseShape, roundShape } from './geometry.js';

/** Liga os ouvintes da cena atual. `on(ref, evento, fn)` registra e desregistra junto com a cena. */
export function fogAttach(on) {
  on(bRef('fog/on'), 'value', (s) => {
    F.on = s.val() === true;
    fogTools();
    fogDrawSoon();
  });
  on(bRef('fog/r'), 'value', (s) => {
    const v = s.val();
    F.r = typeof v === 'number' ? Math.min(FOG.MAX_VISION, Math.max(FOG.MIN_VISION, v)) : FOG.DEFAULT_VISION;
    syncVisionSlider();
    fogDrawSoon();
  });
  const shapes = bRef('fog/shapes');
  ['child_added', 'child_changed'].forEach((ev) =>
    on(shapes, ev, (s) => {
      const shape = parseShape(s.val());
      if (shape) F.shapes[s.key] = shape;
      fogDrawSoon();
    })
  );
  on(shapes, 'child_removed', (s) => {
    delete F.shapes[s.key];
    fogDrawSoon();
  });
}

export function syncVisionSlider() {
  const slider = $('#fogr');
  const out = $('#fogro');
  if (slider) slider.value = F.r;
  if (out) out.textContent = F.r;
}

export function fogSetOn(on) {
  F.on = on;
  bRef('fog/on').set(on);
  fogDrawSoon();
}

export function fogSetVision(casas) {
  bRef('fog/r').set(casas);
}

/** Salva uma nova área revelada e devolve o id dela. */
export function fogAddShape(shape) {
  const clean = roundShape(shape);
  const ref = bRef('fog/shapes').push();
  F.shapes[ref.key] = clean;
  F.mine.push(ref.key);
  ref.set(clean);
  fogDrawSoon();
  return ref.key;
}

export function fogRemoveShape(id) {
  delete F.shapes[id];
  F.mine = F.mine.filter((k) => k !== id);
  bRef('fog/shapes/' + id).remove();
  fogDrawSoon();
}

export function fogClearShapes() {
  F.shapes = {};
  F.mine = [];
  bRef('fog/shapes').remove();
  fogDrawSoon();
}
