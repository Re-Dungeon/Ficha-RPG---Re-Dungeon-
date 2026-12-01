import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import DesbloquearNoDialog from './DesbloquearNoDialog';

const propsBase = {
  open: true,
  cor: '#22d3ee',
  jaDesbloqueado: false,
  cadeia: [],
  custoTotal: 5,
  cadeiaBloqueio: [],
  custoRecuperado: 0,
  pcDisponivel: 10,
  idsDesbloqueados: [],
  veiasCatalogo: [],
  onClose: vi.fn(),
  onDesbloquear: vi.fn(),
  onBloquear: vi.fn(),
};

describe('DesbloquearNoDialog', () => {
  it('mostra todos os requisitos reais com estado concluído ou pendente', () => {
    render(
      <DesbloquearNoDialog
        {...propsBase}
        no={{
          id: 'final',
          nome: 'Veia Final',
          nivel: 4,
          custo: 5,
          descricao: 'Descrição completa preservada.',
          aprimoramento: 'Efeito completo preservado.',
          parentIds: ['raiz-a', 'raiz-b'],
        }}
        cadeia={[{ id: 'final' }, { id: 'raiz-a' }, { id: 'raiz-b' }]}
        idsDesbloqueados={['raiz-a']}
        veiasCatalogo={[
          { id: 'raiz-a', nome: 'Raiz A', linkImagem: '' },
          { id: 'raiz-b', nome: 'Raiz B', linkImagem: '' },
        ]}
      />,
    );

    expect(screen.getByText('Veia Final')).toBeInTheDocument();
    expect(screen.getByText('Descrição completa preservada.')).toBeInTheDocument();
    expect(screen.getByText('Efeito completo preservado.')).toBeInTheDocument();
    expect(screen.getByText('Raiz A')).toBeInTheDocument();
    expect(screen.getByText('Raiz B')).toBeInTheDocument();
    expect(screen.getByText('Concluído')).toBeInTheDocument();
    expect(screen.getByText('Pendente')).toBeInTheDocument();
  });

  it('mostra mensagem elegante quando não existem requisitos', () => {
    render(
      <DesbloquearNoDialog
        {...propsBase}
        no={{ id: 'raiz', nome: 'Veia Raiz', nivel: 1, custo: 2, parentIds: [] }}
      />,
    );

    expect(screen.getByText('Não existem requisitos adicionais para esta veia.')).toBeInTheDocument();
  });

  it('preserva o estado desbloqueado e a ação de bloquear', () => {
    render(
      <DesbloquearNoDialog
        {...propsBase}
        jaDesbloqueado
        cadeiaBloqueio={[{ id: 'raiz' }]}
        no={{ id: 'raiz', nome: 'Veia Raiz', nivel: 1, custo: 2, parentIds: [] }}
      />,
    );

    expect(screen.getByText('Desbloqueado')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bloquear Veia' })).toBeInTheDocument();
  });
});
