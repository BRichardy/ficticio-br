/** As 27 unidades da federação. / The 27 Brazilian states. */
export const ESTADOS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const;

export type Estado = (typeof ESTADOS)[number];

/** Aceita "BA" ou "ba". / Accepts "BA" or "ba". */
export type EstadoEntrada = Estado | Lowercase<Estado>;
