import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { SavingProvider } from 'context/SavingContext';
import {
  despertarTalentoPersonagem as awardTalent,
  publicarDespertarTalentoNoChat,
} from 'service/storage';

import TalentoInato from './TalentoInato';

vi.mock('service/storage', () => ({
  despertarTalentoPersonagem: vi.fn(),
  publicarDespertarTalentoNoChat: vi.fn(),
}));

const TALENTO_PRODIGIO = {
  rolagem: 95,
  classificacao: 'Prodígio',
  pciGerais: 6,
  cor: '#c084fc',
  campanhaId: 'camp-1',
  chatPublicada: false,
};

const renderTalento = personagem =>
  render(
    <SavingProvider>
      <TalentoInato personagem={personagem} />
    </SavingProvider>,
  );

describe('TalentoInato', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(Math, 'random').mockReturnValue(0.94);
    vi.mocked(awardTalent).mockResolvedValue({
      despertado: true,
      talentoInato: TALENTO_PRODIGIO,
    });
    vi.mocked(publicarDespertarTalentoNoChat).mockResolvedValue({
      publicada: true,
      idempotente: false,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('exige confirmação explícita antes da rolagem definitiva', async () => {
    renderTalento({ id: 'p1', campanhas: ['camp-1'] });

    expect(screen.getByRole('img', { name: 'Mandala do talento adormecido' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Talento Adormecido' })).toBeInTheDocument();
    expect(screen.getByText('Seu potencial ainda não foi revelado.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Despertar Talento' }));
    expect(screen.getByText(/é definitiva e só pode ser realizada uma vez/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(awardTalent).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Despertar Talento' })).toBeInTheDocument(),
    );
  });

  it('persiste o resultado antes de revelar e publica no chat após o despertar', async () => {
    renderTalento({ id: 'p1', nome: 'Xiao Yan', campanhas: ['camp-1'] });

    fireEvent.click(screen.getByRole('button', { name: 'Despertar Talento' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar rolagem definitiva' }));

    expect(await screen.findByLabelText('Rolagem do talento em andamento')).toBeInTheDocument();
    await waitFor(() =>
      expect(awardTalent).toHaveBeenCalledWith('p1', 95, 'camp-1'),
    );
    expect(await screen.findByText('Prodígio')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Mandala do talento despertado' })).toBeInTheDocument();
    expect(screen.getByText('Rolagem: 95/100')).toBeInTheDocument();
    expect(screen.getByText('+6 PCI Gerais')).toBeInTheDocument();
    expect(screen.getByText('Talento despertado')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Despertar do Talento' })).not.toBeInTheDocument();
    expect(screen.queryByText(/O talento é concedido pelo destino/)).not.toBeInTheDocument();
    await waitFor(() =>
      expect(publicarDespertarTalentoNoChat).toHaveBeenCalledWith('p1', 'camp-1'),
    );
    expect(await screen.findByText('Resultado oficial publicado no chat.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Despertar Talento' })).not.toBeInTheDocument();
  });

  it('exibe o registro persistido e não oferece uma segunda rolagem ao recarregar', () => {
    renderTalento({
      id: 'p1',
      talentoInato: { ...TALENTO_PRODIGIO, chatPublicada: true },
    });

    expect(screen.getByText('Prodígio')).toBeInTheDocument();
    expect(screen.getByText('Rolagem: 95/100')).toBeInTheDocument();
    expect(screen.getByText('+6 PCI Gerais')).toBeInTheDocument();
    expect(screen.getByText('Talento despertado')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Despertar Talento' })).not.toBeInTheDocument();
    expect(awardTalent).not.toHaveBeenCalled();
    expect(publicarDespertarTalentoNoChat).not.toHaveBeenCalled();
  });

  it('não republica automaticamente um talento pendente ao carregar a ficha', async () => {
    renderTalento({
      id: 'p1',
      campanhas: ['camp-1'],
      talentoInato: TALENTO_PRODIGIO,
    });

    expect(publicarDespertarTalentoNoChat).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Publicar resultado no chat' }));

    await waitFor(() =>
      expect(publicarDespertarTalentoNoChat).toHaveBeenCalledWith('p1', 'camp-1'),
    );
  });
});
