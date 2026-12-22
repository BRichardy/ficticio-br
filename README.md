# ficticio-br

**English** | [Português](README.pt-BR.md)

Fictitious data for tests and demos, starting with Brazil. Names, CPF, CNPJ, companies, phones, CEP, addresses and e-mails that look right and pass the check digits, with zero dependencies. The structure is ready for other countries too, and contributions are welcome.

> Everything here is made up. CPF and CNPJ numbers have valid check digits, so a random one can match a real person or company by pure chance. Use this only for tests, demos and development. Never use it to register, sign up or identify anyone for real.

## Why

Every Brazilian project needs the same fake data to fill a form, seed a database or record a demo. Generic fakers know nothing about CPF check digits, DDD per state or the CEP ranges of each city. This one does, it is tiny, and the data lives in plain files that anyone can improve.

## Install

```sh
npm install ficticio-br
```

Works in Node 18+ and in the browser. It ships ESM and TypeScript types.

## Quick start

```ts
import { pessoa, cpf, cnpj, endereco } from 'ficticio-br';

cpf();                       // "845.168.775-03"
cnpj({ formatado: false });  // "61720748000153"
cnpj({ alfanumerico: true }); // CNPJ with letters, like "12.ABC.345/0001-88"
endereco({ estado: 'BA' });  // { logradouro, numero, bairro, cidade, estado, cep }
pessoa({ seed: 42, estado: 'BA' });
```

```json
{
  "nome": "Leonardo Reis Lopes",
  "sexo": "m",
  "nascimento": "1953-10-14",
  "cpf": "845.168.775-03",
  "email": "leonardolopes89@example.net",
  "telefone": "(74) 98397-8524",
  "endereco": {
    "logradouro": "Rua dos Ipês",
    "numero": "593",
    "bairro": "Centro",
    "cidade": "Porto Seguro",
    "estado": "BA",
    "cep": "45810-526"
  }
}
```

The function names are in Portuguese because the domain is Brazilian. The options are too, and each one is explained below.

## Generators

