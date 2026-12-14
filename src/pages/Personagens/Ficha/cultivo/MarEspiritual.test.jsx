import React, { useState } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SavingProvider } from 'context/SavingContext';

import MarEspiritual from './MarEspiritual';

const MarEspiritualPersistido = ({ personagemInicial, onSave }) => {
  const [personagem, setPersonagem] = useState(personagemInicial);

  const salvar = async (patch, opcoes) => {
    await onSave(patch, opcoes);
    setPersonagem(atual => ({ ...atual, ...patch }));
  };

  return <MarEspiritual personagem={personagem} onSave={salvar} />;
};

const renderMarEspiritual = ({
  personagem = {},
  onSave = vi.fn().mockResolvedValue(undefined),
} = {}) =>
  render(
    <SavingProvider>
      <MarEspiritualPersistido personagemInicial={personagem} onSave={onSave} />
    </SavingProvider>,
  );

describe('MarEspiritual especializações dos marcos', () => {
  it.each([
    [10, 11, 131, 131, 151, 6],
    [11, 12, 131, 131, 179, 7],
  ])(
    'atualiza imediatamente os totais ao avançar de %i para %i',
    async (
      nivelAtual,
      proximoNivel,
      inteligenciaEsperada,
      percepcaoEsperada,
      prontidaoEsperada,
      precisaoEsperada,
    ) => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      renderMarEspiritual({
        personagem: {
          marEspiritualNivel: nivelAtual,
          pontosCorpoImortal: 1,
          atributosBase: {
            forca: 100,
            vitalidade: 100,
            agilidade: 100,
            inteligencia: 100,
            percepcao: 100,
            sorte: 100,
          },
        },
        onSave,
      });

      fireEvent.click(
        screen.getByRole('button', { name: 'Expandir Mar Espiritual • 1 PCI' }),
      );

      await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
      const [patch] = onSave.mock.calls[0];
      expect(patch.marEspiritualNivel).toBe(proximoNivel);
      expect(patch.atributosTotais).toMatchObject({
        inteligencia: inteligenciaEsperada,
        percepcao: percepcaoEsperada,
      });
      expect(patch.secundariosTotais).toMatchObject({
        prontidao: prontidaoEsperada,
        precisao: precisaoEsperada,
      });
      expect(patch.pontosCorpoImortal).toBe(0);
    },
  );

  it('consolida os bônus acumulados no painel de efeitos do nível 12', () => {
    renderMarEspiritual({ personagem: { marEspiritualNivel: 12 } });

    fireEvent.click(screen.getByText('Efeitos Adquiridos'));

    const efeitos = within(
      screen.getByRole('list', { name: 'Efeitos adquiridos do Mar Espiritual' }),
    );
    expect(efeitos.getAllByText('+25% de Inteligência')).toHaveLength(1);
    expect(efeitos.getAllByText('+25% de Percepção')).toHaveLength(1);
    expect(efeitos.getAllByText('+30% de Prontidão')).toHaveLength(1);
    expect(efeitos.getAllByText('+25% de Precisão')).toHaveLength(1);
  });

  it('bloqueia opções e salvamento antes de alcançar o marco', () => {
    renderMarEspiritual({ personagem: { marEspiritualNivel: 2 } });

    fireEvent.click(screen.getByRole('button', { name: 'Alma Desperta: bloqueado' }));

    const detalhes = screen.getByRole('region', {
      name: 'Alma Desperta: descrição e benefícios',
    });
    const emblema = detalhes.querySelector('.cultivo-marco-detalhe-emblema svg');
    expect(emblema).toBeInTheDocument();
    expect(
      window.getComputedStyle(emblema.querySelector('.mar-espiritual-lotus-aura')).fill,
    ).not.toBe('');
    expect(
      screen.getByRole('button', {
        name: 'Percepção do Invisível: Bloqueado',
      }),
    ).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Salvar especialização' })).toBeNull();
  });

  it('confirma, persiste sem gastar PCI e vincula permanentemente uma habilidade', async () => {
    const personagem = {
      id: 'p1',
      marEspiritualNivel: 3,
      pontosCorpoImortal: 0,
    };
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderMarEspiritual({ personagem, onSave });

    fireEvent.click(screen.getByRole('button', { name: 'Alma Desperta: desbloqueado' }));
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Consciência Paralela: Escolha disponível',
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Salvar especialização' }));

    const dialog = await screen.findByRole('dialog', {
      name: 'Confirmar especialização?',
    });
    expect(
      within(dialog).getByRole('heading', { name: 'Confirmar especialização?' }),
    ).toHaveStyle({ textAlign: 'center' });
    expect(
      within(dialog).getByRole('button', { name: 'Cancelar' }).parentElement,
    ).toHaveStyle({ justifyContent: 'center' });
    expect(
      within(dialog).getByText(
        'Esta escolha é permanente e só poderá ser alterada ao resetar o Mar Espiritual.',
      ),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar escolha' }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(1);
      expect(
        screen.getByRole('button', {
          name: 'Consciência Paralela: Habilidade vinculada',
        }),
      ).toBeDisabled();
    });

    expect(onSave).toHaveBeenCalledWith(
      { marEspiritualEscolhas: { 3: 'consciencia-paralela' } },
      {
        base: {
          ...personagem,
          marEspiritualEscolhas: {},
        },
      },
    );
    expect(onSave.mock.calls[0][0]).not.toHaveProperty('pontosCorpoImortal');
    expect(
      screen.getByRole('button', {
        name: 'Percepção do Invisível: Bloqueado',
      }),
    ).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Salvar especialização' })).toBeNull();

    fireEvent.click(screen.getByText('Efeitos Adquiridos'));
    const efeitos = within(
      screen.getByRole('list', { name: 'Efeitos adquiridos do Mar Espiritual' }),
    );
    expect(efeitos.getByText('Consciência Paralela')).toBeInTheDocument();
    expect(
      efeitos.getByText(
        'Mantém concentração em até duas técnicas simultaneamente, desde que sejam compatíveis.',
      ),
    ).toBeInTheDocument();
  });
});
