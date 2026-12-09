import React, { useEffect, useMemo, useState, useRef } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import RemoveIcon from '@mui/icons-material/Remove';

import { getCorposEspeciaisPorUniverso } from 'service/storage';
import { getNome } from 'common/utils/resolveNome';
import { useSaving } from 'context/SavingContext';
import { MOBILE } from 'common/styles/breakpoints';

import { StatusValueRow } from '../styles';

const CatalogoCabecalho = styled.div`
  position: sticky;
  top: -28px;
  z-index: 5;
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
  padding: 10px 0 12px;
  margin: -10px 0 12px;
  background: linear-gradient(180deg, rgba(33, 27, 55, 0.98) 78%, rgba(33, 27, 55, 0));
  backdrop-filter: blur(10px);

  ${MOBILE} {
    top: -28px;
    gap: 10px;
  }
`;

const CorpoEquipadoCard = styled.div`
  position: relative;
  width: 100%;
  min-width: 0;
  min-height: 88px;
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr) auto;
  align-items: center;
  gap: 14px;
  padding: 8px 14px 8px 8px;
  border: 1px solid rgba(232, 203, 133, 0.22);
  border-radius: 14px;
  background: linear-gradient(90deg, rgba(91, 124, 250, 0.08), rgba(232, 203, 133, 0.055) 58%, rgba(91, 124, 250, 0.04));

  ${MOBILE} {
    grid-template-columns: 68px minmax(0, 1fr);
    align-items: start;
    padding: 8px 10px 32px 8px;
  }
`;

const CorpoEquipadoImagem = styled.img`
  width: 76px;
  height: 72px;
  border-radius: 9px;
  object-fit: cover;
  border: 1px solid rgba(255, 255, 255, 0.10);

  ${MOBILE} {
    width: 68px;
    height: 68px;
  }
`;

const CorpoEquipadoPlaceholder = styled.div`
  width: 76px;
  height: 72px;
  border-radius: 9px;
  border: 1px dashed rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.04);

  ${MOBILE} {
    width: 68px;
    height: 68px;
  }
`;

const CorpoEquipadoInfo = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
`;

const CorpoEquipadoLabel = styled.div`
  color: var(--text-muted);
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
`;

const CorpoEquipadoNome = styled.div`
  color: var(--color-primary);
  font-size: 1rem;
  font-weight: 900;
  line-height: 1.25;
  overflow-wrap: anywhere;
`;

const CorpoEquipadoCategoria = styled.div`
  color: var(--text-secondary);
  font-size: 0.76rem;
`;

const EquipadoBadge = styled.span`
  flex: 0 0 auto;
  align-self: center;
  padding: 5px 8px;
  border: 1px solid rgba(232, 203, 133, 0.25);
  border-radius: 999px;
  color: var(--color-primary);
  background: rgba(232, 203, 133, 0.07);
  font-size: 0.62rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;

  ${MOBILE} {
    position: absolute;
    right: 10px;
    bottom: 8px;
  }
`;

const FerramentasCatalogo = styled.div`
  min-width: 0;
  display: grid;
  gap: 9px;
`;

const BarraFerramentas = styled.div`
  display: grid;
  grid-template-columns: minmax(220px, 1fr) 170px;
  align-items: center;
  gap: 10px;

  ${MOBILE} {
    grid-template-columns: 1fr;
  }
`;

const CorpoEspecialCard = styled.div`
  min-width: 0;
  height: 390px;
  display: grid;
  grid-template-rows: 38px minmax(0, 1fr) 46px;
  gap: 10px;
  padding: 14px;
  border-radius: 14px;
  background: linear-gradient(180deg, rgba(57, 39, 86, 0.34), rgba(18, 16, 32, 0.92));
  border: 1px solid rgba(232, 203, 133, 0.12);
  transition: transform 180ms ease, border-color 180ms ease, background 180ms ease;
  position: relative;
  overflow: hidden;

  &:hover {
    transform: translateY(-2px);
    border-color: rgba(232, 203, 133, 0.30);
  }

  &[data-equipped='true'] {
    border-color: rgba(232, 203, 133, 0.38);
  }

  &[data-selected='true'] {
    border-color: var(--color-primary);
    background: linear-gradient(180deg, rgba(71, 48, 104, 0.46), rgba(18, 16, 32, 0.96));
  }
`;

const CorpoEspecialCardMidia = styled.div`
  min-height: 0;
  height: 100%;
  position: relative;
  overflow: hidden;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
