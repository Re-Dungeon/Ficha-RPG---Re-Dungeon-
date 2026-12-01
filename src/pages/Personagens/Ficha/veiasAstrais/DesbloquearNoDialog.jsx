import React from 'react';
import PropTypes from 'prop-types';
import Dialog from '@mui/material/Dialog';
import CloseIcon from '@mui/icons-material/Close';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';

import {
  VeiaAvisoInsuficiente,
  VeiaBloquearBotao,
  VeiaDesbloquearBotao,
  VeiaDialogBody,
  VeiaDialogFechar,
  VeiaDialogHeader,
  VeiaDialogTitulo,
  VeiaEstadoBadge,
  VeiaEstadoRow,
  VeiaSecaoLabel,
  VeiaSecaoTexto,
  VeiaStatCell,
  VeiaStatDivisor,
  VeiaStatLabel,
  VeiaStatValor,
  VeiaStatsRow,
  VeiaModalHero,
  VeiaModalImagem,
  VeiaModalIdentidade,
  VeiaModalSubtitulo,
  VeiaModalConteudo,
  VeiaModalSecao,
  VeiaRequisitosLista,
  VeiaRequisitoCard,
  VeiaRequisitoImagem,
  VeiaRequisitoInfo,
  VeiaRequisitoNome,
  VeiaRequisitoEstado,
  VeiaSemRequisitos,
  VeiaAcoes,
  VeiaPcDisponivel,
} from './styles';

