import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { getPersonagem } from 'service/storage';
import { useAuth } from 'context/AuthContext';
import useIsMobile from 'hooks/useIsMobile';
import Layout from 'components/Layout/Layout';
import Ficha from './Ficha';
import { ChatModalConteudo } from './sidebar/ChatModal';

vi.mock('context/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('service/storage', () => ({
  getPersonagem: vi.fn(),
  removePersonagem: vi.fn(),
  updatePersonagem: vi.fn(),
  subscribePersonagem: vi.fn(() => () => {}),
  getRmCampanha: vi.fn(),
}));
vi.mock('hooks/useIsMobile', () => ({ default: vi.fn() }));
vi.mock('hooks/useChatCampanha', () => ({
  default: vi.fn(() => ({
    mensagens: [],
    carregando: false,
    erro: null,
    limparErro: vi.fn(),
    enviarTexto: vi.fn(),
    enviarImagem: vi.fn(),
    rolar: vi.fn(),
    apagar: vi.fn(),
    macros: {
      lista: [],
      carregando: false,
      podeGerenciar: false,
      rodando: null,
      salvar: vi.fn(),
      apagar: vi.fn(),
      mover: vi.fn(),
      testar: vi.fn(),
      executar: vi.fn(),
    },
    audio: null,
  })),
}));
vi.mock('hooks/useOpcoesDeRolagem', () => ({
  default: vi.fn(() => ({ grupos: [] })),
}));

// Abas e modais viram stubs: o teste é só do shell (sidebar/gaveta + abas).
const { stubAba, stubModal } = vi.hoisted(() => ({
  stubAba: nome => ({ default: () => <div>Aba {nome}</div> }),
  stubModal: nome => ({ default: ({ open }) => (open ? <div>Modal {nome}</div> : null) }),
}));
vi.mock('./tabs/AtributosTab', () => stubAba('atributos'));
vi.mock('./tabs/AptidoesTab', () => stubAba('aptidoes'));
vi.mock('./tabs/ArtsTab', () => stubAba('arts'));
vi.mock('./tabs/InventarioTab', () => stubAba('inventario'));
vi.mock('./tabs/TreinamentoTab', () => stubAba('treinamento'));
vi.mock('./tabs/VeiasAstraisTab', () => stubAba('veias'));
vi.mock('./tabs/CompanheiroTab', () => stubAba('companheiro'));
vi.mock('./sidebar/InfoModal', () => stubModal('info'));
vi.mock('./sidebar/AptidaoConsultaModal', () => stubModal('aptidao'));
vi.mock('./sidebar/RacaModal', () => stubModal('raca'));
vi.mock('./sidebar/ClasseModal', () => stubModal('classe'));
vi.mock('./sidebar/ReputacaoModal', () => stubModal('reputacao'));
vi.mock('./sidebar/NivelModal', () => stubModal('nivel'));
vi.mock('./sidebar/CultivoModal', () => stubModal('cultivo'));
vi.mock('./sidebar/SorteModal', () => stubModal('sorte'));
vi.mock('./sidebar/LojaModal', () => stubModal('loja'));
vi.mock('./sidebar/CondicoesModal', () => stubModal('condicoes'));
vi.mock('./sidebar/CodexModal', () => stubModal('codex'));
vi.mock('./sidebar/ChatModal', async () => {
  const actual = await vi.importActual('./sidebar/ChatModal');
  return {
    ...actual,
    default: ({ open, onAbrirPainelLateral, onClose }) =>
      open ? (
        <div>
          <button type="button" aria-label="Painel lateral" onClick={() => onAbrirPainelLateral?.('campanha-1')}>
            Painel lateral
          </button>
          <button type="button" onClick={onClose}>Fechar</button>
        </div>
      ) : null,
  };
});
vi.mock('./notes/NotesModal', () => stubModal('notas'));

