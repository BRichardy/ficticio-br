import type { DadosEstado } from '../tipos.ts';

export const sp: DadosEstado = {
  uf: 'SP',
  nome: 'São Paulo',
  ddds: [11, 12, 13, 14, 15, 16, 17, 18, 19],
  cep: [1000, 19999],
  cidades: [
    {
      nome: 'São Paulo',
      cep: [1000, 5999],
      bairros: [
        'Pinheiros',
        'Moema',
        'Vila Mariana',
        'Mooca',
        'Tatuapé',
        'Itaim Bibi',
        'Liberdade',
        'Bela Vista',
        'Consolação',
        'Santana',
        'Ipiranga',
        'Lapa',
      ],
    },
    {
      nome: 'Campinas',
      cep: [13000, 13139],
    },
    {
      nome: 'Santos',
      cep: [11000, 11099],
    },
    {
      nome: 'Ribeirão Preto',
      cep: [14000, 14109],
    },
    {
      nome: 'Guarulhos',
      cep: [7000, 7299],
    },
    {
      nome: 'São José dos Campos',
      cep: [12200, 12248],
    },
    {
      nome: 'Sorocaba',
      cep: [18000, 18109],
    },
  ],
};
