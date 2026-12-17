/** As 32 entidades federativas do México. / The 32 Mexican federal entities. */
export const ESTADOS = [
  'AGS', 'BC', 'BCS', 'CAM', 'CHIH', 'CHIS', 'CDMX', 'COAH', 'COL', 'DGO', 'GTO', 'GRO',
  'HGO', 'JAL', 'MEX', 'MICH', 'MOR', 'NAY', 'NL', 'OAX', 'PUE', 'QRO', 'QROO', 'SLP',
  'SIN', 'SON', 'TAB', 'TAMPS', 'TLAX', 'VER', 'YUC', 'ZAC',
] as const;

export type Estado = (typeof ESTADOS)[number];

/** Aceita "JAL" ou "jal". / Accepts "JAL" or "jal". */
export type EstadoEntrada = Estado | Lowercase<Estado>;
