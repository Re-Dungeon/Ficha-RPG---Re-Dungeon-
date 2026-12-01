import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import PersonagemHeroCard from './PersonagemHeroCard';

describe('PersonagemHeroCard', () => {
  it('renderiza os botões com imagens personalizadas e labels acessíveis de ação', () => {
    render(
      <PersonagemHeroCard
        personagem={{ id: 'p1', nome: 'Aria', linkImagem: '' }}
        racaNome="Humano"
        classesNomes={['Guerreiro']}
        onExcluir={vi.fn()}
      />,
    );

    const salvarBtn = screen.getByRole('button', { name: /salvar personagem/i });
    const removerBtn = screen.getByRole('button', { name: /remover personagem/i });

    expect(salvarBtn).toHaveAttribute('type', 'submit');
    expect(salvarBtn.querySelector('img')).toHaveAttribute('src', expect.stringContaining('badge-salvar'));
    expect(removerBtn.querySelector('img')).toHaveAttribute('src', expect.stringContaining('badge-excluir'));
  });

  it('usa o novo fallback sem substituir uma imagem personalizada', () => {
    const { rerender } = render(
      <PersonagemHeroCard
        personagem={{ id: 'p1', nome: 'Aria', linkImagem: '' }}
        racaNome="Humano"
        classesNomes={['Guerreiro']}
        onExcluir={vi.fn()}
      />,
    );

    const retratoFallback = screen.getByRole('img', { name: 'Aria' });
    expect(retratoFallback).toHaveAttribute('src', 'https://i.imgur.com/QoOgmSe.png');

    rerender(
      <PersonagemHeroCard
        personagem={{ id: 'p1', nome: 'Aria', linkImagem: 'https://exemplo.com/perfil.png' }}
        racaNome="Humano"
        classesNomes={['Guerreiro']}
        onExcluir={vi.fn()}
      />,
    );

    expect(screen.getByRole('img', { name: 'Aria' })).toHaveAttribute(
      'src',
      'https://exemplo.com/perfil.png',
    );
  });
});
