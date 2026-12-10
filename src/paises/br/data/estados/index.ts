import type { Estado } from '../../tipos.ts';
import type { DadosEstado } from '../tipos.ts';
import { ac } from './ac.ts';
import { al } from './al.ts';
import { ap } from './ap.ts';
import { am } from './am.ts';
import { ba } from './ba.ts';
import { ce } from './ce.ts';
import { df } from './df.ts';
import { es } from './es.ts';
import { go } from './go.ts';
import { ma } from './ma.ts';
import { mt } from './mt.ts';
import { ms } from './ms.ts';
import { mg } from './mg.ts';
import { pa } from './pa.ts';
import { pb } from './pb.ts';
import { pr } from './pr.ts';
import { pe } from './pe.ts';
import { pi } from './pi.ts';
import { rj } from './rj.ts';
import { rn } from './rn.ts';
import { rs } from './rs.ts';
import { ro } from './ro.ts';
import { rr } from './rr.ts';
import { sc } from './sc.ts';
import { sp } from './sp.ts';
import { se } from './se.ts';
import { to } from './to.ts';

/** Todos os estados. Para incluir dados de um estado, edite o arquivo dele nesta pasta. */
export const DADOS_ESTADOS: Record<Estado, DadosEstado> = {
  AC: ac,
  AL: al,
  AP: ap,
  AM: am,
  BA: ba,
  CE: ce,
  DF: df,
  ES: es,
  GO: go,
  MA: ma,
  MT: mt,
  MS: ms,
  MG: mg,
  PA: pa,
  PB: pb,
  PR: pr,
  PE: pe,
  PI: pi,
  RJ: rj,
  RN: rn,
  RS: rs,
  RO: ro,
  RR: rr,
  SC: sc,
  SP: sp,
  SE: se,
  TO: to,
};
