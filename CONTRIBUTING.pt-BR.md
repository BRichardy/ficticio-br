# Como contribuir com o ficticio-br

[English](CONTRIBUTING.md) | **Português**

Obrigado por passar por aqui. O projeto é pequeno de propósito e tem jeitos fáceis de começar, mesmo se for o seu primeiro pull request.

## Dois jeitos de ajudar

Há dois convites abertos, e cada um tem a sua issue.

1. **Adicionar mais dados do Brasil.** Cidades, bairros, ruas conhecidas e nomes regionais. Não precisa escrever código. Veja "Incluindo dados de um estado ou cidade do Brasil" mais abaixo.
2. **Adicionar dados de outros países.** O projeto começa pelo Brasil e quer se abrir. Escolha um país e inclua nomes, documentos, telefones, códigos postais e endereços no formato local. Veja "Como adicionar um país" mais abaixo.

As duas issues têm o rótulo `help wanted`. A primeira também é `good first issue`. Diga em um comentário qual estado, cidade ou país você vai pegar, para ninguém trabalhar duas vezes na mesma coisa.

Você também pode corrigir um erro, melhorar a documentação ou traduzir uma frase.

## Preparando o ambiente

Você precisa do Node 22.18 ou mais novo.

```sh
git clone https://github.com/BRichardy/ficticio-br.git
cd ficticio-br
npm install
npm test
```

Comandos úteis.

```sh
npm test            # todos os testes
npm run typecheck   # TypeScript sem gerar arquivos
npm run build       # gera a pasta dist
```

## Como o código está organizado

```
src/
  geradores/        geradores que valem para qualquer país, eles escolhem o módulo do país
  paises/
    index.ts        a lista de países, é aqui que um país é registrado
    tipos.ts        a interface Pais, o que um país precisa oferecer
    br/             tudo sobre o Brasil
      index.ts      o módulo do Brasil
      geradores/    cpf, cnpj, cep, telefone, endereço e nome do Brasil
      data/         nomes, ruas e um arquivo por estado
```

Cada país fica na sua pasta e nunca mexe em outro país. O Brasil é o modelo para copiar.

## Incluindo dados de um estado ou cidade do Brasil

Cada estado tem o seu arquivo em `src/paises/br/data/estados`, como o `ba.ts` da Bahia. Abra o seu e inclua uma cidade.

```ts
{
  nome: 'Ilhéus',
  cep: [45650, 45669],            // opcional, os 5 primeiros dígitos da faixa de CEP
  bairros: ['Centro', 'Pontal'],  // opcional, bairros da cidade
  ruas: ['Avenida Soares Lopes'], // opcional, ruas com o tipo incluído
},
```

O que vale saber.

- A primeira cidade da lista é a capital do estado. Ela aparece com mais frequência.
- O `cep` é opcional. Sem ele, vale a faixa do estado.
- `bairros` e `ruas` são opcionais. Sem eles, entram as listas genéricas.
- Mantenha a lista enxuta. Dez cidades boas valem mais que cem duvidosas.
- Rode `npm test`. Ele confere que as faixas das cidades ficam dentro da faixa do estado.

Para incluir nomes e sobrenomes regionais, edite o `src/paises/br/data/nomes.ts`. Mantenha cada lista sem repetições.

## Como adicionar um país

Você não precisa conhecer o projeto inteiro. Um país é uma pasta e um objeto. Digamos que você quer incluir Portugal.

1. **Escolha o código.** Use o código ISO 3166-1 de duas letras em maiúsculas, como `PT`.
2. **Copie a pasta do Brasil.** Copie `src/paises/br` para `src/paises/pt` e tire o que é só brasileiro, como os estados e os arquivos de CPF e CNPJ. Mantenha a organização de pastas, com `data/`, `geradores/` e `index.ts`.
3. **Escreva os seus dados.** Coloque nomes, sobrenomes, ruas, cidades e faixas de código postal em `data/`. Escreva por conta própria ou use conhecimento público.
4. **Escreva os geradores.** Cada um é uma função pequena `(rng, opcoes) => valor`, em um arquivo próprio dentro de `geradores/`. Veja a tabela abaixo.
5. **Monte o módulo.** No `index.ts`, exporte um objeto do tipo `Pais`, como o `brasil` faz.
6. **Registre.** Abra `src/paises/index.ts`, importe o seu módulo e inclua uma linha, `registrarPais(portugal);`.
7. **Teste.** Crie o `test/pais-pt.test.ts`. Confira formatos, os dígitos verificadores dos seus documentos com muitas amostras e se a mesma `seed` dá o mesmo resultado.
8. **Avise.** Inclua o país na lista dos dois READMEs.

