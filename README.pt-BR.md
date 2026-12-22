# ficticio-br

[English](README.md) | **Português**

Dados fictícios para testes e demos, começando pelo Brasil. Nomes, CPF, CNPJ, empresas, telefones, CEP, endereços e e-mails que parecem de verdade e passam nos dígitos verificadores, sem nenhuma dependência. A estrutura já está pronta para outros países, e contribuições são bem-vindas.

> Tudo aqui é inventado. CPF e CNPJ saem com dígitos verificadores válidos, então um número sorteado pode coincidir com o de uma pessoa ou empresa real por puro acaso. Use só em testes, demos e desenvolvimento. Nunca use para cadastrar, assinar ou identificar alguém de verdade.

## Por que existe

Todo projeto brasileiro precisa dos mesmos dados falsos para preencher um formulário, popular um banco ou gravar uma demo. Os geradores genéricos não sabem calcular o dígito do CPF, não conhecem o DDD de cada estado nem as faixas de CEP de cada cidade. Este sabe, é pequeno e os dados ficam em arquivos simples que qualquer pessoa pode melhorar.

## Instalação

```sh
npm install ficticio-br
```

Funciona no Node 18 ou mais novo e no navegador. Vem em ESM e com tipos do TypeScript.

## Começando

```ts
import { pessoa, cpf, cnpj, endereco } from 'ficticio-br';

cpf();                       // "845.168.775-03"
cnpj({ formatado: false });  // "61720748000153"
cnpj({ alfanumerico: true }); // CNPJ com letras, como "12.ABC.345/0001-88"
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

## Geradores

| Função | O que devolve |
| --- | --- |
| `nome()` | Nome completo, como `Juliana Costa Almeida` |
| `cpf()` | CPF com dígitos verificadores válidos |
| `cnpj()` | CNPJ com dígitos verificadores válidos (matriz, final 0001) |
| `telefone()` | Telefone com DDD real do estado |
| `celular()` | Celular, 9 dígitos começando com 9 |
| `cep()` | CEP dentro da faixa do estado |
| `codigoPostal()` | Código postal do país escolhido. No Brasil é o CEP |
| `documento()` | Um documento do país escolhido, como `documento({ tipo: 'cnpj' })`. Sem `tipo` devolve o documento da pessoa |
| `endereco()` | `logradouro`, `numero`, `complemento` (às vezes), `bairro`, `cidade`, `estado`, `cep` |
| `email()` | E-mail montado a partir de um nome, sempre em `example.com`, `example.org` ou `example.net` |
| `nascimento()` | Data de nascimento no formato `AAAA-MM-DD` |
| `pessoa()` | Uma pessoa completa, tudo combinando com o mesmo estado |
| `empresa()` | Uma empresa completa, só do Brasil. Veja [Empresas](#empresas) |

## Opções

Todo gerador aceita um objeto com estas opções. Nem todas servem para todas as funções.

| Opção | O que faz |
| --- | --- |
| `seed` | Mesma seed, mesmo resultado. Número ou texto |
| `pais` | Código do país com 2 letras, como `'BR'`. O padrão é `'BR'` |
| `quantidade` | Devolve uma lista com essa quantidade de itens |
| `estado` | Limita o resultado a um estado, como `'BA'` ou `'ba'` |
| `cidade` | Limita `endereco` e `pessoa` a uma cidade do estado |
| `formatado` | `false` tira pontos, traços e parênteses. O padrão é `true` |
| `sexo` | `'f'` ou `'m'`, para `nome` e `pessoa` |
| `tipo` | `'celular'` ou `'fixo'`, para `telefone` |
| `nome` | Um nome para montar o e-mail, em `email` |

```ts
cpf({ quantidade: 3, seed: 1 });          // 3 CPFs, sempre os mesmos
nome({ sexo: 'f', completo: false });     // "Helena"
telefone({ tipo: 'fixo', estado: 'SP' }); // "(11) 3456-7890"
endereco({ estado: 'BA', cidade: 'Salvador' });
email({ nome: 'João Pedro Ávila' });      // "joao_avila7@example.org"
```

### Países

O Brasil é o padrão, então nada muda se você ignorar o `pais`. Os países disponíveis são:

- **BR, Brasil.** CPF e CNPJ, DDD por estado, faixas de CEP por cidade.
- **PT, Portugal.** NIF (pessoa) e NIPC (empresa) com dígito de controlo válido, telemóvel e telefone fixo com 9 dígitos, código postal como `1000-123`. A opção `estado` recebe o distrito ou a região autónoma pelo nome (`'Lisboa'`) ou pelo código ISO 3166-2:PT (`'11'`).
- **MX, México.** CURP e RFC (pessoa física e moral) com dígito verificador válido, telefone de 10 dígitos com LADA real, código postal de 5 dígitos e nomes com apelido paterno e materno. A opção `estado` recebe a abreviação (`'JAL'`), o nome completo (`'Jalisco'`) ou a chave da CURP (`'JC'`).

Pedir um país que ainda não existe dá um erro claro, com a lista dos disponíveis.

```ts
nome({ pais: 'BR' });  // igual a nome()
documento({ pais: 'PT' });                    // "123 456 789", um NIF
documento({ pais: 'MX' });                    // uma CURP como "FOMA930626HCSLRN40"
documento({ pais: 'MX', tipo: 'rfc' });       // um RFC de 13 caracteres como "GUFP531014W41"
endereco({ pais: 'PT', estado: 'Porto' });
endereco({ pais: 'MX', estado: 'Jalisco' });
nome({ pais: 'XX' });  // Error, país "XX" ainda não é suportado. Países disponíveis, BR (Brasil), PT (Portugal), MX (México)
```

`cpf()`, `cnpj()` e `cep()` são brasileiros por natureza. Para qualquer país use `documento()` e `codigoPostal()`.

Cada país fica na sua pasta, `src/paises/br` no caso do Brasil, com dados e geradores próprios. Se você conhece bem um país, pode incluí-lo. Veja "Como adicionar um país" no [CONTRIBUTING.pt-BR.md](CONTRIBUTING.pt-BR.md). Você também pode registrar o seu país direto no seu código com `registrarPais()`, sem esperar ninguém.

### Mesma seed para vários campos

O `gerador()` divide uma única sequência entre todos os geradores, o que ajuda a montar um conjunto de dados repetível.

```ts
import { gerador } from 'ficticio-br';

