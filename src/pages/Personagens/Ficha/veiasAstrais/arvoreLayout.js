// Layout puro da constelação. Nós com `posicao.x/y/z` usam coordenadas
// abstratas uniformemente espaçadas; nós antigos ficam em um bloco de fallback
// visual marcado como sem coordenadas e não têm o Firestore alterado.
const COLUMN_WIDTH = 150;
const ROW_HEIGHT = 110;
export const DIAGONAL_Z = 24;

const numeroCoordenada = valor => {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : null;
};

export const obterPosicaoCoordenada = no => {
  const posicao = no?.posicao;
  if (!posicao || typeof posicao !== 'object') return null;

  const x = numeroCoordenada(posicao.x);
  const y = numeroCoordenada(posicao.y);
  if (x === null || y === null) return null;

  return {
    x,
    y,
    z: numeroCoordenada(posicao.z) ?? 0,
  };
};

export const projetarXYZ = (x, y, z, minX = 0, minY = 0) => ({
  x: COLUMN_WIDTH / 2 + (x - minX) * COLUMN_WIDTH + z * DIAGONAL_Z,
  y: ROW_HEIGHT / 2 + (y - minY) * ROW_HEIGHT + z * DIAGONAL_Z,
});

// Mantém o algoritmo antigo somente como fallback temporário dos registros
// sem coordenadas. Ele nunca mistura esses nós com a grade X/Y cadastrada.
const calcularFallbackAntigo = nos => {
  if (nos.length === 0) {
    return { posicoes: new Map(), profundidade: new Map(), maiorLinha: 0 };
  }

  const porId = new Map(nos.map(no => [no.id, no]));
  const profundidade = new Map();
  const visitando = new Set();

  const resolver = no => {
    if (profundidade.has(no.id)) return profundidade.get(no.id);
    if (visitando.has(no.id)) {
      profundidade.set(no.id, 0);
      return 0;
    }
    visitando.add(no.id);
    const pais = (no.parentIds ?? []).map(id => porId.get(id)).filter(Boolean);
    const pisoPorNivel = (no.nivel ?? 1) - 1;
    const pisoPorPais = pais.length === 0 ? 0 : Math.max(...pais.map(resolver)) + 1;
    const valor = Math.max(pisoPorNivel, pisoPorPais);
    visitando.delete(no.id);
    profundidade.set(no.id, valor);
    return valor;
  };
  nos.forEach(resolver);

  const filhosPorPai = new Map();
  const paisPorFilho = new Map();
  nos.forEach(no => {
    const pais = (no.parentIds ?? []).map(id => porId.get(id)).filter(Boolean);
    paisPorFilho.set(no.id, pais);
    pais.forEach(pai => {
      if (!filhosPorPai.has(pai.id)) filhosPorPai.set(pai.id, []);
      filhosPorPai.get(pai.id).push(no);
    });
  });

  const colunas = new Map();
  nos.forEach(no => {
    const coluna = profundidade.get(no.id);
    if (!colunas.has(coluna)) colunas.set(coluna, []);
    colunas.get(coluna).push(no);
  });

  const linhaPorId = new Map();
  let proximaLinhaLivre = 0;
  const resolverColisoes = nosDaColuna => {
    const ordenados = [...nosDaColuna].sort((a, b) => linhaPorId.get(a.id) - linhaPorId.get(b.id));
    let linhaAnterior = -Infinity;
    ordenados.forEach(no => {
      const linhaFinal = Math.max(linhaPorId.get(no.id), linhaAnterior + 1);
      linhaPorId.set(no.id, linhaFinal);
      linhaAnterior = linhaFinal;
    });
  };

  [...colunas.keys()].sort((a, b) => b - a).forEach(coluna => {
    colunas.get(coluna).forEach(no => {
      const filhos = (filhosPorPai.get(no.id) ?? []).filter(filho => linhaPorId.has(filho.id));
      if (filhos.length === 0) {
        linhaPorId.set(no.id, proximaLinhaLivre);
        proximaLinhaLivre += 1;
      } else {
        linhaPorId.set(no.id, filhos.reduce((total, filho) => total + linhaPorId.get(filho.id), 0) / filhos.length);
      }
    });
    resolverColisoes(colunas.get(coluna));
  });

  [...colunas.keys()].sort((a, b) => a - b).forEach(coluna => {
    colunas.get(coluna).forEach(no => {
      const pais = (paisPorFilho.get(no.id) ?? []).filter(pai => linhaPorId.has(pai.id));
      if (pais.length >= 2) {
        linhaPorId.set(no.id, pais.reduce((total, pai) => total + linhaPorId.get(pai.id), 0) / pais.length);
      }
    });
    resolverColisoes(colunas.get(coluna));
  });

  const posicoes = new Map(nos.map(no => [no.id, {
    x: profundidade.get(no.id),
    y: linhaPorId.get(no.id),
  }]));

  return {
    posicoes,
    profundidade,
    maiorLinha: Math.max(...linhaPorId.values(), 0),
  };
};

