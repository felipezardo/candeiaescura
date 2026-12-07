/** Barra de névoa do mestre (#ftb), abaixo da barra de ferramentas do quadro. */
import { $ } from '../../../core/dom.js';
import { FOG } from '../../../config/constants.js';
import { ICON } from '../../../core/icons.js';
import { B, bGM } from '../core.js';
import { F, isFogMode } from './state.js';

const button = (label, { vt, id, title, on }) =>
  `<button class="${on ? 'on' : ''}" data-vt="${vt}"${id ? ` data-id="${id}"` : ''} title="${title}" aria-label="${title}">${label}</button>`;

const toolHtml = () => {
  const mode = (id, label, title) => button(label, { vt: 'bm', id, title, on: B.mode === id });
  return `
    <span class="bl">Revelar</span>
    ${mode('fq', ICON.square, 'Quadrado: clique e arraste')}
    ${mode('fr', ICON.rect, 'Retângulo: clique e arraste')}
    ${mode('fc', ICON.circle, 'Círculo: clique no centro e arraste')}
    ${mode('fe', ICON.eraser, 'Apagar: clique sobre uma área revelada')}
    ${button(ICON.undo, { vt: 'fogundo', title: 'Desfazer a última área revelada' })}
    ${button('Cobrir tudo', { vt: 'fogclr', title: 'Apagar todas as áreas reveladas' })}
    <label class="fv" title="Até onde cada token de jogador enxerga, em casas (larguras de token)">Visão
      <input id="fogr" type="range" min="${FOG.MIN_VISION}" max="${FOG.MAX_VISION}" step="${FOG.VISION_STEP}" value="${F.r}">
      <output id="fogro">${F.r}</output> casas</label>
    ${button('Prévia', { vt: 'fogpv', title: 'Ver a cena como os jogadores veem', on: F.preview })}`;
};

export function fogTools() {
  const box = $('#ftb');
  if (!box) return;
  const show = bGM() && Boolean(B.sid);
  const sig = [show, F.on, F.preview, isFogMode(B.mode) ? B.mode : '-', B.sid].join('|');
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig;
  box.innerHTML = show
    ? `<div class="btb">${button(F.on ? 'Névoa: ligada' : 'Névoa: desligada', { vt: 'fogtog', title: 'Liga ou desliga a névoa para todos', on: F.on })}${F.on ? toolHtml() : ''}</div>`
    : '';
}