const g = gerador({ seed: 42 });
const cliente = { nome: g.nome(), cpf: g.cpf(), cep: g.cep({ estado: 'BA' }) };
```

### Empresas

`empresa()` gera uma empresa fictícia brasileira, com endereço, telefone e inscrição estadual do mesmo estado.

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

| Campo | O que é |
| --- | --- |
| `razaoSocial` | Com sufixo que combina com a natureza jurídica, como `Ltda` ou `S/A`. No MEI e no empresário individual é o nome da pessoa, às vezes seguido do CPF ou do ramo |
| `nomeFantasia` | Nome curto da empresa |
| `cnpj` | CNPJ de matriz, com dígitos verificadores válidos, o mesmo de `cnpj()` |
| `inscricaoEstadual` | Só com dígitos, com dígitos verificadores válidos para a UF do endereço |
| `cnaePrincipal` | `codigo` no formato `0000-0/00` e `descricao`, tirados de uma lista de 49 subclasses reais da CNAE |
| `naturezaJuridica` | `codigo` e `descricao` da tabela da CONCLA, como `206-2` Sociedade Empresária Limitada |
| `porte` | `MEI`, `ME`, `EPP` ou `DEMAIS` |
| `dataAbertura` | `AAAA-MM-DD`, entre 1980 e 2024, e a partir de 2009 no MEI |
| `email` e `site` | Montados a partir do nome fantasia, sempre em `example.com`, `example.org` ou `example.net` |
| `telefone` | Fixo ou celular, com DDD do estado |
| `endereco` | O mesmo formato de `endereco()` |
| `socios` | Só aparece quando a opção `socios` é usada. Cada sócio tem `nome`, `cpf` e `qualificacao` |

| Opção | O que faz |
| --- | --- |
| `porte` | Fixa o porte, como `'MEI'` |
| `alfanumerico` | `true` gera o CNPJ alfanumérico, com letras maiúsculas nas 8 primeiras posições. Padrão `false` |
| `socios` | `true` sorteia de 1 a 3 sócios, e um número fixa a quantidade. O MEI tem sempre um sócio, o próprio empresário |
| `estado`, `cidade`, `formatado`, `seed`, `quantidade` | Como nos outros geradores. `formatado: false` tira a máscara do CNPJ, do CEP e do telefone |

Sobre a inscrição estadual.

- Os dígitos verificadores seguem as regras publicadas pelo SINTEGRA para cada UF, e os testes conferem os exemplos oficiais de cada estado. As 27 UFs são validadas.
- O formato é o atual de cada estado. A validação `inscricaoEstadualValida(ie, uf)` também aceita os dois tamanhos de RN, 9 e 10 dígitos, e de BA, 8 e 9 dígitos, com ou sem pontuação.
- Toda empresa sai com inscrição estadual, mesmo que na vida real muitas empresas de serviços não tenham.
- Alguns estados têm regras extras para certas faixas ou para produtor rural, como a inscrição de produtor rural de SP, que começa com `P`. Aqui só entram inscrições comuns de empresa.

`empresa()` só existe no Brasil. Pedir outro país dá um erro claro.

### JSON

```ts
import { json } from 'ficticio-br';

