import type { Pais } from '../tipos.ts';
import { gerarCodigoPostal } from './geradores/codigo-postal.ts';
import { gerarCurp } from './geradores/curp.ts';
import { gerarEndereco } from './geradores/endereco.ts';
import { gerarNome } from './geradores/nome.ts';
import { gerarRfc, gerarRfcMoral } from './geradores/rfc.ts';
import { gerarTelefone } from './geradores/telefone.ts';
import { sortearEstado } from './localidade.ts';

/** O módulo do México. Use como referência para países com documento alfanumérico. */
export const mexico: Pais = {
  codigo: 'MX',
  nome: 'México',
  gerarNome,
  gerarTelefone,
  gerarCodigoPostal,
  gerarEndereco,
  documentos: { curp: gerarCurp, rfc: gerarRfc, rfcMoral: gerarRfcMoral },
  documentoDaPessoa: 'curp',
  sortearRegiao: (rng, estado) => sortearEstado(rng, estado).abreviatura,
};
