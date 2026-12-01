import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import NoNode from './NoNode';

describe('NoNode', () => {
  it('mantém nome e custo visíveis e mostra X/Y/Z somente no tooltip', async () => {
    render(
      <NoNode
        no={{ id: 'cultivador', nome: 'Cultivador', custo: 3, posicao: { x: 1, y: 1, z: 0 } }}
        desbloqueado={false}
        disponivel
        cor="#22d3ee"
        x={75}
        y={55}
        semCoordenadas={false}
        onClick={vi.fn()}
        podeDesbloquear
      />,
    );

    expect(screen.getByText('Cultivador')).toBeInTheDocument();
    expect(screen.getByText('3 PC')).toBeInTheDocument();

    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Cultivador' }));

    expect(await screen.findByText(/Veia Astral: Cultivador/)).toBeInTheDocument();
    expect(screen.getByText(/X: 1 \| Y: 1 \| Z: 0/)).toBeInTheDocument();
  });

  it('não grava coordenadas permanentes no rótulo de registros antigos', () => {
    render(
      <NoNode
        no={{ id: 'antiga', nome: 'Veia Antiga', custo: 0 }}
        desbloqueado
        disponivel={false}
        cor="#22d3ee"
        x={225}
        y={165}
        semCoordenadas
        onClick={vi.fn()}
      />,
    );

    expect(screen.getByText('Veia Antiga')).toBeInTheDocument();
    expect(screen.queryByText(/Sem coordenadas|Z 0/)).not.toBeInTheDocument();
  });

  it('mantém o custo abaixo de nomes longos em um único contêiner vertical', () => {
    render(
      <NoNode
        no={{ id: 'nome-longo', nome: 'Compreensão da Essência Astral Suprema', custo: 27, posicao: { x: 1, y: 1, z: 0 } }}
        desbloqueado={false}
        disponivel
        cor="#22d3ee"
        x={75}
        y={55}
        semCoordenadas={false}
        onClick={vi.fn()}
      />,
    );

    const nome = screen.getByText('Compreensão da Essência Astral Suprema');
    const custo = screen.getByText('27 PC');

    expect(nome.parentElement).toBe(custo.parentElement);
    expect(nome).toBeVisible();
    expect(custo).toBeVisible();
  });
});
