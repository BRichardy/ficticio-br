/**
 * Subclasses da CNAE 2.3 (IBGE/CONCLA), escolhidas entre as mais comuns em cadastros de empresas.
 * Formato do código: 0000-0/00.
 */
export interface Cnae {
  codigo: string;
  descricao: string;
}

export const CNAES: readonly Cnae[] = [
  // Agropecuária
  { codigo: '0111-3/01', descricao: 'Cultivo de arroz' },
  { codigo: '0151-2/01', descricao: 'Criação de bovinos para corte' },
  // Indústria
  { codigo: '1091-1/02', descricao: 'Fabricação de produtos de padaria e confeitaria com predominância de produção própria' },
  { codigo: '1412-6/01', descricao: 'Confecção de peças de vestuário, exceto roupas íntimas e as confeccionadas sob medida' },
  { codigo: '1813-0/01', descricao: 'Impressão de material para uso publicitário' },
  { codigo: '2511-0/00', descricao: 'Fabricação de estruturas metálicas' },
  { codigo: '3101-2/00', descricao: 'Fabricação de móveis com predominância de madeira' },
  // Construção
  { codigo: '4120-4/00', descricao: 'Construção de edifícios' },
  { codigo: '4321-5/00', descricao: 'Instalação e manutenção elétrica' },
  { codigo: '4330-4/04', descricao: 'Serviços de pintura de edifícios em geral' },
  // Comércio
  { codigo: '4530-7/03', descricao: 'Comércio a varejo de peças e acessórios novos para veículos automotores' },
  { codigo: '4711-3/02', descricao: 'Comércio varejista de mercadorias em geral, com predominância de produtos alimentícios - supermercados' },
  { codigo: '4712-1/00', descricao: 'Comércio varejista de mercadorias em geral, com predominância de produtos alimentícios - minimercados, mercearias e armazéns' },
  { codigo: '4721-1/02', descricao: 'Padaria e confeitaria com predominância de revenda' },
  { codigo: '4744-0/01', descricao: 'Comércio varejista de ferragens e ferramentas' },
  { codigo: '4751-2/01', descricao: 'Comércio varejista especializado de equipamentos e suprimentos de informática' },
  { codigo: '4754-7/01', descricao: 'Comércio varejista de móveis' },
  { codigo: '4771-7/01', descricao: 'Comércio varejista de produtos farmacêuticos, sem manipulação de fórmulas' },
  { codigo: '4772-5/00', descricao: 'Comércio varejista de cosméticos, produtos de perfumaria e de higiene pessoal' },
  { codigo: '4781-4/00', descricao: 'Comércio varejista de artigos do vestuário e acessórios' },
  { codigo: '4789-0/04', descricao: 'Comércio varejista de animais vivos e de artigos e alimentos para animais de estimação' },
  // Transporte
  { codigo: '4930-2/01', descricao: 'Transporte rodoviário de carga, exceto produtos perigosos e mudanças, municipal' },
  { codigo: '5320-2/02', descricao: 'Serviços de entrega rápida' },
  // Hospedagem e alimentação
  { codigo: '5510-8/01', descricao: 'Hotéis' },
  { codigo: '5611-2/01', descricao: 'Restaurantes e similares' },
  { codigo: '5611-2/03', descricao: 'Lanchonetes, casas de chá, de sucos e similares' },
  // Informação e comunicação
  { codigo: '6201-5/01', descricao: 'Desenvolvimento de programas de computador sob encomenda' },
  { codigo: '6202-3/00', descricao: 'Desenvolvimento e licenciamento de programas de computador customizáveis' },
  { codigo: '6204-0/00', descricao: 'Consultoria em tecnologia da informação' },
  { codigo: '6319-4/00', descricao: 'Portais, provedores de conteúdo e outros serviços de informação na internet' },
  // Imóveis e serviços profissionais
  { codigo: '6821-8/01', descricao: 'Corretagem na compra e venda e avaliação de imóveis' },
  { codigo: '6911-7/01', descricao: 'Serviços advocatícios' },
  { codigo: '6920-6/01', descricao: 'Atividades de contabilidade' },
  { codigo: '7020-4/00', descricao: 'Atividades de consultoria em gestão empresarial, exceto consultoria técnica específica' },
  { codigo: '7112-0/00', descricao: 'Serviços de engenharia' },
  { codigo: '7311-4/00', descricao: 'Agências de publicidade' },
  { codigo: '7319-0/02', descricao: 'Promoção de vendas' },
  { codigo: '7420-0/01', descricao: 'Atividades de produção de fotografias, exceto aérea e submarina' },
  // Serviços administrativos
  { codigo: '7911-2/00', descricao: 'Agências de viagens' },
  { codigo: '8121-4/00', descricao: 'Limpeza em prédios e em domicílios' },
  { codigo: '8219-9/99', descricao: 'Preparação de documentos e serviços especializados de apoio administrativo não especificados anteriormente' },
  // Educação e saúde
  { codigo: '8512-1/00', descricao: 'Educação infantil - pré-escola' },
  { codigo: '8593-7/00', descricao: 'Ensino de idiomas' },
  { codigo: '8599-6/04', descricao: 'Treinamento em desenvolvimento profissional e gerencial' },
  { codigo: '8630-5/03', descricao: 'Atividade médica ambulatorial restrita a consultas' },
  { codigo: '8650-0/04', descricao: 'Atividades de fisioterapia' },
  // Outros serviços
  { codigo: '9313-1/00', descricao: 'Atividades de condicionamento físico' },
  { codigo: '9511-8/00', descricao: 'Reparação e manutenção de computadores e de equipamentos periféricos' },
  { codigo: '9602-5/01', descricao: 'Cabeleireiros, manicure e pedicure' },
];

/** Palavras usadas para montar nomes de empresa. */
export const PALAVRAS_EMPRESA: readonly string[] = [
  'Aurora', 'Horizonte', 'Ipê', 'Bandeirante', 'Atlântico', 'Pioneira', 'Alvorada', 'Cristal', 'Estrela', 'Vitória',
  'Planalto', 'Litoral', 'Sertão', 'Tropical', 'Central', 'União', 'Progresso', 'Primavera', 'Girassol', 'Andorinha',
  'Maré', 'Farol', 'Cedro', 'Jacarandá', 'Boa Vista', 'Nova Era', 'Pôr do Sol', 'Brisa', 'Vertente', 'Âncora',
];

/** Ramos usados na razão social e no nome fantasia. */
export const RAMOS_EMPRESA: readonly string[] = [
  'Comércio', 'Serviços', 'Distribuidora', 'Tecnologia', 'Logística', 'Alimentos', 'Construções', 'Consultoria',
  'Transportes', 'Engenharia', 'Soluções', 'Representações', 'Indústria', 'Participações', 'Empreendimentos',
];
