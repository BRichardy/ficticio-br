#!/usr/bin/env node
import { executar } from './cli.ts';

try {
  process.stdout.write(executar(process.argv.slice(2)));
} catch (erro) {
  const mensagem = erro instanceof Error ? erro.message : String(erro);
  const texto = mensagem.startsWith('ficticio-br: ') ? mensagem : `ficticio-br: ${mensagem}`;
  process.stderr.write(`${texto}\nUse --ajuda para ver as opções.\n`);
  process.exitCode = 1;
}
