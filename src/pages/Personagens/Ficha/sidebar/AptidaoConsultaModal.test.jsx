import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAptidoesPorUniverso } from 'service/storage';
import AptidaoConsultaModal from './AptidaoConsultaModal';

vi.mock('service/storage', () => ({
  getAptidoesPorUniverso: vi.fn(),
}));

describe('AptidaoConsultaModal', () => {
  beforeEach(() => {
    getAptidoesPorUniverso.mockResolvedValue([
      { id: 'curta', nome: 'Curta', descricao: 'Descrição curta.' },
      { id: 'longa', nome: 'Longa', descricao: 'Linha uma. '.repeat(20) },
    ]);
  });

  it('renderiza cards com descrição curta e longa sem alterar dados', async () => {
    render(
      <AptidaoConsultaModal
        open
        onClose={vi.fn()}
        personagem={{ universo: 'u1' }}
      />,
    );

    expect(await screen.findByText('Curta')).toBeInTheDocument();
    expect(screen.getByText('Longa')).toBeInTheDocument();
    await waitFor(() => expect(getAptidoesPorUniverso).toHaveBeenCalledWith('u1'));

    fireEvent.change(screen.getByPlaceholderText('Buscar aptidão por nome ou descrição...'), {
      target: { value: 'Longa' },
    });
    expect(screen.getByText('Longa')).toBeInTheDocument();
  });

  it('não renderiza src vazio quando uma aptidão não tem imagem', async () => {
    getAptidoesPorUniverso.mockResolvedValue([
      { id: 'sem-imagem', nome: 'Sem imagem', descricao: '', linkImagem: '' },
    ]);

    render(
      <AptidaoConsultaModal
        open
        onClose={vi.fn()}
        personagem={{ universo: 'u1' }}
      />,
    );

    await screen.findByText('Sem imagem');
    expect(document.querySelector('img')).not.toBeInTheDocument();
  });
});
