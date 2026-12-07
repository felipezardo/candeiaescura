/**
 * Ícones em SVG (traço simples, herdam a cor do texto via currentColor).
 * Use ICON.nome dentro de um botão; o tamanho vem da classe .ico (1,15em).
 */
const svg = (body) =>
  `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;

export const ICON = Object.freeze({
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  sheet: svg('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'),
  square: svg('<rect x="5" y="5" width="14" height="14"/>'),
  rect: svg('<rect x="3" y="7" width="18" height="10"/>'),
  circle: svg('<circle cx="12" cy="12" r="8"/>'),
  eraser: svg('<path d="M13 6.5l6 6-9 9-6-6z"/><path d="M9 10.5l6 6M13 21.5h8"/>'),
  undo: svg('<path d="M9 5L4 10l5 5"/><path d="M4 10h10a5 5 0 010 10h-4"/>'),
});
