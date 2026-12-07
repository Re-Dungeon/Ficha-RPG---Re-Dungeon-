import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import TreinamentoMensagem from './TreinamentoMensagem';

describe('TreinamentoMensagem', () => {
  it('renderiza uma falha de Aptidão sem inventar ou repetir 0 → 0', () => {
    render(<TreinamentoMensagem mensagem={{
      treinamento: {
        modalidade: 'aptidao', nomeObjetivo: 'Religião', duracao: 1,
        tier: 'falha', rolagemPrincipal: 2, obstaculo: 6,
        resultadoPersistido: {
          modalidade: 'aptidao', tier: 'falha', rolagemPrincipal: 2, obstaculo: 6,
          experienciaConquistada: 2, experienciaAnterior: 11,
          experienciaAtual: 13, experienciaNecessaria: 63,
          nivelAnterior: 0, nivelAtual: 0,
        },
      },
    }} />);

    expect(screen.getByText('Aptidão')).toBeInTheDocument();
    expect(screen.getByText('Religião')).toBeInTheDocument();
    expect(screen.getByText('Falha')).toBeInTheDocument();
    expect(screen.getByText('+2 EXP')).toBeInTheDocument();
    expect(screen.getByText('13 / 63 EXP')).toBeInTheDocument();
    expect(screen.queryByText('0 → 0')).not.toBeInTheDocument();
  });

  it('separa atributo, transição de nível e experiência acumulada', () => {
    render(<TreinamentoMensagem mensagem={{ treinamento: {
      resultadoPersistido: {
        modalidade: 'atributo', nomeObjetivo: 'Força', tier: 'sucesso',
        rolagemPrincipal: 8, obstaculo: 5, bonusSorte: 0, bonusMestre: 2,
        experienciaConquistada: 16, experienciaAnterior: 8,
        experienciaAcumulada: 24, experienciaNecessaria: 60,
        nivelAnterior: 2, nivelAtual: 3,
      },
    } }} />);

    expect(screen.getByText('Força')).toBeInTheDocument();
    expect(screen.getByText('Atributo')).toBeInTheDocument();
    expect(screen.getByText('Nível 2 → 3')).toBeInTheDocument();
    expect(screen.getByText('24 / 60 EXP')).toBeInTheDocument();
    expect(screen.getByText('Atributo aprimorado')).toBeInTheDocument();
    expect(screen.queryByText('Bônus da Sorte')).not.toBeInTheDocument();
  });

  it('renderiza aprendizado de Arte com imagem, dominância e EXP adicional', () => {
    render(<TreinamentoMensagem mensagem={{ treinamento: {
      modalidade: 'arte', nomeObjetivo: 'Golpe Duplo', imagemConteudo: 'https://img.test/arte.webp',
      resultadoPersistido: {
        modalidade: 'arte', nomeObjetivo: 'Golpe Duplo', imagemConteudo: 'https://img.test/arte.webp',
        tier: 'critico', tipoTreinamento: 'aprendizado', adquiriuAgora: true,
        dominioAnterior: 0, dominioAtual: 1, experienciaAnterior: 20,
        experienciaAtual: 8, experienciaNecessaria: 100, experienciaConquistada: 40,
        atributos: [{ atributoId: 'forca', experiencia: 12 }],
      },
    } }} />);

    expect(screen.getByAltText('')).toHaveAttribute('src', 'https://img.test/arte.webp');
    expect(screen.getAllByText('Aprendizado').length).toBeGreaterThan(0);
    expect(screen.getByText('Dominância 0 → 1')).toBeInTheDocument();
    expect(screen.getByText('Arte aprendida')).toBeInTheDocument();
    expect(screen.getByText(/forca: \+12 EXP/)).toBeInTheDocument();
  });

  it('destaca evolução múltipla de Aptidão mantendo nível inicial e final', () => {
    render(<TreinamentoMensagem mensagem={{ treinamento: {
      modalidade: 'aptidao', nomeObjetivo: 'Foco Arcano', tipoTreinamento: 'aprimoramento',
      resultadoPersistido: {
        modalidade: 'aptidao', nivelAnterior: 2, nivelAtual: 5,
        tipoTreinamento: 'aprimoramento', experienciaAtual: 25,
        experienciaNecessaria: 100, experienciaConquistada: 200,
      },
    } }} />);

    expect(screen.getByText('Nível 2 → 5')).toBeInTheDocument();
    expect(screen.queryByText('Aptidão aprimorada')).not.toBeInTheDocument();
    expect(screen.queryByText('Recompensas e evolução')).not.toBeInTheDocument();
  });

  it('substitui barra por nível máximo alcançado', () => {
    render(<TreinamentoMensagem mensagem={{ treinamento: {
      modalidade: 'arte', nomeObjetivo: 'Arte Suprema',
      resultadoPersistido: {
        modalidade: 'arte', nivelAnterior: 4, dominioAtual: 5,
        nivelMaximoAtingido: true, experienciaAtual: 0,
        experienciaConquistada: 500,
      },
    } }} />);

    expect(screen.getByText('Nível máximo alcançado')).toBeInTheDocument();
    expect(screen.queryByText('Progresso')).not.toBeInTheDocument();
  });

  it('renderiza os quatro tipos de resultado com experiência em destaque', () => {
    ['critico', 'sucesso', 'quase', 'falha'].forEach(tier => {
      const { unmount } = render(<TreinamentoMensagem mensagem={{ treinamento: {
        modalidade: 'atributo', nomeObjetivo: 'Resistência', resultadoPersistido: {
          modalidade: 'atributos', tier, experienciaConquistada: 9,
        },
      } }} />);
      const label = tier === 'critico' ? 'Crítico' : tier === 'sucesso' ? 'Sucesso' : tier === 'quase' ? 'Quase' : 'Falha';
      expect(screen.getByText(label)).toBeInTheDocument();
      expect(screen.getByText('+9 EXP')).toBeInTheDocument();
      unmount();
    });
  });

  it('mantém mensagens antigas sem exigir campos de persistência', () => {
    render(<TreinamentoMensagem mensagem={{
      texto: 'Treinamento concluído',
      treinamento: {
        modalidade: 'aptidao', nomeObjetivo: 'Foco Arcano', duracao: 3,
        tier: 'critico', rolagemPrincipal: 12, obstaculo: 7,
        bonusSorte: 2, bonusMestre: 1, experienciaConquistada: 120,
        nivelAnterior: 8, nivelAtual: 9, tipoTreinamento: 'aprimoramento',
      },
    }} />);

    expect(screen.getByText('Foco Arcano')).toBeInTheDocument();
    expect(screen.getByText('Crítico')).toBeInTheDocument();
    expect(screen.getByText('Aptidão')).toBeInTheDocument();
    expect(screen.getByText('+120 EXP')).toBeInTheDocument();
  });

  it('omite campos ausentes', () => {
    render(<TreinamentoMensagem mensagem={{
      treinamento: { modalidade: 'atributo', nomeObjetivo: 'Força' },
    }} />);

    expect(screen.queryByText('Conquistada')).not.toBeInTheDocument();
  });

  it('renderiza a imagem da Aptidão no cabeçalho', () => {
    render(<TreinamentoMensagem mensagem={{ treinamento: {
      modalidade: 'aptidao', nomeObjetivo: 'Religião',
      linkImagem: 'https://img.test/religiao.webp',
      resultadoPersistido: {
        modalidade: 'aptidao', nomeObjetivo: 'Religião',
        linkImagem: 'https://img.test/religiao.webp',
      },
    } }} />);

    expect(screen.getByAltText('')).toHaveAttribute('src', 'https://img.test/religiao.webp');
  });

  it('usa o emoticon correspondente em treinamentos de atributos', () => {
    const atributos = [
      ['forca', 'Força', '💪'],
      ['vitalidade', 'Vitalidade', '❤️'],
      ['agilidade', 'Agilidade', '⚡'],
      ['inteligencia', 'Inteligência', '🧠'],
      ['percepcao', 'Percepção', '👁️'],
      ['sorte', 'Sorte', '🍀'],
    ];

    atributos.forEach(([atributoId, nome, emoji]) => {
      const { unmount } = render(<TreinamentoMensagem mensagem={{ treinamento: {
        modalidade: 'atributo',
        atributoId,
        nomeObjetivo: nome,
        resultadoPersistido: { modalidade: 'atributo', atributoId, nomeObjetivo: nome },
      } }} />);
      expect(screen.getByText(emoji)).toBeInTheDocument();
      unmount();
    });
  });
});
