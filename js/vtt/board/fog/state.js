/** Estado da névoa da cena atual (espelhado do Firebase em boards/{cena}/fog). */
import { FOG } from '../../../config/constants.js';

const initial = () => ({
  on: false,
  /** Distância de visão dos tokens de jogador, em casas (larguras de token). */
  r: FOG.DEFAULT_VISION,
  /** Áreas reveladas por id, na ordem de criação. */
  shapes: {},
  /** Área sendo desenhada (ainda não salva). */
  draft: null,
  /** Gesto em andamento: { mode, start } para desenhar ou { erase: true } para apagar. */
  drawing: null,
  /** Ids das áreas criadas neste aparelho, para desfazer. */
  mine: [],
  /** O mestre vê a cena como os jogadores veem. */
  preview: false,
});

export const F = initial();

export function fogReset() {
  Object.assign(F, initial());
}

/** Modos do quadro que pertencem à névoa: quadrado, retângulo, círculo e apagar. */
export const FOG_MODES = ['fq', 'fr', 'fc', 'fe'];
export const isFogMode = (mode) => FOG_MODES.includes(mode);
