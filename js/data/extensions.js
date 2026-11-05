/* Propostas de evolução. Os registros continuam locais e demonstrativos. */
const expansions = {
  notices: ['Comunicados', 'Comunicado', 'bell', 'cond titulo mensagem publico', 'titulo'],
  maintenance: [
    'Manutenções',
    'Manutenção',
    'sun',
    'area titulo inicio fim descricao',
    'titulo',
  ],
  tickets: [
    'Solicitações de suporte',
    'Solicitação',
    'flag',
    'usuario cond titulo descricao prioridade resposta',
    'titulo',
  ],
  pages: ['Conteúdo do site', 'Página', 'grid', 'titulo slug mensagem', 'titulo'],
};
Object.assign(S, expansions);
Object.assign(names, {
  titulo: 'Título',
  mensagem: 'Conteúdo',
  publico: 'Público',
  prioridade: 'Prioridade',
  resposta: 'Resposta da administração',
  slug: 'Endereço da página',
});
optional.push('resposta');
for (const m of Object.keys(expansions)) proposed.add(m);
for (const list of modules) list.push('notices', 'tickets');
modules[2].push('maintenance');
modules[3].push('maintenance', 'pages', 'cars', 'deps', 'pets');
writable[0].push('tickets');
writable[1].push('tickets');
writable[2].push('notices', 'maintenance', 'tickets');
writable[3].push('notices', 'maintenance', 'tickets', 'pages', 'cars', 'deps', 'pets');

const evolutionSeed = {
  notices: [
    {
      id: 1,
      cond: 1,
      titulo: 'Cuidar dos espaços é cuidar de todos',
      mensagem:
        'Ao terminar sua reserva, recolha os objetos pessoais e deixe o espaço organizado. A convivência começa nos pequenos cuidados.',
      publico: 'Todos',
      status: 'Publicado',
    },
  ],
  maintenance: [
    {
      id: 1,
      area: 2,
      titulo: 'Revisão da churrasqueira',
      inicio: '2026-11-12T08:00',
      fim: '2026-11-12T12:00',
      descricao: 'Limpeza técnica e revisão da bancada antes da liberação do espaço.',
      status: 'Programada',
    },
  ],
  tickets: [
    {
      id: 1,
      usuario: 1,
      cond: 1,
      titulo: 'Atualização de dados da unidade',
      descricao: 'Preciso confirmar os moradores vinculados ao apartamento B 204.',
      prioridade: 'Normal',
      resposta: '',
      status: 'Aberta',
    },
  ],
  pages: [
    {
      id: 1,
      titulo: 'Mais perto do seu lar.',
      slug: 'inicio',
      mensagem:
        'Um só lugar para acompanhar o condomínio, receber pessoas e cuidar da vida em comunidade.',
      status: 'Publicado',
    },
    {
      id: 2,
      titulo: 'Nossa convivência',
      slug: 'convivencia',
      mensagem:
        'Respeito ao descanso, cuidado com os espaços e atenção às pessoas fazem do Aurora um lugar para pertencer.',
      status: 'Publicado',
    },
  ],
};
for (const [m, records] of Object.entries(evolutionSeed)) db[m] ||= structuredClone(records);
db.site ||= {
  nome: 'Lume',
  contato: 'administracao@example.com',
  resumo: 'Tecnologia que aproxima. Cuidado que acolhe.',
};
db.policy ||= { antecedencia: 0, duracao: 8, limite: 5 };
db.readNotices ||= {};
if (!db.evolutionDemo) {
  const condoId = nextId('condos');
  const unitId = nextId('units');
  const userId = nextId('users');
  db.condos.push({
    id: condoId,
    nome: 'Jardins do Sol',
    rua: 'Rua dos Ipês',
    numero: 78,
    bairro: 'Jardim Sol',
    cidade: 'Campinas',
    cnpj: '98765432000110',
    status: 'Ativo',
  });
  db.units.push({
    id: unitId,
    cond: condoId,
    bloco: 'A',
    numero: 301,
    andar: '3º',
    interfone: '301',
    status: 'Ativo',
  });
  db.users.push({
    id: userId,
    nome: 'Pedro Martins',
    papel: 'Morador',
    email: 'pedro@example.com',
    cpf: '00000000009',
    telefone: '19999990009',
    unidade: unitId,
    status: 'Ativo',
  });
  db.links.push({ id: nextId('links'), usuario: userId, unidade: unitId, status: 'Aprovado' });
  db.spaces.push({
    id: nextId('spaces'),
    cond: condoId,
    nome: 'Espaço Gourmet',
    tipo: 'Convivência',
    capacidade: 20,
    regras: 'Das 08h às 22h.',
    status: 'Ativa',
  });
  db.bills.push({
    id: nextId('bills'),
    unidade: unitId,
    competencia: '2026-11',
    descricao: 'Taxa condominial',
    valor: 560,
    vencimento: '2026-11-02',
    status: 'Pendente',
  });
  db.evolutionDemo = true;
}
save();

let activeCondo = 'all';
const actorDrafts = new Map();
