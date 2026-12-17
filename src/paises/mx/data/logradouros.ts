/** Ruas e avenidas genéricas do México, com o tipo no começo. */
export const LOGRADOUROS: readonly string[] = [
  'Avenida Juárez', 'Calle Hidalgo', 'Avenida de los Insurgentes', 'Calle Morelos', 'Avenida Benito Juárez',
  'Calle 5 de Mayo', 'Avenida Revolución', 'Calle Zaragoza', 'Avenida Madero', 'Calle Allende',
  'Avenida Constitución', 'Calle Independencia', 'Avenida de la Reforma', 'Calle 16 de Septiembre',
  'Avenida Universidad', 'Calle Pino Suárez', 'Avenida Cuauhtémoc', 'Calle Moctezuma', 'Avenida Vallarta',
  'Calle Chapultepec', 'Boulevard Miguel de la Madrid', 'Avenida Tecnológico', 'Calle Lázaro Cárdenas',
  'Avenida Francisco I. Madero', 'Calle Emiliano Zapata', 'Avenida Vicente Guerrero',
  'Calle Josefa Ortiz de Domínguez', 'Avenida Niños Héroes', 'Calle 20 de Noviembre',
  'Avenida Héroes de la Independencia', 'Calle 1.º de Mayo', 'Avenida López Mateos', 'Calle Abasolo',
  'Avenida Alvaro Obregón', 'Calle Aldama', 'Avenida Baja California', 'Calle Durango', 'Avenida Sonora',
  'Calle Veracruz', 'Avenida Yucatán',
] as const;

/** Colônias genéricas, usadas quando a cidade não tem lista própria. */
export const COLONIAS_GENERICAS: readonly string[] = [
  'Centro', 'Zona Rosa', 'Polanco', 'Condesa', 'Roma Norte', 'Roma Sur', 'Del Valle', 'Narvarte',
  'Portales', 'Santa Fe', 'Coyoacán', 'San Ángel', 'Tlalpan', 'Xochimilco', 'Iztapalapa',
  'Gustavo A. Madero', 'Azcapotzalco', 'Miguel Hidalgo', 'Benito Juárez', 'Álvaro Obregón',
  'La Magdalena Contreras', 'Cuajimalpa', 'Tláhuac', 'Milpa Alta', 'Venustiano Carranza',
  'Cuauhtémoc', 'Doctores', 'Obrera', 'Escandón', 'San Miguel Chapultepec', 'Las Palmas',
  'Jardines del Sur', 'Villa Nueva', 'Lomas de Chapultepec', 'Bosques de las Lomas', 'Anáhuac',
] as const;

/** Complementos de endereço no formato mexicano. */
export const TIPOS_COMPLEMENTO: readonly string[] = ['Depto', 'Casa', 'Int.', 'Piso', 'Local'] as const;
