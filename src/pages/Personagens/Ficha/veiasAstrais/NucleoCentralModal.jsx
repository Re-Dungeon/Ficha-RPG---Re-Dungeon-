import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';

import { getNome } from 'common/utils/resolveNome';

import { corDivindade } from './constants';
import {
  NucleoDialogContagem,
  NucleoDialogRodape,
  NucleoDialogSubtitulo,
  NucleoDialogTitulo,
  NucleoGrupoAccordion,
  NucleoGrupoContagem,
  NucleoGrupoDetails,
  NucleoGrupoNome,
  NucleoGrupoSummary,
  NucleoVeiaAccordion,
  NucleoVeiaCheck,
  NucleoVeiaDetails,
  NucleoVeiaIcone,
  NucleoVeiaNivel,
  NucleoVeiaNome,
  NucleoVeiaTexto,
  NucleoVeiaSummary,
  NucleoVeiasConteudo,
  NucleoVazio,
} from './styles';
import { DialogFecharButton, DialogHeaderRow, DialogHeaderTitle } from '../styles';

const nivelDaVeia = veia => {
  const nivel = Number(veia.nivel);
  return Number.isFinite(nivel) ? nivel : 0;
};

const ordenarVeias = veias => [...veias].sort((a, b) => {
  const porNivel = nivelDaVeia(a) - nivelDaVeia(b);
  if (porNivel !== 0) return porNivel;

  return String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR', {
    sensitivity: 'base',
  });
});

// Resumo somente-leitura de todos os aprimoramentos ativos, agrupados por
// divindade — versão web do "clicar no cristal central" descrito em
// FUNCIONALIDADES.md §20.
const NucleoCentralModal = ({ open, grupos, idsDesbloqueados, onClose }) => {
  const [categoriasExpandidas, setCategoriasExpandidas] = useState({});
  const [veiasExpandidas, setVeiasExpandidas] = useState({});

  const gruposComDesbloqueadas = useMemo(
    () =>
      grupos
        .map(grupo => ({
          ...grupo,
          veiasDesbloqueadas: ordenarVeias(
            grupo.veias.filter(no => idsDesbloqueados.includes(no.id)),
          ),
        }))
        .filter(grupo => grupo.veiasDesbloqueadas.length > 0),
    [grupos, idsDesbloqueados],
  );

  const total = gruposComDesbloqueadas.reduce((soma, grupo) => soma + grupo.veiasDesbloqueadas.length, 0);

  const alternarCategoria = (divindadeId) => (_event, expanded) => {
    setCategoriasExpandidas(valoresAtuais => ({
      ...valoresAtuais,
      [divindadeId]: expanded,
    }));
  };

  const alternarVeia = (veiaId) => (_event, expanded) => {
    setVeiasExpandidas(valoresAtuais => ({
      ...valoresAtuais,
      [veiaId]: expanded,
    }));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            height: 'min(82vh, 760px)',
            maxHeight: '82vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          },
        },
      }}
    >
      <DialogHeaderRow>
        <DialogHeaderTitle style={{ flex: 1 }}>✨ Núcleo Central</DialogHeaderTitle>
        <DialogFecharButton type="button" aria-label="Fechar" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </DialogFecharButton>
      </DialogHeaderRow>

      <DialogContent sx={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <NucleoDialogSubtitulo>
          <NucleoDialogTitulo>Aprimoramentos Astrais</NucleoDialogTitulo>
          <NucleoDialogContagem>{total} aprimoramento(s) ativo(s)</NucleoDialogContagem>
        </NucleoDialogSubtitulo>

        {gruposComDesbloqueadas.length === 0 ? (
          <NucleoVazio>Nenhuma veia astral desbloqueada ainda.</NucleoVazio>
        ) : (
          <NucleoVeiasConteudo>
            {gruposComDesbloqueadas.map(grupo => {
              const cor = corDivindade(grupo.divindade);
              const expandida = Boolean(categoriasExpandidas[grupo.divindadeId]);

              return (
                <NucleoGrupoAccordion
                  key={grupo.divindadeId}
                  $cor={cor}
                  expanded={expandida}
                  onChange={alternarCategoria(grupo.divindadeId)}
                  disableGutters
                  square
                  elevation={0}
                >
                  <NucleoGrupoSummary
                    $cor={cor}
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls={`nucleo-categoria-${grupo.divindadeId}`}
                    id={`nucleo-categoria-header-${grupo.divindadeId}`}
                  >
                    <NucleoGrupoNome $cor={cor}>{getNome(grupo.divindade) || 'Divindade'}</NucleoGrupoNome>
                    <NucleoGrupoContagem $cor={cor}>
                      {grupo.veiasDesbloqueadas.length} ativo(s)
                    </NucleoGrupoContagem>
                  </NucleoGrupoSummary>

                  <NucleoGrupoDetails
                    id={`nucleo-categoria-${grupo.divindadeId}`}
                    $comRolagem={grupo.veiasDesbloqueadas.length > 4}
                  >
                    {grupo.veiasDesbloqueadas.map(no => {
                      const veiaExpandida = Boolean(veiasExpandidas[no.id]);
                      return (
                        <NucleoVeiaAccordion
                          key={no.id}
                          expanded={veiaExpandida}
                          onChange={alternarVeia(no.id)}
                          disableGutters
                          square
                          elevation={0}
                        >
                          <NucleoVeiaSummary
                            $cor={cor}
                            expandIcon={<ExpandMoreIcon />}
                            aria-controls={`nucleo-veia-${no.id}`}
                            id={`nucleo-veia-header-${no.id}`}
                          >
                            <NucleoVeiaCheck $cor={cor}>
                              <CheckCircleIcon fontSize="inherit" />
                            </NucleoVeiaCheck>
                            <NucleoVeiaIcone $cor={cor}>
                              {no.linkImagem ? <img src={no.linkImagem} alt="" /> : <AutoAwesomeIcon fontSize="inherit" />}
                            </NucleoVeiaIcone>
                            <NucleoVeiaTexto>
                              <NucleoVeiaNome $cor={cor}>{no.nome}</NucleoVeiaNome>
                              <NucleoVeiaNivel>(Nível {no.nivel ?? '-'})</NucleoVeiaNivel>
                            </NucleoVeiaTexto>
                          </NucleoVeiaSummary>

                          <NucleoVeiaDetails id={`nucleo-veia-${no.id}`}>
                            {no.descricao && <div><strong>Descrição:</strong> {no.descricao}</div>}
                            {no.aprimoramento && <div><strong>Efeitos:</strong> {no.aprimoramento}</div>}
                          </NucleoVeiaDetails>
                        </NucleoVeiaAccordion>
                      );
                    })}
                  </NucleoGrupoDetails>
                </NucleoGrupoAccordion>
              );
            })}
          </NucleoVeiasConteudo>
        )}
      </DialogContent>

      {gruposComDesbloqueadas.length > 0 && (
        <NucleoDialogRodape>
          Total: <strong>{total}</strong> aprimoramento(s) ativo(s)
        </NucleoDialogRodape>
      )}
    </Dialog>
  );
};

NucleoCentralModal.propTypes = {
  open: PropTypes.bool.isRequired,
  grupos: PropTypes.array.isRequired,
  idsDesbloqueados: PropTypes.array.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default NucleoCentralModal;
