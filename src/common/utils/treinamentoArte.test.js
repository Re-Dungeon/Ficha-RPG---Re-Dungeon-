import { describe, expect, it } from 'vitest';

import {
  criarIdProgressaoTreinamento,
  normalizarAtributosAssociadosArte,
  validarNucleoArteTreinamento,
  aplicarResultadoProgressaoArte,
} from './treinamento';

describe('treinamento funcional de Artes', () => {
  it('gera identificador determinístico de progresso', () => {
    expect(criarIdProgressaoTreinamento('arte', 'catalogo-1')).toBe('arte__catalogo-1');
  });

  it('aceita apenas os seis atributos primários e deduplica destinos', () => {
    expect(normalizarAtributosAssociadosArte([
      { atributoId: 'forca', percentual: 50 },
      { atributoId: 'forca', percentual: 30 },
      { atributoId: 'ataque', percentual: 25 },
      { atributoId: 'vitalidade', percentual: 125 },
    ])).toEqual([{ atributoId: 'forca', percentual: 50 }]);
  });

  it('exige núcleo real para aquisição oficial', () => {
    expect(validarNucleoArteTreinamento([{ id: 'n1', nome: 'Fogo' }], '')).toEqual({ valido: false, nucleoId: null, motivo: 'Selecione um núcleo para adquirir a Arte.' });
    expect(validarNucleoArteTreinamento([{ id: 'n1', nome: 'Fogo' }], 'n1')).toEqual({ valido: true, nucleoId: 'n1', motivo: null });
  });

  it('preserva domínio máximo e experiência excedente sem evolução extra', () => {
    expect(aplicarResultadoProgressaoArte({ nivelAtual: 5, experienciaAtual: 100, experienciaConquistada: 2000 }, 'Comum')).toMatchObject({
      dominioNovo: 5,
      experienciaExcedente: 2100,
      evoluiu: false,
      adquirido: true,
    });
  });
});
