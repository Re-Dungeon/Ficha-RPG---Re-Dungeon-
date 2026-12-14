export const TALENTOS_INATOS = [
  { minimo: 1, maximo: 20, classificacao: 'Medíocre', pciGerais: 1, cor: '#9ca3af' },
  { minimo: 21, maximo: 50, classificacao: 'Comum', pciGerais: 2, cor: '#f1f1f4' },
  { minimo: 51, maximo: 75, classificacao: 'Promissor', pciGerais: 3, cor: '#4ade80' },
  { minimo: 76, maximo: 90, classificacao: 'Excepcional', pciGerais: 4, cor: '#60a5fa' },
  { minimo: 91, maximo: 97, classificacao: 'Prodígio', pciGerais: 6, cor: '#c084fc' },
  { minimo: 98, maximo: 99, classificacao: 'Celestial', pciGerais: 8, cor: '#e8cb85' },
  { minimo: 100, maximo: 100, classificacao: 'Divino', pciGerais: 10, cor: '#f87171' },
];

export const classificarTalentoInato = rolagem => {
  if (!Number.isSafeInteger(rolagem) || rolagem < 1 || rolagem > 100) {
    throw new RangeError('A rolagem do talento inato deve ser um inteiro entre 1 e 100.');
  }

  const talento = TALENTOS_INATOS.find(
    faixa => rolagem >= faixa.minimo && rolagem <= faixa.maximo,
  );
  return { ...talento, rolagem };
};

export const rolarD100 = (random = Math.random) => {
  const valor = random();
  if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0 || valor >= 1) {
    throw new RangeError('A fonte aleatória deve retornar um valor entre 0 e 1.');
  }
  return Math.floor(valor * 100) + 1;
};
