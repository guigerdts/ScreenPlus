// Uso: node scripts/verificar-fidelidad.js [archivo-con-base64.txt]
// Si no hay archivo, lee la base64 desde stdin. Las etiquetas INICIO/FIN se ignoran.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { PNG } from 'pngjs';

const require = createRequire(import.meta.url);
const { buildPatternBuffer } = require('../spikes/a-png-1bit/pattern.js');

const texto = process.argv[2]
  ? fs.readFileSync(process.argv[2], 'utf8')
  : fs.readFileSync(0, 'utf8');

const base64 = texto
  .replace(/--- INICIO BASE64 PNG A2 ---/g, '')
  .replace(/--- FIN BASE64 PNG A2 ---/g, '')
  .replace(/\s/g, '');

if (!base64) {
  console.error('Sin base64: pegar el bloque entre las etiquetas INICIO/FIN del Spike A.');
  process.exit(2);
}

const png = PNG.sync.read(Buffer.from(base64, 'base64'));
const esperado = buildPatternBuffer(png.width, png.height);
let distintos = 0;
for (let i = 0; i < esperado.length; i++) {
  const valor = png.data[i * 4];
  if (valor !== esperado[i]) distintos++;
}

console.log(`PNG decodificado: ${png.width}x${png.height}, depth=${png.depth}, colorType=${png.colorType}`);
console.log(`Píxeles distintos del patrón: ${distintos} de ${esperado.length}`);
console.log(distintos === 0 ? 'FIDELIDAD VERIFICADA' : 'FIDELIDAD NO VERIFICADA');
process.exit(distintos === 0 ? 0 : 1);