json('pessoa', { quantidade: 3, seed: 42 }); // texto JSON com 3 pessoas
```

### SQL

`sql()` devolve um `INSERT` para cada linha gerada, pronto para popular um banco de testes. Objetos aninhados viram colunas separadas, então o endereço de uma `pessoa` vira `endereco_logradouro`, `endereco_numero`, `endereco_complemento`, `endereco_bairro`, `endereco_cidade`, `endereco_estado` e `endereco_cep`. Um `complemento` ausente vira `NULL`.

```ts
import { sql } from 'ficticio-br';

sql('pessoa', { quantidade: 3, seed: 42 });
sql('pessoa', { quantidade: 10, tabela: 'clientes', dialeto: 'mysql' });
sql('cpf', { quantidade: 5, dialeto: 'sqlserver' });
```

| Opção | O que faz |
| --- | --- |
| `tabela` | Nome da tabela. Só letras, números e underscore. O padrão é o plural do tipo, como `pessoas` para `pessoa` |
| `dialeto` | `'postgres'` (padrão), `'mysql'`, `'sqlserver'` ou `'sqlite'` |

O dialeto muda como os nomes são citados, com aspas duplas em `postgres` e `sqlite`, crase em `mysql` e colchetes em `sqlserver`. Aspas simples dentro dos valores são dobradas, então um nome como `Sant'Ana` não quebra o comando (no `mysql` a barra invertida também é escapada). Os nomes da tabela e das colunas são validados, e um nome inválido dá um erro claro. Tipos simples, como `cpf` e `nome`, viram uma coluna com o nome do tipo. A mesma seed sempre gera o mesmo SQL.

### CSV

`csv()` devolve os dados em CSV (RFC 4180), com uma linha de cabeçalho e quebras de linha CRLF. Usa as mesmas colunas do `sql()`, então o endereço de uma `pessoa` vira `endereco_logradouro`, `endereco_cidade` e assim por diante. Um valor ausente, como o `complemento`, vira campo vazio. Um campo vai entre aspas quando contém o separador, aspas, quebra de linha ou espaço nas pontas, e as aspas de dentro são dobradas.

```ts
import { csv } from 'ficticio-br';

csv('empresa', { quantidade: 3, seed: 42 });
csv('pessoa', { quantidade: 10, separador: ',' });
```

```csv
razaoSocial,nomeFantasia,cnpj,inscricaoEstadual,cnaePrincipal_codigo,cnaePrincipal_descricao,naturezaJuridica_codigo,naturezaJuridica_descricao,porte,dataAbertura,email,site,telefone,endereco_logradouro,endereco_numero,endereco_complemento,endereco_bairro,endereco_cidade,endereco_estado,endereco_cep
Farol Indústria Ltda,Farol,91.613.228/0001-02,49529701446,7420-0/01,"Atividades de produção de fotografias, exceto aérea e submarina",206-2,Sociedade Empresária Limitada,ME,2024-11-15,financeiro@farol.example.net,https://www.farol.example.net,(66) 99354-1712,Travessa Santa Rita,511,,Colinas,Cuiabá,MT,78153-547
```