// Com o Layout de verdade: as abas da ficha (e o ☰ da gaveta, no celular)
// ficam no cabeçalho, via headerExtra.
const renderFicha = (entrada = '/personagens/p1') =>
  render(
    <MemoryRouter initialEntries={[entrada]}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/personagens/:id" element={<Ficha />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe('Ficha — navegação no celular x desktop', () => {
  beforeEach(() => {
    getPersonagem.mockResolvedValue({ id: 'p1', uid: 'u1', nome: 'Aria' });
    useAuth.mockReturnValue({ currentUser: { uid: 'u1', email: 'a@b.c' }, logout: vi.fn() });
  });

  it('desktop: sidebar fixa, sem botão de gaveta, abas com rótulo completo', async () => {
    useIsMobile.mockReturnValue(false);
    renderFicha();
    await screen.findByText('Aba atributos');

    expect(screen.queryByRole('button', { name: 'Abrir menu da ficha' })).not.toBeInTheDocument();
    expect(await screen.findByRole('tab', { name: 'Veias Astrais' })).toHaveTextContent('Veias Astrais');
    fireEvent.click(screen.getByRole('button', { name: 'Classe' }));
    expect(screen.getByText('Modal classe')).toBeInTheDocument();
  });

  it('celular: sidebar só na gaveta; escolher um item fecha a gaveta e abre o modal', async () => {
    useIsMobile.mockReturnValue(true);
    renderFicha();
    await screen.findByText('Aba atributos');

    expect(screen.queryByRole('button', { name: 'Classe' })).not.toBeInTheDocument();
    expect(await screen.findByRole('tab', { name: 'Veias Astrais' })).toHaveTextContent(/^Veias$/);

    fireEvent.click(await screen.findByRole('button', { name: 'Abrir menu da ficha' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Classe' }));

    expect(screen.getByText('Modal classe')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Classe' })).not.toBeInTheDocument());
  });

  it('chat em painel mobile renderiza sem lançar erro de Box ausente', async () => {
    useIsMobile.mockReturnValue(true);
    const campanha = { id: 'campanha-1', nome: 'Campanha Teste', mestreId: 'mestre-1' };
    const { getRmCampanha } = await import('service/storage');
    getRmCampanha.mockResolvedValue(campanha);

    render(
      <MemoryRouter initialEntries={['/personagens/p1']}>
        <ChatModalConteudo
          personagem={{ id: 'p1', uid: 'u1', nome: 'Aria', campanhas: ['campanha-1'] }}
          modo="painel"
          onClose={vi.fn()}
          campanhaIdInicial="campanha-1"
        />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Campanha')).toBeInTheDocument();
    expect(screen.getByText('Campanha Teste')).toBeInTheDocument();
  });

  it('mantém o último painel lateral do chat aberto após recarregar a página', async () => {
    localStorage.clear();
    useIsMobile.mockReturnValue(false);
    const campanha = { id: 'campanha-1', nome: 'Campanha Teste', mestreId: 'mestre-1' };
    const { getRmCampanha } = await import('service/storage');
    getRmCampanha.mockResolvedValue(campanha);

    const { unmount } = renderFicha();
    await screen.findByText('Aba atributos');
    fireEvent.click(screen.getByRole('button', { name: 'Chat' }));
    const painelLateralButton = await screen.findByRole('button', { name: 'Painel lateral' });

    fireEvent.click(painelLateralButton);
    expect(localStorage.getItem('reDungeonChatLateralCampanha')).toBe('campanha-1');

    unmount();
    renderFicha();
    await screen.findByText('Aba atributos');
    expect(localStorage.getItem('reDungeonChatLateralCampanha')).toBe('campanha-1');
  });

  it('abre a aba indicada em ?aba= na URL', async () => {
    useIsMobile.mockReturnValue(false);
    renderFicha('/personagens/p1?aba=inventario');

    expect(await screen.findByText('Aba inventario')).toBeInTheDocument();
    expect(screen.queryByText('Aba atributos')).not.toBeInTheDocument();
    expect(await screen.findByRole('tab', { name: 'Inventário' })).toHaveAttribute('aria-selected', 'true');
  });

  it('aba desconhecida na URL cai em Atributos', async () => {
    useIsMobile.mockReturnValue(false);
    renderFicha('/personagens/p1?aba=nao-existe');

    expect(await screen.findByText('Aba atributos')).toBeInTheDocument();
  });

  it('trocar de aba atualiza a URL e mantém a escolha ao trocar de novo', async () => {
    useIsMobile.mockReturnValue(false);
    renderFicha();
    await screen.findByText('Aba atributos');

    fireEvent.click(await screen.findByRole('tab', { name: 'Artes' }));
    expect(await screen.findByText('Aba arts')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Artes' })).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(screen.getByRole('tab', { name: 'Atributos' }));
    expect(await screen.findByText('Aba atributos')).toBeInTheDocument();
  });

  it('faixa de status aparece nas outras abas, mas não em Atributos nem em Veias Astrais', async () => {
    useIsMobile.mockReturnValue(false);
    getPersonagem.mockResolvedValue({
      id: 'p1',
      uid: 'u1',
      nome: 'Aria',
      status: { hp: { atual: 8 }, energia: { atual: 3 }, fadiga: { atual: 10 } },
      statusMaximos: { hp: 10, energia: 5, fadiga: 10 },
    });
    renderFicha();
    await screen.findByText('Aba atributos');
    expect(screen.queryByTestId('faixa-pv')).not.toBeInTheDocument();

    fireEvent.click(await screen.findByRole('tab', { name: 'Artes' }));
    await screen.findByText('Aba arts');
    expect(screen.getByTestId('faixa-pv')).toBeInTheDocument();

    fireEvent.click(await screen.findByRole('tab', { name: 'Veias Astrais' }));
    await screen.findByText('Aba veias');
    expect(screen.queryByTestId('faixa-pv')).not.toBeInTheDocument();

    fireEvent.click(await screen.findByRole('tab', { name: 'Artes' }));
    await screen.findByText('Aba arts');
    expect(screen.getByTestId('faixa-pv')).toBeInTheDocument();
  });
});
