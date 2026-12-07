const fs = require('fs');
const p = 'src/pages/Personagens/Ficha/treinamento/TreinamentoArteDialog.jsx';
let s = fs.readFileSync(p, 'utf8');
const oldText = `        {!registro && tipoAprendizado === 'arte_normal' && (
          <TextField
            select
            size="small"
            label="O mestre concedeu um espaço adicional no Limite de Arts?"
            value={mestreConcedeuEspaco ? 'sim' : 'nao'}
            onChange={event => setMestreConcedeuEspaco(event.target.value === 'sim')}
            fullWidth
          >
            <MenuItem value="nao">Não</MenuItem>
            <MenuItem value="sim">Sim</MenuItem>
          </TextField>
        )}`;
const newText = `        {!registro && tipoAprendizado === 'arte_normal' && confirmarEspacoAntes && (
          <>
            <Descricao>O mestre concedeu um espaço adicional no Limite de Arts?</Descricao>
            <DialogActions>
              <Button onClick={() => setMestreConcedeuEspaco(false)} variant={mestreConcedeuEspaco === false ? 'contained' : 'outlined'}>Não</Button>
              <Button onClick={() => setMestreConcedeuEspaco(true)} variant={mestreConcedeuEspaco === true ? 'contained' : 'outlined'}>Sim</Button>
            </DialogActions>
          </>
        )}`;
if (s.split(oldText).length - 1 !== 1) throw new Error('seletor prematuro não encontrado ou ambíguo');
s = s.replace(oldText, newText);
fs.writeFileSync(p, s, 'utf8');
