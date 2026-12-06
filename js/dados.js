// Massa fictícia da demonstração. Segue o servidor de desenvolvimento do sistema,
// com algumas pessoas a mais para as telas ficarem preenchidas.
function criarDados() {
  const mes = (desloca) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + desloca);
    return `${d.getFullYear()}-${dois(d.getMonth() + 1)}`;
  };
  const nomeDoMes = (c) => MESES[Number(c.slice(5, 7)) - 1].toLowerCase();
  const anterior = mes(-1);
  const atual = mes(0);

  const condominios = [
    { id: 1, nome: 'Residencial Aurora', cnpj: '00000000000101', rua: 'Rua Exemplo', numero: 100, bairro: 'Centro', cidade: 'São Paulo', uf: 'SP', cep: '', descricao: 'Duas torres, salão de festas e academia.' },
    { id: 2, nome: 'Residencial Jardim', cnpj: '00000000000202', rua: 'Rua das Flores', numero: 250, bairro: 'Vila Nova', cidade: 'São Paulo', uf: 'SP', cep: '', descricao: '' },
    { id: 3, nome: 'Residencial Horizonte', cnpj: '00000000000303', rua: 'Rua do Mirante', numero: 40, bairro: 'Mooca', cidade: 'São Paulo', uf: 'SP', cep: '', descricao: '' },
  ];

  const apartamentos = [
    [1, 1, 'A', 101, '1º', '101'], [2, 1, 'A', 102, '1º', '102'], [3, 1, 'A', 201, '2º', '201'],
    [4, 2, 'A', 101, '1º', ''], [5, 2, 'A', 102, '1º', ''], [6, 1, 'B', 101, '1º', '111'],
    [7, 1, 'B', 102, '1º', '112'], [8, 1, 'A', 202, '2º', '202'], [9, 3, 'A', 101, '1º', ''],
  ].map(([id, condominioId, bloco, numero, andar, interfone]) => ({ id, condominioId, bloco, numero, andar, interfone }));

  const pessoa = (id, nome, email, telefone = '', cpf = '') => ({ id, nome, email, telefone, cpf, foto: null, dataCadastro: deslocar({ dias: -60 + id }) });
  const usuarios = [
    pessoa(1, 'Ricardo Alves', 'ricardo@exemplo.com', '11999990001'),
    pessoa(2, 'Paula Mendes', 'paula@exemplo.com', '11999990002'),
    pessoa(3, 'José Santos', 'jose@exemplo.com', '11999990003'),
    pessoa(4, 'Ana Costa', 'ana@exemplo.com', '11999990004'),
    pessoa(5, 'Bruno Rocha', 'bruno@exemplo.com'),
    pessoa(6, 'Clara Nunes', 'clara@exemplo.com', '11999990006'),
    pessoa(7, 'Daniel Freitas', 'daniel@exemplo.com'),
    pessoa(8, 'Elisa Martins', 'elisa@exemplo.com'),
    pessoa(9, 'Marcos Lima', 'marcos@exemplo.com', '11999990009'),
    pessoa(10, 'Fernanda Oliveira', 'fernanda@exemplo.com', '11999990010'),
    pessoa(11, 'João Pereira', 'joao@exemplo.com', '11999990011'),
    pessoa(12, 'Camila Duarte', 'camila@exemplo.com', '11999990012'),
    pessoa(13, 'Pedro Antunes', 'pedro@exemplo.com'),
  ];

  const vinculo = (id, usuarioId, condominioId, papel, apartamentoId, status = 'Aprovado', extra = {}) =>
    ({ id, usuarioId, condominioId, papel, apartamentoId, status, criadaEm: deslocar({ dias: -40 + id }), motivo: '', ...extra });
  const vinculos = [
    vinculo(1, 1, 1, 'SINDICO', null),
    vinculo(2, 2, 2, 'SINDICO', null),
    vinculo(3, 3, 1, 'PORTARIA', null),
    vinculo(4, 4, 1, 'MORADOR', 1),
    vinculo(5, 5, 2, 'MORADOR', 4),
    vinculo(6, 1, 2, 'MORADOR', 5),
    vinculo(7, 6, 1, 'MORADOR', 2, 'Aguardando', { criadaEm: deslocar({ horas: -5 }) }),
    vinculo(8, 8, 3, 'SINDICO', null),
    vinculo(9, 9, 1, 'MORADOR', 3),
    vinculo(10, 10, 1, 'MORADOR', 6),
    vinculo(11, 11, 1, 'PORTARIA', null),
    vinculo(12, 12, 1, 'PORTARIA', null, 'Aguardando', { criadaEm: deslocar({ dias: -1 }) }),
    vinculo(13, 13, 1, 'MORADOR', 7, 'Recusado', { motivo: 'Unidade informada não confere.' }),
  ];

  const ocupacoes = [[1, 4, 1, 'PROPRIETARIO'], [2, 9, 3, 'LOCATARIO'], [3, 10, 6, 'PROPRIETARIO'], [4, 5, 4, 'PROPRIETARIO'], [5, 6, 5, 'LOCATARIO']]
    .map(([id, vinculoId, apartamentoId, tipo]) => ({ id, vinculoId, apartamentoId, tipo, responsavelFinanceiro: 'true', inicio: deslocar({ dias: -30 }), fim: null }));

  const areascomuns = [
    { id: 1, condominioId: 1, nome: 'Salão de festas', tipo: 'Festa', capacidade: 40 },
    { id: 2, condominioId: 1, nome: 'Churrasqueira', tipo: 'Lazer', capacidade: 25 },
    { id: 3, condominioId: 1, nome: 'Academia', tipo: 'Esporte', capacidade: 12 },
    { id: 4, condominioId: 1, nome: 'Quadra poliesportiva', tipo: 'Esporte', capacidade: 14 },
    { id: 5, condominioId: 2, nome: 'Churrasqueira', tipo: 'Lazer', capacidade: 20 },
  ];

  const reservas = [
    { id: 1, condominioId: 1, areaComumId: 1, usuarioId: 4, motivo: 'Aniversário', inicio: deslocar({ dias: 7, hora: 14 }), fim: deslocar({ dias: 7, hora: 18 }), recorrencia: 'Nenhuma' },
    { id: 2, condominioId: 1, areaComumId: 2, usuarioId: 9, motivo: 'Almoço em família', inicio: deslocar({ dias: 2, hora: 12 }), fim: deslocar({ dias: 2, hora: 14 }), recorrencia: 'Nenhuma' },
    { id: 3, condominioId: 1, areaComumId: 4, usuarioId: 10, motivo: 'Jogo de vôlei', inicio: deslocar({ dias: 1, hora: 18 }), fim: deslocar({ dias: 1, hora: 20 }), recorrencia: 'Semanal' },
  ];

  const visitante = (id, nome, documento, telefone, usuarioId, foto = null) =>
    ({ id, condominioId: 1, nome, documento, telefone, email: '', foto, criadoPor: usuarioId, dataRegistro: deslocar({ dias: -15 + id }) });
  const visitantes = [
    visitante(1, 'Carlos Pereira', '12345678900', '11999998888', 4, 'assets/camera/visitante.jpg'),
    visitante(2, 'Mariana Souza', '23456789011', '11988887777', 4),
    visitante(3, 'Rafael Lima', '34567890122', '11977776666', 10),
    visitante(4, 'Eduardo Ramos', '45678901233', '11966665555', 9),
    visitante(5, 'Juliana Martins', '56789012344', '', 4),
  ];

  const visita = (id, visitanteId, apartamentoId, autorizadoPor, status, inicio, fim, extra = {}) =>
    ({ id, condominioId: 1, visitanteId, apartamentoId, autorizadoPor, status, inicio, fim, entrada: null, saida: null, motivo: null, ...extra });
  const visitas = [
    visita(1, 1, 1, 4, 'AUTORIZADA', deslocar({ minutos: -10 }), deslocar({ horas: 3 })),
    visita(2, 2, 1, 4, 'AUTORIZADA', deslocar({ minutos: 25 }), deslocar({ horas: 4 })),
    visita(3, 4, 3, 9, 'LIBERADA_PELA_PORTARIA', deslocar({ minutos: -30 }), deslocar({ horas: 2 })),
    visita(4, 3, 6, 10, 'ENTRADA_REGISTRADA', deslocar({ horas: -2 }), deslocar({ horas: 3 }), { entrada: deslocar({ minutos: -70 }) }),
    visita(5, 5, 1, 4, 'FINALIZADA', deslocar({ dias: -1, hora: 15 }), deslocar({ dias: -1, hora: 19 }), { entrada: deslocar({ dias: -1, hora: 15 }), saida: deslocar({ dias: -1, hora: 17 }) }),
  ];

  const encomendas = [
    { id: 1, condominioId: 1, apartamentoId: 1, codigo: 'AUR-001', descricao: 'Caixa pequena', status: 'Na portaria', recebidaEm: deslocar({ dias: -1, hora: 10 }), retiradaEm: null },
    { id: 2, condominioId: 2, apartamentoId: 4, codigo: 'JAR-001', descricao: 'Envelope', status: 'Na portaria', recebidaEm: deslocar({ dias: -2, hora: 11 }), retiradaEm: null },
    { id: 3, condominioId: 1, apartamentoId: 1, codigo: 'BR123456789', descricao: 'Pacote médio', status: 'Na portaria', recebidaEm: deslocar({ horas: -3 }), retiradaEm: null },
    { id: 4, condominioId: 1, apartamentoId: 3, codigo: 'AUR-002', descricao: 'Envelope registrado', status: 'Na portaria', recebidaEm: deslocar({ horas: -6 }), retiradaEm: null },
    { id: 5, condominioId: 1, apartamentoId: 6, codigo: 'AUR-003', descricao: 'Caixa grande', status: 'Retirada', recebidaEm: deslocar({ dias: -4, hora: 9 }), retiradaEm: deslocar({ dias: -3, hora: 19 }) },
  ];

  const ocorrencias = [
    { id: 1, condominioId: 1, autorId: 4, categoria: 'Manutenção', descricao: 'Lâmpada queimada no hall', status: 'Aberta', visibilidade: 'CONDOMINIO', resposta: '', criadaEm: deslocar({ dias: -2, hora: 8 }) },
    { id: 2, condominioId: 1, autorId: 9, categoria: 'Barulho', descricao: 'Barulho depois das 22h no bloco A', status: 'Em andamento', visibilidade: 'RESTRITA', resposta: 'Vamos conversar com a unidade.', criadaEm: deslocar({ dias: -5, hora: 23 }) },
    { id: 3, condominioId: 1, autorId: 10, categoria: 'Segurança', descricao: 'Portão da garagem demorando a fechar', status: 'Resolvida', visibilidade: 'PORTARIA', resposta: 'Motor regulado pela manutenção.', criadaEm: deslocar({ dias: -12, hora: 18 }) },
  ];

  const cobranca = (id, apartamentoId, competencia, valor, dia, condominioId = 1) =>
    ({ id, condominioId, apartamentoId, competencia, descricao: `Taxa condominial de ${nomeDoMes(competencia)}`, valor, vencimento: `${competencia}-${dois(dia)}` });
  const cobrancas = [
    cobranca(1, 1, anterior, 450, 10), cobranca(2, 1, atual, 450, 10), cobranca(3, 3, anterior, 450, 10),
    cobranca(4, 3, atual, 450, 10), cobranca(5, 6, atual, 520, 10), cobranca(6, 4, atual, 380, 15, 2),
  ];
  const pagamentos = [
    { id: 1, condominioId: 1, cobrancaId: 1, valor: 450, dataPagamento: `${anterior}-09`, formaPagamento: 'PIX', confirmadoPorId: 1 },
  ];
  const despesas = [
    { id: 1, condominioId: 1, descricao: 'Manutenção do elevador', categoria: 'Manutenção', valor: 980, vencimento: deslocar({ dias: 6 }).slice(0, 10), dataPagamento: null },
    { id: 2, condominioId: 1, descricao: 'Limpeza da caixa d’água', categoria: 'Limpeza', valor: 320, vencimento: deslocar({ dias: -8 }).slice(0, 10), dataPagamento: deslocar({ dias: -9 }).slice(0, 10) },
    { id: 3, condominioId: 1, descricao: 'Energia das áreas comuns', categoria: 'Energia', valor: 1240.5, vencimento: deslocar({ dias: 11 }).slice(0, 10), dataPagamento: null },
  ];

  const dispositivos = [
    { id: 1, condominioId: 1, deviceId: 'condominio-esp32-01', nome: 'condominio-esp32-01', localizacao: 'Entrada principal', areaComumId: null, status: 'ATIVADO', serie: 'DEMO-0001', ativadoEm: deslocar({ dias: -45 }) },
    { id: 2, condominioId: 1, deviceId: 'condominio-esp32-02', nome: 'Portão da garagem', localizacao: 'Garagem, subsolo', areaComumId: null, status: 'ATIVADO', serie: 'DEMO-0002', ativadoEm: deslocar({ dias: -20 }) },
  ];

  const movimentos = [];
  let numero = 0;
  [[2, 14], [1, 18]].forEach(([dispositivoId, quantos]) => {
    for (let i = quantos; i >= 1; i--) {
      const segundos = -(i * (dispositivoId === 1 ? 410 : 1290)) + (dispositivoId === 1 ? 390 : 800);
      movimentos.push({ id: ++numero, dispositivoId, em: deslocar({ segundos }) });
    }
  });
  movimentos.sort((a, b) => a.em.localeCompare(b.em)).forEach((m, i) => (m.id = i + 1));

  const comandos = [
    { id: 1, dispositivoId: 1, em: deslocar({ dias: -1, hora: 15 }), solicitadoPor: 3, visitaId: 5 },
    { id: 2, dispositivoId: 1, em: deslocar({ minutos: -68 }), solicitadoPor: 3, visitaId: 4 },
  ];

  return {
    condominios, apartamentos, usuarios, vinculos, ocupacoes, areascomuns, reservas, visitantes, visitas,
    encomendas, ocorrencias, cobrancas, pagamentos, despesas, dispositivos, movimentos, comandos,
  };
}

// Contas oferecidas no seletor da barra do protótipo.
const CONTAS_DE_EXEMPLO = [
  { email: 'ricardo@exemplo.com', rotulo: 'Síndico · Ricardo' },
  { email: 'jose@exemplo.com', rotulo: 'Porteiro · José' },
  { email: 'ana@exemplo.com', rotulo: 'Morador · Ana' },
  { email: 'paula@exemplo.com', rotulo: 'Síndica · Paula' },
  { email: 'clara@exemplo.com', rotulo: 'Aguardando · Clara' },
  { email: 'daniel@exemplo.com', rotulo: 'Conta nova · Daniel' },
];