| Opção | O que faz |
| --- | --- |
| `separador` | `';'` (padrão) ou `','`. O padrão é ponto e vírgula porque no Excel em português a vírgula é o separador decimal, e um arquivo separado por vírgula costuma cair todo na primeira coluna |
| `cabecalho` | `false` tira a linha de cabeçalho. O padrão é `true` |

Uma lista, como os `socios` da empresa, vira um campo com JSON. A mesma seed sempre gera o mesmo CSV.

### PHP

`php()` devolve um arquivo PHP que começa com `<?php` e `declare(strict_types=1);` e faz um `return [ ... ];`, na sintaxe curta de arrays, pronto para um seeder ou uma fixture (no Laravel, por exemplo). Objetos aninhados continuam aninhados, então o endereço de uma `pessoa` é um array associativo em `'endereco'`, e um `complemento` ausente vira `null`.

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

O resultado é sempre uma lista, mesmo sem `quantidade` ou com `quantidade: 1`, então o arquivo tem sempre o mesmo formato e dá para percorrer com um laço. As strings usam aspas simples, e só a aspa simples e a barra invertida são escapadas. Com `quantidade: 0` o resultado é `return [];`. A mesma seed sempre gera o mesmo PHP.

A opção `formato` muda o desenho da saída. O padrão é `'array'`.

| Opção | O que faz |
|---|---|
| `formato` | `'array'` (padrão), `'plano'` ou `'seeder'` |
| `tabela` | nome da tabela, só com `'seeder'`. O padrão é o plural do tipo, como `pessoas` |
| `bloco` | linhas por insert, só com `'seeder'`. O padrão é `500` |

Com `formato: 'plano'` as linhas ficam planas e usam as mesmas colunas do `sql()`, como `endereco_cidade`, então dá para passar direto para `DB::table('pessoas')->insert($linhas)` ou para o PDO.

```ts
php('pessoa', { quantidade: 3, seed: 42, formato: 'plano' });
```

Com `formato: 'seeder'` sai uma classe de seeder do Laravel completa, com as mesmas colunas planas. O nome da classe vem da tabela em PascalCase mais `Seeder`, então `pessoas` vira `PessoasSeeder` e `codigos_postais` vira `CodigosPostaisSeeder`. Uma tabela que não forma um nome de classe válido, como uma que começa com número, dá um erro claro. Salve o arquivo como `database/seeders/PessoasSeeder.php`.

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

Uma lista grande é dividida em várias chamadas de `insert` de até 500 linhas, para que um único comando nunca passe do limite de placeholders do banco (65535 no MySQL e no PDO). Com 13 colunas, 500 linhas usam 6500 placeholders. Se a sua tabela tiver bem mais colunas, diminua com `bloco`.

### Validadores

Servem para conferir o seu próprio código com as mesmas regras. `cnpjValido()` aceita tanto o CNPJ numérico quanto o alfanumérico, com ou sem máscara. Só aceita letras maiúsculas, então letras minúsculas não valem.

```ts
import { cpfValido, cnpjValido, inscricaoEstadualValida } from 'ficticio-br';

cpfValido('529.982.247-25'); // true
inscricaoEstadualValida('110.042.490.114', 'SP'); // true
cnpjValido('12.ABC.345/01DE-35'); // true, o CNPJ alfanumérico
```

## Linha de comando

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

Objetos saem em JSON. Valores simples saem um por linha, ou em JSON com `--json`.

Com `--sql`, ele imprime comandos `INSERT`. `--tabela <nome>` define a tabela e `--dialeto <postgres|mysql|sqlserver|sqlite>` escolhe o dialeto. `--dialeto` só vale junto com `--sql`, e `--tabela` também vale com o seeder em PHP. `--sql` não pode ser usado com `--json`.

