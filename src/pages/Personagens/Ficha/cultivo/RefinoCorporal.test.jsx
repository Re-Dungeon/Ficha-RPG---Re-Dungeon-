import React, { useState } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SavingProvider } from 'context/SavingContext';

import RefinoCorporal from './RefinoCorporal';

const RefinoPersistido = ({ personagemInicial, onSave }) => {
  const [personagem, setPersonagem] = useState(personagemInicial);

  const salvar = async (patch, opcoes) => {
    await onSave(patch, opcoes);
    setPersonagem(atual => ({ ...atual, ...patch }));
  };

  return <RefinoCorporal personagem={personagem} onSave={salvar} />;
};

const renderRefino = ({
  personagem = {},
  onSave = vi.fn().mockResolvedValue(undefined),
  persistir = false,
} = {}) =>
  render(
    <SavingProvider>
      {persistir ? (
        <RefinoPersistido personagemInicial={personagem} onSave={onSave} />
      ) : (
        <RefinoCorporal personagem={personagem} onSave={onSave} />
      )}
    </SavingProvider>,
  );

describe('RefinoCorporal', () => {
  it.each([
    ['Órgãos', 'Fadiga Máxima', 'BloodtypeIcon'],
    ['Sangue', 'Saúde Máxima', 'FavoriteBorderIcon'],
  ])(
    'permite selecionar %s e mostra seu benefício e ícone de %s',
    (estrutura, beneficio, icone) => {
      renderRefino();

      const card = screen.getByRole('button', {
        name: `Selecionar estrutura ${estrutura}`,
      });
      fireEvent.click(card);

      expect(screen.getByRole('heading', { name: estrutura })).toBeInTheDocument();
      expect(screen.getAllByText(beneficio)).toHaveLength(2);
      expect(screen.getByText('Nível 0/6')).toBeInTheDocument();
      expect(screen.getByText('1 PCI')).toBeInTheDocument();
      expect(screen.getByText('Bônus da estrutura')).toBeInTheDocument();
      expect(screen.getByText(`Próximo nível: +15 ${beneficio}`)).toBeInTheDocument();
      expect(screen.getByText(`Total acumulado: +0 ${beneficio}`)).toBeInTheDocument();
      expect(
        within(screen.getByRole('button', { name: `${estrutura}: nível 0 de 6` })).getByTestId(
          icone,
        ),
      ).toBeInTheDocument();
    },
  );

  it('lista os bônus fixos adquiridos sem os antigos efeitos secundários', () => {
    renderRefino({
      personagem: {
        refinoCorporal: { sangue: 1, orgaos: 1, pele: 1, musculos: 1 },
      },
    });

    fireEvent.click(screen.getByText('Efeitos Adquiridos'));

    const listaEfeitos = screen.getByRole('list', { name: 'Efeitos adquiridos' });
    expect(listaEfeitos).toHaveAttribute('data-rolavel', 'false');
    const efeitos = within(listaEfeitos);
    expect(efeitos.getByText('+7 Defesa')).toBeInTheDocument();
    expect(efeitos.getByText('+5 Força')).toBeInTheDocument();
    expect(efeitos.getByText('+15 Saúde Máxima')).toBeInTheDocument();
    expect(efeitos.getByText('+15 Fadiga Máxima')).toBeInTheDocument();
    expect(
      within(efeitos.getByText('+15 Saúde Máxima').closest('[role="listitem"]')).getByTestId(
        'FavoriteBorderIcon',
      ),
    ).toBeInTheDocument();
    expect(
      within(efeitos.getByText('+15 Fadiga Máxima').closest('[role="listitem"]')).getByTestId(
        'BloodtypeIcon',
      ),
    ).toBeInTheDocument();
    expect(efeitos.queryByText(/recuperação de Vida/i)).not.toBeInTheDocument();
    expect(efeitos.queryByText(/redução de dano/i)).not.toBeInTheDocument();
    expect(efeitos.queryByText(/resistência contra venenos/i)).not.toBeInTheDocument();
  });

  it('consolida os três bônus do marco de 18/36 simultaneamente', () => {
    renderRefino({
      personagem: {
        refinoCorporal: { musculos: 6, ossos: 6, tendoes: 6 },
      },
    });

    fireEvent.click(screen.getByText('Efeitos Adquiridos'));
    const efeitos = within(screen.getByRole('list', { name: 'Efeitos adquiridos' }));
    ['Força', 'Vitalidade', 'Agilidade'].forEach(atributo => {
      const efeito = efeitos.getByText(atributo).closest('[role="listitem"]');
      expect(within(efeito).getByText('+10%')).toBeInTheDocument();
    });
  });

  it.each([
    [
      6,
      'Corpo Temperado',
      { pele: 6 },
      ['+5% de Saúde Máxima', '+5% de Defesa'],
    ],
    [
      18,
      'Corpo Transcendente',
      { musculos: 6, ossos: 6, tendoes: 6 },
      ['+10% de Força', '+10% de Vitalidade', '+10% de Agilidade'],
    ],
    [
      36,
      'Corpo Imortal',
      { pele: 6, musculos: 6, ossos: 6, tendoes: 6, orgaos: 6, sangue: 6 },
      ['+15% de Saúde Máxima', '+10% de Defesa', '+10% de Fadiga Máxima'],
    ],
  ])('mostra todos os modificadores do marco %s/36', (progresso, marco, refino, beneficios) => {
    renderRefino({
      personagem: { refinoCorporal: refino },
    });

    fireEvent.click(
      screen.getByRole('button', { name: `${marco}: desbloqueado` }),
    );
    const detalhes = screen.getByRole('region', {
      name: `${marco}: descrição e benefícios`,
    });
    expect(detalhes.querySelector('.cultivo-marco-detalhe-emblema svg')).toBeInTheDocument();
    expect(screen.getByLabelText(`Progresso de refinamento: ${progresso} de 36`)).toBeInTheDocument();
    beneficios.forEach(beneficio => {
      expect(within(detalhes).getByText(beneficio)).toBeInTheDocument();
    });
  });

  it('mostra estado vazio quando não há bônus adquiridos', () => {
    renderRefino();

    expect(screen.getByLabelText('0 efeitos adquiridos')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Efeitos Adquiridos'));

    expect(screen.getByText('Nenhum bônus adquirido.')).toBeInTheDocument();
  });

  it('adiciona rolagem somente à lista quando há mais de seis efeitos adquiridos', () => {
    renderRefino({
      personagem: {
        refinoCorporal: {
          pele: 6,
          musculos: 6,
          ossos: 6,
          tendoes: 6,
          orgaos: 6,
          sangue: 6,
        },
      },
    });

    expect(screen.getByLabelText('12 efeitos adquiridos')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Efeitos Adquiridos'));

    const listaEfeitos = screen.getByRole('list', { name: 'Efeitos adquiridos' });
    expect(listaEfeitos).toHaveAttribute('data-rolavel', 'true');
    expect(listaEfeitos).toHaveStyle({ overflowY: 'auto', maxHeight: '300px' });
  });

  it('usa os PCI iniciais quando o campo está ausente', () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderRefino({ onSave });

    expect(
      screen.getByLabelText('Pontos do Corpo Imortal disponíveis: 1'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Progresso de refinamento: 0 de 36')).toBeInTheDocument();
    expect(screen.getAllByText('0/6')).toHaveLength(6);
    expect(screen.getByRole('button', { name: 'Refinar por 1 PCI' })).toBeEnabled();
    expect(screen.getByText('Corpo Temperado')).toBeInTheDocument();
    expect(screen.getByText('Corpo Transcendente')).toBeInTheDocument();
    expect(screen.getByText('Corpo Imortal')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Refinar por 1 PCI' }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        pontosCorpoImortal: 0,
        refinoCorporal: { pele: 1 },
        atributosTotais: expect.any(Object),
        secundariosTotais: expect.any(Object),
        powerCombat: expect.any(Number),
        statusMaximos: expect.any(Object),
      }),
      expect.objectContaining({
        base: expect.objectContaining({ pontosCorpoImortal: 1 }),
      }),
    );
  });

  it('preserva o saldo explícito de zero e bloqueia o refinamento sem PCI', () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderRefino({ personagem: { pontosCorpoImortal: 0 }, onSave });

    expect(
      screen.getByLabelText('Pontos do Corpo Imortal disponíveis: 0'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'PCI insuficiente' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'PCI insuficiente' }));
    expect(onSave).not.toHaveBeenCalled();
  });

  it('bloqueia apenas a estrutura no máximo e exibe seus níveis reais', () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderRefino({
      personagem: {
        pontosCorpoImortal: 3,
        refinoCorporal: { pele: 6, musculos: 2 },
      },
      onSave,
    });

    expect(screen.getByLabelText('Progresso de refinamento: 8 de 36')).toBeInTheDocument();
    expect(screen.getByText('Nível 6/6')).toBeInTheDocument();
    expect(screen.getByText('Máximo atingido')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Estrutura no máximo' })).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Pele: nível 6 de 6' }),
    ).toHaveAttribute('data-refinada', 'true');
    expect(
      screen.getByRole('button', { name: 'Músculos: nível 2 de 6' }),
    ).toHaveTextContent('2/6');
    fireEvent.click(screen.getByRole('button', { name: 'Selecionar estrutura Músculos' }));
    expect(screen.getByText('Nível 2/6')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refinar por 1 PCI' })).toBeEnabled();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('aprimora níveis sucessivos somente na estrutura selecionada', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderRefino({
      personagem: { id: 'p1', pontosCorpoImortal: 7 },
      onSave,
      persistir: true,
    });

    for (let nivel = 1; nivel <= 6; nivel += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Refinar por 1 PCI' }));

      await waitFor(() => {
        expect(
          screen.getByLabelText(`Progresso de refinamento: ${nivel} de 36`),
        ).toBeInTheDocument();
      });

      expect(
        screen.getByLabelText(`Pontos do Corpo Imortal disponíveis: ${7 - nivel}`),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: `Pele: nível ${nivel} de 6` }),
      ).toHaveTextContent(`${nivel}/6`);
    }

    expect(screen.getByLabelText('Corpo Temperado: desbloqueado')).toHaveAttribute(
      'data-alcancado',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Estrutura no máximo' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Selecionar estrutura Músculos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Refinar por 1 PCI' }));
    await waitFor(() =>
      expect(screen.getByLabelText('Progresso de refinamento: 7 de 36')).toBeInTheDocument(),
    );

    expect(screen.getByRole('button', { name: 'Pele: nível 6 de 6' })).toHaveTextContent('6/6');
    expect(
      screen.getByRole('button', { name: 'Músculos: nível 1 de 6' }),
    ).toHaveTextContent('1/6');
    expect(onSave).toHaveBeenCalledTimes(7);
    expect(onSave).toHaveBeenLastCalledWith(
      expect.objectContaining({
        pontosCorpoImortal: 0,
        refinoCorporal: { pele: 6, musculos: 1 },
        atributosTotais: expect.any(Object),
        secundariosTotais: expect.any(Object),
        powerCombat: expect.any(Number),
      }),
      expect.objectContaining({
        base: expect.objectContaining({ pontosCorpoImortal: 1 }),
      }),
    );
  });

  it('recalcula Fadiga Máxima sem restaurar o recurso atual ao subir o nível dos Órgãos', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const status = {
      fadiga: { atual: 20, base: 0, extra: 0, bonus: 0, maximo: 100 },
    };
    renderRefino({
      personagem: {
        pontosCorpoImortal: 1,
        atributosBase: {
          forca: 100,
          vitalidade: 100,
          agilidade: 100,
          inteligencia: 100,
          percepcao: 100,
          sorte: 100,
        },
        status,
        statusMaximos: { hp: 200, energia: 133, fadiga: 100 },
      },
      onSave,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Selecionar estrutura Órgãos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Refinar por 1 PCI' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    const [patch] = onSave.mock.calls[0];
    expect(patch.statusMaximos.hp).toBe(200);
    expect(patch.statusMaximos.fadiga).toBe(115);
    expect(patch).not.toHaveProperty('status');
    expect(status.fadiga.atual).toBe(20);
  });

  it.each([
    [18, 'Corpo Transcendente'],
    [36, 'Corpo Imortal'],
  ])('desbloqueia o marco correspondente ao progresso %i/36', (progresso, marco) => {
    const nivelPorEstrutura = progresso / 6;
    renderRefino({
      personagem: {
        refinoCorporal: {
          pele: nivelPorEstrutura,
          musculos: nivelPorEstrutura,
          ossos: nivelPorEstrutura,
          tendoes: nivelPorEstrutura,
          orgaos: nivelPorEstrutura,
          sangue: nivelPorEstrutura,
        },
      },
    });

    expect(
      screen.getByLabelText(`Progresso de refinamento: ${progresso} de 36`),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(`${marco}: desbloqueado`)).toHaveAttribute(
      'data-alcancado',
      'true',
    );
  });

  it('mantém imagem, marcadores, linhas e rótulos no mesmo SVG responsivo', () => {
    renderRefino();

    const silhueta = screen.getByRole('group', {
      name: 'Silhueta e pontos de refinamento corporal',
    });
    const estruturas = [
      { id: 'pele', nome: 'Pele' },
      { id: 'musculos', nome: 'Músculos' },
      { id: 'sangue', nome: 'Sangue' },
      { id: 'orgaos', nome: 'Órgãos' },
      { id: 'ossos', nome: 'Ossos' },
      { id: 'tendoes', nome: 'Tendões' },
    ];

    expect(silhueta.tagName.toLowerCase()).toBe('svg');
    expect(silhueta.querySelector('image')).toHaveAttribute('href', expect.any(String));
    expect(
      silhueta.querySelectorAll('polyline.refino-guia-glow[data-estrutura]'),
    ).toHaveLength(6);

    estruturas.forEach(({ id, nome }) => {
      const marker = screen.getByRole('button', { name: `Selecionar estrutura ${nome}` });
      const point = marker.querySelector('.refino-marcador-ponto');
      const guide = silhueta.querySelector(
        `polyline.refino-guia-glow[data-estrutura="${id}"]`,
      );
      const label = silhueta.querySelector(`text[data-estrutura="${id}"]`);

      expect(guide.getAttribute('points').split(' ')[0]).toBe(
        `${point.getAttribute('cx')},${point.getAttribute('cy')}`,
      );
      expect(label).toBeInTheDocument();
    });
  });
});
