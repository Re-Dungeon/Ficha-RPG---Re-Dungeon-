import { describe, expect, it } from 'vitest';

import {
  contarPontosAptidoesPorOrigem,
  obterBeneficiosAptidaoAteNivel,
  obterNiveisEfetivosAptidao,
  normalizarOrigemNivelAptidao,
} from './treinamento';

const catalogo = {
  nivelMaximo: 10,
  progressaoNiveis: Array.from({ length: 10 }, (_, indice) => {
    const nivel = indice + 1;
    return nivel % 2 === 0
      ? { nivel, possuiBonus: true, bonus: { descricaoCompleta: `Benefício ${nivel}` } }
      : { nivel, possuiBonus: false };
  }),
};

describe('treinamento funcional de Aptidões', () => {
  it('identifica níveis antigos como pontos sem origem registrada', () => {
    expect(normalizarOrigemNivelAptidao(undefined)).toBe('pontos');
    expect(normalizarOrigemNivelAptidao('treinamento')).toBe('treinamento');
  });

  it('não conta níveis conquistados por treinamento como pontos gastos', () => {
    const adquiridas = [
      { id: 'a1', nivel: 3, origemNiveis: { 1: 'pontos', 2: 'pontos', 3: 'treinamento' } },
      { id: 'a2', nivel: 2 },
    ];

    expect(contarPontosAptidoesPorOrigem(adquiridas)).toBe(4);
  });

  it('calcula benefícios até o nível atual sem duplicar níveis', () => {
    const beneficios = obterBeneficiosAptidaoAteNivel(catalogo, 4);
    expect(beneficios.bonusNumericos).toBe(2);
    expect(beneficios.narrativos).toEqual(['Benefício 2', 'Benefício 4']);
  });

  it('obtém nível máximo dinâmico acima de 8', () => {
    expect(obterNiveisEfetivosAptidao(catalogo, 9)).toMatchObject({ valido: true, nivelMaximo: 10, proximoNivel: 10, podeEvoluir: true });
  });

  it('mantém registros antigos compatíveis pelo nível máximo', () => {
    expect(obterNiveisEfetivosAptidao({ nivelMaximo: 12 }, 11)).toMatchObject({ valido: true, nivelMaximo: 12, proximoNivel: 12 });
  });
});