export const calcularLayoutArvore = nos => {
  const coordenados = [];
  const semCoordenadas = [];

  nos.forEach(no => {
    const coordenada = obterPosicaoCoordenada(no);
    if (coordenada) coordenados.push({ no, coordenada });
    else semCoordenadas.push(no);
  });

  const posicoes = new Map();
  const xs = coordenados.map(item => item.coordenada.x);
  const ys = coordenados.map(item => item.coordenada.y);
  const zs = [...new Set(coordenados.map(item => item.coordenada.z))].sort((a, b) => a - b);
  const minX = xs.length ? Math.min(...xs) : 0;
  const maxX = xs.length ? Math.max(...xs) : 0;
  const minY = ys.length ? Math.min(...ys) : 0;
  const maxY = ys.length ? Math.max(...ys) : 0;

  coordenados.forEach(({ no, coordenada }) => {
    const ponto = projetarXYZ(coordenada.x, coordenada.y, coordenada.z, minX, minY);
    posicoes.set(no.id, {
      ...ponto,
      z: coordenada.z,
      zOffset: coordenada.z * DIAGONAL_Z,
      semCoordenadas: false,
    });
  });

  if (semCoordenadas.length > 0) {
    const fallback = calcularFallbackAntigo(semCoordenadas);
    const baseX = xs.length ? maxX - minX + 2 : 0;
    const baseY = ys.length ? maxY - minY + 2 : 0;

    semCoordenadas.forEach(no => {
      const antiga = fallback.posicoes.get(no.id);
      posicoes.set(no.id, {
        x: COLUMN_WIDTH / 2 + (baseX + antiga.x) * COLUMN_WIDTH,
        y: ROW_HEIGHT / 2 + (baseY + antiga.y) * ROW_HEIGHT,
        z: 0,
        zOffset: 0,
        semCoordenadas: true,
      });
    });
  }

  const todasX = [...posicoes.values()].map(posicao => posicao.x);
  const todasY = [...posicoes.values()].map(posicao => posicao.y);
  const coordenadasAlemDoOffset = coordenados.length > 0;
  const larguraCoordenada = coordenadasAlemDoOffset ? (maxX - minX + 1) * COLUMN_WIDTH : 0;
  const alturaCoordenada = coordenadasAlemDoOffset ? (maxY - minY + 1) * ROW_HEIGHT : 0;

  const maiorLinhaFallback = semCoordenadas.length > 0
    ? (ys.length ? maxY - minY + 2 : 0) + calcularFallbackAntigo(semCoordenadas).maiorLinha
    : 0;

  const largura = nos.length === 0
    ? 600
    : Math.max(600, ...todasX.map(x => x + COLUMN_WIDTH / 2 + 18));
  const altura = nos.length === 0
    ? 440
    : Math.max(440, ...todasY.map(y => y + ROW_HEIGHT / 2 + 18),
      semCoordenadas.length ? (maiorLinhaFallback + 2) * ROW_HEIGHT : 0);

  return {
    posicoes,
    largura,
    altura,
    minX,
    maxX,
    minY,
    maxY,
    larguraCoordenada,
    alturaCoordenada,
    xValores: [...new Set(coordenados.map(item => item.coordenada.x))].sort((a, b) => a - b),
    yValores: [...new Set(coordenados.map(item => item.coordenada.y))].sort((a, b) => a - b),
    zValores: zs,
  };
};
