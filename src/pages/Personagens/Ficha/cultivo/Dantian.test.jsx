import React, { useState } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SavingProvider } from 'context/SavingContext';

import Dantian from './Dantian';

const DantianPersistido = ({ personagemInicial, onSave }) => {
  const [personagem, setPersonagem] = useState(personagemInicial);

  const salvar = async (patch, opcoes) => {
    await onSave(patch, opcoes);
    setPersonagem(atual => ({ ...atual, ...patch }));
  };

  return <Dantian personagem={personagem} onSave={salvar} />;
};

const renderDantian = ({
  personagem = {},
  onSave = vi.fn().mockResolvedValue(undefined),
} = {}) =>
  render(
    <SavingProvider>
      <DantianPersistido personagemInicial={personagem} onSave={onSave} />
    </SavingProvider>,
  );

describe('Dantian até o nível 8', () => {
  it('exibe o emblema no cabeçalho do detalhe do marco selecionado', () => {
    renderDantian({ personagem: { dantianNivel: 6 } });

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Núcleo Dourado: desbloqueado, requisito 5/8',
      }),
    );

    const detalhes = screen.getByRole('region', {
      name: 'Núcleo Dourado: benefícios e requisito',
    });
    const emblema = detalhes.querySelector('.cultivo-marco-detalhe-emblema svg');
    expect(emblema).toBeInTheDocument();
    expect(window.getComputedStyle(emblema.querySelector('circle')).fill).toBe('none');
  });

  it('exibe oito camadas, os novos marcos e mantém o botão fora da lista rolável', () => {
    renderDantian({ personagem: { dantianNivel: 6, pontosCorpoImortal: 2 } });

    expect(screen.getByText('6/8')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Progresso do Dantian' })).toHaveAttribute(
      'aria-valuemax',
      '8',
    );
    expect(screen.getByText('Núcleo Transcendente')).toBeInTheDocument();
    expect(screen.getByText('Dantian Primordial')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Núcleo Dourado: desbloqueado, requisito 5/8',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Núcleo Primordial: bloqueado, requisito 8/8',
      }),
    ).toBeInTheDocument();

    const lista = screen.getByRole('list', { name: 'Etapas do Dantian' });
    expect(within(lista).getAllByRole('listitem')).toHaveLength(8);
    const botaoAprimorar = screen.getByRole('button', {
      name: 'Aprimorar Dantian • 1 PCI',
    });
    expect(lista).not.toContainElement(botaoAprimorar);

    const nucleo = screen.getByRole('img', {
      name: 'Núcleo espiritual: 6 de 8 camadas aprimoradas',
    });
    expect(botaoAprimorar.parentElement).toContainElement(lista);
    expect(botaoAprimorar.parentElement).not.toContainElement(nucleo);
    expect(nucleo).toHaveAttribute('viewBox', '0 0 380 360');
    expect(nucleo.querySelectorAll('[data-layer]')).toHaveLength(8);
    expect(nucleo.querySelector('[data-layer="7"]')).toHaveAttribute('data-state', 'next');
    expect(nucleo.querySelector('[data-layer="8"]')).toHaveAttribute(
      'data-state',
      'locked',
    );
  });

  it.each([
    [6, 7, 2, 1],
    [7, 8, 1, 0],
  ])('avança de %i para %i consumindo 1 PCI', async (nivelAtual, proximoNivel, saldo, saldoDepois) => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderDantian({
      personagem: {
        dantianNivel: nivelAtual,
        pontosCorpoImortal: saldo,
      },
      onSave,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Aprimorar Dantian • 1 PCI' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave.mock.calls[0][0]).toMatchObject({
      dantianNivel: proximoNivel,
      pontosCorpoImortal: saldoDepois,
    });
  });

  it('bloqueia o aprimoramento no nível máximo e consolida os benefícios automáticos e consultivos', () => {
    renderDantian({ personagem: { dantianNivel: 8, pontosCorpoImortal: 4 } });

    const aprimorar = screen.getByRole('button', { name: 'Dantian Primordial alcançado' });
    expect(aprimorar).toBeDisabled();
    expect(screen.getByRole('progressbar', { name: 'Progresso do Dantian' })).toHaveAttribute(
      'aria-valuenow',
      '8',
    );

    fireEvent.click(screen.getByText('Benefícios Adquiridos'));
    const beneficios = within(
      screen.getByRole('list', { name: 'Benefícios adquiridos do Dantian' }),
    );
    expect(beneficios.getByText('+50% de Energia Máxima')).toBeInTheDocument();
    expect(beneficios.getByText('+10% de Fadiga Máxima')).toBeInTheDocument();
    expect(beneficios.getByText('+20% de Ataque')).toBeInTheDocument();
    expect(beneficios.getByText('+10% de Defesa')).toBeInTheDocument();
    expect(beneficios.getByText('+10% de recuperação de Energia')).toBeInTheDocument();
    expect(
      beneficios.getByText(
        'Uma vez por descanso longo, ao atingir zero de Energia, o cultivador poderá restaurar imediatamente 25% de sua Energia Máxima.',
      ),
    ).toBeInTheDocument();
  });

  it('atualiza os máximos ao aprimorar sem restaurar os recursos atuais', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderDantian({
      personagem: {
        dantianNivel: 0,
        pontosCorpoImortal: 1,
        atributosBase: {
          forca: 100,
          vitalidade: 100,
          agilidade: 100,
          inteligencia: 100,
          percepcao: 100,
          sorte: 100,
        },
        statusMaximos: { energia: 100, fadiga: 100 },
        status: {
          energia: { atual: 80, maximo: 100 },
          fadiga: { atual: 70, maximo: 100 },
        },
      },
      onSave,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Aprimorar Dantian • 1 PCI' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    const [patch] = onSave.mock.calls[0];
    expect(patch.statusMaximos).toMatchObject({ energia: 147, fadiga: 100 });
    expect(patch.status).toMatchObject({
      energia: { atual: 80, maximo: 147 },
      fadiga: { atual: 70, maximo: 100 },
    });
  });
});