`;

const CorpoEspecialCardTopo = styled.div`
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
`;

const CorpoEspecialCardName = styled.div`
  min-width: 0;
  max-width: 100%;
  padding: 0 62px;
  overflow: hidden;
  font-size: 0.88rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-primary);
  line-height: 1.15;
  text-align: center;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

const IndicadorEquipado = styled.span`
  position: absolute;
  right: 0;
  top: 2px;
  padding: 4px 7px;
  border-radius: 999px;
  border: 1px solid rgba(232, 203, 133, 0.30);
  color: var(--color-primary);
  background: rgba(232, 203, 133, 0.08);
  font-size: 0.58rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.06em;
`;

const CorpoEspecialCardImage = styled.img`
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: center top;
  background: rgba(255, 255, 255, 0.04);
`;

const CorpoEspecialCardPlaceholder = styled.div`
  width: 100%;
  height: 100%;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.82rem;
  text-align: center;
  border: 1px dashed rgba(255, 255, 255, 0.16);
`;

const CorpoEspecialCardDescricao = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 110px;
  max-height: calc(7 * 1.6em);
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  margin: 0;
  padding: 28px 12px 10px;
  background: linear-gradient(180deg, transparent 0%, rgba(8, 7, 18, 0.72) 28%, rgba(8, 7, 18, 0.96) 100%);
  font-size: 0.78rem;
  line-height: 1.55;
  color: rgba(245, 244, 250, 0.96);
  white-space: pre-wrap;
  word-break: break-word;
  scrollbar-width: thin;
  scrollbar-color: rgba(232, 203, 133, 0.38) transparent;

  &::-webkit-scrollbar { width: 5px; }
  &::-webkit-scrollbar-track { background: transparent; }
  &::-webkit-scrollbar-thumb {
    background: rgba(232, 203, 133, 0.38);
    border-radius: 999px;
  }

  ${MOBILE} {
    flex: 0 1 auto;
    max-height: min(240px, 35vh);
  }
`;

const CorpoEspecialCardActions = styled.div`
  height: 46px;
  align-self: end;
`;

const CorpoEspecialGridWrapper = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  width: 100%;

  ${MOBILE} {
    grid-template-columns: 1fr;
  }
`;

const getBonusTexto = bonus => {
  if (bonus == null) {
    return '';
  }
  if (typeof bonus === 'string') {
    return bonus;
  }
  if (typeof bonus === 'object') {
    return (
      bonus.descricao ??
      bonus.descricaoCompleta ??
      bonus.nome ??
      bonus.titulo ??
      bonus.texto ??
      bonus.label ??
      bonus.title ??
      JSON.stringify(bonus)
    );
  }
  return String(bonus);
};

const bonusLinhaEhDesvantagem = bonus => {
  const tipo = bonus?.tipo ?? bonus?.type ?? bonus?.categoria ?? bonus?.category;
  if (typeof tipo === 'string') {
    const tipoLower = tipo.toLowerCase();
    if (tipoLower.includes('desvant')) {
      return true;
    }
    if (tipoLower.includes('vantag')) {
      return false;
    }
    if (tipoLower.includes('disadv')) {
      return true;
    }
    if (tipoLower.includes('advant')) {
      return false;
    }
  }

  const texto = getBonusTexto(bonus).toLowerCase().trim();
  return texto.startsWith('desvantagem');
};

const extrairBonusLinhas = bonusData => {
  if (Array.isArray(bonusData)) {
    return bonusData;
  }
  if (bonusData && typeof bonusData === 'object') {
    const vantagens = bonusData.vantagens ?? bonusData.advantages;
    const desvantagens = bonusData.desvantagens ?? bonusData.disadvantages;
    if (Array.isArray(vantagens) || Array.isArray(desvantagens)) {
      return [ ...(Array.isArray(vantagens) ? vantagens : []), ...(Array.isArray(desvantagens) ? desvantagens : []) ];
    }
  }
  return [];
};

