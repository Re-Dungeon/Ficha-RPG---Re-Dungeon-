import { describe, expect, it } from 'vitest';

import {
  criarMensagemTreinamento,
  criarIdMensagemTreinamento,
  resumirResultadoTreinamento,
} from './treinamentoChat';

describe('integração de treinamento com chat', () => {
  it('gera identificador determinístico por personagem e sessão', () => {
    expect(criarIdMensagemTreinamento('p1', 's1')).toBe('treinamento_p1_s1');
  });

  it('monta card legível com resumo textual para apps antigos', () => {
    const mensagem = criarMensagemTreinamento({
      personagemId: 'p1', autorId: 'u1', autorNome: 'Aldric', autorAvatar: null,
      sessaoId: 's1', modalidade: 'atributo', nomeObjetivo: 'Força', tipoTreinamento: 'atributo',
      duracao: 2, resultado: { rolagemPrincipal: 7, obstaculo: 5, tier: 'sucesso', experienciaConquistada: 16, nivelAnterior: 10, nivelAtual: 11 },
    });

    expect(mensagem).toMatchObject({ tipo: 'treinamento', personagemId: 'p1', sessaoId: 's1', uid: 'u1', isMestre: false, persona: 'jogador', url: null });
    expect(mensagem.texto).toContain('Força');
    expect(mensagem.treinamento.nomeObjetivo).toBe('Força');
  });

  it('não duplica informações ou inventa campos ausentes', () => {
    const mensagem = criarMensagemTreinamento({ personagemId: 'p1', sessaoId: 's1', modalidade: 'arte', nomeObjetivo: 'Golpe', resultado: {} });
    expect(mensagem.treinamento.obstaculo).toBeNull();
    expect(mensagem.treinamento.beneficiosDesbloqueados).toEqual([]);
  });

  it('resume resultados efetivamente persistidos', () => {
    expect(resumirResultadoTreinamento({ modalidade: 'aptidao', nomeObjetivo: 'Foco', resultado: { tier: 'falha', experienciaConquistada: 8 } })).toContain('Foco');
  });

  it('preserva imagem opcional e nível máximo sem campos obrigatórios', () => {
    const mensagem = criarMensagemTreinamento({
      personagemId: 'p1', sessaoId: 's1', modalidade: 'arte', nomeObjetivo: 'Golpe',
      imagemConteudo: 'https://img.test/golpe.webp',
      resultado: { tipoTreinamento: 'aprimoramento', nivelMaximoAtingido: true, nivelAnterior: 4, nivelAtual: 5 },
    });

    expect(mensagem.treinamento).toMatchObject({
      imagemConteudo: 'https://img.test/golpe.webp',
      tipoTreinamento: 'aprimoramento',
      nivelMaximoAtingido: true,
    });
  });
});
