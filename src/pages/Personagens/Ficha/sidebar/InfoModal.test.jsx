import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import {
  getCorposEspeciaisPorUniverso,
  getCatalogoItem,
  getOrigensPorUniverso,
  getRmCampanhasPorUniverso,
  getUniverso,
} from 'service/storage';
import { SavingProvider } from 'context/SavingContext';

import InfoModal from './InfoModal';

vi.mock('service/storage', () => ({
  getCatalogoItem: vi.fn(),
  getOrigens: vi.fn(),
  getOrigensPorUniverso: vi.fn(),
  getRmCampanhasPorUniverso: vi.fn(),
  getUniverso: vi.fn(),
  getCorposEspeciaisPorUniverso: vi.fn(),
}));

const personagem = {
  id: 'p1',
  nome: 'Herói',
  universo: 'universo-1',
  raca: '',
  classes: [],
  corpoEspecial: '',
};

describe('InfoModal / PerfilTab', () => {
  beforeEach(() => {
    getCatalogoItem.mockResolvedValue(null);
    getOrigensPorUniverso.mockResolvedValue([]);
    getRmCampanhasPorUniverso.mockResolvedValue([]);
    getUniverso.mockResolvedValue([{ id: 'universo-1', Nome: 'Re-Dungeon' }]);
    getCorposEspeciaisPorUniverso.mockResolvedValue([]);
  });

  it('salva o nome editado do personagem', async () => {
    const onSave = vi.fn().mockResolvedValue();
    render(
      <SavingProvider>
        <InfoModal open onClose={vi.fn()} personagem={personagem} onSave={onSave} />
      </SavingProvider>,
    );

    const campoNome = await screen.findByLabelText('Nome do Personagem');
    fireEvent.change(campoNome, { target: { value: 'Herói Renomeado' } });

    fireEvent.click(screen.getByRole('button', { name: /^salvar$/i }));

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ nome: 'Herói Renomeado' })),
    );
  });

  it('permite pesquisar e filtrar universos por digitação no campo de universo', async () => {
    getUniverso.mockResolvedValue([
      { id: 'u1', Nome: 'The Chaotic Gate' },
      { id: 'u2', Nome: 'Re:Connect' },
      { id: 'u3', Nome: 'Bleach' },
    ]);

    render(
      <SavingProvider>
        <InfoModal open onClose={vi.fn()} personagem={personagem} onSave={vi.fn()} />
      </SavingProvider>,
    );

    const inputUniverso = await screen.findByRole('combobox', { name: /universo/i });
    fireEvent.focus(inputUniverso);
    fireEvent.change(inputUniverso, { target: { value: 'cha' } });

    expect(await screen.findByRole('option', { name: /the chaotic gate/i })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /re:connect/i })).not.toBeInTheDocument();
  });

  it('filtra origens pelo universo atual e preserva a origem salva incompatível com aviso', async () => {
    const onSave = vi.fn().mockResolvedValue();
    const origemValida = { id: 'origem-shadow', nome: 'Origem Shadow', universos: ['universo-1'] };

    getOrigensPorUniverso.mockResolvedValue([origemValida]);

    render(
      <SavingProvider>
        <InfoModal
          open
          onClose={vi.fn()}
          personagem={{ ...personagem, universo: 'universo-1', origem: 'origem-antiga' }}
          onSave={onSave}
        />
      </SavingProvider>,
    );

    fireEvent.click(screen.getByRole('tab', { name: /informações gerais/i }));

    expect(getOrigensPorUniverso).toHaveBeenCalledWith('universo-1');
    expect(await screen.findByText(/origem atual não está disponível para este universo/i)).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByRole('combobox', { name: /origem/i }));
    expect(await screen.findByRole('option', { name: /origem shadow/i })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /origem antiga/i })).not.toBeInTheDocument();

    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: /^salvar$/i }));

    await waitFor(() => expect(onSave).not.toHaveBeenCalled());
  });

  it('escolhe um corpo especial do catálogo do universo', async () => {
    getCorposEspeciaisPorUniverso.mockResolvedValue([{ id: 'ce1', nome: 'Corpo Fênix' }]);
    const onSave = vi.fn().mockResolvedValue();
    render(
      <SavingProvider>
        <InfoModal open onClose={vi.fn()} personagem={personagem} onSave={onSave} />
      </SavingProvider>,
    );

    fireEvent.click(await screen.findByRole('tab', { name: 'Corpo Especial' }));

    fireEvent.click(await screen.findByRole('button', { name: /^escolher$/i }));

    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ corpoEspecial: 'ce1' }));
  });

  it('renderiza corpo especial com bonus estruturado como objeto', async () => {
    getCorposEspeciaisPorUniverso.mockResolvedValue([
      {
        id: 'ce2',
        nome: 'Corpo Escarlate',
        descricao: 'Descrição teste',
        bonus: [
          { tipo: 'vantagem', descricao: 'Vantagem especial' },
          { tipo: 'desvantagem', descricao: 'Desvantagem pesada' },
        ],
      },
    ]);
    const onSave = vi.fn().mockResolvedValue();
    render(
      <SavingProvider>
        <InfoModal open onClose={vi.fn()} personagem={{ ...personagem, corpoEspecial: 'ce2' }} onSave={onSave} />
      </SavingProvider>,
    );

    fireEvent.click(await screen.findByRole('tab', { name: 'Corpo Especial' }));

    expect(await screen.findByText('Vantagens')).toBeInTheDocument();
    expect(screen.getByText('Vantagem especial')).toBeInTheDocument();
    expect(screen.getByText('Desvantagens')).toBeInTheDocument();
    expect(screen.getByText('Desvantagem pesada')).toBeInTheDocument();
  });

  it('pesquisa corpos especiais por nome e mantém a ordenação', async () => {
    getCorposEspeciaisPorUniverso.mockResolvedValue([
      { id: 'ce1', nome: 'Corpo Fênix', tipo: 'corpo especial', descricao: 'Chamas.' },
      { id: 'ce2', nome: 'Linhagem Carmesim', tipo: 'linhagem sanguínea', descricao: 'Sangue.' },
    ]);

    render(
      <SavingProvider>
        <InfoModal open onClose={vi.fn()} personagem={personagem} onSave={vi.fn()} />
      </SavingProvider>,
    );

    fireEvent.click(await screen.findByRole('tab', { name: 'Corpo Especial' }));

    expect(await screen.findByText('Corpo Fênix')).toBeInTheDocument();
    expect(screen.getByText('Linhagem Carmesim')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'Pesquisar por nome' }), {
      target: { value: 'carmesim' },
    });

    expect(screen.queryByText('Corpo Fênix')).not.toBeInTheDocument();
    expect(screen.getByText('Linhagem Carmesim')).toBeInTheDocument();
  });

  it('oculta a aba Corpo Especial quando o universo não possui registros', async () => {
    getCorposEspeciaisPorUniverso.mockResolvedValue([]);

    render(
      <SavingProvider>
        <InfoModal open onClose={vi.fn()} personagem={personagem} onSave={vi.fn()} />
      </SavingProvider>,
    );

    await waitFor(() => {
      expect(getCorposEspeciaisPorUniverso).toHaveBeenCalledWith('universo-1');
    });

    expect(screen.queryByRole('tab', { name: 'Corpo Especial' })).not.toBeInTheDocument();
  });
});
