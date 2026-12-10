import type { Rng } from '../aleatorio.ts';
import type { Gerar } from '../nucleo.ts';
import type {
  Endereco,
  OpcoesCodigoPostal,
  OpcoesDocumentoGerador,
  OpcoesEndereco,
  OpcoesNome,
  OpcoesTelefone,
} from '../tipos.ts';

/**
 * Um país é um objeto com geradores. É só isso.
 *
 * Cada gerador recebe `(rng, opcoes)` e devolve um valor. Sorteie sempre pelo `rng`,
 * nunca pelo `Math.random`, para a `seed` continuar funcionando.
 * Veja "How to add a country" no CONTRIBUTING.md e o módulo do Brasil em src/paises/br.
 */
export interface Pais {
  /** Código com 2 letras maiúsculas (ISO 3166-1 alfa-2), como "BR". */
  codigo: string;
  /** Nome do país, como "Brasil". */
  nome: string;

  /** Nome de pessoa, no costume do país. Respeite `sexo` e `completo`. */
  gerarNome: Gerar<string, OpcoesNome>;
  /** Telefone com o formato do país. Respeite `tipo` ("celular" ou "fixo") e `formatado`. */
  gerarTelefone: Gerar<string, OpcoesTelefone>;
  /** Código postal (CEP no Brasil, ZIP nos Estados Unidos, e assim por diante). */
  gerarCodigoPostal: Gerar<string, OpcoesCodigoPostal>;
  /** Endereço. Cidade e código postal devem combinar com o estado ou região pedido. */
  gerarEndereco: Gerar<Endereco, OpcoesEndereco>;

  /**
   * Documentos do país, pelo nome em minúsculas. No Brasil `cpf` e `cnpj`.
   * Tenha pelo menos um. Se o país não tem documento, crie um gerador de número de teste e diga isso na documentação.
   */
  documentos: Record<string, Gerar<string, OpcoesDocumentoGerador>>;
  /** Qual documento pertence a uma pessoa. Vira um campo em `pessoa()`, como `cpf`. */
  documentoDaPessoa: string;

  /**
   * Opcional. Escolhe o estado, província ou região de uma pessoa, para que documento,
   * telefone e endereço combinem entre si. Devolve o que veio em `estado` ou sorteia um.
   * Países sem regiões podem deixar de fora.
   */
  sortearRegiao?: (rng: Rng, estado?: string) => string;
}
