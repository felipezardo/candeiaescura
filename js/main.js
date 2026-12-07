/**
 * Ponto de entrada: registra as páginas, liga os eventos e desenha a rota atual.
 */
import { initRouter, registerPage, render } from './core/router.js';
import { C } from './sheet/state.js';
import { home, sheet, circ } from './sheet/views.js';
import { initSheetEvents } from './sheet/events.js';
import { initPortrait } from './sheet/portrait.js';
import { initImport } from './sheet/io.js';
import { initRolls } from './vtt/rolls.js';
import { initLibrary } from './vtt/library.js';
import { initP2p } from './vtt/p2p.js';
import { initTokens } from './vtt/board/tokens.js';
import { initFog } from './vtt/board/fog/controller.js';
import { initBoardInteraction } from './vtt/board/interaction.js';
import { initActions } from './vtt/actions.js';
import { initUploads } from './vtt/uploads.js';
import { initZoom } from './vtt/zoom.js';
import { initSplitter } from './vtt/splitter.js';
import { initVtt } from './vtt/init.js';
import { initSheetDrawer } from './vtt/sheet-drawer.js';

registerPage('inicio', home);
registerPage('circulo', circ);
registerPage('ficha', () => (C() ? sheet(C()) : null));

initRouter();
initSheetDrawer();
initSheetEvents();
initPortrait();
initImport();
render(true);

initRolls();
initLibrary();
initP2p();
initTokens();
initBoardInteraction();
initFog();
initActions();
initUploads();
initZoom();
initSplitter();
initVtt();
