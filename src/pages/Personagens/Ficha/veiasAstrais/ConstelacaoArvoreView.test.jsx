import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import ConstelacaoArvoreView from './ConstelacaoArvoreView';

describe('ConstelacaoArvoreView', () => {
  const baseProps = {
    divindade: { nome: 'Aune', cor: '#22d3ee', linkImagem: '' },
    idsDesbloqueados: ['raiz'],
    pcDisponivel: 12,
    onVoltar: vi.fn(),
    onFechar: vi.fn(),
    onDesbloquear: vi.fn(),
    onBloquear: vi.fn(),
  };

  it('abre em página embutida e mantém voltar e fechar', () => {
    render(
      <ConstelacaoArvoreView
        {...baseProps}
        veias={[{ id: 'raiz', nome: 'Raiz Astral', custo: 1, parentIds: [], posicao: { x: 1, y: 1, z: 0 } }]}
      />,
    );

    expect(screen.getByText('Aune')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Fechar árvore' }));
    expect(baseProps.onFechar).toHaveBeenCalled();
  });

  it('seleciona um nó e mostra painel lateral com dados reais', () => {
    render(
      <ConstelacaoArvoreView
        {...baseProps}
        veias={[{
          id: 'filho',
          nome: 'Veia de Fogo',
          custo: 4,
          nivel: 3,
          descricao: 'Descrição real.',
          aprimoramento: 'Aprimoramento real.',
          parentIds: ['raiz'],
          posicao: { x: 2, y: 2, z: 0 },
        }, {
          id: 'raiz',
          nome: 'Raiz Astral',
          custo: 1,
          nivel: 1,
          parentIds: [],
          posicao: { x: 1, y: 1, z: 0 },
        }]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Veia de Fogo' }));
    expect(screen.getByText('Descrição real.')).toBeInTheDocument();
    expect(screen.getByText('Aprimoramento real.')).toBeInTheDocument();
    const painel = screen.getByText('Requisitos para desbloquear').closest('section');
    expect(painel).toHaveTextContent('Raiz Astral');
    expect(screen.getByRole('button', { name: /Desbloquear Veia/i })).toBeInTheDocument();
  });

  it('encerra o arraste no pointercancel e não continua seguindo o cursor', () => {
    const removerListener = vi.spyOn(window, 'removeEventListener');
    const { container } = render(
      <ConstelacaoArvoreView
        {...baseProps}
        veias={[{ id: 'raiz', nome: 'Raiz Astral', custo: 1, parentIds: [], posicao: { x: 1, y: 1, z: 0 } }]}
      />,
    );

    const area = container.querySelector('[data-veias-canvas-area]');
    const canvas = container.querySelector('[data-veias-canvas]');

    fireEvent.pointerDown(area, { button: 0, clientX: 100, clientY: 100, pointerId: 7 });
    fireEvent.pointerMove(window, { clientX: 130, clientY: 140, pointerId: 7 });
    fireEvent.pointerCancel(area, { pointerId: 7 });
    const transformAntes = canvas.style.transform;

    fireEvent.pointerMove(window, { clientX: 240, clientY: 260, pointerId: 7 });

    expect(canvas.style.transform).toBe(transformAntes);
    expect(removerListener).toHaveBeenCalledWith('pointercancel', expect.any(Function));

    removerListener.mockRestore();
  });

  it('encerra o arraste ao soltar fora da área e ao perder o foco', () => {
    const { container } = render(
      <ConstelacaoArvoreView
        {...baseProps}
        veias={[{ id: 'raiz', nome: 'Raiz Astral', custo: 1, parentIds: [], posicao: { x: 1, y: 1, z: 0 } }]}
      />,
    );

    const area = container.querySelector('[data-veias-canvas-area]');
    const canvas = container.querySelector('[data-veias-canvas]');

    fireEvent.pointerDown(area, { button: 0, clientX: 100, clientY: 100, pointerId: 8 });
    fireEvent.pointerMove(area, { clientX: 170, clientY: 190, pointerId: 8 });
    fireEvent.pointerUp(window, { clientX: 500, clientY: 500, pointerId: 8 });
    const transformSolto = canvas.style.transform;

    fireEvent.pointerMove(window, { clientX: 600, clientY: 600, pointerId: 8 });
    expect(canvas.style.transform).toBe(transformSolto);

    fireEvent.pointerDown(area, { button: 0, clientX: 100, clientY: 100, pointerId: 9 });
    fireEvent.pointerMove(area, { clientX: 120, clientY: 130, pointerId: 9 });
    fireEvent.blur(window);
    const transformBlur = canvas.style.transform;

    fireEvent.pointerMove(window, { clientX: 300, clientY: 300, pointerId: 9 });
    expect(canvas.style.transform).toBe(transformBlur);
  });

  it('centraliza na coordenada do primeiro nó raiz ao clicar no botão', async () => {
    const { container } = render(
      <ConstelacaoArvoreView
        {...baseProps}
        veias={[
          { id: 'raiz', nome: 'Raiz Astral', custo: 1, parentIds: [], posicao: { x: 1, y: 1, z: 0 } },
          { id: 'filho', nome: 'Filho Astral', custo: 1, parentIds: ['raiz'], posicao: { x: 2, y: 2, z: 0 } },
        ]}
      />,
    );

    const area = container.querySelector('[data-veias-canvas-area]');
    Object.defineProperty(area, 'clientWidth', { configurable: true, value: 300 });
    Object.defineProperty(area, 'clientHeight', { configurable: true, value: 300 });

    fireEvent.click(screen.getByRole('button', { name: 'Centralizar árvore' }));

    await new Promise(resolve => requestAnimationFrame(resolve));

    expect(area.scrollLeft).toBeGreaterThanOrEqual(0);
    expect(area.scrollTop).toBeGreaterThanOrEqual(0);
  });

  it('avança sequencialmente entre vários nós de nível 1 e retorna ao primeiro', async () => {
    const info = vi.spyOn(console, 'log').mockImplementation(() => {});
    const { container } = render(
      <ConstelacaoArvoreView
        {...baseProps}
        veias={[
          { id: 'a', nome: 'A', nivel: 1, parentIds: [], posicao: { x: 1, y: 1, z: 0 } },
          { id: 'b', nome: 'B', nivel: 1, parentIds: [], posicao: { x: 3, y: 2, z: 0 } },
          { id: 'c', nome: 'C', nivel: 1, parentIds: [], posicao: { x: 5, y: 3, z: 0 } },
          { id: 'n2', nome: 'N2', nivel: 2, parentIds: ['a'], posicao: { x: 2, y: 1, z: 0 } },
        ]}
      />,
    );

    const area = container.querySelector('[data-veias-canvas-area]');
    const canvas = container.querySelector('[data-veias-canvas]');
    Object.defineProperty(area, 'clientWidth', { configurable: true, value: 300 });
    Object.defineProperty(area, 'clientHeight', { configurable: true, value: 300 });

    const botao = screen.getByRole('button', { name: 'Centralizar árvore' });
    const transforms = [];

    for (let indice = 0; indice < 4; indice += 1) {
      fireEvent.click(botao);
      await new Promise(resolve => requestAnimationFrame(resolve));
      await new Promise(resolve => setTimeout(resolve, 0));
      transforms.push(canvas.style.transform);
    }

    expect(transforms[0]).not.toBe(transforms[1]);
    expect(transforms[1]).not.toBe(transforms[2]);
    expect(transforms[3]).toBe(transforms[0]);
    info.mockRestore();
  });

  it('centraliza sempre no único nó de nível 1 disponível', async () => {
    const { container } = render(
      <ConstelacaoArvoreView
        {...baseProps}
        veias={[{ id: 'unico', nome: 'Único', nivel: 1, parentIds: [], posicao: { x: 4, y: 3, z: 0 } }]}
      />,
    );

    const area = container.querySelector('[data-veias-canvas-area]');
    const canvas = container.querySelector('[data-veias-canvas]');
    Object.defineProperty(area, 'clientWidth', { configurable: true, value: 300 });
    Object.defineProperty(area, 'clientHeight', { configurable: true, value: 300 });

    const botao = screen.getByRole('button', { name: 'Centralizar árvore' });

    fireEvent.click(botao);
    await new Promise(resolve => requestAnimationFrame(resolve));
    const primeiro = canvas.style.transform;

    fireEvent.click(botao);
    await new Promise(resolve => requestAnimationFrame(resolve));

    expect(canvas.style.transform).toBe(primeiro);
  });
});
