import { sortearEstado } from '../localidade.ts';
import type { Gerar } from '../../../nucleo.ts';
import type { OpcoesTelefone } from '../../../tipos.ts';

/** Telefone com DDD de verdade do estado. Ex. "(71) 98765-4321". */
export const gerarTelefone: Gerar<string, OpcoesTelefone> = (rng, opcoes) => {
  const ddd = rng.sortear(sortearEstado(rng, opcoes.estado).ddds);
  const formatado = opcoes.formatado !== false;

  if (opcoes.tipo === 'fixo') {
    const numero = `${rng.inteiro(2, 5)}${rng.digitos(7).join('')}`;
    return formatado ? `(${ddd}) ${numero.slice(0, 4)}-${numero.slice(4)}` : `${ddd}${numero}`;
  }

  const numero = `9${rng.inteiro(6, 9)}${rng.digitos(7).join('')}`;
  return formatado ? `(${ddd}) ${numero.slice(0, 5)}-${numero.slice(5)}` : `${ddd}${numero}`;
};

/** Atalho para telefone do tipo celular. */
export const gerarCelular: Gerar<string, Omit<OpcoesTelefone, 'tipo'>> = (rng, opcoes) =>
  gerarTelefone(rng, { ...opcoes, tipo: 'celular' });
