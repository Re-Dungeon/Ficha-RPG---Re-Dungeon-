import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import {
  getArtesPorUniverso,
  getArts,
  getAptidoesAdquiridas,
  getAptidoesPorUniverso,
  getProgressoTreinamento,
  getNucleos,
  concluirTreinamentoAptidaoTransacional,
  concluirTreinamentoArteTransacional,
  getVariantes,
} from 'service/storage';
import { SavingProvider } from 'context/SavingContext';
import TreinamentoTab from './TreinamentoTab';

vi.mock('service/storage', () => ({
  getArtesPorUniverso: vi.fn(),
  getArts: vi.fn(),
  getAptidoesAdquiridas: vi.fn(),
  getAptidoesPorUniverso: vi.fn(),
  getProgressoTreinamento: vi.fn(),
  getNucleos: vi.fn(),
  concluirTreinamentoAptidaoTransacional: vi.fn(),
  concluirTreinamentoArteTransacional: vi.fn(),
  getVariantes: vi.fn(),
  limparCacheSubcolecoes: vi.fn(),
}));
vi.mock('service/recompensasArts', () => ({
  resgatarRecompensaArteTransacional: vi.fn(),
}));

const personagem = {
  id: 'p1',
  universo: 'u1',
  atributosBase: { forca: 10, vitalidade: 10, agilidade: 10, inteligencia: 10, percepcao: 10, sorte: 10 },
  atributosExtra: {},
  atributosBonus: {},
  treinamento: {},
};

