import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  rectFromDrag, squareFromDrag, circleFromDrag, isTooSmall, hitShape,
  topShapeAt, visionRadius, isVisible, parseShape,
} from '../js/vtt/board/fog/geometry.js';

const AR = 9 / 16; // imagem 16:9

test('retângulo funciona em qualquer direção de arraste', () => {
  const r = rectFromDrag({ x: 0.6, y: 0.7 }, { x: 0.2, y: 0.1 });
  assert.equal(r.k, 'r');
  assert.deepEqual([r.x, r.y], [0.2, 0.1]);
  assert.ok(Math.abs(r.w - 0.4) < 1e-9 && Math.abs(r.h - 0.6) < 1e-9);
});

test('quadrado é quadrado na tela (w == h * ar)', () => {
  const s = squareFromDrag({ x: 0.2, y: 0.2 }, { x: 0.5, y: 0.3 }, AR);
  assert.ok(Math.abs(s.w - s.h * AR) < 1e-9);
  assert.equal(s.x, 0.2);
});

test('quadrado respeita as bordas da imagem', () => {
  const s = squareFromDrag({ x: 0.9, y: 0.5 }, { x: 1.5, y: 0.5 }, AR);
  assert.ok(s.x + s.w <= 1 + 1e-9);
  assert.ok(Math.abs(s.w - s.h * AR) < 1e-9);
});

test('quadrado arrastado para cima e esquerda mantém o canto inicial', () => {
  const s = squareFromDrag({ x: 0.5, y: 0.5 }, { x: 0.3, y: 0.4 }, AR);
  assert.ok(Math.abs(s.x + s.w - 0.5) < 1e-9);
  assert.ok(Math.abs(s.y + s.h - 0.5) < 1e-9);
});

test('círculo: raio em unidades de largura', () => {
  const c = circleFromDrag({ x: 0.5, y: 0.5 }, { x: 0.6, y: 0.5 }, AR);
  assert.equal(c.k, 'c');
  assert.ok(Math.abs(c.w - 0.1) < 1e-9);
});

test('hitShape: retângulo e círculo', () => {
  assert.ok(hitShape({ k: 'r', x: 0.1, y: 0.1, w: 0.2, h: 0.2 }, { x: 0.2, y: 0.2 }, AR));
  assert.ok(!hitShape({ k: 'r', x: 0.1, y: 0.1, w: 0.2, h: 0.2 }, { x: 0.5, y: 0.5 }, AR));
  assert.ok(hitShape({ k: 'c', x: 0.5, y: 0.5, w: 0.1 }, { x: 0.55, y: 0.5 }, AR));
  assert.ok(!hitShape({ k: 'c', x: 0.5, y: 0.5, w: 0.1 }, { x: 0.7, y: 0.5 }, AR));
});

test('topShapeAt devolve a área mais recente', () => {
  const shapes = { a: { k: 'r', x: 0, y: 0, w: 1, h: 1 }, b: { k: 'c', x: 0.5, y: 0.5, w: 0.2 } };
  assert.equal(topShapeAt(shapes, { x: 0.5, y: 0.5 }, AR), 'b');
  assert.equal(topShapeAt(shapes, { x: 0.05, y: 0.05 }, AR), 'a');
  assert.equal(topShapeAt({}, { x: 0.5, y: 0.5 }, AR), null);
});

test('isTooSmall ignora cliques acidentais', () => {
  assert.ok(isTooSmall({ k: 'r', x: 0, y: 0, w: 0.001, h: 0.001 }, AR));
  assert.ok(!isTooSmall({ k: 'c', x: 0, y: 0, w: 0.05 }, AR));
});

test('visionRadius: casas × tamanho do token', () => {
  assert.equal(visionRadius(4, 7), 0.28);
});

test('isVisible: perto do token de jogador, em área revelada ou escuro', () => {
  const ctx = { shapes: {}, viewers: [{ x: 0.5, y: 0.5 }], radius: 0.2, ar: AR };
  assert.ok(isVisible({ x: 0.55, y: 0.5 }, ctx));
  assert.ok(!isVisible({ x: 0.95, y: 0.95 }, ctx));
  const withShape = { ...ctx, shapes: { s: { k: 'r', x: 0.9, y: 0.9, w: 0.1, h: 0.1 } } };
  assert.ok(isVisible({ x: 0.95, y: 0.95 }, withShape));
});

test('parseShape rejeita dados inválidos e arredonda', () => {
  assert.equal(parseShape(null), null);
  assert.equal(parseShape({ k: 'x' }), null);
  assert.equal(parseShape({ k: 'r', x: 'a', y: 0, w: 1, h: 1 }), null);
  assert.equal(parseShape({ k: 'c', x: 0.5, y: 0.5, w: -1 }), null);
  assert.deepEqual(parseShape({ k: 'c', x: 0.123456, y: 2, w: 0.1 }), { k: 'c', x: 0.1235, y: 1, w: 0.1 });
});
