import type { Gerar } from '../nucleo.ts';
import { obterPais } from '../paises/index.ts';
import type { OpcoesPais, OpcoesTelefone } from '../tipos.ts';

/** Telefone no formato do país. Ex. "(71) 98765-4321". */
export const gerarTelefone: Gerar<string, OpcoesTelefone> = (rng, opcoes) =>
  obterPais(opcoes.pais).gerarTelefone(rng, opcoes);

/** Atalho para telefone do tipo celular. */
export const gerarCelular: Gerar<string, Omit<OpcoesTelefone, 'tipo'> & OpcoesPais> = (rng, opcoes) =>
  gerarTelefone(rng, { ...opcoes, tipo: 'celular' });
