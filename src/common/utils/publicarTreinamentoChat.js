import { campanhaDeRolagem } from 'common/utils/campanhaDeRolagem';
import { criarMensagemTreinamento } from 'common/utils/treinamentoChat';
import { publicarResultadoTreinamentoNoChat } from 'service/storage';

export const publicarTreinamentoConcluido = async ({
  personagem,
  campanhaPreferida = null,
  currentUser,
  sessaoId,
  modalidade,
  nomeObjetivo,
  imagemConteudo = null,
  tipoTreinamento = null,
  duracao = null,
  resultado = {},
} = {}) => {
  if (!personagem?.id || !sessaoId) {
    return { publicada: false, motivo: 'parametros-invalidos' };
  }

  const campanhaId = campanhaDeRolagem(personagem, campanhaPreferida);
  if (!campanhaId) {
    return { publicada: false, motivo: 'sem-campanha' };
  }

  const mensagem = criarMensagemTreinamento({
    personagemId: personagem.id,
    autorId: currentUser?.uid ?? null,
    autorNome: personagem.nome ?? 'Jogador',
    autorAvatar: personagem.linkImagem ?? null,
    sessaoId,
    modalidade,
    nomeObjetivo,
    imagemConteudo,
    tipoTreinamento,
    duracao,
    resultado,
  });

  return publicarResultadoTreinamentoNoChat(personagem.id, campanhaId, sessaoId, mensagem);
};

export default publicarTreinamentoConcluido;
