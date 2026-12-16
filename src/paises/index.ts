import { brasil } from './br/index.ts';
import { mexico } from './mx/index.ts';
import { portugal } from './pt/index.ts';
import type { Pais } from './tipos.ts';

/** País usado quando `pais` não é informado. */
export const PAIS_PADRAO = 'BR';

const registro = new Map<string, Pais>();

/**
 * Registra um país. É assim que um país novo entra na biblioteca.
 * Para incluir um país no projeto, chame esta função logo abaixo, uma linha por país.
 * Quem usa a biblioteca também pode registrar o seu próprio país em tempo de execução.
 */
export function registrarPais(pais: Pais): void {
  if (!/^[A-Z]{2}$/.test(pais.codigo)) {
    throw new Error(`ficticio-br: o código do país precisa ter 2 letras maiúsculas, como "BR". Recebi "${pais.codigo}".`);
  }
  if (registro.has(pais.codigo)) {
    throw new Error(`ficticio-br: o país ${pais.codigo} já está registrado.`);
  }
  if (!pais.documentos[pais.documentoDaPessoa]) {
    throw new Error(`ficticio-br: documentoDaPessoa "${pais.documentoDaPessoa}" não existe em documentos de ${pais.codigo}.`);
  }
  registro.set(pais.codigo, pais);
}

/** Lista dos países disponíveis. */
export function listarPaises(): { codigo: string; nome: string }[] {
  return [...registro.values()].map(({ codigo, nome }) => ({ codigo, nome }));
}

/** Acha o país pelo código, sem ligar para maiúsculas. Sem código, devolve o Brasil. */
export function obterPais(codigo: string = PAIS_PADRAO): Pais {
  const pais = registro.get(String(codigo).trim().toUpperCase());
  if (pais) return pais;
  const lista = listarPaises().map((p) => `${p.codigo} (${p.nome})`).join(', ');
  throw new Error(
    `ficticio-br: o país "${codigo}" ainda não é suportado. Países disponíveis: ${lista}. ` +
      'Quer incluir o seu? Veja "Como adicionar um país" no CONTRIBUTING.pt-BR.md.',
  );
}

// Países incluídos no projeto. Para incluir um novo, importe o módulo e registre aqui.
registrarPais(brasil);
registrarPais(portugal);
registrarPais(mexico);
