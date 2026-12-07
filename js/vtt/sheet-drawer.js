/**
 * Painel "Minha ficha": a ficha do jogador aberta sobre a cena, sem trocar de página.
 *
 * - Desktop: painel fixo à direita; o conteúdo da cena abre espaço para ele.
 * - Celular: gaveta que sobe da parte de baixo da tela.
 * - Só existe na página #cena e para quem está na sala como jogador.
 * - A ficha mostrada é a ficha atual (S.cur), a mesma que vai para o mestre.
 */
import { $, esc } from '../core/dom.js';
import { ICON } from '../core/icons.js';
import { onRender, registerRefresh } from '../core/router.js';
import { C, S, mk, save } from '../sheet/state.js';
import { sheet } from '../sheet/views.js';
import { VT } from './state.js';

/** O jogador quer o painel aberto (vale só enquanto ele puder ser mostrado). */
let wanted = false;
/** O painel está visível agora. */
let shown = false;

const canUse = () => location.hash === '#cena' && VT.role === 'player';

const optionsHtml = () =>
  S.chars
    .map(
      (c) =>
        `<option value="${esc(c.id)}"${c.id === S.cur ? ' selected' : ''}>${esc(c.name || 'Sem nome')}${
          c.role ? ' · ' + esc(c.role) : ''
        }</option>`
    )
    .join('');

const headerHtml = () => `
  ${S.chars.length ? `<select id="fdw-char" aria-label="Personagem">${optionsHtml()}</select>` : '<b>Minha ficha</b>'}
  <button class="btn" data-fdw="new" title="Criar uma nova ficha">+ Nova</button>
  <button class="fdw-x" data-fdw="close" aria-label="Fechar a ficha">${ICON.close}</button>`;

const emptyHtml = () => `
  <div class="fdw-empty">
    <p>Você ainda não tem uma ficha.</p>
    <button class="btn" data-fdw="new">Criar ficha</button>
  </div>`;

/** Última rolagem da mesa, sempre à vista no topo do painel. */
export function paintLastRoll() {
  const el = $('#fdw-last');
  if (!el) return;
  const e = VT.log[VT.log.length - 1];
  el.textContent = e ? `${e.who}: ${e.act} — ${e.l}` : 'Nenhuma rolagem ainda';
}

function paint() {
  // Se a ficha atual sumiu (apagada, por exemplo), usa a primeira disponível.
  if (!C() && S.chars.length) {
    S.cur = S.chars[0].id;
    save();
  }
  $('#fdw-h').innerHTML = headerHtml();
  const body = $('#fdw-body');
  const scroll = body.scrollTop;
  body.innerHTML = C() ? sheet(C()) : emptyHtml();
  body.scrollTop = scroll;
  paintLastRoll();
}

/** Mostra ou esconde o painel e o botão de abrir conforme a página e a sala. */
export function syncSheetDrawer() {
  if (VT.role !== 'player') wanted = false;
  const usable = canUse();
  const show = usable && wanted;
  $('#fdw-launch').hidden = !usable || show;
  $('#fdw').hidden = !show;
  document.body.classList.toggle('fdw-open', show);
  if (show && !shown) paint();
  shown = show;
}

export function initSheetDrawer() {
  $('#fdw-launch').innerHTML = `${ICON.sheet}<span>Minha ficha</span>`;
  // Mudanças na ficha repintam só o painel (a cena não é redesenhada).
  registerRefresh(() => {
    if (!shown) return false;
    paint();
    return true;
  });
  onRender(syncSheetDrawer);

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-fdw]');
    if (!t) return;
    switch (t.dataset.fdw) {
      case 'open':
        wanted = true;
        break;
      case 'close':
        wanted = false;
        break;
      case 'new': {
        const c = mk();
        S.chars.push(c);
        S.cur = c.id;
        save();
        if (shown) paint();
        break;
      }
    }
    syncSheetDrawer();
  });

  document.addEventListener('change', (e) => {
    if (e.target.id !== 'fdw-char') return;
    S.cur = e.target.value;
    save();
    paint();
  });

  // Esc fecha o painel, mas só se não houver uma janela aberta por cima (capture: lê o estado antes dela fechar).
  addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && shown && $('#md').hidden) {
        wanted = false;
        syncSheetDrawer();
      }
    },
    true
  );
}
