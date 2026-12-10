import type { DadosEstado } from '../tipos.ts';

export const mg: DadosEstado = {
  uf: 'MG',
  nome: 'Minas Gerais',
  ddds: [31, 32, 33, 34, 35, 37, 38],
  cep: [30000, 39999],
  cidades: [
    {
      nome: 'Belo Horizonte',
      cep: [30000, 31999],
      bairros: [
        'Savassi',
        'Funcionários',
        'Pampulha',
        'Lourdes',
        'Santo Agostinho',
        'Centro',
        'Sion',
        'Buritis',
        'Santa Tereza',
        'Cidade Nova',
      ],
    },
    {
      nome: 'Uberlândia',
      cep: [38400, 38449],
    },
    {
      nome: 'Contagem',
      cep: [32000, 32399],
    },
    {
      nome: 'Juiz de Fora',
      cep: [36000, 36119],
    },
    {
      nome: 'Montes Claros',
      cep: [39400, 39409],
    },
    {
      nome: 'Betim',
      cep: [32600, 32699],
    },
  ],
};
