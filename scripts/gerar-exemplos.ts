/**
 * Gera os arquivos de examples/ com a própria biblioteca, sempre com seed fixa.
 * Rode com: npm run examples
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { csv, php, sql } from '../src/index.ts';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

const arquivos: Record<string, string> = {
  // PHP
  'examples/php/PessoasSeeder.php': php('pessoa', { quantidade: 20, seed: 42, formato: 'seeder' }),
  'examples/php/pessoas.php': php('pessoa', { quantidade: 20, seed: 42 }),
  'examples/php/enderecos.php': php('endereco', { quantidade: 20, seed: 7 }),

  // SQL, um arquivo por dialeto
  'examples/sql/pessoas.postgres.sql': sql('pessoa', { quantidade: 20, seed: 42, dialeto: 'postgres' }),
  'examples/sql/enderecos.mysql.sql': sql('endereco', { quantidade: 20, seed: 7, dialeto: 'mysql' }),
  'examples/sql/pessoas-pt.sqlite.sql': sql('pessoa', { quantidade: 20, seed: 9, pais: 'PT', dialeto: 'sqlite' }),
  'examples/sql/pessoas-mx.sqlite.sql': sql('pessoa', { quantidade: 20, seed: 13, pais: 'MX', dialeto: 'sqlite' }),
  'examples/sql/pessoas.sqlserver.sql': sql('pessoa', { quantidade: 20, seed: 11, dialeto: 'sqlserver' }),
  'examples/sql/empresas.postgres.sql': sql('empresa', { quantidade: 20, seed: 42, dialeto: 'postgres' }),

  // CSV
  'examples/csv/empresas.csv': csv('empresa', { quantidade: 20, seed: 42 }),

  // PHP de empresas, com as mesmas colunas do SQL
  'examples/php/empresas.php': php('empresa', { quantidade: 20, seed: 42, formato: 'plano' }),
};

for (const [caminho, conteudo] of Object.entries(arquivos)) {
  const destino = join(raiz, caminho);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, conteudo, 'utf8');
  console.log(caminho);
}
