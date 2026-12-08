// Núcleo puro: sin importaciones de Photoshop, UI ni adaptadores.
// VERIFICADO: 1 pulgada = 25,4 mm y ADR 0006 (PPP de origen 2x LPI, mínimo 1,5x; DTF 300).
const MILIMETROS_POR_PULGADA = 25.4;
const FACTOR_OBJETIVO_SERIGRAFIA = 2;
const FACTOR_MINIMO_SERIGRAFIA = 1.5;
const PPP_DTF = 300;

export function pppOrigenRequerido({ tecnica, lpi }) {
  if (tecnica === 'dtf') {
    return { objetivo: PPP_DTF, minimoAbsoluto: PPP_DTF };
  }
  return {
    objetivo: lpi * FACTOR_OBJETIVO_SERIGRAFIA,
    minimoAbsoluto: lpi * FACTOR_MINIMO_SERIGRAFIA,
  };
}

function pppDesdePxMm(pixeles, milimetros) {
  return pixeles / (milimetros / MILIMETROS_POR_PULGADA);
}

export function diagnosticarPpp({ tecnica, lpi, anchoMm, altoMm, anchoPx, altoPx }) {
  const { objetivo, minimoAbsoluto } = pppOrigenRequerido({ tecnica, lpi });
  const pppEfectivo = Math.min(
    pppDesdePxMm(anchoPx, anchoMm),
    pppDesdePxMm(altoPx, altoMm),
  );
  return {
    pppEfectivo,
    objetivo,
    minimoAbsoluto,
    aviso: pppEfectivo < objetivo,
    porDebajoDelMinimo: pppEfectivo < minimoAbsoluto,
  };
}

export function totalPeliculas({ tecnica, planas = 0, baseBlanca = false, blancoLuces = false }) {
  const siNo = (valor) => (valor ? 1 : 0);
  let desglose;
  if (tecnica === 'cmyk') {
    desglose = {
      color: 4,
      baseBlanca: siNo(baseBlanca),
      blancoLuces: siNo(blancoLuces),
    };
  } else if (tecnica === 'spot') {
    desglose = { planas, baseBlanca: siNo(baseBlanca) };
  } else if (tecnica === 'dtf') {
    desglose = { color: 1, capaBlanca: 1 };
  } else {
    desglose = {
      color: 1,
      baseBlanca: siNo(baseBlanca),
      blancoLuces: siNo(blancoLuces),
    };
  }
  const total = Object.values(desglose).reduce((suma, valor) => suma + valor, 0);
  return { total, desglose };
}
