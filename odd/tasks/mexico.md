# México (MX)

Objetivo: suporte completo ao México (`pais: 'MX'`), seguindo a arquitetura de `src/paises/br/`, sem dependências externas.
Branch: feat/mexico. Test runner: `npm test` (node --test). Typecheck: `npm run typecheck`.

## Specs

- S1 — Registrar o país `MX` (México) em `src/paises/index.ts`, com `documentoDaPessoa: 'curp'` e documentos `curp`, `rfc` e `rfcMoral`.
- S2 — CURP: 18 caracteres, dicionário `0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ`, dígito `(10 - soma % 10) % 10` com pesos `18 - i` (i=0..16); chaves RENAPO dos 32 estados; data AAMMDD; sexo H/M; homoclave dígito para ano < 2000 e letra para >= 2000; nomes com partículas, acentos e Ñ preservada; regra MARIA/JOSE; `curpValido` exportado.
- S3 — RFC: pessoa física 13 caracteres (base 12, pesos 13..2) e moral 12 caracteres (base 11, pesos 12..2); dicionário `0123456789ABCDEFGHIJKLMN&OPQRSTUVWXYZ` (Ñ como `&`); dígito `11 - soma % 11` com 11→`0` e 10→`A`; homoclave 2 caracteres; `rfcValido` exportado; `documentos: { curp, rfc, rfcMoral }`.
- S4 — 32 entidades federativas, com abreviatura, nome, chave RENAPO, faixa de CP, cidades, faixas de CP por cidade, LADA e colônias/ruas quando houver.
- S5 — Código postal de 5 dígitos, sem máscara, dentro da faixa do estado/cidade.
- S6 — Telefone de 10 dígitos com LADA real de 2 ou 3 dígitos: `(55) 1234-5678` e `(998) 123-4567`; `formatado: false` devolve 10 dígitos sem máscara.
- S7 — Endereço com logradouro, número, complemento opcional, bairro/colônia, cidade, estado (abreviatura) e CEP; cidade, colônia e CEP combinam com o estado; aceita `estado` e `cidade` com resolução sem acento e erros claros.
- S8 — Nome mexicano com nome próprio, apelido paterno e apelido materno; `sexo` e `completo: false` respeitados.
- S9 — `pessoa({ pais: 'MX' })` tem o campo `curp` (sem `cpf`), e nome, nascimento, sexo, estado e endereço combinam com a CURP.
- S10 — Exportar em `src/index.ts`: `curpValido`, `rfcValido`, `ESTADOS_MX`, tipos/opções do México, sem conflito com `ESTADOS` do Brasil; atualizar `Pessoa` para prever `curp`/`nif` opcionais.
- S11 — Testes em `test/pais-mx.test.ts` cobrindo algoritmos, formatos, faixas, erros, `pessoa`, JSON, SQL, CLI e validadores; atualizar `test/pais.test.ts` para a lista de países com MX.
- S12 — Atualizar `README.md` e `README.pt-BR.md` com o México e o exemplo de erro de país.
- S13 — Zero dependências externas novas; `npm run typecheck`, `npm run build` e `npm test` verdes.

## Tasks

- T1 (S4) — dados e localidade MX — inline — feito: `src/paises/mx/tipos.ts`, `src/paises/mx/data/*`, `src/paises/mx/localidade.ts`.
- T2 (S5, S6, S7, S8) — geradores de nome, CP, telefone e endereço — inline — feito: `src/paises/mx/geradores/{nome,codigo-postal,telefone,endereco}.ts`.
- T3 (S2) — CURP — inline — feito: `src/paises/mx/geradores/curp.ts`.
- T4 (S3) — RFC — inline — feito: `src/paises/mx/geradores/rfc.ts`.
- T5 (S1, S10) — módulo MX e registro — inline — feito: `src/paises/mx/index.ts`, `src/paises/index.ts`.
- T6 (S9, S10) — `pessoa.ts`, `tipos.ts` e exports de `src/index.ts` — inline — feito: `gerarDocumento` agora compara o `tipo` sem diferenciar maiúsculas; `Pessoa` tem `cpf`, `nif` e `curp` opcionais.
- T7 (S11) — testes MX e ajuste de `test/pais.test.ts` — inline — feito: `test/pais-mx.test.ts` com 15 testes; `test/localizacao.test.ts` ajustado para `cpf` opcional.
- T8 (S12) — READMEs — inline — feito: `README.md`, `README.pt-BR.md`.
- T9 (S13) — typecheck, build e suíte completa — inline — feito: `npm run typecheck`, `npm run build`, `npm test` (113 passam, 6 ignorados).
- T10 (docs) — exemplo SQL do México e notas de contribuição — inline — feito: `scripts/gerar-exemplos.ts` gera `examples/sql/pessoas-mx.sqlite.sql`; READMEs listam o exemplo; CONTRIBUTING descreve o tipo `Pessoa` genérico.

## Log

- L1 — Pedido original (resumo da sessão): implementar suporte completo ao México (`pais: 'MX'`) seguindo `src/paises/br/`, com CURP/RFC, 32 entidades, CEP, LADA, endereços, nomes, testes e docs, zero dependências externas.
- L2 — Decisões de algoritmo: CURP módulo 10 com dicionário de 37 símbolos e pesos 18..2; RFC módulo 11 com 11→0 e 10→A; `Pessoa` precisa de `curp` e `nif` opcionais.
- L3 — `gerarDocumento` passou a procurar o documento sem diferenciar maiúsculas (`rfcMoral` funciona); `Pessoa` ganhou `cpf`/`nif`/`curp` opcionais e índice para documentos; `test/localizacao.test.ts` usa `p.cpf!`.
- L4 — Verificação: `npm run typecheck` ok; `npm run build` ok; `npm test` com 113 testes passando e 6 ignorados.
- L5 — Follow-up de documentação: exemplo SQL do México em `examples/sql/pessoas-mx.sqlite.sql` e correção do texto sobre `Pessoa` nos dois CONTRIBUTING. `npm run examples`, `npm run typecheck`, `npm test` e `npm run build` verdes.
