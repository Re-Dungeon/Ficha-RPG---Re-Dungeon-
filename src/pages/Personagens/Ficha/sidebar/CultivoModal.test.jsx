import React, { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import { getCatalogoItem, getReinosCultivo } from 'service/storage';
import { SavingProvider } from 'context/SavingContext';

import CultivoModal from './CultivoModal';

vi.mock('service/firebase', () => ({ auth: {}, db: {} }));

vi.mock('service/storage', () => ({
  getCatalogoItem: vi.fn(),
  getReinosCultivo: vi.fn(),
}));

// Universo sem `SubUniversos`, mas com duas trilhas paralelas de Reinos
// (cada uma começa num Reino com `reinoAnterior` vazio).
const REINOS = [
  { id: 'b2', nome: 'Monstro', reinoAnterior: 'b1', subUniverso: '', quantidadeSubReinos: 3, experienciaPorSubReino: 10 },
  { id: 'a1', nome: 'Aspirante', reinoAnterior: '', subUniverso: '', quantidadeSubReinos: 3, experienciaPorSubReino: 10 },
  { id: 'b1', nome: 'Besta', reinoAnterior: '', subUniverso: '', quantidadeSubReinos: 3, experienciaPorSubReino: 10 },
  { id: 'a2', nome: 'Adormecido', reinoAnterior: 'a1', subUniverso: '', quantidadeSubReinos: 3, experienciaPorSubReino: 10 },
];

const ModalComPersonagemPersistido = ({ personagemInicial, onSave }) => {
  const [personagem, setPersonagem] = useState(personagemInicial);
  const salvar = async (patch, opcoes) => {
    await onSave(patch, opcoes);
    setPersonagem(atual => ({ ...atual, ...patch }));
  };

  return (
    <CultivoModal
      open
      onClose={vi.fn()}
      personagem={personagem}
      onSave={salvar}
    />
  );
};

const renderModal = (personagem, onSave = vi.fn().mockResolvedValue(), persistir = false) => {
  render(
    <SavingProvider>
      {persistir ? (
        <ModalComPersonagemPersistido personagemInicial={personagem} onSave={onSave} />
      ) : (
        <CultivoModal open onClose={vi.fn()} personagem={personagem} onSave={onSave} />
      )}
    </SavingProvider>,
  );
  return onSave;
};

const abrirGerenciamentoPci = async () => {
  fireEvent.click(await screen.findByRole('button', { name: /Gerenciar PCI:/ }));
  return screen.findByRole('dialog', { name: 'Gerenciar Pontos do Corpo Imortal' });
};

describe('CultivoModal — trilhas paralelas sem SubUniversos', () => {
  beforeEach(() => {
    vi.mocked(getCatalogoItem).mockResolvedValue({ id: 'u1', Nome: 'Crônica' });
    vi.mocked(getReinosCultivo).mockResolvedValue(REINOS);
  });

  it('abre na central com a navegação de cultivo e as quatro funções ilustrativas', async () => {
    renderModal({ id: 'p1', universo: 'u1' });

    expect(await screen.findByRole('heading', { name: 'Central de Cultivo' })).toBeInTheDocument();
    expect(screen.getByText('1 PCI disponível')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Adicionar 1 PCI Geral' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('PCI Geral: 1')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Resetar todos os sistemas' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Abrir Cultivação' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Abrir Refino Corporal' })).toHaveTextContent('0 / 36');
    expect(screen.getByRole('button', { name: 'Abrir Dantian' })).toHaveTextContent('0 / 8');
    expect(screen.getByRole('button', { name: 'Abrir Meridianos' })).toHaveTextContent('0 / 35');
    expect(screen.getByRole('button', { name: 'Abrir Mar Espiritual' })).toHaveTextContent('0 / 12');

    const dialogPci = await abrirGerenciamentoPci();
    expect(dialogPci.querySelectorAll('[data-pci]')).toHaveLength(5);
    expect(within(dialogPci).getByLabelText('PCI Geral: 1')).toBeInTheDocument();
    expect(within(dialogPci).getByLabelText('Refino Corporal: 0')).toBeInTheDocument();
    expect(within(dialogPci).getByLabelText('Dantian: 0')).toBeInTheDocument();
    expect(within(dialogPci).getByLabelText('Meridianos: 0')).toBeInTheDocument();
    expect(within(dialogPci).getByLabelText('Mar Espiritual: 0')).toBeInTheDocument();
    expect(
      within(dialogPci).getByRole('button', { name: 'Resetar todos os sistemas' }),
    ).toBeInTheDocument();
    expect(
      within(dialogPci).getByRole('button', { name: 'Fechar gerenciamento de PCI' }),
    ).toBeInTheDocument();
    fireEvent.click(within(dialogPci).getByRole('button', { name: 'Fechar gerenciamento de PCI' }));
    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Gerenciar Pontos do Corpo Imortal' }),
      ).not.toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Abrir Cultivação' }));
    expect(await screen.findByRole('button', { name: 'Escolher sistema de cultivo' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Fechar' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Voltar à Central de Cultivo' }));
    expect(screen.getByRole('heading', { name: 'Central de Cultivo' })).toBeInTheDocument();
  });

  it('confirma o reset geral, zera os quatro sistemas e limita Vida e Qi aos novos máximos', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal(
      {
        id: 'p1',
        pontosCorpoImortal: 0,
        refinoCorporal: {
          pele: 6,
          musculos: 6,
          ossos: 6,
          tendoes: 6,
          orgaos: 6,
          sangue: 6,
        },
        dantianNivel: 6,
        meridianos: { absorcao: 7, circulacao: 21, distribuicao: 7 },
        marEspiritualNivel: 6,
        atributosBase: {
          forca: 100,
          vitalidade: 100,
          agilidade: 100,
          inteligencia: 100,
          percepcao: 100,
          sorte: 100,
        },
        status: {
          hp: { atual: 999, base: 0, extra: 0, bonus: 0, maximo: 300 },
          energia: { atual: 999, base: 0, extra: 0, bonus: 0, maximo: 300 },
        },
        statusMaximos: { hp: 300, energia: 300, fadiga: 100 },
        cultivo: { atual: 700 },
        cultivoBonus: { primarios: { forca: { r1: 5 } } },
      },
      onSave,
    );

    const dialogPci = await abrirGerenciamentoPci();
    fireEvent.click(within(dialogPci).getByRole('button', { name: 'Resetar todos os sistemas' }));
    expect(
      screen.getByRole('heading', { name: 'Resetar todo o Corpo Imortal?' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Reset geral do Corpo Imortal')).toBeInTheDocument();
    expect(
      screen.getByText('Reino, estrelas, EXP acumulada e Pontos de Cultivo serão preservados.'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Resetar' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    const [patch] = onSave.mock.calls[0];
    expect(patch).toEqual(
      expect.objectContaining({
        refinoCorporal: {
          pele: 0,
          musculos: 0,
          ossos: 0,
          tendoes: 0,
          orgaos: 0,
          sangue: 0,
        },
        dantianNivel: 0,
        meridianos: { absorcao: 0, circulacao: 0, distribuicao: 0 },
        marEspiritualNivel: 0,
        pontosCorpoImortal: 83,
        pontosCorpoImortalSaldos: {
          refinoCorporal: 0,
          dantian: 0,
          meridianos: 0,
          marEspiritual: 0,
        },
        pontosCorpoImortalInvestimentos: {
          refinoCorporal: { geral: 0, especifico: 0 },
          dantian: { geral: 0, especifico: 0 },
          meridianos: { geral: 0, especifico: 0 },
          marEspiritual: { geral: 0, especifico: 0 },
        },
        statusMaximos: expect.objectContaining({ hp: 203, energia: 133 }),
        status: {
          hp: { atual: 203, base: 0, extra: 0, bonus: 0, maximo: 203 },
          energia: { atual: 133, base: 0, extra: 0, bonus: 0, maximo: 133 },
        },
      }),
    );
    expect(patch).not.toHaveProperty('cultivo');
    expect(patch).not.toHaveProperty('cultivoBonus');
    expect(patch).not.toHaveProperty('atributosBase');
  });

  it('reseta o Refino Corporal máximo e devolve seus 36 PCI investidos', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal(
      {
        id: 'p1',
        pontosCorpoImortal: 2,
        refinoCorporal: {
          pele: 6,
          musculos: 6,
          ossos: 6,
          tendoes: 6,
          orgaos: 6,
          sangue: 6,
        },
        dantianNivel: 8,
        marEspiritualNivel: 12,
        atributosBase: {
          forca: 100,
          vitalidade: 100,
          agilidade: 100,
          inteligencia: 100,
          percepcao: 100,
          sorte: 100,
        },
        status: {
          hp: { atual: 999, base: 0, extra: 0, bonus: 0, maximo: 1000 },
          energia: { atual: 999, base: 0, extra: 0, bonus: 0, maximo: 1000 },
          fadiga: { atual: 999, base: 0, extra: 0, bonus: 0, maximo: 1000 },
        },
      },
      onSave,
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Abrir Refino Corporal' }));
    fireEvent.click(screen.getByRole('button', { name: 'Resetar Refino Corporal' }));
    expect(screen.getByRole('heading', { name: 'Resetar Refino Corporal?' })).toBeInTheDocument();
    expect(screen.getByText(/Os PCI investidos serão devolvidos/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Resetar' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    const [patch, options] = onSave.mock.calls[0];
    expect(patch).toEqual(
      expect.objectContaining({
        refinoCorporal: {
          pele: 0,
          musculos: 0,
          ossos: 0,
          tendoes: 0,
          orgaos: 0,
          sangue: 0,
        },
        pontosCorpoImortal: 38,
      }),
    );
    expect(patch).not.toHaveProperty('dantianNivel');
    expect(patch).not.toHaveProperty('marEspiritualNivel');
    expect(patch.statusMaximos).toEqual({ hp: 230, energia: 298, fadiga: 125 });
    expect(patch.status).toEqual({
      hp: { atual: 230, base: 0, extra: 0, bonus: 0, maximo: 230 },
      energia: { atual: 298, base: 0, extra: 0, bonus: 0, maximo: 298 },
      fadiga: { atual: 125, base: 0, extra: 0, bonus: 0, maximo: 125 },
    });
    expect(options.base.dantianNivel).toBe(8);
    expect(options.base.marEspiritualNivel).toBe(12);
  });

  it('reseta somente o sistema aberto, devolve seus PCI uma vez e preserva os demais', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal(
      {
        id: 'p1',
        pontosCorpoImortal: 0,
        dantianNivel: 8,
        marEspiritualNivel: 1,
        meridianos: { absorcao: 1, circulacao: 0, distribuicao: 0 },
        atributosBase: { forca: 100, vitalidade: 100, agilidade: 100, inteligencia: 100, percepcao: 100, sorte: 100 },
        status: {
          energia: { atual: 500, maximo: 200, base: 0, extra: 0, bonus: 0 },
          fadiga: { atual: 150, maximo: 200, base: 0, extra: 0, bonus: 0 },
        },
      },
      onSave,
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Abrir Dantian' }));
    const resetarDantian = screen.getByRole('button', { name: 'Resetar Dantian' });
    fireEvent.click(resetarDantian);
    fireEvent.click(resetarDantian);
    expect(screen.getByRole('heading', { name: 'Resetar Dantian?' })).toBeInTheDocument();
    expect(screen.getByText('Somente Dantian será reiniciado')).toBeInTheDocument();
    expect(screen.getByText('Os outros três sistemas permanecerão intactos.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Resetar' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    const [patch, options] = onSave.mock.calls[0];
    expect(patch).toEqual(
      expect.objectContaining({
        dantianNivel: 0,
        pontosCorpoImortal: 8,
        secundariosTotais: expect.objectContaining({ ataque: 40, defesa: 30 }),
        statusMaximos: expect.objectContaining({ energia: 135, fadiga: 100 }),
        status: expect.objectContaining({
          energia: expect.objectContaining({ atual: 135, maximo: 135 }),
          fadiga: expect.objectContaining({ atual: 100, maximo: 100 }),
        }),
      }),
    );
    expect(patch).not.toHaveProperty('meridianos');
    expect(patch).not.toHaveProperty('refinoCorporal');
    expect(patch).not.toHaveProperty('marEspiritualNivel');
    expect(options.base).toEqual(expect.objectContaining({ dantianNivel: 8 }));
  });

  it('reseta somente os Meridianos completos e devolve 35 PCI sem restaurar recursos', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal(
      {
        id: 'p1',
        pontosCorpoImortal: 0,
        dantianNivel: 8,
        marEspiritualNivel: 1,
        meridianos: { absorcao: 7, circulacao: 21, distribuicao: 7 },
        atributosBase: {
          forca: 100,
          vitalidade: 100,
          agilidade: 100,
          inteligencia: 100,
          percepcao: 100,
          sorte: 100,
        },
        status: {
          energia: { atual: 500, maximo: 500, base: 0, extra: 0, bonus: 0 },
          fadiga: { atual: 500, maximo: 500, base: 0, extra: 0, bonus: 0 },
        },
      },
      onSave,
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Abrir Meridianos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Resetar Meridianos' }));
    expect(screen.getByRole('heading', { name: 'Resetar Meridianos?' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Resetar' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    const [patch, options] = onSave.mock.calls[0];
    expect(patch).toEqual(
      expect.objectContaining({
        meridianos: { absorcao: 0, circulacao: 0, distribuicao: 0 },
        pontosCorpoImortal: 35,
      }),
    );
    expect(patch).not.toHaveProperty('dantianNivel');
    expect(patch).not.toHaveProperty('marEspiritualNivel');
    expect(options.base).toEqual(
      expect.objectContaining({ dantianNivel: 8, marEspiritualNivel: 1 }),
    );
    expect(patch.statusMaximos.energia).toBeLessThan(500);
    expect(patch.statusMaximos.fadiga).toBeLessThan(500);
    expect(patch.status.energia.atual).toBe(patch.statusMaximos.energia);
    expect(patch.status.fadiga.atual).toBe(patch.statusMaximos.fadiga);
    expect(patch).not.toHaveProperty('refinoCorporal');
  });

  it('abre uma tela provisória no mesmo modal e retorna à central', async () => {
    renderModal({ id: 'p1', universo: 'u1' });

    fireEvent.click(await screen.findByRole('button', { name: 'Abrir Refino Corporal' }));
    expect(await screen.findByRole('group', { name: 'Silhueta e pontos de refinamento corporal' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Refinamento Anatômico' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Fechar' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Retornar à Central de Cultivo' }));
    expect(screen.getByRole('heading', { name: 'Central de Cultivo' })).toBeInTheDocument();
  });

  it('consome 1 PCI por camada, persiste nível e saldo juntos e atualiza o card', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal({ id: 'p1', universo: 'u1', pontosCorpoImortal: 2 }, onSave, true);

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(await screen.findByRole('button', { name: 'Abrir Dantian' }));

    const nucleo = screen.getByRole('img', {
      name: 'Núcleo espiritual: 0 de 8 camadas aprimoradas',
    });
    expect(nucleo).toHaveAttribute('viewBox', '0 0 380 360');
    expect(
      Array.from(nucleo.querySelectorAll('.dantian-ring')).map(ring =>
        ring.getAttribute('r'),
      ),
    ).toEqual(['37', '57', '77', '97', '117', '137', '157', '177']);
    expect(nucleo.querySelectorAll('.dantian-orbit')).toHaveLength(8);
    expect(nucleo.querySelectorAll('.dantian-particle')).toHaveLength(64);
    expect(screen.getByLabelText('Pontos do Corpo Imortal disponíveis: 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Aprimorar Dantian • 1 PCI' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'Aprimorar Dantian • 1 PCI' }));
    fireEvent.click(screen.getByRole('button', { name: 'Aprimorar Dantian • 1 PCI' }));

    await waitFor(() =>
      expect(
        screen.getByRole('img', { name: 'Núcleo espiritual: 1 de 8 camadas aprimoradas' }),
      ).toBeInTheDocument(),
    );
    const nucleoAprimorado = screen.getByRole('img', {
      name: 'Núcleo espiritual: 1 de 8 camadas aprimoradas',
    });
    expect(nucleoAprimorado.querySelector('[data-layer="1"]')).toHaveAttribute(
      'data-state',
      'unlocked',
    );
    expect(screen.getByLabelText('Pontos do Corpo Imortal disponíveis: 1')).toBeInTheDocument();
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        dantianNivel: 1,
        pontosCorpoImortal: 1,
      }),
      expect.objectContaining({
        base: expect.objectContaining({ dantianNivel: 0, pontosCorpoImortal: 2 }),
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Retornar à Central de Cultivo' }));
    expect(screen.getByRole('button', { name: 'Abrir Dantian' })).toHaveTextContent('1 / 8');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Dantian' }));
    expect(
      screen.getByRole('img', { name: 'Núcleo espiritual: 1 de 8 camadas aprimoradas' }),
    ).toBeInTheDocument();
  });

  it('avança pontos em sequência por caminho, consome PCI e recalcula os derivados', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal(
      {
        id: 'p1',
        universo: 'u1',
        pontosCorpoImortal: 3,
        atributosBase: {
          forca: 250,
          vitalidade: 250,
          agilidade: 250,
          inteligencia: 250,
          percepcao: 250,
          sorte: 250,
        },
        status: { energia: { atual: 12, maximo: 50 } },
        meridianos: { absorcao: 0, circulacao: 0, distribuicao: 5 },
      },
      onSave,
      true,
    );

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Meridianos' }));

    const rede = screen.getByRole('img', { name: 'Rede energética dos meridianos' });
    expect(rede).toHaveAttribute('viewBox', '0 0 1086 1448');
    expect(rede.querySelectorAll('[data-caminho]')).toHaveLength(3);
    expect(rede.querySelectorAll('.meridianos-no')).toHaveLength(35);
    expect(rede.querySelectorAll('image.meridianos-imagem')).toHaveLength(1);
    expect(
      screen.getByRole('progressbar', { name: 'Pontos da Rede Ativos: 5 de 35' }),
    ).toHaveAttribute('aria-valuenow', '5');
    expect(screen.getByLabelText('Pontos do Corpo Imortal disponíveis: 3')).toBeInTheDocument();
    expect(
      screen.getByText(/7 de Absorção Espiritual, 21 de Circulação Energética e 7 de Distribuição Espiritual/),
    ).toBeInTheDocument();
    expect(screen.getByText(/\+0,5% EXP de Cultivo \(consultivo\)/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Absorção Espiritual: 0/7' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    fireEvent.click(rede.querySelector('[data-ponto="circulacao-pescoco"]'));
    expect(screen.getByRole('button', { name: 'Aprimore os níveis anteriores' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Absorção Espiritual: 0/7' }));
    fireEvent.click(screen.getByRole('button', { name: 'Aprimorar • 1 PCI' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Absorção Espiritual: 1/7' })).toBeInTheDocument(),
    );
    expect(rede.querySelector('[data-ponto="absorcao-ombro"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      rede.querySelector('[data-ponto="absorcao-ombro"] .meridianos-no-selecionado'),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nível 2: Ombro esquerdo' })).toBeInTheDocument();
    expect(screen.getByText('+5 Energia Máxima')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Absorção Espiritual: 1/7' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      screen.getByRole('progressbar', { name: 'Pontos da Rede Ativos: 6 de 35' }),
    ).toHaveAttribute('aria-valuenow', '6');
    expect(
      rede.querySelectorAll('[data-caminho="absorcao"] .meridianos-no[data-state="unlocked"]'),
    ).toHaveLength(1);
    expect(screen.getByLabelText('Pontos do Corpo Imortal disponíveis: 2')).toBeInTheDocument();
    expect(onSave.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        pontosCorpoImortal: 2,
        meridianos: { absorcao: 1, circulacao: 0, distribuicao: 5 },
        powerCombat: expect.any(Number),
        statusMaximos: expect.any(Object),
      }),
    );
    expect(onSave.mock.calls[0][1]).toEqual(
      expect.objectContaining({
        base: expect.objectContaining({ pontosCorpoImortal: 3 }),
      }),
    );
    expect(onSave.mock.calls[0][0]).not.toHaveProperty('status');

    fireEvent.click(screen.getByRole('button', { name: 'Circulação Energética: 0/21' }));
    fireEvent.click(screen.getByRole('button', { name: 'Aprimorar • 1 PCI' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Circulação Energética: 1/21' })).toBeInTheDocument(),
    );
    expect(rede.querySelector('[data-ponto="circulacao-pescoco"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      screen.getByRole('progressbar', { name: 'Pontos da Rede Ativos: 7 de 35' }),
    ).toHaveAttribute('aria-valuenow', '7');
    expect(
      rede.querySelectorAll('[data-caminho="circulacao"] .meridianos-no[data-state="unlocked"]'),
    ).toHaveLength(1);
    expect(onSave.mock.calls[1][0]).toEqual(
      expect.objectContaining({
        pontosCorpoImortal: 1,
        meridianos: { absorcao: 1, circulacao: 1, distribuicao: 5 },
      }),
    );
    expect(screen.getByLabelText('Pontos do Corpo Imortal disponíveis: 1')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Distribuição Espiritual: 5/7' }));
    fireEvent.click(screen.getByRole('button', { name: 'Aprimorar • 1 PCI' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Distribuição Espiritual: 6/7' })).toBeInTheDocument(),
    );
    expect(rede.querySelector('[data-ponto="distribuicao-palma"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('heading', { name: 'Nível 7: Palma da mão direita' })).toBeInTheDocument();
    expect(onSave.mock.calls[2][0]).toEqual(
      expect.objectContaining({
        meridianos: { absorcao: 1, circulacao: 1, distribuicao: 6 },
        secundariosTotais: expect.objectContaining({ prontidao: 378 }),
      }),
    );
    expect(onSave.mock.calls[2][0]).not.toHaveProperty('status');
    expect(screen.getByLabelText('Pontos do Corpo Imortal disponíveis: 0')).toBeInTheDocument();
    expect(onSave).toHaveBeenCalledTimes(3);
  });

  it('mantém selecionado o último ponto e indica conclusão ao completar um caminho', async () => {
    renderModal(
      {
        id: 'p1',
        pontosCorpoImortal: 1,
        meridianos: { absorcao: 6, circulacao: 0, distribuicao: 0 },
      },
      vi.fn().mockResolvedValue(undefined),
      true,
    );

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Meridianos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Absorção Espiritual: 6/7' }));
    fireEvent.click(screen.getByRole('button', { name: 'Aprimorar • 1 PCI' }));

    const rede = screen.getByRole('img', { name: 'Rede energética dos meridianos' });
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Absorção Espiritual: 7/7' })).toBeInTheDocument(),
    );

    expect(rede.querySelector('[data-ponto="absorcao-palma"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('heading', { name: 'Nível 7: Palma da mão esquerda' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Absorção Espiritual: 7/7' })).toHaveTextContent(
      'Caminho completo',
    );
    expect(screen.getByRole('button', { name: 'Circulação Energética: 0/21' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('button', { name: 'Aprimoramento adquirido' })).toBeDisabled();
  });

  it('só avança a seleção depois que o aprimoramento é salvo', async () => {
    let concluirSalvamento;
    const salvamentoPendente = new Promise(resolve => {
      concluirSalvamento = resolve;
    });
    const onSave = vi.fn(() => salvamentoPendente);

    renderModal(
      {
        id: 'p1',
        pontosCorpoImortal: 1,
        meridianos: { absorcao: 0, circulacao: 0, distribuicao: 0 },
      },
      onSave,
      true,
    );

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Meridianos' }));

    const rede = screen.getByRole('img', { name: 'Rede energética dos meridianos' });
    const primeiroPonto = rede.querySelector('[data-ponto="absorcao-peitoral"]');
    fireEvent.click(screen.getByRole('button', { name: 'Aprimorar • 1 PCI' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));

    expect(primeiroPonto).toHaveAttribute('aria-pressed', 'true');
    expect(rede.querySelector('[data-ponto="absorcao-ombro"]')).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    await act(async () => {
      concluirSalvamento();
      await salvamentoPendente;
    });

    await waitFor(() =>
      expect(rede.querySelector('[data-ponto="absorcao-ombro"]')).toHaveAttribute(
        'aria-pressed',
        'true',
      ),
    );
  });

  it('consolida os 35 aprimoramentos e inclui as quatro passivas como efeitos manuais', async () => {
    renderModal({
      id: 'p1',
      universo: 'u1',
      pontosCorpoImortal: 0,
      meridianos: { absorcao: 7, circulacao: 21, distribuicao: 7 },
    });

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Meridianos' }));

    expect(
      screen.getByRole('progressbar', { name: 'Pontos da Rede Ativos: 35 de 35' }),
    ).toHaveAttribute('aria-valuenow', '35');
    expect(screen.getByRole('progressbar', { name: 'Absorção Espiritual: 7 de 7' })).toHaveAttribute(
      'aria-valuenow',
      '7',
    );
    expect(screen.getByRole('progressbar', { name: 'Circulação Energética: 21 de 21' })).toHaveAttribute(
      'aria-valuenow',
      '21',
    );
    expect(screen.getByRole('progressbar', { name: 'Distribuição Espiritual: 7 de 7' })).toHaveAttribute(
      'aria-valuenow',
      '7',
    );

    [
      'Absorção Celestial: desbloqueado, marco 7/7',
      'Circulação Perfeita: desbloqueado, marco 21/21',
      'Liberação Suprema: desbloqueado, marco 7/7',
      'Meridianos Divinos: desbloqueado, marco 35/35',
    ].forEach(nome => {
      expect(screen.getByRole('button', { name: nome })).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Meridianos Divinos: desbloqueado, marco 35/35',
      }),
    );
    const detalhesMarco = screen.getByRole('region', {
      name: 'Meridianos Divinos: descrição e habilidade passiva',
    });
    expect(detalhesMarco).toHaveTextContent('Requisito: 35/35 aprimoramentos gerais dos Meridianos');
    expect(detalhesMarco).toHaveTextContent('Grande Circulação Celestial');
    expect(detalhesMarco).toHaveTextContent(
      'Uma vez por descanso longo, durante três rodadas, todas as técnicas do cultivador consomem metade da Energia que normalmente consumiriam, sem acumular com outras reduções de consumo.',
    );
    expect(detalhesMarco).toHaveTextContent('Desbloqueado');

    fireEvent.click(screen.getByText('Efeitos Adquiridos dos Meridianos'));
    const efeitos = within(
      screen.getByRole('list', { name: 'Benefícios adquiridos dos Meridianos' }),
    );
    expect(screen.getByLabelText('14 efeitos adquiridos')).toBeInTheDocument();
    expect(efeitos.getByText('+7% EXP de Cultivo')).toBeInTheDocument();
    expect(efeitos.getByText('+25% Recuperação de Energia')).toBeInTheDocument();
    expect(efeitos.getByText('−30% Consumo de Energia')).toBeInTheDocument();
    expect(efeitos.getByText('+50 Energia Máxima')).toBeInTheDocument();
    expect(efeitos.getByText('+50 Fadiga Máxima')).toBeInTheDocument();
    expect(efeitos.getByText('+19 Ataque')).toBeInTheDocument();
    expect(efeitos.getByText('+3 Reação')).toBeInTheDocument();
    expect(efeitos.getByText('+3 Evasão')).toBeInTheDocument();
    expect(efeitos.getByText('+3 Precisão')).toBeInTheDocument();
    expect(efeitos.getByText('+20% Prontidão')).toBeInTheDocument();
    expect(efeitos.getByText('Respiração Celestial')).toBeInTheDocument();
    expect(efeitos.getByText('Fluxo Ininterrupto')).toBeInTheDocument();
    expect(efeitos.getByText('Sobrecarga Espiritual')).toBeInTheDocument();
    expect(efeitos.getByText('Grande Circulação Celestial')).toBeInTheDocument();
    expect(efeitos.getAllByText(/Passiva manual • Utilização manual/)).toHaveLength(4);
    expect(screen.getByRole('list', { name: 'Benefícios adquiridos dos Meridianos' })).toHaveAttribute(
      'data-rolavel',
      'true',
    );
  });

  it('exibe requisitos e habilidades dos quatro marcos mesmo quando bloqueados', async () => {
    renderModal({
      id: 'p1',
      universo: 'u1',
      pontosCorpoImortal: 0,
      meridianos: { absorcao: 0, circulacao: 0, distribuicao: 0 },
    });

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Meridianos' }));

    [
      [
        'Absorção Celestial',
        '7/7',
        '7/7 aprimoramentos de Absorção Espiritual',
        'Respiração Celestial',
        'Uma vez por combate, o cultivador pode utilizar uma ação para absorver a energia espiritual do ambiente e recuperar 20% de sua Energia Máxima.',
      ],
      [
        'Circulação Perfeita',
        '21/21',
        '21/21 aprimoramentos de Circulação Energética',
        'Fluxo Ininterrupto',
        'Uma vez por combate, durante três rodadas, o cultivador pode ignorar os efeitos de condições que impeçam ou prejudiquem a circulação de sua Energia.',
      ],
      [
        'Liberação Suprema',
        '7/7',
        '7/7 aprimoramentos de Distribuição Espiritual',
        'Sobrecarga Espiritual',
        'Uma vez por combate, o cultivador pode potencializar uma técnica energética, aumentando seu dano final em 25%, sem aumentar seu custo de Energia.',
      ],
      [
        'Meridianos Divinos',
        '35/35',
        '35/35 aprimoramentos gerais dos Meridianos',
        'Grande Circulação Celestial',
        'Uma vez por descanso longo, durante três rodadas, todas as técnicas do cultivador consomem metade da Energia que normalmente consumiriam, sem acumular com outras reduções de consumo.',
      ],
    ].forEach(([nome, progresso, requisito, habilidade, efeito]) => {
      fireEvent.click(
        screen.getByRole('button', {
          name: `${nome}: bloqueado, marco ${progresso}`,
        }),
      );
      const detalhes = screen.getByRole('region', {
        name: `${nome}: descrição e habilidade passiva`,
      });
      expect(detalhes).toHaveTextContent(`Requisito: ${requisito}`);
      expect(detalhes).toHaveTextContent(habilidade);
      expect(detalhes).toHaveTextContent(efeito);
      expect(detalhes).toHaveTextContent('Bloqueado');
    });
  });

  it('desenha emblemas radiais e o símbolo dourado de união do marco supremo', async () => {
    renderModal({
      id: 'p1',
      universo: 'u1',
      pontosCorpoImortal: 0,
      meridianos: { absorcao: 0, circulacao: 0, distribuicao: 0 },
    });

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Meridianos' }));

    [
      ['Absorção Celestial: bloqueado, marco 7/7', false],
      ['Circulação Perfeita: bloqueado, marco 21/21', false],
      ['Liberação Suprema: bloqueado, marco 7/7', false],
      ['Meridianos Divinos: bloqueado, marco 35/35', true],
    ].forEach(([nomeAcessivel, supremo]) => {
      const card = screen.getByRole('button', { name: nomeAcessivel });
      const emblema = card.querySelector('.meridianos-marco-emblema svg');

      expect(emblema).toHaveAttribute('viewBox', '0 0 100 100');
      expect(emblema.querySelectorAll('.meridianos-marco-orbita')).toHaveLength(supremo ? 3 : 2);
      if (supremo) {
        expect(emblema.querySelectorAll('.meridianos-marco-uniao path')).toHaveLength(3);
        expect(emblema.querySelector('.meridianos-marco-uniao-centro')).toBeInTheDocument();
      } else {
        expect(emblema.querySelectorAll('.meridianos-marco-fluxos path')).toHaveLength(8);
        expect(emblema.querySelectorAll('.meridianos-marco-no')).toHaveLength(8);
        expect(emblema.querySelector('.meridianos-marco-nucleo')).toBeInTheDocument();
      }
    });
  });

  it('renderiza o emblema do detalhe como traçado, sem o disco preto padrão do SVG', async () => {
    renderModal({
      id: 'p1',
      universo: 'u1',
      meridianos: { absorcao: 0, circulacao: 0, distribuicao: 0 },
    });

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Meridianos' }));
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Absorção Celestial: bloqueado, marco 7/7',
      }),
    );

    const emblema = screen
      .getByRole('region', {
        name: 'Absorção Celestial: descrição e habilidade passiva',
      })
      .querySelector('.meridianos-marco-emblema-detalhe svg');
    const estiloEmblema = window.getComputedStyle(emblema);

    expect(estiloEmblema.fill).toBe('none');
    expect(estiloEmblema.stroke).not.toBe('none');
  });

  it('preserva o bônus consultivo fracionário da Absorção sem aplicar bônus de marco', async () => {
    renderModal({
      id: 'p1',
      universo: 'u1',
      pontosCorpoImortal: 0,
      meridianos: { absorcao: 7, circulacao: 0, distribuicao: 0 },
    });

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Meridianos' }));
    fireEvent.click(screen.getByText('Efeitos Adquiridos dos Meridianos'));

    const efeitos = within(
      screen.getByRole('list', { name: 'Benefícios adquiridos dos Meridianos' }),
    );
    expect(efeitos.getByText('EXP de Cultivo')).toBeInTheDocument();
    expect(efeitos.getByText('+3,5% EXP de Cultivo')).toBeInTheDocument();
    expect(efeitos.getByText('+30 Energia Máxima')).toBeInTheDocument();
    expect(efeitos.getByText('+25% Recuperação de Energia')).toBeInTheDocument();
    expect(efeitos.getAllByRole('listitem')).toHaveLength(4);
  });

  it('bloqueia o aprimoramento sem PCI ou no nível máximo', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal({ id: 'p1', universo: 'u1', pontosCorpoImortal: 0, dantianNivel: 2 }, onSave);

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Dantian' }));
    expect(screen.getByRole('button', { name: 'Aprimorar Dantian • 1 PCI' })).toBeDisabled();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('não permite avançar além do nível 8', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal({ id: 'p1', universo: 'u1', pontosCorpoImortal: 3, dantianNivel: 8 }, onSave);

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Dantian' }));
    expect(screen.getByRole('img', { name: 'Núcleo espiritual: 8 de 8 camadas aprimoradas' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dantian Primordial alcançado' })).toBeDisabled();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('persiste os doze aprimoramentos sequenciais do Mar Espiritual e atualiza o card', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal({ id: 'p1', universo: 'u1', pontosCorpoImortal: 13 }, onSave, true);

    await screen.findByText('Cultivo ainda não iniciado');
    expect(screen.getByRole('button', { name: 'Abrir Mar Espiritual' })).toHaveTextContent('0 / 12');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Mar Espiritual' }));

    const oceano = screen.getByRole('img', {
      name: 'Oceano espiritual: 0 de 12 profundidades aprimoradas',
    });
    expect(oceano).toHaveAttribute('viewBox', '0 0 500 590');
    expect(oceano.querySelectorAll('.mar-espiritual-petala')).toHaveLength(8);
    expect(oceano.querySelectorAll('.mar-espiritual-estrela')).toHaveLength(115);
    expect(oceano.querySelectorAll('.mar-espiritual-profundidade')).toHaveLength(12);
    expect(oceano.querySelectorAll('.mar-espiritual-onda')).toHaveLength(12);
    expect(oceano.querySelectorAll('.mar-espiritual-plataforma')).toHaveLength(12);
    expect(oceano.querySelectorAll('.mar-espiritual-corrente')).toHaveLength(12);
    expect(
      oceano.querySelector('[data-depth="1"] .mar-espiritual-plataforma'),
    ).toHaveAttribute('cy', '163');
    expect(
      oceano.querySelector('[data-depth="12"] .mar-espiritual-plataforma'),
    ).toHaveAttribute('cy', '538.1');
    expect(oceano).toHaveTextContent('DESPERTAR');
    expect(oceano).toHaveTextContent('TRANSCENDÊNCIA');
    expect(oceano).toHaveTextContent('INFINITUDE');
    expect(oceano.querySelectorAll('[data-state="bloqueada"]')).toHaveLength(11);
    expect(oceano.querySelectorAll('[data-state="proxima"]')).toHaveLength(1);
    const progresso = screen.getByRole('progressbar', {
      name: 'Progresso do Mar Espiritual',
    });
    expect(progresso).toHaveAttribute('aria-valuemax', '12');
    expect(progresso).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByLabelText('Pontos do Corpo Imortal disponíveis: 13')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Expandir Mar Espiritual • 1 PCI' }).parentElement,
    ).toBe(
      screen.getByLabelText('Profundidades do Mar Espiritual').parentElement.parentElement,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Expandir Mar Espiritual • 1 PCI' }));
    fireEvent.click(screen.getByRole('button', { name: 'Expandir Mar Espiritual • 1 PCI' }));

    const oceanoExpandido = await screen.findByRole('img', {
      name: 'Oceano espiritual: 1 de 12 profundidades aprimoradas',
    });
    expect(oceanoExpandido.querySelector('[data-depth="1"]')).toHaveAttribute(
      'data-state',
      'desbloqueada',
    );
    expect(oceanoExpandido.querySelector('[data-depth="2"]')).toHaveAttribute(
      'data-state',
      'proxima',
    );
    expect(screen.getByLabelText('Pontos do Corpo Imortal disponíveis: 12')).toBeInTheDocument();
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ marEspiritualNivel: 1, pontosCorpoImortal: 12 }),
      expect.objectContaining({
        base: expect.objectContaining({ marEspiritualNivel: 0, pontosCorpoImortal: 13 }),
      }),
    );

    for (let nivel = 2; nivel <= 12; nivel += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Expandir Mar Espiritual • 1 PCI' }));
      await waitFor(() => {
        expect(progresso).toHaveAttribute('aria-valuenow', String(nivel));
      });
    }

    expect(onSave).toHaveBeenCalledTimes(12);
    expect(onSave.mock.calls.map(([patch]) => patch.marEspiritualNivel)).toEqual(
      Array.from({ length: 12 }, (_, indice) => indice + 1),
    );
    expect(onSave.mock.calls.map(([patch]) => patch.pontosCorpoImortal)).toEqual(
      Array.from({ length: 12 }, (_, indice) => 12 - indice),
    );
    expect(
      screen.getByRole('img', { name: 'Oceano espiritual: 12 de 12 profundidades aprimoradas' })
        .querySelectorAll('[data-state="desbloqueada"]'),
    ).toHaveLength(12);
    expect(screen.getByRole('button', { name: 'Mar Espiritual Infinito alcançado' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Retornar à Central de Cultivo' }));
    expect(screen.getByRole('button', { name: 'Abrir Mar Espiritual' })).toHaveTextContent('12 / 12');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Mar Espiritual' }));
    expect(
      screen.getByRole('img', { name: 'Oceano espiritual: 12 de 12 profundidades aprimoradas' }),
    ).toBeInTheDocument();
  }, 15_000);

  it('atualiza os máximos do Mar Espiritual sem restaurar recursos atuais', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal(
      {
        id: 'p1',
        universo: 'u1',
        pontosCorpoImortal: 1,
        marEspiritualNivel: 5,
        atributosBase: {
          forca: 100,
          vitalidade: 100,
          agilidade: 100,
          inteligencia: 100,
          percepcao: 100,
          sorte: 100,
        },
        status: {
          hp: { atual: 42, base: 0, extra: 0, bonus: 0, maximo: 180 },
          energia: { atual: 31, base: 0, extra: 0, bonus: 0, maximo: 180 },
          fadiga: { atual: 23, base: 0, extra: 0, bonus: 0, maximo: 180 },
        },
        statusMaximos: { hp: 180, energia: 180, fadiga: 180 },
      },
      onSave,
      true,
    );

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Mar Espiritual' }));
    fireEvent.click(screen.getByRole('button', { name: 'Expandir Mar Espiritual • 1 PCI' }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(1);
    });
    expect(onSave.mock.calls[0][0]).toMatchObject({
      marEspiritualNivel: 6,
      statusMaximos: { hp: 230, energia: 152, fadiga: 100 },
      status: {
        hp: { atual: 42, maximo: 230 },
        energia: { atual: 31, maximo: 152 },
        fadiga: { atual: 23, maximo: 100 },
      },
    });
  });

  it('bloqueia o Mar Espiritual sem PCI ou no nível máximo', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { unmount } = render(
      <SavingProvider>
        <CultivoModal
          open
          onClose={vi.fn()}
          personagem={{ id: 'p1', universo: 'u1', pontosCorpoImortal: 0, marEspiritualNivel: 2 }}
          onSave={onSave}
        />
      </SavingProvider>,
    );

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Mar Espiritual' }));
    expect(screen.getByRole('button', { name: 'Expandir Mar Espiritual • 1 PCI' })).toBeDisabled();
    expect(onSave).not.toHaveBeenCalled();

    unmount();
    renderModal({ id: 'p1', universo: 'u1', pontosCorpoImortal: 2, marEspiritualNivel: 12 }, onSave);
    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Mar Espiritual' }));
    expect(screen.getByRole('button', { name: 'Mar Espiritual Infinito alcançado' })).toBeDisabled();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('mantém o progresso persistido ao entrar no Mar Espiritual', async () => {
    renderModal({ id: 'p1', universo: 'u1', pontosCorpoImortal: 2, marEspiritualNivel: 3 });

    await screen.findByText('Cultivo ainda não iniciado');
    expect(screen.getByRole('button', { name: 'Abrir Mar Espiritual' })).toHaveTextContent('3 / 12');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Mar Espiritual' }));

    const oceano = screen.getByRole('img', {
      name: 'Oceano espiritual: 3 de 12 profundidades aprimoradas',
    });
    expect(oceano.querySelectorAll('[data-state="desbloqueada"]')).toHaveLength(3);
    expect(oceano.querySelectorAll('[data-state="bloqueada"]')).toHaveLength(8);
    expect(oceano.querySelectorAll('[data-state="proxima"]')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Alma Desperta: desbloqueado' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Alma Transcendente: bloqueado' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Alma Infinita: bloqueado' })).toBeInTheDocument();
  });

  it('desbloqueia o marco transcendente no nível sete', async () => {
    renderModal({ id: 'p1', universo: 'u1', pontosCorpoImortal: 0, marEspiritualNivel: 7 });

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Mar Espiritual' }));
    expect(
      screen.getByRole('button', { name: 'Alma Transcendente: desbloqueado' }),
    ).toBeInTheDocument();
  });

  it('exibe os benefícios das profundidades e detalhes dos marcos do Mar Espiritual', async () => {
    renderModal({
      id: 'p1',
      universo: 'u1',
      pontosCorpoImortal: 0,
      marEspiritualNivel: 12,
    });

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Mar Espiritual' }));

    const profundidades = within(screen.getByLabelText('Profundidades do Mar Espiritual'));
    [
      '+5 de Percepção',
      '+5 de Inteligência',
      '+10% de Percepção',
      '+10% de Inteligência',
      '+10% de Prontidão',
      '+15% de Saúde Máxima',
      '+15% de Energia Máxima',
      '+15% de Fadiga Máxima',
      '+15% de Ataque',
      '+10% de Energia Máxima',
      '+15% de Inteligência e +15% de Percepção',
      '+20% de Prontidão e +25% de Precisão',
    ].forEach(beneficio => {
      expect(profundidades.getByText(beneficio)).toBeInTheDocument();
    });
    expect(profundidades.queryByText('Efeitos finais ainda não definidos.')).not.toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Alma Desperta: desbloqueado' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Alma Transcendente: desbloqueado' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Alma Infinita: desbloqueado' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Alma Desperta: desbloqueado' }));
    expect(
      screen.getByRole('region', { name: 'Alma Desperta: descrição e benefícios' }),
    ).toHaveTextContent('Percepção do Invisível');
    fireEvent.click(
      screen.getByRole('button', { name: 'Alma Transcendente: desbloqueado' }),
    );
    expect(
      screen.getByRole('region', { name: 'Alma Transcendente: descrição e benefícios' }),
    ).toHaveTextContent('Dilatação da Consciência');
    fireEvent.click(screen.getByRole('button', { name: 'Alma Infinita: desbloqueado' }));
    expect(
      screen.getByRole('region', { name: 'Alma Infinita: descrição e benefícios' }),
    ).toHaveTextContent('Consciência Absoluta');
  });

  it('consolida os efeitos adquiridos do Mar Espiritual conforme o nível real', async () => {
    renderModal({
      id: 'p1',
      universo: 'u1',
      pontosCorpoImortal: 0,
      marEspiritualNivel: 12,
    });

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Mar Espiritual' }));
    fireEvent.click(screen.getByText('Efeitos Adquiridos'));

    const listaEfeitos = screen.getByRole('list', {
      name: 'Efeitos adquiridos do Mar Espiritual',
    });
    expect(listaEfeitos).toHaveAttribute('data-rolavel', 'true');
    expect(listaEfeitos).toHaveStyle({ overflowY: 'auto', maxHeight: '300px' });
    const efeitos = within(listaEfeitos);
    expect(screen.getByLabelText('10 efeitos adquiridos')).toBeInTheDocument();
    [
      '+5 de Percepção',
      '+5 de Inteligência',
      '+25% de Percepção',
      '+25% de Inteligência',
      '+30% de Prontidão',
      '+15% de Saúde Máxima',
      '+25% de Energia Máxima',
      '+15% de Fadiga Máxima',
      '+15% de Ataque',
      '+25% de Precisão',
    ].forEach(beneficio => {
      expect(efeitos.getByText(beneficio)).toBeInTheDocument();
    });
    expect(
      screen.getByText('Benefícios adquiridos aplicados automaticamente à ficha.'),
    ).toBeInTheDocument();
  });

  it('mostra somente efeitos adquiridos do Mar Espiritual em níveis parciais e no zero', async () => {
    const { unmount } = render(
      <SavingProvider>
        <CultivoModal
          open
          onClose={vi.fn()}
          personagem={{ id: 'p1', universo: 'u1', marEspiritualNivel: 3 }}
          onSave={vi.fn()}
        />
      </SavingProvider>,
    );

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Mar Espiritual' }));
    fireEvent.click(screen.getByText('Efeitos Adquiridos'));
    const efeitosParciais = within(
      screen.getByRole('list', { name: 'Efeitos adquiridos do Mar Espiritual' }),
    );
    expect(screen.getByLabelText('3 efeitos adquiridos')).toBeInTheDocument();
    expect(efeitosParciais.getByText('+5 de Percepção')).toBeInTheDocument();
    expect(efeitosParciais.getByText('+5 de Inteligência')).toBeInTheDocument();
    expect(efeitosParciais.getByText('+10% de Percepção')).toBeInTheDocument();
    expect(efeitosParciais.queryByText('Dano espiritual recebido')).not.toBeInTheDocument();

    unmount();
    renderModal({ id: 'p2', universo: 'u1', marEspiritualNivel: 0 });
    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Mar Espiritual' }));
    fireEvent.click(screen.getByText('Efeitos Adquiridos'));
    expect(screen.getByLabelText('0 efeitos adquiridos')).toBeInTheDocument();
    expect(
      screen.getByText('Nenhum efeito adquirido. Aprimore uma profundidade para começar.'),
    ).toBeInTheDocument();
  });

  it('exibe benefícios das camadas, marcos desbloqueados e consolida os percentuais do Dantian', async () => {
    renderModal({ id: 'p1', universo: 'u1', pontosCorpoImortal: 3, dantianNivel: 8 });

    await screen.findByText('Cultivo ainda não iniciado');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir Dantian' }));

    expect(screen.getAllByText(/\+10% de Energia Máxima/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+15% de Energia Máxima/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+10% de recuperação de Energia/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+10% de Ataque/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+10% de Fadiga Máxima/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+10% de Defesa/).length).toBeGreaterThan(0);

    const marcoPrimordial = screen.getByRole('button', {
      name: 'Núcleo Primordial: desbloqueado, requisito 8/8',
    });
    expect(marcoPrimordial).toBeInTheDocument();
    fireEvent.click(marcoPrimordial);
    expect(
      screen.getByRole('region', { name: 'Núcleo Primordial: benefícios e requisito' }),
    ).toHaveTextContent(
      'Uma vez por descanso longo, ao atingir zero de Energia, o cultivador poderá restaurar imediatamente 25% de sua Energia Máxima.',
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
    expect(beneficios.getByText('Uma vez por combate, caso uma técnica seja interrompida antes de produzir seus efeitos, o cultivador poderá recuperar metade da Energia consumida em sua execução.')).toBeInTheDocument();
    expect(beneficios.getByText('Uma vez por combate, o cultivador poderá anular um efeito externo que provoque drenagem, roubo ou perda forçada de Energia. Não se aplica aos custos das próprias técnicas.')).toBeInTheDocument();
    expect(beneficios.getByText('Uma vez por descanso longo, ao atingir zero de Energia, o cultivador poderá restaurar imediatamente 25% de sua Energia Máxima.')).toBeInTheDocument();
  });

  it('exibe o saldo compartilhado e o progresso corporal na central e no Refino Corporal', async () => {
    renderModal({
      id: 'p1',
      universo: 'u1',
      pontosCorpoImortal: 4,
      refinoCorporal: { pele: 1, musculos: 1 },
    });

    await screen.findByRole('heading', { name: 'Central de Cultivo' });
    await screen.findByText('Cultivo ainda não iniciado');
    expect(
      screen.getByRole('button', { name: 'Gerenciar PCI: 4 disponíveis' }),
    ).toHaveTextContent('4 PCI disponíveis');
    expect(screen.getByLabelText('Refino Corporal: progresso 2 de 36')).toHaveTextContent(
      '2 / 36',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Abrir Refino Corporal' }));

    expect(screen.getByLabelText('Pontos do Corpo Imortal disponíveis: 4')).toBeInTheDocument();
    expect(screen.getByLabelText('Progresso de refinamento: 2 de 36')).toBeInTheDocument();
  });

  it('exibe e ajusta saldos específicos sem alterar o PCI Geral', async () => {
    const onSave = renderModal(
      {
        id: 'p1',
        universo: 'u1',
        pontosCorpoImortal: 2,
        pontosCorpoImortalVersao: 1,
        pontosCorpoImortalSaldos: {
          refinoCorporal: 1,
          dantian: 0,
          meridianos: 0,
          marEspiritual: 0,
        },
        pontosCorpoImortalInvestimentos: {
          refinoCorporal: { geral: 0, especifico: 0 },
          dantian: { geral: 0, especifico: 0 },
          meridianos: { geral: 0, especifico: 0 },
          marEspiritual: { geral: 0, especifico: 0 },
        },
      },
    );

    await screen.findByRole('heading', { name: 'Central de Cultivo' });
    expect(screen.queryByLabelText('PCI Geral: 2')).not.toBeInTheDocument();
    const dialogPci = await abrirGerenciamentoPci();
    expect(within(dialogPci).getByLabelText('PCI Geral: 2')).toBeInTheDocument();
    expect(within(dialogPci).getByLabelText('Refino Corporal: 1')).toBeInTheDocument();
    fireEvent.click(within(dialogPci).getByRole('button', { name: 'Adicionar 1 Dantian' }));

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          pontosCorpoImortal: 2,
          pontosCorpoImortalSaldos: {
            refinoCorporal: 1,
            dantian: 1,
            meridianos: 0,
            marEspiritual: 0,
          },
        }),
        expect.any(Object),
      ),
    );
    expect(within(dialogPci).getByLabelText('Total PCI disponível: 4')).toBeInTheDocument();
  });

  it('preserva saldo geral zero e acrescenta um PCI geral por clique', async () => {
    const onSave = renderModal({ id: 'p1', universo: 'u1', pontosCorpoImortal: 0 });

    await screen.findByRole('heading', { name: 'Central de Cultivo' });
    const dialogPci = await abrirGerenciamentoPci();
    expect(within(dialogPci).getByLabelText('Total PCI disponível: 0')).toBeInTheDocument();
    expect(
      within(dialogPci).getByRole('button', { name: 'Remover 1 PCI Geral' }),
    ).toBeDisabled();

    const addButton = within(dialogPci).getByRole('button', { name: 'Adicionar 1 PCI Geral' });
    fireEvent.mouseOver(addButton);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Adicionar 1 PCI Geral');
    fireEvent.click(addButton);

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          pontosCorpoImortal: 1,
          pontosCorpoImortalSaldos: {
            refinoCorporal: 0,
            dantian: 0,
            meridianos: 0,
            marEspiritual: 0,
          },
        }),
        expect.objectContaining({
          base: expect.objectContaining({ pontosCorpoImortal: 0 }),
        }),
      ),
    );
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(within(dialogPci).getByLabelText('Total PCI disponível: 1')).toBeInTheDocument();
  });

  it('permite digitar a quantidade de pontos em primários, secundários e status', async () => {
    vi.mocked(getReinosCultivo).mockResolvedValue([
      {
        id: 'r1',
        nome: 'Reino de teste',
        reinoAnterior: '',
        subUniverso: '',
        quantidadeSubReinos: 3,
        experienciaPorSubReino: 10,
        regras: {
          pontos: 30,
          permissoes: {
            primarios: { forca: true },
            secundarios: { ataque: true },
            status: { hp: true },
          },
        },
      },
    ]);
    const onSave = renderModal({
      id: 'p1',
      universo: 'u1',
      cultivo: { principal: { reinoId: 'r1', xpAtual: 10 } },
    });

    fireEvent.click(await screen.findByRole('button', { name: 'Abrir Cultivação' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Pontos' }));

    const forca = screen.getByRole('spinbutton', { name: 'Pontos de cultivo para Força' });
    fireEvent.change(forca, { target: { value: '2' } });
    expect(forca).toHaveValue(2);
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar 1 ponto de Força' }));
    expect(forca).toHaveValue(3);

    fireEvent.click(screen.getByText('ATRIBUTOS SECUNDÁRIOS'));
    const ataque = screen.getByRole('spinbutton', { name: 'Pontos de cultivo para Ataque' });
    fireEvent.change(ataque, { target: { value: '4' } });
    expect(ataque).toHaveValue(4);

    fireEvent.click(screen.getByText('STATUS'));
    const saude = screen.getByRole('spinbutton', { name: 'Pontos de cultivo para Saúde' });
    fireEvent.change(saude, { target: { value: '3' } });
    expect(saude).toHaveValue(3);

    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          cultivoBonus: {
            primarios: { forca: { r1: 3 } },
            secundarios: { ataque: { r1: 4 } },
            status: { hp: { r1: 3 } },
          },
        }),
      ),
    );
  });

  it('remove os pontos distribuídos ao confirmar o reset completo do Cultivo', async () => {
    vi.mocked(getReinosCultivo).mockResolvedValue([
      {
        id: 'r1',
        nome: 'Reino de teste',
        reinoAnterior: '',
        subUniverso: '',
        quantidadeSubReinos: 3,
        experienciaPorSubReino: 10,
        regras: {
          pontos: 30,
          permissoes: { primarios: { forca: true } },
        },
      },
    ]);
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal(
      {
        id: 'p1',
        universo: 'u1',
        cultivo: { principal: { reinoId: 'r1', xpAtual: 10 } },
      },
      onSave,
      true,
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Abrir Cultivação' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Pontos' }));
    fireEvent.change(
      screen.getByRole('spinbutton', { name: 'Pontos de cultivo para Força' }),
      { target: { value: '3' } },
    );
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave.mock.calls[0][0].cultivoBonus).toEqual({
      primarios: { forca: { r1: 3 } },
    });
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Pontos de Cultivo' })).not.toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Resetar' }));
    fireEvent.click(await screen.findByRole('button', { name: /Resetar completamente/ }));
    expect(
      await screen.findByRole('heading', { name: 'Resetar completamente o cultivo?' }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar Reset' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2));
    expect(onSave.mock.calls[1][0]).toEqual(
      expect.objectContaining({ cultivoBonus: {} }),
    );
  });

  it('remove apenas PCI Geral e preserva refinamentos adquiridos', async () => {
    const onSave = renderModal(
      { id: 'p1', universo: 'u1', pontosCorpoImortal: 1, refinoCorporal: { pele: 1 } },
    );

    await screen.findByRole('heading', { name: 'Central de Cultivo' });
    const dialogPci = await abrirGerenciamentoPci();
    const removeButton = within(dialogPci).getByRole('button', { name: 'Remover 1 PCI Geral' });
    fireEvent.click(removeButton);

    expect(within(dialogPci).getByLabelText('Total PCI disponível: 0')).toBeInTheDocument();
    expect(removeButton).toBeDisabled();
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          pontosCorpoImortal: 0,
          pontosCorpoImortalSaldos: {
            refinoCorporal: 0,
            dantian: 0,
            meridianos: 0,
            marEspiritual: 0,
          },
        }),
        expect.objectContaining({
          base: expect.objectContaining({
            pontosCorpoImortal: 1,
            refinoCorporal: { pele: 1 },
          }),
        }),
      ),
    );
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('Refino Corporal: progresso 1 de 36')).toHaveTextContent(
      '1 / 36',
    );
  });

  it('enfileira cliques rápidos e persiste todos sem perder ou duplicar PCI', async () => {
    const resolvers = [];
    const onSave = vi.fn(
      () =>
        new Promise(resolve => {
          resolvers.push(resolve);
        }),
    );
    renderModal({ id: 'p1', universo: 'u1', pontosCorpoImortal: 1 }, onSave);

    await screen.findByRole('heading', { name: 'Central de Cultivo' });
    const dialogPci = await abrirGerenciamentoPci();
    const addButton = within(dialogPci).getByRole('button', { name: 'Adicionar 1 PCI Geral' });
    fireEvent.click(addButton);
    fireEvent.click(addButton);
    fireEvent.click(addButton);

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ pontosCorpoImortal: 2 }),
      expect.objectContaining({
        base: expect.objectContaining({ pontosCorpoImortal: 1 }),
      }),
    );
    expect(within(dialogPci).getByLabelText('Total PCI disponível: 4')).toBeInTheDocument();

    await act(async () => resolvers.shift()());
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2));
    expect(onSave).toHaveBeenLastCalledWith(
      expect.objectContaining({ pontosCorpoImortal: 4 }),
      expect.objectContaining({
        base: expect.objectContaining({ pontosCorpoImortal: 2 }),
      }),
    );

    await act(async () => resolvers.shift()());
  });

  it('enfileira remoções rápidas sem permitir saldo negativo', async () => {
    const resolvers = [];
    const onSave = vi.fn(
      () =>
        new Promise(resolve => {
          resolvers.push(resolve);
        }),
    );
    renderModal({ id: 'p1', universo: 'u1', pontosCorpoImortal: 1 }, onSave);

    await screen.findByRole('heading', { name: 'Central de Cultivo' });
    const dialogPci = await abrirGerenciamentoPci();
    const addButton = within(dialogPci).getByRole('button', { name: 'Adicionar 1 PCI Geral' });
    fireEvent.click(addButton);
    const removeButton = within(dialogPci).getByRole('button', { name: 'Remover 1 PCI Geral' });
    fireEvent.click(removeButton);
    fireEvent.click(removeButton);
    fireEvent.click(removeButton);

    expect(within(dialogPci).getByLabelText('Total PCI disponível: 0')).toBeInTheDocument();
    expect(removeButton).toBeDisabled();
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ pontosCorpoImortal: 2 }),
      expect.objectContaining({
        base: expect.objectContaining({ pontosCorpoImortal: 1 }),
      }),
    );

    await act(async () => resolvers.shift()());
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2));
    expect(onSave).toHaveBeenLastCalledWith(
      expect.objectContaining({ pontosCorpoImortal: 0 }),
      expect.objectContaining({
        base: expect.objectContaining({ pontosCorpoImortal: 2 }),
      }),
    );
    await act(async () => resolvers.shift()());
  });

  it('oferece cada trilha como um sistema e grava a progressão na chave do Reino raiz', async () => {
    const onSave = renderModal({ id: 'p1', universo: 'u1' });

    fireEvent.click(await screen.findByRole('button', { name: 'Abrir Cultivação' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Escolher sistema de cultivo' }));
    expect(screen.getByRole('menuitem', { name: 'Aspirante' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Besta' }));

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith({ cultivo: { b1: { reinoId: '', xpAtual: 0 } } }),
    );
    expect(getReinosCultivo).toHaveBeenCalledWith('u1', '');
  });

  it('não aplica os bônus consultivos dos Meridianos ao receber EXP de Cultivo', async () => {
    vi.mocked(getReinosCultivo).mockResolvedValue([
      { ...REINOS[1], quantidadeSubReinos: 10, experienciaPorSubReino: 100 },
    ]);
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal(
      {
        id: 'p1',
        universo: 'u1',
        cultivo: { principal: { reinoId: 'a1', xpAtual: 20 } },
        meridianos: { absorcao: 7, circulacao: 21, distribuicao: 7 },
      },
      onSave,
      true,
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Abrir Cultivação' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Experiência' }));
    fireEvent.change(screen.getByLabelText('Experiência'), { target: { value: '100' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));

    await waitFor(() => expect(onSave.mock.calls[0]?.[0]).toEqual({
      cultivo: { principal: { reinoId: 'a1', xpAtual: 120 } },
    }));
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Experiência de Cultivo' })).not.toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Experiência' }));
    fireEvent.change(screen.getByLabelText('Experiência'), { target: { value: '100' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));

    await waitFor(() => expect(onSave.mock.calls[1]?.[0]).toEqual({
      cultivo: { principal: { reinoId: 'a1', xpAtual: 220 } },
    }));
    expect(onSave).toHaveBeenCalledTimes(2);
  });

  it('não concede bônus de EXP de Cultivo sem Meridianos', async () => {
    vi.mocked(getReinosCultivo).mockResolvedValue([
      { ...REINOS[1], quantidadeSubReinos: 10, experienciaPorSubReino: 100 },
    ]);
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal(
      {
        id: 'p1',
        universo: 'u1',
        cultivo: { principal: { reinoId: 'a1', xpAtual: 20 } },
      },
      onSave,
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Abrir Cultivação' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Experiência' }));
    fireEvent.change(screen.getByLabelText('Experiência'), { target: { value: '100' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith({
        cultivo: { principal: { reinoId: 'a1', xpAtual: 120 } },
      }),
    );
  });

  it('mostra uma aba por sistema iniciado e troca a trilha exibida sem misturar progressões', async () => {
    renderModal({
      id: 'p1',
      universo: 'u1',
      cultivo: { a1: { reinoId: 'a2', xpAtual: 5 }, b1: { reinoId: 'b1', xpAtual: 0 } },
    });

    fireEvent.click(await screen.findByRole('button', { name: 'Abrir Cultivação' }));
    expect(await screen.findByRole('tab', { name: 'Aspirante' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { name: 'Adormecido' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Besta' }));
    expect(await screen.findByRole('heading', { name: 'Besta' })).toBeInTheDocument();
    expect(screen.getByText('Monstro', { selector: 'strong' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Adormecido' })).not.toBeInTheDocument();
  });

  it('migra o progresso legado de `principal` pra trilha que contém o Reino salvo', async () => {
    renderModal({ id: 'p1', universo: 'u1', cultivo: { principal: { reinoId: 'b2', xpAtual: 7 } } });

    fireEvent.click(await screen.findByRole('button', { name: 'Abrir Cultivação' }));
    expect(await screen.findByRole('tab', { name: 'Besta' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('tab', { name: 'Aspirante' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Monstro' })).toBeInTheDocument();
  });
});
