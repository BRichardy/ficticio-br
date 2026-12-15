import type { DadosDistrito } from './tipos.ts';

/**
 * Os 18 distritos do continente e as 2 regiões autónomas, com o código ISO 3166-2:PT.
 * As faixas de código postal (4 primeiros dígitos) são aproximadas, de conhecimento público.
 * Se souber uma faixa melhor para uma localidade, corrija aqui.
 */
export const DISTRITOS: readonly DadosDistrito[] = [
  {
    codigo: '01',
    nome: 'Aveiro',
    indicativos: [234],
    localidades: [
      { nome: 'Aveiro', cp4: [3800, 3814] },
      { nome: 'Águeda', cp4: [3750, 3754] },
    ],
  },
  {
    codigo: '02',
    nome: 'Beja',
    indicativos: [284],
    localidades: [{ nome: 'Beja', cp4: [7800, 7801] }],
  },
  {
    codigo: '03',
    nome: 'Braga',
    indicativos: [253],
    localidades: [
      { nome: 'Braga', cp4: [4700, 4719], ruas: ['Avenida da Liberdade', 'Rua do Souto'] },
      { nome: 'Guimarães', cp4: [4800, 4839] },
      { nome: 'Barcelos', cp4: [4750, 4755] },
    ],
  },
  {
    codigo: '04',
    nome: 'Bragança',
    indicativos: [273],
    localidades: [{ nome: 'Bragança', cp4: [5300, 5301] }],
  },
  {
    codigo: '05',
    nome: 'Castelo Branco',
    indicativos: [272],
    localidades: [
      { nome: 'Castelo Branco', cp4: [6000, 6009] },
      { nome: 'Covilhã', cp4: [6200, 6201] },
    ],
  },
  {
    codigo: '06',
    nome: 'Coimbra',
    indicativos: [239],
    localidades: [
      { nome: 'Coimbra', cp4: [3000, 3049], ruas: ['Rua Ferreira Borges', 'Avenida Sá da Bandeira'] },
      { nome: 'Figueira da Foz', cp4: [3080, 3081] },
    ],
  },
  {
    codigo: '07',
    nome: 'Évora',
    indicativos: [266],
    localidades: [{ nome: 'Évora', cp4: [7000, 7005] }],
  },
  {
    codigo: '08',
    nome: 'Faro',
    indicativos: [289, 282, 281],
    localidades: [
      { nome: 'Faro', cp4: [8000, 8009], ruas: ['Rua de Santo António'] },
      { nome: 'Portimão', cp4: [8500, 8501] },
      { nome: 'Albufeira', cp4: [8200, 8201] },
      { nome: 'Lagos', cp4: [8600, 8601] },
    ],
  },
  {
    codigo: '09',
    nome: 'Guarda',
    indicativos: [271],
    localidades: [{ nome: 'Guarda', cp4: [6300, 6301] }],
  },
  {
    codigo: '10',
    nome: 'Leiria',
    indicativos: [244],
    localidades: [
      { nome: 'Leiria', cp4: [2400, 2425] },
      { nome: 'Caldas da Rainha', cp4: [2500, 2500] },
    ],
  },
  {
    codigo: '11',
    nome: 'Lisboa',
    indicativos: [21],
    localidades: [
      {
        nome: 'Lisboa',
        cp4: [1000, 1999],
        freguesias: [
          'Ajuda', 'Alcântara', 'Alvalade', 'Areeiro', 'Arroios', 'Avenidas Novas', 'Beato', 'Belém',
          'Benfica', 'Campo de Ourique', 'Campolide', 'Carnide', 'Estrela', 'Lumiar', 'Marvila', 'Misericórdia',
          'Olivais', 'Parque das Nações', 'Penha de França', 'Santa Clara', 'Santa Maria Maior', 'Santo António',
          'São Domingos de Benfica', 'São Vicente',
        ],
        ruas: [
          'Avenida da Liberdade', 'Rua Augusta', 'Avenida da República', 'Rua do Ouro', 'Avenida Almirante Reis',
          'Rua Garrett', 'Avenida de Roma', 'Rua da Prata',
        ],
      },
      { nome: 'Sintra', cp4: [2710, 2714] },
      { nome: 'Cascais', cp4: [2750, 2754] },
      { nome: 'Amadora', cp4: [2700, 2724] },
      { nome: 'Oeiras', cp4: [2780, 2784] },
    ],
  },
  {
    codigo: '12',
    nome: 'Portalegre',
    indicativos: [245],
    localidades: [{ nome: 'Portalegre', cp4: [7300, 7301] }],
  },
  {
    codigo: '13',
    nome: 'Porto',
    indicativos: [22],
    localidades: [
      {
        nome: 'Porto',
        cp4: [4000, 4369],
        freguesias: [
          'Bonfim', 'Campanhã', 'Paranhos', 'Ramalde', 'Lordelo do Ouro e Massarelos',
          'Aldoar, Foz do Douro e Nevogilde',
        ],
        ruas: [
          'Rua de Santa Catarina', 'Avenida dos Aliados', 'Rua das Flores', 'Avenida da Boavista',
          'Rua de Cedofeita', 'Rua do Almada',
        ],
      },
      { nome: 'Vila Nova de Gaia', cp4: [4400, 4439] },
      { nome: 'Matosinhos', cp4: [4450, 4464] },
      { nome: 'Maia', cp4: [4470, 4479] },
    ],
  },
  {
    codigo: '14',
    nome: 'Santarém',
    indicativos: [243],
    localidades: [{ nome: 'Santarém', cp4: [2000, 2009] }],
  },
  {
    codigo: '15',
    nome: 'Setúbal',
    indicativos: [265],
    localidades: [
      { nome: 'Setúbal', cp4: [2900, 2914] },
      { nome: 'Almada', cp4: [2800, 2819] },
    ],
  },
  {
    codigo: '16',
    nome: 'Viana do Castelo',
    indicativos: [258],
    localidades: [{ nome: 'Viana do Castelo', cp4: [4900, 4904] }],
  },
  {
    codigo: '17',
    nome: 'Vila Real',
    indicativos: [259],
    localidades: [{ nome: 'Vila Real', cp4: [5000, 5004] }],
  },
  {
    codigo: '18',
    nome: 'Viseu',
    indicativos: [232],
    localidades: [{ nome: 'Viseu', cp4: [3500, 3519] }],
  },
  {
    codigo: '20',
    nome: 'Açores',
    indicativos: [296, 295, 292],
    localidades: [
      { nome: 'Ponta Delgada', cp4: [9500, 9504] },
      { nome: 'Angra do Heroísmo', cp4: [9700, 9701] },
    ],
  },
  {
    codigo: '30',
    nome: 'Madeira',
    indicativos: [291],
    localidades: [{ nome: 'Funchal', cp4: [9000, 9064], ruas: ['Avenida Arriaga'] }],
  },
];
