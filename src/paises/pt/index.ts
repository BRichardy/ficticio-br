import type { Pais } from '../tipos.ts';
import { gerarCodigoPostal } from './geradores/codigo-postal.ts';
import { gerarEndereco } from './geradores/endereco.ts';
import { gerarNif, gerarNipc } from './geradores/nif.ts';
import { gerarNome } from './geradores/nome.ts';
import { gerarTelefone } from './geradores/telefone.ts';
import { sortearDistrito } from './localidade.ts';

/**
 * O módulo de Portugal. O "estado" é o distrito ou a região autónoma,
 * pelo nome ("Lisboa") ou pelo código ISO 3166-2:PT ("11").
 */
export const portugal: Pais = {
  codigo: 'PT',
  nome: 'Portugal',
  gerarNome,
  gerarTelefone,
  gerarCodigoPostal,
  gerarEndereco,
  documentos: { nif: gerarNif, nipc: gerarNipc },
  documentoDaPessoa: 'nif',
  sortearRegiao: (rng, estado) => sortearDistrito(rng, estado).nome,
};
