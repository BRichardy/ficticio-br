/** Ruas e avenidas genéricas, com o tipo no começo. Todas inventadas ou muito comuns. */
export const LOGRADOUROS: readonly string[] = [
  'Rua das Flores', 'Rua das Palmeiras', 'Rua das Acácias', 'Rua dos Ipês', 'Rua das Laranjeiras',
  'Rua do Comércio', 'Rua da Paz', 'Rua da Esperança', 'Rua do Sol', 'Rua da Praia',
  'Rua Sete de Setembro', 'Rua Quinze de Novembro', 'Rua Primeiro de Maio', 'Rua Sete de Abril',
  'Rua Dom Pedro II', 'Rua Tiradentes', 'Rua Marechal Deodoro', 'Rua Getúlio Vargas', 'Rua Santos Dumont',
  'Rua José de Alencar', 'Rua Machado de Assis', 'Rua Castro Alves', 'Rua Rui Barbosa', 'Rua Santa Luzia',
  'Rua São José', 'Rua São Francisco', 'Rua Nossa Senhora das Graças', 'Rua do Rosário', 'Rua Bela Vista',
  'Avenida Brasil', 'Avenida Central', 'Avenida das Nações', 'Avenida Santos Dumont', 'Avenida Beira Mar',
  'Avenida Presidente Vargas', 'Avenida Getúlio Vargas', 'Avenida dos Estados', 'Avenida das Américas', 'Avenida do Contorno',
  'Travessa da Saudade', 'Travessa das Mangueiras', 'Travessa Santa Rita', 'Travessa do Mercado',
  'Alameda das Rosas', 'Alameda dos Jacarandás', 'Alameda Santos',
  'Praça da Matriz', 'Praça da Liberdade', 'Praça do Mercado',
  'Estrada Velha', 'Estrada do Coco', 'Ladeira da Montanha', 'Largo do Cruzeiro',
] as const;

/** Bairros genéricos, usados quando a cidade não tem lista própria. */
export const BAIRROS_GENERICOS: readonly string[] = [
  'Centro', 'Jardim América', 'Jardim das Flores', 'Vila Nova', 'Vila Rica', 'Bela Vista', 'Boa Vista',
  'São José', 'Santa Luzia', 'Santo Antônio', 'Nossa Senhora das Graças', 'Cidade Nova', 'Parque das Árvores',
  'Jardim Primavera', 'Alto da Boa Vista', 'Novo Horizonte', 'Industrial', 'Planalto', 'Liberdade',
  'São Cristóvão', 'Boa Esperança', 'Jardim Europa', 'Vila Industrial', 'Residencial Aurora',
  'Monte Castelo', 'Parque Verde', 'Vale do Sol', 'Mirante', 'Colinas', 'Aeroporto',
] as const;

/** Complementos de endereço. */
export const TIPOS_COMPLEMENTO: readonly string[] = ['Apto', 'Sala', 'Bloco', 'Casa', 'Fundos'] as const;