const DesbloquearNoDialog = ({
  open,
  no = null,
  cor,
  jaDesbloqueado,
  cadeia,
  custoTotal,
  cadeiaBloqueio,
  custoRecuperado,
  pcDisponivel,
  idsDesbloqueados = [],
  veiasCatalogo = [],
  onClose,
  onDesbloquear,
  onBloquear,
}) => {
  const semSaldo = custoTotal > pcDisponivel;
  const parentIds = no?.parentIds ?? [];
  const porId = new Map(veiasCatalogo.map(veia => [veia.id, veia]));
  const requisitos = parentIds
    .map(id => porId.get(id))
    .filter(Boolean);
  const todosConcluidos = requisitos.length > 0
    ? requisitos.every(requisito => idsDesbloqueados.includes(requisito.id))
    : true;
  const estado = jaDesbloqueado ? 'Desbloqueado' : todosConcluidos ? 'Disponível' : 'Bloqueado';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            width: 'min(820px, 92vw)',
            maxWidth: '820px',
            maxHeight: '92vh',
            margin: { xs: 1, sm: 2 },
            overflow: 'hidden',
            borderRadius: { xs: '14px', sm: '18px' },
            background: 'linear-gradient(145deg, rgba(14, 18, 38, 0.98), rgba(8, 7, 18, 0.99))',
            border: `1px solid ${cor}66`,
            boxShadow: `0 24px 70px rgba(0, 0, 0, 0.62), 0 0 34px ${cor}20`,
          },
        },
      }}
    >
      <VeiaDialogHeader $cor={cor}>
        <VeiaModalHero>
          <VeiaModalImagem $cor={cor}>
            {no?.linkImagem ? <img src={no.linkImagem} alt="" /> : <LockOpenIcon />}
          </VeiaModalImagem>
          <VeiaModalIdentidade>
            <VeiaDialogTitulo $cor={cor}>{no?.nome ?? 'Veia Astral'}</VeiaDialogTitulo>
            <VeiaModalSubtitulo>
              <span>Nível {no?.nivel ?? '-'}</span>
              <VeiaEstadoBadge $cor={jaDesbloqueado ? '#5eead4' : todosConcluidos ? cor : '#caa76a'}>
                {jaDesbloqueado ? <LockOpenIcon /> : todosConcluidos ? <CheckCircleIcon /> : <LockIcon />}
                {estado}
              </VeiaEstadoBadge>
            </VeiaModalSubtitulo>
          </VeiaModalIdentidade>
        </VeiaModalHero>
        <VeiaDialogFechar type="button" aria-label="Fechar" $cor={cor} onClick={onClose}>
          <CloseIcon fontSize="small" />
        </VeiaDialogFechar>
      </VeiaDialogHeader>

      <VeiaDialogBody>
        <VeiaModalConteudo>
          {no?.descricao && (
            <VeiaModalSecao>
              <VeiaSecaoLabel>Descrição</VeiaSecaoLabel>
              <VeiaSecaoTexto>{no.descricao}</VeiaSecaoTexto>
            </VeiaModalSecao>
          )}

          {no?.aprimoramento && (
            <VeiaModalSecao>
              <VeiaSecaoLabel>Aprimoramento</VeiaSecaoLabel>
              <VeiaSecaoTexto>{no.aprimoramento}</VeiaSecaoTexto>
            </VeiaModalSecao>
          )}

          <VeiaStatsRow>
            <VeiaStatCell>
              <VeiaStatLabel>Custo de PC</VeiaStatLabel>
              <VeiaStatValor $cor="var(--color-accent)">
                {jaDesbloqueado ? no?.custo ?? 0 : custoTotal} PC
              </VeiaStatValor>
            </VeiaStatCell>
            <VeiaStatDivisor />
            <VeiaStatCell>
              <VeiaStatLabel>Nível atual</VeiaStatLabel>
              <VeiaStatValor>{no?.nivel ?? '-'}</VeiaStatValor>
            </VeiaStatCell>
          </VeiaStatsRow>

          <VeiaModalSecao>
            <VeiaSecaoLabel>Requisitos para desbloquear</VeiaSecaoLabel>
            {requisitos.length === 0 ? (
              <VeiaSemRequisitos>
                <CheckCircleIcon />
                <span>Não existem requisitos adicionais para esta veia.</span>
              </VeiaSemRequisitos>
            ) : (
              <VeiaRequisitosLista>
                {requisitos.map(requisito => {
                  const concluido = idsDesbloqueados.includes(requisito.id);
                  return (
                    <VeiaRequisitoCard key={requisito.id} $concluido={concluido} $cor={cor}>
                      <VeiaRequisitoImagem $concluido={concluido}>
                        {requisito.linkImagem
                          ? <img src={requisito.linkImagem} alt="" />
                          : concluido ? <CheckCircleIcon /> : <LockIcon />}
                      </VeiaRequisitoImagem>
                      <VeiaRequisitoInfo>
                        <VeiaRequisitoNome>{requisito.nome ?? 'Veia Astral'}</VeiaRequisitoNome>
                        <VeiaRequisitoEstado $concluido={concluido}>
                          {concluido ? <CheckCircleIcon /> : <HourglassTopIcon />}
                          {concluido ? 'Concluído' : 'Pendente'}
                        </VeiaRequisitoEstado>
                      </VeiaRequisitoInfo>
                    </VeiaRequisitoCard>
                  );
                })}
              </VeiaRequisitosLista>
            )}
          </VeiaModalSecao>

          {!jaDesbloqueado && cadeia.length > 1 && (
            <VeiaSecaoTexto style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Inclui {cadeia.length - 1} veia(s) bloqueada(s) no caminho até esta evolução.
            </VeiaSecaoTexto>
          )}

          {jaDesbloqueado && cadeiaBloqueio.length > 1 && (
            <VeiaSecaoTexto style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Bloquear esta veia também bloqueia {cadeiaBloqueio.length - 1} veia(s) dependente(s), devolvendo{' '}
              {custoRecuperado} PC no total.
            </VeiaSecaoTexto>
          )}
        </VeiaModalConteudo>

        <VeiaAcoes>
          <VeiaEstadoRow>
            <span>PC disponível</span>
            <VeiaPcDisponivel>{pcDisponivel} PC</VeiaPcDisponivel>
          </VeiaEstadoRow>

          {jaDesbloqueado ? (
            <VeiaBloquearBotao type="button" onClick={onBloquear}>
              <LockIcon />
              Bloquear Veia
            </VeiaBloquearBotao>
          ) : (
            <>
              <VeiaDesbloquearBotao type="button" disabled={semSaldo} onClick={onDesbloquear}>
                <LockOpenIcon />
                {todosConcluidos ? 'Desbloquear Veia' : 'Desbloquear caminho completo'}
              </VeiaDesbloquearBotao>
              {semSaldo && (
                <VeiaAvisoInsuficiente>PC insuficiente — disponível: {pcDisponivel} PC</VeiaAvisoInsuficiente>
              )}
            </>
          )}
        </VeiaAcoes>
      </VeiaDialogBody>
    </Dialog>
  );
};

DesbloquearNoDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  no: PropTypes.object,
  cor: PropTypes.string.isRequired,
  jaDesbloqueado: PropTypes.bool.isRequired,
  cadeia: PropTypes.array.isRequired,
  custoTotal: PropTypes.number.isRequired,
  cadeiaBloqueio: PropTypes.array.isRequired,
  custoRecuperado: PropTypes.number.isRequired,
  pcDisponivel: PropTypes.number.isRequired,
  idsDesbloqueados: PropTypes.array,
  veiasCatalogo: PropTypes.array,
  onClose: PropTypes.func.isRequired,
  onDesbloquear: PropTypes.func.isRequired,
  onBloquear: PropTypes.func.isRequired,
};

export default DesbloquearNoDialog;
