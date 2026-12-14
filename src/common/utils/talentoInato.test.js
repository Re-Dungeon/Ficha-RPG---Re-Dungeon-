import { describe, expect, it } from 'vitest';

import { classificarTalentoInato, rolarD100, TALENTOS_INATOS } from './talentoInato';

describe('talento inato', () => {
  it.each([
    [1, 'Medíocre', 1],
    [20, 'Medíocre', 1],
    [21, 'Comum', 2],
    [50, 'Comum', 2],
    [51, 'Promissor', 3],
    [75, 'Promissor', 3],
    [76, 'Excepcional', 4],
    [90, 'Excepcional', 4],
    [91, 'Prodígio', 6],
    [97, 'Prodígio', 6],
    [98, 'Celestial', 8],
    [99, 'Celestial', 8],
    [100, 'Divino', 10],
  ])('classifica %i como %s e concede %i PCI Gerais', (rolagem, classificacao, pciGerais) => {
    expect(classificarTalentoInato(rolagem)).toMatchObject({
      rolagem,
      classificacao,
      pciGerais,
    });
  });

  it('cobre cada resultado do d100 exatamente uma vez', () => {
    expect(TALENTOS_INATOS.flatMap(({ minimo, maximo }) =>
      Array.from({ length: maximo - minimo + 1 }, (_, indice) => minimo + indice),
    )).toEqual(Array.from({ length: 100 }, (_, indice) => indice + 1));
  });

  it.each([0, 101, 1.5, Number.NaN])('rejeita uma rolagem inválida (%s)', rolagem => {
    expect(() => classificarTalentoInato(rolagem)).toThrow(RangeError);
  });

  it.each([
    [0, 1],
    [0.2, 21],
    [0.5, 51],
    [0.75, 76],
    [0.9, 91],
    [0.97, 98],
    [0.99, 100],
    [0.999999, 100],
  ])('converte aleatoriedade %s em rolagem %i', (valor, esperado) => {
    expect(rolarD100(() => valor)).toBe(esperado);
  });

  it('rejeita uma fonte aleatória fora do intervalo esperado', () => {
    expect(() => rolarD100(() => Number.NaN)).toThrow(RangeError);
  });
});