describe('TreinamentoTab — central unificada', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getArtesPorUniverso.mockResolvedValue([
      { id: 'art-1', nome: 'Soco Celestial', descricao: 'Golpe arcano', classificacao: 'Ofensiva', dominio: 1 },
    ]);
    getArts.mockResolvedValue([]);
    getVariantes.mockResolvedValue([]);
    getProgressoTreinamento.mockResolvedValue([]);
    getNucleos.mockResolvedValue([{ id: 'n1', nome: 'Núcleo' }]);
    concluirTreinamentoAptidaoTransacional.mockResolvedValue({ idempotente: true, resultado: null });
    getAptidoesPorUniverso.mockResolvedValue([
      { id: 'apt-1', nome: 'Foco Arcano', descricao: 'Amplifica técnicas', nivelMaximo: 8, progressaoNiveis: [{ nivel: 1, possuiBonus: false }, { nivel: 2, possuiBonus: true, bonus: { descricaoCompleta: 'Vantagem' } }] },
    ]);
    getAptidoesAdquiridas.mockResolvedValue([]);
  });

  it('troca entre modalidades sem remover os cards de atributos', async () => {
    render(<SavingProvider><TreinamentoTab personagem={personagem} onSave={vi.fn()} /></SavingProvider>);

    expect(screen.getAllByRole('button', { name: /^treinar$/i }).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /treinamento de artes/i }));
    expect(await screen.findByText('Soco Celestial')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /treinamento de atributos/i }));
    expect(screen.getAllByRole('button', { name: /^treinar$/i }).length).toBeGreaterThan(0);
  });

  it('carrega Artes e mostra o nível 0 como não aprendida', async () => {
    render(<SavingProvider><TreinamentoTab personagem={personagem} onSave={vi.fn()} /></SavingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /treinamento de artes/i }));

    expect(await screen.findByText('Soco Celestial')).toBeInTheDocument();
    expect(screen.getAllByText('Não aprendida').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: 'Aprender Arte' })).toBeInTheDocument();
  });

  it('exibe recompensa pendente e permite abrir o resgate de uma Arte', async () => {
    getProgressoTreinamento.mockResolvedValue([{
      conteudoId: 'art-1',
      experienciaAtual: 161,
      recompensaPendente: {
        recompensaId: 'art-1:1:origem-1',
        tipo: 'arte_normal',
        arteCatalogoId: 'art-1',
        nucleoId: 'n1',
      },
    }]);

    render(<SavingProvider><TreinamentoTab personagem={personagem} onSave={vi.fn()} /></SavingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /treinamento de artes/i }));

    expect(await screen.findByText('Recompensa pendente')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Resgatar recompensa' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Resgatar recompensa de Soco Celestial' })).toBeInTheDocument();
  });

  it('atualiza Arts e progresso imediatamente após o treinamento', async () => {
    getArts
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ id: 'art-1', arteId: 'art-1', nome: 'Soco Celestial', dominio: 1, ativa: true }]);
    getVariantes.mockResolvedValue([]);
    getProgressoTreinamento
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ conteudoId: 'art-1', experienciaAtual: 36 }]);
    concluirTreinamentoAptidaoTransacional.mockResolvedValue({
      idempotente: false,
      resultado: { modalidade: 'arte', conteudoId: 'art-1', adquiriuAgora: true, dominioAtual: 1, experienciaAtual: 36, tier: 'sucesso' },
    });
    concluirTreinamentoArteTransacional.mockResolvedValue({
      idempotente: false,
      resultado: { modalidade: 'arte', conteudoId: 'art-1', adquiriuAgora: true, dominioAtual: 1, experienciaAtual: 36, tier: 'sucesso' },
    });

    render(<SavingProvider><TreinamentoTab personagem={personagem} onSave={vi.fn()} /></SavingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /treinamento de artes/i }));
    fireEvent.click(await screen.findByRole('button', { name: 'Aprender Arte' }));
    fireEvent.click(await screen.findByRole('button', { name: /iniciar treinamento/i }));

    await waitFor(() => expect(getArts).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(getVariantes).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(getProgressoTreinamento).toHaveBeenCalledTimes(2));
  });

  it('carrega Aptidões e deriva o nível máximo dos níveis cadastrados', async () => {
    getAptidoesAdquiridas.mockResolvedValue([{ id: 'apt-1', nivel: 2 }]);
    render(<SavingProvider><TreinamentoTab personagem={personagem} onSave={vi.fn()} /></SavingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /treinamento de aptidões/i }));

    await waitFor(() => expect(screen.getByText('Foco Arcano')).toBeInTheDocument());
    expect(screen.queryByText('Vantagem')).not.toBeInTheDocument();
    expect(screen.queryByText('Sem categoria')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Ver detalhes de Foco Arcano' }));
    fireEvent.click(await screen.findByText('Benefícios'));
    expect(await screen.findByText('Vantagem')).toBeInTheDocument();
  });

  it('passa o id real ao evoluir uma Aptidão já adquirida', async () => {
    getAptidoesAdquiridas.mockResolvedValue([{ id: 'apt-1', nivel: 1, origemNiveis: { 1: 'pontos' } }]);
    concluirTreinamentoAptidaoTransacional.mockResolvedValue({
      idempotente: false,
      resultado: { modalidade: 'aptidao', adquiriuAgora: false, nivelAnterior: 1, nivelAtual: 2, experienciaConquistada: 50 },
    });

    render(<SavingProvider><TreinamentoTab personagem={personagem} onSave={vi.fn()} /></SavingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /treinamento de aptidões/i }));

    fireEvent.click(await screen.findByRole('button', { name: /aprimorar aptidão/i }));
    fireEvent.click(await screen.findByRole('button', { name: /iniciar treinamento/i }));

    await waitFor(() => expect(concluirTreinamentoAptidaoTransacional).toHaveBeenCalledTimes(1));
    expect(concluirTreinamentoAptidaoTransacional.mock.calls[0][1]).toMatchObject({
      aptidaoCatalogoId: 'apt-1',
      aptidaoIdExistente: 'apt-1',
    });
  });

  it('usa id existente vazio ao aprender uma Aptidão ainda não adquirida', async () => {
    getAptidoesAdquiridas.mockResolvedValue([]);
    concluirTreinamentoAptidaoTransacional.mockResolvedValue({
      idempotente: false,
      resultado: { modalidade: 'aptidao', adquiriuAgora: true, nivelAnterior: 0, nivelAtual: 1, experienciaConquistada: 50 },
    });

    render(<SavingProvider><TreinamentoTab personagem={personagem} onSave={vi.fn()} /></SavingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /treinamento de aptidões/i }));

    fireEvent.click(await screen.findByRole('button', { name: /aprender aptidão/i }));
    fireEvent.click(await screen.findByRole('button', { name: /iniciar treinamento/i }));

    await waitFor(() => expect(concluirTreinamentoAptidaoTransacional).toHaveBeenCalledTimes(1));
    expect(concluirTreinamentoAptidaoTransacional.mock.calls[0][1]).toMatchObject({
      aptidaoCatalogoId: 'apt-1',
      aptidaoIdExistente: '',
    });
    expect(await screen.findByText('Aptidão adicionada à ficha')).toBeInTheDocument();
  });

  it('pesquisa Artes parcialmente sem diferenciar maiúsculas', async () => {
    getArtesPorUniverso.mockResolvedValue([
      { id: 'art-1', nome: 'Soco Celestial', descricao: 'Golpe arcano', classificacao: 'Ofensiva' },
      { id: 'art-2', nome: 'Mão Arcana', descricao: 'Outro golpe', classificacao: 'Ofensiva' },
    ]);
    render(<SavingProvider><TreinamentoTab personagem={personagem} onSave={vi.fn()} /></SavingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /treinamento de artes/i }));

    const pesquisa = await screen.findByRole('textbox', { name: 'Pesquisar Artes' });
    fireEvent.change(pesquisa, { target: { value: '  arcana  ' } });

    expect(await screen.findByText('Mão Arcana')).toBeInTheDocument();
    expect(screen.queryByText('Soco Celestial')).not.toBeInTheDocument();
  });

  it('pesquisa Aptidões por nome parcial e limpa resultados vazios', async () => {
    getAptidoesPorUniverso.mockResolvedValue([
      { id: 'apt-1', nome: 'Foco Arcano', nivelMaximo: 8, progressaoNiveis: [{ nivel: 1 }] },
      { id: 'apt-2', nome: 'Sedução', nivelMaximo: 5, progressaoNiveis: [{ nivel: 1 }] },
    ]);
    render(<SavingProvider><TreinamentoTab personagem={personagem} onSave={vi.fn()} /></SavingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /treinamento de aptidões/i }));

    const pesquisa = await screen.findByRole('textbox', { name: 'Pesquisar Aptidões' });
    fireEvent.change(pesquisa, { target: { value: 'seduc' } });

    expect(await screen.findByText('Sedução')).toBeInTheDocument();
    expect(screen.queryByText('Foco Arcano')).not.toBeInTheDocument();

    fireEvent.change(pesquisa, { target: { value: 'inexistente' } });
    expect(await screen.findByText('Nenhuma Aptidão encontrada.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(await screen.findByText('Foco Arcano')).toBeInTheDocument();
  });

  it('filtra Arts por disponibilidade, aprendizado, aquisição, aprimoramento, máximo, bloqueio e recompensa', async () => {
    getArtesPorUniverso.mockResolvedValue([
      { id: 'art-disponivel', nome: 'Arte Disponível' },
      { id: 'art-aprendendo', nome: 'Arte Aprendendo' },
      { id: 'art-aprendida', nome: 'Arte Aprendida' },
      { id: 'art-aprimorando', nome: 'Arte Aprimorando' },
      { id: 'art-maxima', nome: 'Arte Máxima' },
      { id: 'art-bloqueada', nome: 'Arte Bloqueada', requisitos: [{ tipo: 'atributo', atributo: 'forca', minimo: 50 }] },
      { id: 'art-recompensa', nome: 'Arte com Recompensa' },
      { id: 'art-desativada', nome: 'Arte Desativada', ativa: false },
    ]);
    getArts.mockResolvedValue([
      { id: 'art-aprendida', arteId: 'art-aprendida', dominio: 1, ativa: true },
      { id: 'art-aprimorando', arteId: 'art-aprimorando', dominio: 2, ativa: true },
      { id: 'art-maxima', arteId: 'art-maxima', dominio: 5, ativa: true },
      { id: 'art-desativada', arteId: 'art-desativada', dominio: 1, ativa: false },
    ]);
    getVariantes.mockResolvedValue([]);
    getProgressoTreinamento.mockResolvedValue([
      { conteudoId: 'art-aprendendo', experienciaAtual: 20 },
      { conteudoId: 'art-aprimorando', experienciaAtual: 30 },
      { conteudoId: 'art-recompensa', experienciaAtual: 10, recompensaPendente: { recompensaId: 'r1' } },
    ]);

    render(<SavingProvider><TreinamentoTab personagem={personagem} onSave={vi.fn()} /></SavingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /treinamento de artes/i }));

    fireEvent.click(await screen.findByRole('button', { name: 'Disponíveis' }));
    expect(await screen.findByText('Arte Disponível')).toBeInTheDocument();
    expect(screen.queryByText('Arte Aprendendo')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Em aprendizado' }));
    expect(await screen.findByText('Arte Aprendendo')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Aprendidas' }));
    expect(await screen.findByText('Arte Aprendida')).toBeInTheDocument();
    expect(await screen.findByText('Arte Aprimorando')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Em aprimoramento' }));
    expect(await screen.findByText('Arte Aprimorando')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Nível máximo' }));
    expect(await screen.findByText('Arte Máxima')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Bloqueadas' }));
    expect(await screen.findByText('Arte Bloqueada')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Recompensas pendentes' }));
    expect(await screen.findByText('Arte com Recompensa')).toBeInTheDocument();
  });

  it('reconhece Variações adquiridas e usa a dominância máxima dinâmica da Arte base', async () => {
    getArtesPorUniverso.mockResolvedValue([
      { id: 'art-variante', nome: 'Variação Teste' },
    ]);
    getArts.mockResolvedValue([
      { id: 'base-test', arteId: 'base-test', dominio: 3, ativa: true },
    ]);
    getVariantes.mockResolvedValue([
      { id: 'var-1', arteCatalogoId: 'art-variante', artId: 'base-test', dominio: 2 },
    ]);
    getProgressoTreinamento.mockResolvedValue([]);

    render(<SavingProvider><TreinamentoTab personagem={personagem} onSave={vi.fn()} /></SavingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /treinamento de artes/i }));

    fireEvent.click(await screen.findByRole('button', { name: 'Aprendidas' }));
    expect(await screen.findByText('Variação Teste')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Nível máximo' }));
    expect(await screen.findByText('Variação Teste')).toBeInTheDocument();
  });

  it('filtra Aptidões pelos limites individuais e estados reais', async () => {
    getAptidoesPorUniverso.mockResolvedValue([
      { id: 'apt-disponivel', nome: 'Aptidão Disponível', progressaoNiveis: [{ nivel: 1 }, { nivel: 2 }] },
      { id: 'apt-aprendendo', nome: 'Aptidão Aprendendo', progressaoNiveis: [{ nivel: 1 }] },
      { id: 'apt-aprimorando', nome: 'Aptidão Aprimorando', progressaoNiveis: [{ nivel: 1 }, { nivel: 2 }, { nivel: 3 }] },
      { id: 'apt-maxima', nome: 'Aptidão Máxima', progressaoNiveis: [{ nivel: 1 }, { nivel: 2 }] },
      { id: 'apt-bloqueada', nome: 'Aptidão Bloqueada', requisitos: [{ tipo: 'atributo', atributo: 'forca', minimo: 50 }], progressaoNiveis: [{ nivel: 1 }] },
      { id: 'apt-recompensa', nome: 'Aptidão com Recompensa', progressaoNiveis: [{ nivel: 1 }] },
    ]);
    getAptidoesAdquiridas.mockResolvedValue([
      { id: 'apt-aprimorando', nivel: 1 },
      { id: 'apt-maxima', nivel: 2 },
    ]);
    getProgressoTreinamento.mockResolvedValue([
      { conteudoId: 'apt-aprendendo', experienciaAtual: 20 },
      { conteudoId: 'apt-aprimorando', experienciaAtual: 30 },
      { conteudoId: 'apt-recompensa', experienciaAtual: 10, recompensaPendente: { recompensaId: 'r2' } },
    ]);

    render(<SavingProvider><TreinamentoTab personagem={personagem} onSave={vi.fn()} /></SavingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /treinamento de aptidões/i }));

    fireEvent.click(await screen.findByRole('button', { name: 'Disponíveis' }));
    expect(await screen.findByText('Aptidão Disponível')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Em aprendizado' }));
    expect(await screen.findByText('Aptidão Aprendendo')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Aprendidas' }));
    expect(await screen.findByText('Aptidão Aprimorando')).toBeInTheDocument();
    expect(await screen.findByText('Aptidão Máxima')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Em aprimoramento' }));
    expect(await screen.findByText('Aptidão Aprimorando')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Nível máximo' }));
    expect(await screen.findByText('Aptidão Máxima')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Bloqueadas' }));
    expect(await screen.findByText('Aptidão Bloqueada')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Recompensas pendentes' }));
    expect(await screen.findByText('Aptidão com Recompensa')).toBeInTheDocument();
  });

  it('mostra o excedente persistido da Giro da Morte após evoluir 1 para 2', async () => {
    getArtesPorUniverso.mockResolvedValue([
      { id: 'giro-da-morte', nome: 'Giro da Morte', complexidade: 'Superior' },
    ]);
    getArts.mockResolvedValue([
      { id: 'giro-da-morte', arteId: 'giro-da-morte', dominio: 2, ativa: true },
    ]);
    getVariantes.mockResolvedValue([]);
    getProgressoTreinamento.mockResolvedValue([
      { conteudoId: 'giro-da-morte', modalidade: 'arte', experienciaAtual: 53 },
    ]);

    render(<SavingProvider><TreinamentoTab personagem={personagem} onSave={vi.fn()} /></SavingProvider>);
    fireEvent.click(screen.getByRole('button', { name: /treinamento de artes/i }));

    expect(await screen.findByText('Giro da Morte')).toBeInTheDocument();
    expect(screen.getByText(/53 \/ 1250 EXP/i)).toBeInTheDocument();
  });
});