O que um módulo de país oferece.

| Campo | O que é |
| --- | --- |
| `codigo` | Código de duas letras, como `'PT'` |
| `nome` | Nome do país |
| `gerarNome` | Um nome de pessoa, respeitando `sexo` e `completo` |
| `gerarTelefone` | Um telefone no formato local, respeitando `tipo` e `formatado` |
| `gerarCodigoPostal` | Um código postal |
| `gerarEndereco` | Um endereço. Cidade e código postal devem combinar com o `estado` pedido |
| `documentos` | Os documentos do país pelo nome, como `{ nif: gerarNif }`. Pelo menos um |
| `documentoDaPessoa` | Qual desses documentos pertence a uma pessoa, como `'nif'`. Ele vira um campo em `pessoa()` |
| `sortearRegiao` | Opcional. Escolhe o estado, província ou região para documento, telefone e endereço combinarem. Deixe de fora se o seu país não tem regiões |

O formato da interface, resumido.

```ts
export interface Pais {
  codigo: string;
  nome: string;
  gerarNome: Gerar<string, OpcoesNome>;
  gerarTelefone: Gerar<string, OpcoesTelefone>;
  gerarCodigoPostal: Gerar<string, OpcoesCodigoPostal>;
  gerarEndereco: Gerar<Endereco, OpcoesEndereco>;
  documentos: Record<string, Gerar<string, OpcoesDocumentoGerador>>;
  documentoDaPessoa: string;
  sortearRegiao?: (rng: Rng, estado?: string) => string;
}
```

O que vale saber.

- Sorteie sempre pelo `rng` e nunca pelo `Math.random`, para a `seed` continuar funcionando.
- O código postal vai no campo `cep` do endereço, seja qual for o país. O campo `estado` guarda o estado, província ou região.
- `cpf()`, `cnpj()` e `cep()` continuam brasileiros. Os seus documentos são acessados com `documento({ pais: 'PT', tipo: 'nif' })`.
- Se o seu país não tem documento com dígito verificador, gere um número de teste simples e avise nos comentários.
- O tipo `Pessoa` no TypeScript ainda diz que o documento é `cpf`, porque o Brasil é o único país até agora. Em tempo de execução o campo recebe o nome que você definiu em `documentoDaPessoa`. Se isso incomodar, abra um pull request em rascunho e a gente deixa o tipo genérico junto.
- Dá para testar um módulo sem abrir pull request, chamando `registrarPais()` no seu próprio código.
- Não invente dados. Se você conhece só uma parte, uma lista menor e correta vale mais que uma grande e duvidosa.
- Não mexa na pasta do Brasil em um pull request de país.

## Regras para os dados

- Escreva por conta própria ou use conhecimento público. Não copie um banco de dados ou dataset que você não tenha direito de copiar.
- Não inclua pessoas reais, endereços particulares reais nem documentos reais.
- Confira a grafia e os acentos. Os nomes devem estar escritos como as pessoas escrevem.

## Criando um gerador novo

Geradores que valem para qualquer país ficam em `src/geradores`, um arquivo cada, e escolhem o módulo do país. Geradores que só fazem sentido em um país ficam na pasta dele, como o `cpf.ts` em `src/paises/br/geradores`.

1. Crie o arquivo, exporte uma função `gerarAlgo` e o tipo das suas opções. Use o `cnpj.ts` como modelo.
2. Inclua o gerador em `src/geradores/index.ts`.
3. Exporte a função pública e os tipos em `src/index.ts`.
4. Escreva testes em `test/`.
5. Inclua uma linha nos dois READMEs.

## Estilo

- TypeScript, sem dependências em tempo de execução. Se achar que precisa de uma, abra uma issue antes.
- Nomes de funções e opções em português, como no resto do projeto. Comentários em português ou inglês, tanto faz.
- Funções pequenas, arquivos curtos, nomes simples.
- Use `.ts` nos imports relativos, como `import { x } from './x.ts'`.

## Abrindo um pull request

1. Crie uma branch a partir da `main`.
2. Faça a mudança e rode `npm run typecheck` e `npm test`.
3. Conte o que mudou e por quê. O modelo de pull request ajuda.
4. Pull requests pequenos são mais fáceis e rápidos de revisar.

Seja gentil com todo mundo. Estamos aqui para aprender e construir algo útil.

## Licença

Ao contribuir, você concorda que o seu trabalho será publicado sob a licença MIT.
