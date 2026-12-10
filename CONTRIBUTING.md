# Contributing to ficticio-br

**English** | [Português](CONTRIBUTING.pt-BR.md)

Thanks for stopping by. This project is small on purpose, and there are easy ways in, even if it is your first pull request.

## Two ways to help

There are two open invitations, and each one has its own issue.

1. **Add more data from Brazil.** Cities, neighborhoods, well known streets and regional names. This needs no code. See "Adding data for a Brazilian state or city" below.
2. **Add data from other countries.** The project starts with Brazil and wants to open up. Pick a country and add names, documents, phones, postal codes and addresses in the local format. See "How to add a country" below.

Both issues are labeled `help wanted`. The first one is also a `good first issue`. Say in a comment which state, city or country you will take, so nobody works twice on the same thing.

You are also welcome to fix a mistake, improve the docs or translate a sentence.

## Set up

You need Node 22.18 or newer.

```sh
git clone https://github.com/BRichardy/ficticio-br.git
cd ficticio-br
npm install
npm test
```

Useful commands.

```sh
npm test            # all tests
npm run typecheck   # TypeScript without building
npm run build       # builds into dist
```

## How the code is organized

```
src/
  geradores/        generators that work for any country, they pick the country module
  paises/
    index.ts        the list of countries, this is where a country is registered
    tipos.ts        the Pais interface, what a country must provide
    br/             everything about Brazil
      index.ts      the Brazil module
      geradores/    cpf, cnpj, cep, phone, address and name for Brazil
      data/         names, streets and one file per state
```

Each country lives in its own folder and never touches another country. Brazil is the model to copy.

## Adding data for a Brazilian state or city

Each state has its own file in `src/paises/br/data/estados`, like `ba.ts` for Bahia. Open yours and add a city.

```ts
{
  nome: 'Ilhéus',
  cep: [45650, 45669],            // optional, the first 5 digits of the CEP range
  bairros: ['Centro', 'Pontal'],  // optional, neighborhoods of the city
  ruas: ['Avenida Soares Lopes'], // optional, streets with the type included
},
```

Things to know.

- The first city in the list is the state capital. It shows up more often.
- `cep` is optional. Without it the range of the state is used.
- `bairros` and `ruas` are optional. Without them the generic lists are used.
- Keep the list modest. Ten good cities beat a hundred doubtful ones.
- Run `npm test`. It checks that city ranges stay inside the state range.

To add regional first names or surnames, edit `src/paises/br/data/nomes.ts`. Keep each list free of duplicates.

## How to add a country

You do not need to know the whole project. A country is one folder and one object. Say you want to add Portugal.

1. **Pick the code.** Use the two letter ISO 3166-1 code in capitals, like `PT`.
2. **Copy the Brazil folder.** Copy `src/paises/br` to `src/paises/pt` and remove what is only Brazilian, like the states and the CPF and CNPJ files. Keep the folder layout, with `data/`, `geradores/` and `index.ts`.
3. **Write your data.** Put names, surnames, streets, cities and postal code ranges in `data/`. Write them yourself or use public knowledge.
4. **Write the generators.** Each one is a small function `(rng, opcoes) => value`, in its own file in `geradores/`. See the table below.
5. **Build the module.** In `index.ts`, export an object of type `Pais`, like `brasil` does.
6. **Register it.** Open `src/paises/index.ts`, import your module and add one line, `registrarPais(portugal);`.
7. **Test it.** Add `test/pais-pt.test.ts`. Check formats, the check digits of your documents with many samples, and that the same `seed` gives the same result.
8. **Mention it.** Add the country to the list in both READMEs.

What a country module provides.

| Field | What it is |
| --- | --- |
| `codigo` | Two letter code, like `'PT'` |
| `nome` | Name of the country |
| `gerarNome` | A person name, respecting `sexo` and `completo` |
| `gerarTelefone` | A phone in the local format, respecting `tipo` and `formatado` |
| `gerarCodigoPostal` | A postal code |
| `gerarEndereco` | An address. City and postal code should match the `estado` asked for |
| `documentos` | The documents of the country by name, like `{ nif: gerarNif }`. At least one |
| `documentoDaPessoa` | Which of those documents belongs to a person, like `'nif'`. It becomes a field in `pessoa()` |
| `sortearRegiao` | Optional. Picks the state, province or region so that document, phone and address agree. Leave it out if your country has no regions |

The shape of the interface, shortened.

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

Things to know.

- Always draw numbers from `rng`, never from `Math.random`, so that `seed` keeps working.
- The postal code goes in the `cep` field of an address, whatever the country. The `estado` field holds the state, province or region.
- `cpf()`, `cnpj()` and `cep()` stay Brazilian. Your documents are reached with `documento({ pais: 'PT', tipo: 'nif' })`.
- If your country has no document with check digits, generate a plain test number and say so in your comments.
- The TypeScript type of `Pessoa` still says the document is `cpf`, because Brazil is the only country so far. At runtime the field gets the name you set in `documentoDaPessoa`. If that bothers you, open a draft pull request and we make the type generic together.
- You can try a module without opening a pull request, by calling `registrarPais()` from your own code.
- Do not invent data. If you only know part of it, a smaller correct list is better than a big doubtful one.
- Do not change the Brazil folder in a country pull request.

## Rules for data

- Write it yourself or use public knowledge. Do not copy a database or a dataset you have no right to copy.
- Do not add real people, real private addresses, or real documents.
- Check spelling and accents. Names should be written the way people write them.

## Adding a new generator

Generators that work for any country live in `src/geradores`, one file each, and pick the country module. Generators that only make sense in one country live in that country folder, like `cpf.ts` in `src/paises/br/geradores`.

1. Create the file, export a `gerarAlgo` function and its options type. Look at `cnpj.ts` as a model.
2. Add it to `src/geradores/index.ts`.
3. Export the public function and types in `src/index.ts`.
4. Write tests in `test/`.
5. Add a row to both READMEs.

## Style

- TypeScript, no runtime dependencies. If you think one is needed, open an issue first.
- Function and option names in Portuguese, as the rest of the project. Comments in Portuguese or English are both fine.
- Small functions, short files, simple names.
- Use `.ts` in relative imports, like `import { x } from './x.ts'`.

## Opening a pull request

1. Create a branch from `main`.
2. Make your change and run `npm run typecheck` and `npm test`.
3. Describe what you changed and why. The pull request template helps.
4. Small pull requests are easier and faster to review.

Be kind to everyone. We are all here to learn and to build something useful.

## License

By contributing you agree that your work is released under the MIT license.
