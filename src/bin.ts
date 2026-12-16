#!/usr/bin/env node
import { writeFileSync } from 'node:fs';
import { executarComSaida } from './cli.ts';

try {
  const { texto, saida } = executarComSaida(process.argv.slice(2));
  if (saida !== undefined) writeFileSync(saida, texto, 'utf8');
  else process.stdout.write(texto);
} catch (erro) {
  const mensagem = erro instanceof Error ? erro.message : String(erro);
  const texto = mensagem.startsWith('ficticio-br: ') ? mensagem : 'ficticio-br: ' + mensagem;
  process.stderr.write(texto + '\nUse --ajuda para ver as opções.\n');
  process.exitCode = 1;
}