const normalizarTexto = texto => String(texto ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim();

const ehLinhagemSanguinea = item => {
  const camposClassificacao = [
    item.tipo,
    item.categoria,
    item.tipoCorpo,
    item.categoriaCorpo,
    item.classificacao,
    item.tipoCorpoEspecial,
  ];

  const textoClassificacao = camposClassificacao
    .filter(valor => typeof valor === 'string')
    .map(normalizarTexto)
    .join(' ');

  if (textoClassificacao.includes('linhagem') || textoClassificacao.includes('sanguinea')) {
    return true;
  }

  const nome = normalizarTexto(getNome(item));
  return nome.includes('linhagem') || nome.includes('sanguinea') || nome.includes('bloodline');
};

const CorpoEspecialGrid = ({ personagem, onSave, catalogoInicial = null }) => {
  const [catalogo, setCatalogo] = useState(catalogoInicial ?? []);
  const [mostrarCatalogo, setMostrarCatalogo] = useState(false);
  const [pesquisa, setPesquisa] = useState('');
  const [ordenacao, setOrdenacao] = useState('padrao');
  const [selecionadoId, setSelecionadoId] = useState(personagem.corpoEspecial || '');
  const descricaoEquipadoRef = useRef(null);
  const { executar } = useSaving();

  useEffect(() => {
    setSelecionadoId(personagem.corpoEspecial || '');
  }, [personagem.corpoEspecial]);

  useEffect(() => {
    if (descricaoEquipadoRef.current) {
      descricaoEquipadoRef.current.scrollTop = 0;
    }
  }, [personagem.corpoEspecial]);

  useEffect(() => {
    if (Array.isArray(catalogoInicial)) {
      setCatalogo(catalogoInicial);
      return undefined;
    }
    if (!personagem.universo) {
      setCatalogo([]);
      return undefined;
    }
    let isMounted = true;
    getCorposEspeciaisPorUniverso(personagem.universo)
      .then(itens => {
        if (isMounted) {
          setCatalogo(itens);
        }
      })
      .catch(erro => {
        // eslint-disable-next-line no-console
        console.error('Falha ao carregar corpos especiais:', erro);
      });
    return () => {
      isMounted = false;
    };
  }, [catalogoInicial, personagem.universo]);

  const corpoEspecialAtual = useMemo(
    () => catalogo.find(item => item.id === personagem.corpoEspecial) ?? null,
    [catalogo, personagem.corpoEspecial],
  );

  const itensFiltrados = useMemo(() => {
    const termo = normalizarTexto(pesquisa);
    const filtrados = catalogo.filter(item => {
      const nome = normalizarTexto(getNome(item));
      return !termo || nome.includes(termo);
    });

    if (ordenacao === 'padrao') {
      return filtrados;
    }

    return [...filtrados].sort((itemA, itemB) => {
      const nomeA = normalizarTexto(getNome(itemA));
      const nomeB = normalizarTexto(getNome(itemB));
      const comparacao = nomeA.localeCompare(nomeB, 'pt-BR', { sensitivity: 'base' });
      return ordenacao === 'az' ? comparacao : -comparacao;
    });
  }, [catalogo, ordenacao, pesquisa]);

  const handleEscolher = async itemId => {
    setSelecionadoId(itemId);
    try {
      await executar(() => onSave({ corpoEspecial: itemId }));
      setMostrarCatalogo(false);
    } catch {
      setSelecionadoId(personagem.corpoEspecial || '');
    }
  };

  const obterNomeBeneficio = (linha, desvantagem = false) => {
    if (linha && typeof linha === 'object') {
      const nome = linha.nome ?? linha.titulo ?? linha.name ?? linha.label;
      if (nome) {
        return String(nome);
      }
    }
    return desvantagem ? 'Desvantagem' : 'Vantagem';
  };

  if (!personagem.universo) {
    return (
      <StatusValueRow style={{ display: 'block', marginTop: 16 }}>
        Selecione um Universo na aba Perfil primeiro.
      </StatusValueRow>
    );
  }

  if (corpoEspecialAtual && !mostrarCatalogo) {
    const bonusLinhas = extrairBonusLinhas(corpoEspecialAtual.bonus);
    const vantagens = bonusLinhas.filter(linha => !bonusLinhaEhDesvantagem(linha));
    const desvantagens = bonusLinhas.filter(linha => bonusLinhaEhDesvantagem(linha));

    return (
      <div style={{ marginTop: 16 }}>
        <CorpoEquipadoDetalhe>
          <CorpoEquipadoIlustracao>
            {corpoEspecialAtual.linkImagem ? (
              <CorpoEquipadoIlustracaoImagem
                src={corpoEspecialAtual.linkImagem}
                alt={getNome(corpoEspecialAtual)}
              />
            ) : (
              <CorpoEquipadoPlaceholder />
            )}
          </CorpoEquipadoIlustracao>

          <CorpoEquipadoConteudo>
            <CorpoEquipadoTitulo>{getNome(corpoEspecialAtual)}</CorpoEquipadoTitulo>
            <CorpoEquipadoMeta>
              <CorpoEquipadoCategoria>
                {ehLinhagemSanguinea(corpoEspecialAtual)
                  ? 'Linhagem Sanguínea'
                  : 'Corpo Especial'}
              </CorpoEquipadoCategoria>
              <EquipadoBadge>Equipado</EquipadoBadge>
            </CorpoEquipadoMeta>

            <CorpoEquipadoDescricao ref={descricaoEquipadoRef}>
              {corpoEspecialAtual.descricao || 'Sem descrição cadastrada.'}
            </CorpoEquipadoDescricao>

            <Button
              variant="outlined"
              onClick={() => setMostrarCatalogo(true)}
              sx={{
                mt: 'auto',
                borderColor: 'rgba(232, 203, 133, 0.38)',
                color: 'var(--color-primary)',
                borderRadius: '10px',
                textTransform: 'none',
                fontWeight: 800,
              }}
            >
              Trocar Corpo Especial
            </Button>
          </CorpoEquipadoConteudo>
        </CorpoEquipadoDetalhe>

        <BeneficiosSecao>
          <BeneficiosTitulo>Vantagens</BeneficiosTitulo>
          {vantagens.length > 0 ? (
            <BeneficiosGrid>
              {vantagens.map((linha, index) => (
                <BeneficioCard key={`vantagem-${index}`}>
                  <BeneficioIcone>
                    <CheckIcon fontSize="small" />
                  </BeneficioIcone>
                  <BeneficioConteudo>
                    <BeneficioNome>{obterNomeBeneficio(linha)}</BeneficioNome>
                    <BeneficioDescricao>{getBonusTexto(linha)}</BeneficioDescricao>
                  </BeneficioConteudo>
                </BeneficioCard>
              ))}
            </BeneficiosGrid>
          ) : (
            <BeneficioAusente>Nenhuma vantagem cadastrada.</BeneficioAusente>
          )}
        </BeneficiosSecao>

        <BeneficiosSecao>
          <BeneficiosTitulo $desvantagem>Desvantagens</BeneficiosTitulo>
          {desvantagens.length > 0 ? (
            <BeneficiosGrid>
              {desvantagens.map((linha, index) => (
                <BeneficioCard key={`desvantagem-${index}`} $desvantagem>
                  <BeneficioIcone $desvantagem>
                    <RemoveIcon fontSize="small" />
                  </BeneficioIcone>
                  <BeneficioConteudo>
                    <BeneficioNome $desvantagem>{obterNomeBeneficio(linha, true)}</BeneficioNome>
                    <BeneficioDescricao>{getBonusTexto(linha)}</BeneficioDescricao>
                  </BeneficioConteudo>
                </BeneficioCard>
              ))}
            </BeneficiosGrid>
          ) : (
            <BeneficioAusente>Sem desvantagens cadastradas.</BeneficioAusente>
          )}
        </BeneficiosSecao>
      </div>
    );
  }

  return (
    <div style={{ marginTop: 16 }}>
      <CatalogoCabecalho>
        <CorpoEquipadoCard>
          {corpoEspecialAtual?.linkImagem ? (
            <CorpoEquipadoImagem src={corpoEspecialAtual.linkImagem} alt="" />
          ) : (
            <CorpoEquipadoPlaceholder />
          )}
          <CorpoEquipadoInfo>
            <CorpoEquipadoLabel>Corpo equipado</CorpoEquipadoLabel>
            <CorpoEquipadoNome>
              {corpoEspecialAtual ? getNome(corpoEspecialAtual) : 'Nenhum equipado'}
            </CorpoEquipadoNome>
            {corpoEspecialAtual && (
              <CorpoEquipadoCategoria>
                {ehLinhagemSanguinea(corpoEspecialAtual)
                  ? 'Linhagem Sanguínea'
                  : 'Corpo Especial'}
              </CorpoEquipadoCategoria>
            )}
          </CorpoEquipadoInfo>
          {corpoEspecialAtual && <EquipadoBadge>Equipado</EquipadoBadge>}
        </CorpoEquipadoCard>

        <FerramentasCatalogo>
          <BarraFerramentas>
            <TextField
              fullWidth
              size="small"
              label="Pesquisar por nome"
              value={pesquisa}
              onChange={event => setPesquisa(event.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: pesquisa ? (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="Limpar pesquisa"
                        size="small"
                        onClick={() => setPesquisa('')}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                },
              }}
              sx={{
                '& .MuiOutlinedInput-root': { height: 44, borderRadius: '10px' },
                '& .MuiInputLabel-root': { top: '-3px' },
              }}
            />

            <FormControl size="small" fullWidth>
              <InputLabel id="ordenacao-corpo-label">Ordenação</InputLabel>
              <Select
                labelId="ordenacao-corpo-label"
                value={ordenacao}
                label="Ordenação"
                onChange={event => setOrdenacao(event.target.value)}
                sx={{ height: 44, borderRadius: '10px' }}
              >
                <MenuItem value="padrao">Padrão</MenuItem>
                <MenuItem value="az">A–Z</MenuItem>
                <MenuItem value="za">Z–A</MenuItem>
              </Select>
            </FormControl>
          </BarraFerramentas>
        </FerramentasCatalogo>
      </CatalogoCabecalho>

      {catalogo.length === 0 && (
        <StatusValueRow style={{ display: 'block' }}>
          Nenhum corpo especial cadastrado para este universo ainda.
        </StatusValueRow>
      )}

      {catalogo.length > 0 && itensFiltrados.length === 0 && (
        <StatusValueRow style={{ display: 'block' }}>
          Nenhum corpo especial encontrado para esta pesquisa.
        </StatusValueRow>
      )}

      <CorpoEspecialGridWrapper>
        {itensFiltrados.map(item => {
          const equipado = item.id === personagem.corpoEspecial;
          const selecionado = item.id === selecionadoId;
          return (
            <CorpoEspecialCard
              key={item.id}
              data-equipped={equipado}
              data-selected={selecionado}
            >
              <CorpoEspecialCardTopo>
                <CorpoEspecialCardName>{getNome(item)}</CorpoEspecialCardName>
                {equipado && <IndicadorEquipado>Equipado</IndicadorEquipado>}
              </CorpoEspecialCardTopo>

              <CorpoEspecialCardMidia>
                {item.linkImagem ? (
                  <CorpoEspecialCardImage src={item.linkImagem} alt={getNome(item)} />
                ) : (
                  <CorpoEspecialCardPlaceholder>Sem imagem disponível</CorpoEspecialCardPlaceholder>
                )}

                <CorpoEspecialCardDescricao>
                  {item.descricao || 'Sem descrição cadastrada.'}
                </CorpoEspecialCardDescricao>
              </CorpoEspecialCardMidia>

              <CorpoEspecialCardActions>
                <Button
                  size="small"
                  fullWidth
                  disabled={equipado}
                  onClick={() => handleEscolher(item.id)}
                  sx={{
                    border: '1px solid rgba(232, 203, 133, 0.34)',
                    color: selecionado ? 'var(--color-primary)' : 'var(--text-primary)',
                    background: selecionado
                      ? 'rgba(232, 203, 133, 0.10)'
                      : 'rgba(91, 124, 250, 0.08)',
                    height: 46,
                    borderRadius: 10,
                    textTransform: 'uppercase',
                    fontWeight: 800,
                    '&:hover': {
                      background: 'rgba(232, 203, 133, 0.12)',
                      borderColor: 'rgba(232, 203, 133, 0.58)',
                    },
                    '&.Mui-disabled': {
                      color: 'var(--color-primary)',
                      borderColor: 'rgba(232, 203, 133, 0.24)',
                      background: 'rgba(232, 203, 133, 0.06)',
                    },
                  }}
                >
                  {equipado ? 'Equipado' : selecionado ? 'Selecionado' : 'Escolher'}
                </Button>
              </CorpoEspecialCardActions>
            </CorpoEspecialCard>
          );
        })}
      </CorpoEspecialGridWrapper>
    </div>
  );
};

CorpoEspecialGrid.propTypes = {
  personagem: PropTypes.object.isRequired,
  onSave: PropTypes.func.isRequired,
  catalogoInicial: PropTypes.array,
};

export default CorpoEspecialGrid;

const CorpoEquipadoDetalhe = styled.div`
  height: 456px;
  min-height: 456px;
  max-height: 456px;
  display: grid;
  grid-template-columns: minmax(220px, 280px) minmax(0, 1fr);
  gap: 20px;
  padding: 18px;
  overflow: hidden;
  border: 1px solid rgba(232, 203, 133, 0.16);
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(91, 124, 250, 0.08), rgba(57, 39, 86, 0.22) 58%, rgba(18, 16, 32, 0.96));

  ${MOBILE} {
    height: 620px;
    min-height: 620px;
    max-height: 620px;
    grid-template-columns: 1fr;
    grid-template-rows: 420px minmax(0, 1fr);
  }
`;

const CorpoEquipadoIlustracao = styled.div`
  width: 100%;
  aspect-ratio: 2 / 3;
  max-width: 280px;
  overflow: hidden;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  background: rgba(8, 7, 18, 0.52);

  ${MOBILE} {
    width: min(280px, 100%);
    justify-self: center;
  }
`;

const CorpoEquipadoIlustracaoImagem = styled.img`
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: center top;
`;

const CorpoEquipadoConteudo = styled.div`
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;

  ${MOBILE} {
    height: auto;
  }
`;

const CorpoEquipadoTitulo = styled.h2`
  margin: 0;
  color: var(--color-primary);
  font-size: clamp(1.25rem, 2vw, 1.55rem);
  line-height: 1.2;
`;

const CorpoEquipadoMeta = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
`;

const CorpoEquipadoDescricao = styled.div`
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding-right: 8px;
  color: var(--text-secondary);
  font-size: 0.88rem;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  scrollbar-width: thin;
  scrollbar-color: rgba(232, 203, 133, 0.38) transparent;

  &::-webkit-scrollbar {
    width: 5px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(232, 203, 133, 0.38);
    border-radius: 999px;
  }

  ${MOBILE} {
    flex: 0 1 auto;
    max-height: min(240px, 35vh);
  }
`;

const BeneficiosSecao = styled.section`
  margin-top: 20px;
`;

const BeneficiosTitulo = styled.h3`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 10px;
  color: var(--text-primary);
  font-size: 0.95rem;

  &::before {
    content: '';
    width: 3px;
    height: 16px;
    border-radius: 2px;
    background: ${({ $desvantagem }) => ($desvantagem ? '#cf7777' : 'var(--color-primary)')};
  }
`;

const BeneficiosGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;

  ${MOBILE} {
    grid-template-columns: 1fr;
  }
`;

const BeneficioCard = styled.div`
  min-height: 116px;
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr);
  gap: 10px;
  align-items: start;
  padding: 12px;
  border: 1px solid ${({ $desvantagem }) => ($desvantagem ? 'rgba(207, 119, 119, 0.22)' : 'rgba(232, 203, 133, 0.16)')};
  border-radius: 10px;
  background: ${({ $desvantagem }) => ($desvantagem
    ? 'linear-gradient(135deg, rgba(207, 119, 119, 0.07), rgba(18, 16, 32, 0.92))'
    : 'linear-gradient(135deg, rgba(91, 124, 250, 0.055), rgba(18, 16, 32, 0.92))')};
`;

const BeneficioIcone = styled.div`
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: ${({ $desvantagem }) => ($desvantagem ? '#d98a8a' : 'var(--color-primary)')};
  background: ${({ $desvantagem }) => ($desvantagem ? 'rgba(207, 119, 119, 0.09)' : 'rgba(232, 203, 133, 0.08)')};
  border: 1px solid ${({ $desvantagem }) => ($desvantagem ? 'rgba(207, 119, 119, 0.18)' : 'rgba(232, 203, 133, 0.18)')};
`;

const BeneficioConteudo = styled.div`
  min-width: 0;
`;

const BeneficioNome = styled.div`
  margin-bottom: 5px;
  color: ${({ $desvantagem }) => ($desvantagem ? '#d98a8a' : 'var(--color-primary)')};
  font-size: 0.82rem;
  font-weight: 900;
`;

const BeneficioDescricao = styled.div`
  color: var(--text-secondary);
  font-size: 0.78rem;
  line-height: 1.45;
  white-space: pre-wrap;
  word-break: break-word;
`;

const BeneficioAusente = styled.div`
  min-height: 36px;
  display: flex;
  align-items: center;
  padding: 8px 10px;
  border: 1px solid rgba(207, 119, 119, 0.14);
  border-radius: 8px;
  color: var(--text-muted);
  background: rgba(207, 119, 119, 0.035);
  font-size: 0.78rem;
`;
