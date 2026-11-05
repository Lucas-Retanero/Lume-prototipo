const seed = (status, props) => ({ id: 1, status, ...props });
const initial = {
  condos: [
    seed('Ativo', {
      nome: 'Residencial Aurora',
      rua: 'Rua das Acácias',
      numero: 120,
      bairro: 'Vila Aurora',
      cidade: 'Campinas',
      cnpj: '12345678000190',
    }),
  ],
  units: [
    seed('Ativo', { cond: 1, bloco: 'B', numero: 204, andar: '2º', interfone: '204' }),
    { id: 2, status: 'Ativo', cond: 1, bloco: 'A', numero: 102, andar: '1º', interfone: '102' },
  ],
  users: ['Mariana Oliveira', 'Paulo Lima', 'Helena Duarte', 'Ana Costa', 'Joana Ribeiro'].map(
    (nome, i) => ({
      id: i + 1,
      nome,
      papel: ['Morador', 'Portaria', 'Síndico', 'Administrador', 'Morador'][i],
      email: ['mariana', 'paulo', 'helena', 'ana', 'joana'][i] + '@example.com',
      cpf: '0000000000' + i,
      telefone: '1999999000' + i,
      unidade: i ? 2 : 1,
      status: 'Ativo',
    }),
  ),
  spaces: [
    seed('Ativa', {
      cond: 1,
      nome: 'Salão de Festas',
      tipo: 'Convivência',
      capacidade: 40,
      regras: 'Das 08h às 22h. Deixe o espaço organizado ao sair.',
    }),
    {
      id: 2,
      status: 'Ativa',
      cond: 1,
      nome: 'Churrasqueira',
      tipo: 'Lazer',
      capacidade: 12,
      regras: 'Das 08h às 22h. Respeite a capacidade do espaço.',
    },
  ],
  books: [
    seed('Aguardando', {
      area: 1,
      usuario: 1,
      inicio: '2026-11-14T14:00',
      fim: '2026-11-14T18:00',
      motivo: 'Almoço em família',
      recorrencia: 'Sem repetição',
    }),
  ],
  visits: [
    seed('Autorizado', {
      nome: 'Rafael Santos',
      documento: 'RG 12345678',
      telefone: '19988880001',
      email: 'rafael@example.com',
      usuario: 1,
      unidade: 1,
    }),
  ],
  parcels: [
    seed('Na portaria', {
      unidade: 1,
      codigo: 'LUM-2841',
      descricao: 'Caixa de livros',
      recebida: '2026-11-04T09:15',
    }),
  ],
  issues: [
    seed('Em análise', {
      cond: 1,
      usuario: 1,
      descricao: 'Luz do hall do bloco B',
      categoria: 'Manutenção',
      criada: '2026-11-03T18:20',
      hist: [
        '03/11/2026 · Mariana registrou a ocorrência.',
        '04/11/2026 · Helena iniciou a análise.',
      ],
    }),
  ],
  bills: [
    seed('Pendente', {
      unidade: 1,
      competencia: '2026-11',
      descricao: 'Taxa condominial',
      valor: 480,
      vencimento: '2026-11-10',
    }),
    {
      id: 2,
      status: 'Paga',
      unidade: 1,
      competencia: '2026-10',
      descricao: 'Taxa condominial',
      valor: 480,
      vencimento: '2026-10-10',
    },
  ],
  pays: [
    seed('Conferido', {
      cobranca: 2,
      valor: 480,
      dataPagamento: '2026-10-09',
      formaPagamento: 'Pix',
      confirmado: 3,
    }),
  ],
  costs: [
    seed('Paga', {
      cond: 1,
      descricao: 'Manutenção dos elevadores',
      categoria: 'Manutenção',
      valor: 320,
      vencimento: '2026-11-03',
      dataPagamento: '2026-11-03',
    }),
  ],
  links: [
    seed('Aprovado', { usuario: 1, unidade: 1 }),
    { id: 2, status: 'Aguardando', usuario: 5, unidade: 2 },
  ],
  cars: [seed('Ativo', { modelo: 'Honda Fit', placa: 'LUM2A04', vaga: 'B-18', unidade: 1 })],
  deps: [seed('Ativo', { nome: 'Lucas Oliveira', parentesco: 'Filho', unidade: 1 })],
  pets: [seed('Ativo', { nome: 'Cacau', especie: 'Gato', unidade: 1 })],
};