| Function | What it returns |
| --- | --- |
| `nome()` | Full name, like `Juliana Costa Almeida` |
| `cpf()` | CPF with valid check digits |
| `cnpj()` | CNPJ with valid check digits (head office, ending in 0001) |
| `telefone()` | Phone with a real DDD for the state |
| `celular()` | Mobile phone, 9 digits starting with 9 |
| `cep()` | CEP inside the range of the state |
| `codigoPostal()` | Postal code of the chosen country. In Brazil it is the CEP |
| `documento()` | A document of the chosen country, like `documento({ tipo: 'cnpj' })`. Without `tipo` it returns the person document |
| `endereco()` | `logradouro`, `numero`, `complemento` (sometimes), `bairro`, `cidade`, `estado`, `cep` |
| `email()` | E-mail built from a name, always on `example.com`, `example.org` or `example.net` |
| `nascimento()` | Birth date as `YYYY-MM-DD` |
| `pessoa()` | A full person, everything consistent with the same state |
| `empresa()` | A complete company, Brazil only. See [Companies](#companies) |

## Options

Every generator accepts an object with these options. Not all of them apply to every function.

| Option | What it does |
| --- | --- |
| `seed` | Same seed, same result. Number or string |
| `pais` | Two letter country code, like `'BR'`. The default is `'BR'` |
| `quantidade` | Returns a list with that many items |
| `estado` | Limits the result to one state, like `'BA'` or `'ba'` |
| `cidade` | Limits `endereco` and `pessoa` to a city of the state |
| `formatado` | `false` removes dots, dashes and parentheses. Default is `true` |
| `sexo` | `'f'` or `'m'`, for `nome` and `pessoa` |
| `tipo` | `'celular'` or `'fixo'`, for `telefone` |
| `nome` | A name to build the e-mail from, for `email` |

```ts
cpf({ quantidade: 3, seed: 1 });          // 3 CPFs, always the same ones
nome({ sexo: 'f', completo: false });     // "Helena"
telefone({ tipo: 'fixo', estado: 'SP' }); // "(11) 3456-7890"
endereco({ estado: 'BA', cidade: 'Salvador' });
email({ nome: 'João Pedro Ávila' });      // "joao_avila7@example.org"
```

### Countries

Brazil is the default, so nothing changes if you ignore `pais`. The available countries are:

- **BR, Brasil.** CPF and CNPJ, DDD per state, CEP ranges per city.
- **PT, Portugal.** NIF (person) and NIPC (company) with valid check digits, mobile and landline numbers with 9 digits, postal codes like `1000-123`. The `estado` option takes the district or autonomous region by name (`'Lisboa'`) or by its ISO 3166-2:PT code (`'11'`).
- **MX, México.** CURP and RFC (person and company) with valid check digits, 10-digit phone numbers with real LADA codes, 5-digit postal codes, and names with paternal and maternal surnames. The `estado` option takes the abbreviation (`'JAL'`), the full name (`'Jalisco'`), or the CURP state code (`'JC'`).

Asking for a country that does not exist yet fails with a clear message that lists the available ones.

```ts
nome({ pais: 'BR' });  // same as nome()
documento({ pais: 'PT' });                    // "123 456 789", a NIF
documento({ pais: 'MX' });                    // a CURP such as "FOMA930626HCSLRN40"
documento({ pais: 'MX', tipo: 'rfc' });       // a 13-character RFC such as "GUFP531014W41"
endereco({ pais: 'PT', estado: 'Porto' });
endereco({ pais: 'MX', estado: 'Jalisco' });
nome({ pais: 'XX' });  // Error, país "XX" ainda não é suportado. Países disponíveis, BR (Brasil), PT (Portugal), MX (México)
```

`cpf()`, `cnpj()` and `cep()` are Brazilian by nature. For any country use `documento()` and `codigoPostal()`.

Each country lives in its own folder, `src/paises/br` for Brazil, with its own data and generators. If you know a country well, you can add it. See "How to add a country" in [CONTRIBUTING.md](CONTRIBUTING.md). You can also register your own country in your code with `registrarPais()`, without waiting for anyone.

### Same seed across many fields

`gerador()` shares one sequence between all the generators, which is handy to build a repeatable data set.

```ts
import { gerador } from 'ficticio-br';

const g = gerador({ seed: 42 });
const cliente = { nome: g.nome(), cpf: g.cpf(), cep: g.cep({ estado: 'BA' }) };
```

### Companies

`empresa()` generates a fictitious Brazilian company, with address, phone and state registration (`inscricaoEstadual`) from the same state.

```ts
import { empresa } from 'ficticio-br';

empresa({ seed: 42 });
empresa({ quantidade: 10, estado: 'BA', socios: true });
empresa({ porte: 'MEI' });
```

```json
{
  "razaoSocial": "Eduarda Gonçalves Moura",
  "nomeFantasia": "Eduarda Gonçalves Moura",
  "cnpj": "02.795.781/0001-83",
  "inscricaoEstadual": "910083045",
  "cnaePrincipal": {
    "codigo": "8630-5/03",
    "descricao": "Atividade médica ambulatorial restrita a consultas"
  },
  "naturezaJuridica": {
    "codigo": "213-5",
    "descricao": "Empresário (Individual)"
  },
  "porte": "MEI",
  "dataAbertura": "2009-12-01",
  "email": "financeiro@eduardagoncalvesmoura.example.org",
  "site": "https://www.eduardagoncalvesmoura.example.org",
  "telefone": "(89) 5441-2704",
  "endereco": {
    "logradouro": "Rua das Palmeiras",
    "numero": "s/n",
    "complemento": "Fundos 9",
    "bairro": "Vila Industrial",
    "cidade": "Teresina",
    "estado": "PI",
    "cep": "64095-021"
  }
}
```

| Field | What it is |
| --- | --- |
| `razaoSocial` | Legal name, with a suffix that matches the legal nature, like `Ltda` or `S/A`. For MEI and individual entrepreneurs it is the person's name, sometimes followed by the CPF or the line of business |
| `nomeFantasia` | Trade name |
| `cnpj` | Head office CNPJ with valid check digits, the same as `cnpj()` |
| `inscricaoEstadual` | State registration, digits only, with valid check digits for the state of the address |
| `cnaePrincipal` | `codigo` in the `0000-0/00` format and `descricao`, taken from a list of 49 real CNAE subclasses |
| `naturezaJuridica` | `codigo` and `descricao` from the CONCLA legal nature table, like `206-2` Sociedade Empresária Limitada |
| `porte` | Company size: `MEI`, `ME`, `EPP` or `DEMAIS` |
| `dataAbertura` | Opening date, `AAAA-MM-DD`, between 1980 and 2024, and from 2009 for MEI |
| `email` and `site` | Built from the trade name, always on `example.com`, `example.org` or `example.net` |
| `telefone` | Landline or mobile, with the state's DDD |
| `endereco` | Same shape as `endereco()` |
| `socios` | Only present when the `socios` option is used. Each partner has `nome`, `cpf` and `qualificacao` |

| Option | What it does |
| --- | --- |
| `porte` | Fixes the size, like `'MEI'` |
| `alfanumerico` | `true` generates the alphanumeric CNPJ, with capital letters in the first 8 characters. Default `false` |
| `socios` | `true` picks 1 to 3 partners, a number fixes how many. An MEI always has one partner, the entrepreneur |
| `estado`, `cidade`, `formatado`, `seed`, `quantidade` | As in the other generators. `formatado: false` removes the mask from CNPJ, CEP and phone |

About the state registration.

- Check digits follow the rules published by SINTEGRA for each state, and the tests check the official examples of each state. All 27 states are validated.
- The format is the current one in each state. `inscricaoEstadualValida(ie, uf)` also accepts both lengths of RN, 9 and 10 digits, and of BA, 8 and 9 digits, with or without punctuation.
- Every company gets a state registration, even though in real life many service companies do not have one.
- Some states have extra rules for certain ranges or for rural producers, like the SP rural producer registration that starts with `P`. Only common company registrations are generated here.

`empresa()` only exists for Brazil. Asking for another country fails with a clear message.

### JSON

```ts
import { json } from 'ficticio-br';

json('pessoa', { quantidade: 3, seed: 42 }); // a JSON string with 3 people
```

### SQL

`sql()` returns one `INSERT` per generated row, ready to seed a test database. Nested objects become separate columns, so the address of a `pessoa` turns into `endereco_logradouro`, `endereco_numero`, `endereco_complemento`, `endereco_bairro`, `endereco_cidade`, `endereco_estado` and `endereco_cep`. A missing `complemento` becomes `NULL`.

```ts
import { sql } from 'ficticio-br';

sql('pessoa', { quantidade: 3, seed: 42 });
sql('pessoa', { quantidade: 10, tabela: 'clientes', dialeto: 'mysql' });
sql('cpf', { quantidade: 5, dialeto: 'sqlserver' });
```

| Option | What it does |
| --- | --- |
| `tabela` | Table name. Letters, numbers and underscore only. Default is the plural of the type, like `pessoas` for `pessoa` |
| `dialeto` | `'postgres'` (default), `'mysql'`, `'sqlserver'` or `'sqlite'` |

The dialect changes how names are quoted: double quotes in `postgres` and `sqlite`, backticks in `mysql` and square brackets in `sqlserver`. Single quotes inside values are doubled, so a name like `Sant'Ana` does not break the command (in `mysql` the backslash is escaped too). The table and column names are validated, and an invalid one fails with a clear message. Simple types like `cpf` and `nome` become one column named after the type. The same seed always gives the same SQL.

### CSV

`csv()` returns the data as CSV (RFC 4180), with a header row and CRLF line breaks. It uses the same columns as `sql()`, so the address of a `pessoa` becomes `endereco_logradouro`, `endereco_cidade` and so on. A missing value, like `complemento`, becomes an empty field. A field is quoted when it contains the separator, a quote, a line break or spaces at the edges, and inner quotes are doubled.

```ts
import { csv } from 'ficticio-br';

csv('empresa', { quantidade: 3, seed: 42 });
csv('pessoa', { quantidade: 10, separador: ',' });
```

```csv
razaoSocial,nomeFantasia,cnpj,inscricaoEstadual,cnaePrincipal_codigo,cnaePrincipal_descricao,naturezaJuridica_codigo,naturezaJuridica_descricao,porte,dataAbertura,email,site,telefone,endereco_logradouro,endereco_numero,endereco_complemento,endereco_bairro,endereco_cidade,endereco_estado,endereco_cep
Farol Indústria Ltda,Farol,91.613.228/0001-02,49529701446,7420-0/01,"Atividades de produção de fotografias, exceto aérea e submarina",206-2,Sociedade Empresária Limitada,ME,2024-11-15,financeiro@farol.example.net,https://www.farol.example.net,(66) 99354-1712,Travessa Santa Rita,511,,Colinas,Cuiabá,MT,78153-547
```

| Option | What it does |
| --- | --- |
| `separador` | `';'` (default) or `','`. The default is the semicolon because Excel in Portuguese uses the comma as the decimal separator, and a comma-separated file often lands entirely in the first column |
| `cabecalho` | `false` drops the header row. Default `true` |

A list, like the company's `socios`, becomes one field with JSON. The same seed always gives the same CSV.

### PHP

`php()` returns a PHP file that starts with `<?php` and `declare(strict_types=1);` and does a `return [ ... ];`, using the short array syntax, ready for a seeder or a fixture (in Laravel, for example). Nested objects stay nested, so the address of a `pessoa` is an associative array under `'endereco'`, and a missing `complemento` becomes `null`.

```ts
import { php } from 'ficticio-br';

php('pessoa', { quantidade: 3, seed: 42 });
php('cpf', { quantidade: 100 });
```

```php
<?php

declare(strict_types=1);

return [
    [
        'nome' => 'Raimundo Lopes Rodrigues',
        'cpf' => '451.687.793-79',
        'endereco' => [
            'cidade' => 'Juazeiro do Norte',
            'complemento' => null,
        ],
    ],
];
```

The result is always a list, even without `quantidade` or with `quantidade: 1`, so the file always has the same shape and you can loop over it. Strings use single quotes, and only the single quote and the backslash are escaped. With `quantidade: 0` the result is `return [];`. The same seed always gives the same PHP.

The `formato` option changes the shape. It is `'array'` by default.

| Option | What it does |
|---|---|
| `formato` | `'array'` (default), `'plano'` or `'seeder'` |
| `tabela` | table name, only with `'seeder'`. Default is the plural of the type, like `pessoas` |
| `bloco` | rows per insert, only with `'seeder'`. Default is `500` |

With `formato: 'plano'` the rows are flat and use the same columns as `sql()`, like `endereco_cidade`, so you can pass them straight to `DB::table('pessoas')->insert($linhas)` or to PDO.

```ts
php('pessoa', { quantidade: 3, seed: 42, formato: 'plano' });
```

With `formato: 'seeder'` you get a whole Laravel seeder class, with the same flat columns. The class name comes from the table in PascalCase plus `Seeder`, so `pessoas` gives `PessoasSeeder` and `codigos_postais` gives `CodigosPostaisSeeder`. A table that would not make a valid class name, like one that starts with a number, fails with a clear message. Save the file as `database/seeders/PessoasSeeder.php`.

```ts
php('pessoa', { quantidade: 2000, seed: 42, formato: 'seeder' });
php('pessoa', { quantidade: 10, formato: 'seeder', tabela: 'clientes' }); // ClientesSeeder
```

```php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

final class PessoasSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('pessoas')->insert([
            [
                'nome' => 'Raimundo Lopes Rodrigues',
                'endereco_cidade' => 'Juazeiro do Norte',
                'endereco_complemento' => null,
            ],
        ]);
    }
}
```

A big list is split into several `insert` calls of up to 500 rows each, so a single command never goes over the placeholder limit of the database (65535 in MySQL and PDO). With 13 columns, 500 rows use 6500 placeholders. If your table has many more columns, lower it with `bloco`.

### Validators

Handy to check your own code against the same rules. `cnpjValido()` accepts both the numeric CNPJ and the alphanumeric one, with or without the mask. It only accepts capital letters, so lowercase letters are not valid.

```ts
import { cpfValido, cnpjValido, inscricaoEstadualValida } from 'ficticio-br';

cpfValido('529.982.247-25'); // true
inscricaoEstadualValida('110.042.490.114', 'SP'); // true
cnpjValido('12.ABC.345/01DE-35'); // true, the alphanumeric CNPJ
```

## Command line

```sh
npx ficticio-br pessoa --quantidade 3 --seed 42
npx ficticio-br cpf --sem-formato
npx ficticio-br endereco --estado BA --cidade Salvador
npx ficticio-br nome --pais BR
npx ficticio-br empresa --quantidade 3 --seed 42 --socios
npx ficticio-br pessoa --quantidade 10 --seed 42 --sql --tabela clientes --dialeto mysql
npx ficticio-br empresa --quantidade 100 --seed 42 --csv --saida empresas.csv
npx ficticio-br pessoa --quantidade 10 --seed 42 --csv --separador virgula
npx ficticio-br empresa --quantidade 50 --seed 42 --sql --dialeto mysql --tabela fornecedores --saida empresas.sql
npx ficticio-br pessoa --quantidade 10 --seed 42 --php > pessoas.php
npx ficticio-br pessoa --quantidade 10 --seed 42 --php --php-formato seeder --tabela clientes > ClientesSeeder.php
npx ficticio-br --ajuda
```

Objects are printed as JSON. Simple values are printed one per line, or as JSON with `--json`.

With `--sql`, it prints `INSERT` commands instead. `--tabela <name>` sets the table and `--dialeto <postgres|mysql|sqlserver|sqlite>` picks the dialect. `--dialeto` only works together with `--sql`, and `--tabela` also works with the PHP seeder. `--sql` cannot be combined with `--json`.

With `--csv`, it prints CSV with a header, in the same format as `csv()`. `--separador <;|,>` picks the separator, and the default is `;`. Because the shell treats `;` as the end of a command, write `--separador ';'` with quotes or use the name `--separador virgula`, or `--separador ponto-e-virgula`. `--csv` cannot be combined with `--json`, `--sql` or `--php`.

With `--saida <file>`, or `-o`, the output goes to the file instead of the screen. It works with any format: JSON, CSV, SQL and PHP.

`--porte <MEI|ME|EPP|DEMAIS>` and `--socios [n]` only apply to `empresa`. `--socios` without a number picks 1 to 3 partners.

`--alfanumerico` generates the CNPJ with letters. It works with `cnpj`, `empresa` and `documento --tipo cnpj`, and gives an error with any other type.

With `--php`, it prints a PHP file with `return [ ... ];`. `--php-formato <array|plano|seeder>` picks the shape, and `--bloco <n>` sets the rows per insert in the seeder. `--tabela <name>` works with `--sql` and also with `--php --php-formato seeder`. `--php` cannot be combined with `--sql` or `--json`, and `--dialeto` does not apply to it.

## What is inside the data

The data is small and curated by hand, on purpose.

- All 27 states, each with its DDDs, its CEP range and a few cities.
- Bahia has extra care, with 14 cities and many real neighborhoods of Salvador.
- CEPs fall inside the real range of the state, and of the city when we know it. The ranges are approximate, so a CEP may not point to the street you see.
- Streets are generic or invented. An address can match a real one by coincidence.

Want to add your city or your region? That is the easiest way to help, see [CONTRIBUTING.md](CONTRIBUTING.md). The Brazilian data lives in `src/paises/br/data`.

## Examples

The [examples/](examples) folder has real files generated by the library itself, always with a fixed seed. Open them to see what each output looks like.

- PHP: [PessoasSeeder.php](examples/php/PessoasSeeder.php), a Laravel seeder, and [pessoas.php](examples/php/pessoas.php) and [enderecos.php](examples/php/enderecos.php), arrays with `return [ ... ];`, and [empresas.php](examples/php/empresas.php), companies with the SQL columns.
- SQL: [pessoas.postgres.sql](examples/sql/pessoas.postgres.sql), [enderecos.mysql.sql](examples/sql/enderecos.mysql.sql), [pessoas-pt.sqlite.sql](examples/sql/pessoas-pt.sqlite.sql) with data from Portugal, [pessoas-mx.sqlite.sql](examples/sql/pessoas-mx.sqlite.sql) with data from Mexico, [pessoas.sqlserver.sql](examples/sql/pessoas.sqlserver.sql) and [empresas.postgres.sql](examples/sql/empresas.postgres.sql).
- CSV: [empresas.csv](examples/csv/empresas.csv).

To generate them again, run `npm run examples`. CI checks that the files still match the library output.

## Contributing

Contributions are very welcome, and you do not need to write code to help. There are two ways in.

1. **More data from Brazil.** Cities, neighborhoods, streets and regional names. Each state has its own small file in `src/paises/br/data/estados`.
2. **Other countries.** If you are from another country, you can add names, documents, phones, postal codes and addresses in the local format. There is a short guide for it.

Read [CONTRIBUTING.md](CONTRIBUTING.md) and take a look at the open issues labeled `good first issue` and `help wanted`.

## Development

```sh
npm install
npm test         # runs with node:test, needs Node 22.18 or newer
npm run build
```

## License

MIT. See [LICENSE](LICENSE).