Com `--csv`, ele imprime CSV com cabeçalho, no mesmo formato de `csv()`. `--separador <;|,>` escolhe o separador, e o padrão é `;`. Como o shell trata o `;` como fim de comando, escreva `--separador ';'` entre aspas ou use o nome `--separador virgula`, ou `--separador ponto-e-virgula`. `--csv` não pode ser usado com `--json`, `--sql` nem `--php`.

Com `--saida <arquivo>`, ou `-o`, a saída vai para o arquivo em vez da tela. Vale para qualquer formato, JSON, CSV, SQL e PHP.

`--porte <MEI|ME|EPP|DEMAIS>` e `--socios [n]` valem só para `empresa`. `--socios` sem número sorteia de 1 a 3 sócios.

`--alfanumerico` gera o CNPJ com letras. Vale para `cnpj`, `empresa` e `documento --tipo cnpj`, e dá erro com qualquer outro tipo.

Com `--php`, ele imprime um arquivo PHP com `return [ ... ];`. `--php-formato <array|plano|seeder>` escolhe o desenho, e `--bloco <n>` define as linhas por insert no seeder. `--tabela <nome>` vale com `--sql` e também com `--php --php-formato seeder`. `--php` não pode ser usado com `--sql` nem com `--json`, e `--dialeto` não vale para ele.

## O que tem nos dados

Os dados são pequenos e curados à mão, de propósito.

- Os 27 estados, cada um com seus DDDs, a faixa de CEP e algumas cidades.
- A Bahia recebeu mais carinho, com 14 cidades e vários bairros reais de Salvador.
- Os CEPs ficam dentro da faixa real do estado, e da cidade quando a gente conhece. As faixas são aproximadas, então um CEP pode não apontar para a rua que aparece.
- As ruas são genéricas ou inventadas. Um endereço pode coincidir com um real por acaso.

Quer incluir a sua cidade ou a sua região? Essa é a forma mais fácil de ajudar, veja o [CONTRIBUTING.pt-BR.md](CONTRIBUTING.pt-BR.md). Os dados do Brasil ficam em `src/paises/br/data`.

## Exemplos

A pasta [examples/](examples) tem arquivos reais gerados pela própria biblioteca, sempre com seed fixa. Dá para abrir e ver como fica cada saída.

- PHP: [PessoasSeeder.php](examples/php/PessoasSeeder.php), um seeder do Laravel, [pessoas.php](examples/php/pessoas.php) e [enderecos.php](examples/php/enderecos.php), arrays com `return [ ... ];`, e [empresas.php](examples/php/empresas.php), empresas com as colunas do SQL.
- SQL: [pessoas.postgres.sql](examples/sql/pessoas.postgres.sql), [enderecos.mysql.sql](examples/sql/enderecos.mysql.sql), [pessoas-pt.sqlite.sql](examples/sql/pessoas-pt.sqlite.sql) com dados de Portugal, [pessoas-mx.sqlite.sql](examples/sql/pessoas-mx.sqlite.sql) com dados do México, [pessoas.sqlserver.sql](examples/sql/pessoas.sqlserver.sql) e [empresas.postgres.sql](examples/sql/empresas.postgres.sql).
- CSV: [empresas.csv](examples/csv/empresas.csv).

Para gerar tudo de novo, rode `npm run examples`. O CI confere que os arquivos continuam iguais à saída da biblioteca.

## Como contribuir

Toda ajuda é bem-vinda, e você não precisa escrever código. Há dois caminhos.

1. **Mais dados do Brasil.** Cidades, bairros, ruas e nomes regionais. Cada estado tem seu arquivo pequeno em `src/paises/br/data/estados`.
2. **Outros países.** Se você é de outro país, pode incluir nomes, documentos, telefones, códigos postais e endereços no formato local. Existe um guia curto para isso.

Leia o [CONTRIBUTING.pt-BR.md](CONTRIBUTING.pt-BR.md) e dê uma olhada nas issues com os rótulos `good first issue` e `help wanted`.

## Desenvolvimento

```sh
npm install
npm test         # usa o node:test, precisa do Node 22.18 ou mais novo
npm run build
```

## Licença

MIT. Veja o arquivo [LICENSE](LICENSE).
