const entityRules = [
  [
    'users',
    'Nome, CPF, e-mail, telefone, foto, papéis e conta ativa.',
    'Conta pública de morador e papéis na API.',
    'Troca de perfil apenas pelo administrador. Conta desativada perde o acesso demonstrativo.',
  ],
  [
    'condos',
    'Nome, CNPJ, endereço, foto e unidades relacionadas.',
    'Cadastro, atualização e consultas.',
    'Arquivamento bloqueado enquanto houver unidades ativas.',
  ],
  [
    'units',
    'Condomínio, bloco, número, andar e interfone.',
    'Unidade relacionada ao condomínio.',
    'Bloco e número únicos por condomínio. Vínculos e débitos precisam ser resolvidos antes do arquivamento.',
  ],
  [
    'spaces',
    'Condomínio, nome, tipo, capacidade e foto.',
    'Cadastro e vínculo ao condomínio.',
    'Manutenção bloqueia a agenda. Área com reserva ativa deve ser preservada.',
  ],
  [
    'books',
    'Área comum, usuário, início, fim, motivo e recorrência.',
    'Referências ao usuário e à área.',
    'Conflitos, duração, antecedência e limite de reservas controlados antes do envio. Aprovação pelo síndico.',
  ],
  [
    'visits',
    'Nome, documento, contatos, foto, autorização e última visita.',
    'Autorização booleana.',
    'Responsável e unidade do mesmo condomínio. Entrada exige autorização, saída exige entrada.',
  ],
  [
    'parcels',
    'Apartamento, código, descrição, recebimento, retirada e status.',
    'Relação com a unidade.',
    'Código único. Retirada posterior ao recebimento e confirmada pela portaria.',
  ],
  [
    'issues',
    'Condomínio, descrição, categoria, status e criação.',
    'Registro e atualização de status.',
    'Solicitante vinculado e linha do tempo de atendimento.',
  ],
  [
    'bills',
    'Apartamento, competência, descrição, valor e vencimento.',
    'Cobrança por unidade.',
    'Evita lançamento duplicado. Cobranças com pagamentos preservam os dados financeiros.',
  ],
  [
    'pays',
    'Cobrança, valor, data, forma e confirmador.',
    'Registro administrativo de pagamento.',
    'Valor limitado ao saldo. Lançamento conferido fica preservado. Morador informa para análise.',
  ],
  [
    'costs',
    'Condomínio, descrição, categoria, valor, vencimento e pagamento.',
    'Despesa por condomínio.',
    'Status derivado da data de pagamento e saldo realizado no relatório.',
  ],
];
function entitiesPage() {
  if (role < 2) return state('denied');
  return (
    head(
      'Produto · rastreabilidade',
      'Entidades e regras',
      'Base existente e evolução proposta para a implementação multiplataforma.',
    ) +
    entityRules
      .map(
        ([m, fields, present, future]) =>
          '<details class="rule-card"><summary>' +
          icon(S[m][2]) +
          ' ' +
          S[m][0] +
          '</summary><div><p>' +
          E(fields) +
          '</p><h3>Base no código fornecido</h3><p>' +
          E(present) +
          '</p><h3>Regra proposta neste protótipo</h3><p>' +
          E(future) +
          '</p>' +
          (allowed(m) ? act('Abrir módulo', 'list/' + m, 'quiet') : '') +
          '</div></details>',
      )
      .join('') +
    tip(
      'Novos recursos propostos · comunicados, manutenção, suporte e conteúdo do site. As ações são simuladas localmente e precisam de rotas, persistência e autorização no servidor.',
    )
  );
}
function permissionsPage() {
  if (role !== 3) return state('denied');
  return (
    head(
      'Governança',
      'Permissões por perfil',
      'Matriz de navegação da experiência proposta. A autorização real deve ser aplicada no servidor.',
    ) +
    '<div class="permission-table"><table><thead><tr><th>Módulo</th>' +
    roles.map((r) => '<th>' + r + '</th>').join('') +
    '</tr></thead><tbody>' +
    Object.keys(S)
      .map(
        (m) =>
          '<tr><th>' +
          S[m][0] +
          '</th>' +
          roles
            .map(
              (r, i) =>
                '<td>' +
                (writable[i].includes(m)
                  ? 'Criar / gerir'
                  : modules[i].includes(m)
                    ? 'Consultar / agir conforme fluxo'
                    : '—') +
                '</td>',
            )
            .join('') +
          '</tr>',
      )
      .join('') +
    '</tbody></table></div>' +
    tip(
      'Ações como aprovar reserva, conferir pagamento e alterar papéis têm verificações próprias. A matriz resume o acesso aos módulos.',
    ) +
    act('Gerenciar papéis dos usuários', 'list/users') +
    act('Revisar entidades e regras', 'entities', 'outline')
  );
}
function policiesPage() {
  if (role !== 3) return state('denied');
  const nfield = (name, label, max) =>
    '<label>' +
    label +
    '<input type="number" name="' +
    name +
    '" required min="' +
    (name === 'antecedencia' ? 0 : 1) +
    '" max="' +
    max +
    '" step="1" value="' +
    db.policy[name] +
    '"></label>';
  return (
    head(
      'Governança',
      'Regras de reserva',
      'Parâmetros globais aplicados a novas solicitações.',
    ) +
    tip(
      'Evolução proposta · as regras usam a data de referência 04/11/2026 e preservam as reservas já registradas.',
    ) +
    '<form data-form="policies">' +
    nfield('antecedencia', 'Antecedência mínima em dias', 30) +
    nfield('duracao', 'Duração máxima em horas', 14) +
    nfield('limite', 'Reservas ativas por morador', 20) +
    '<button class="primary">Salvar regras</button></form>' +
    row(
      'Consultar as regras das 11 entidades',
      'Base existente e melhorias propostas',
      'entities',
      'link',
    )
  );
}
function siteConfig() {
  if (role !== 3) return state('denied');
  return (
    head(
      'Administração do site',
      'Identidade e contato',
      'Informações exibidas na experiência web pública.',
    ) +
    '<form data-form="siteconfig">' +
    field('nome', db.site.nome) +
    field('email', db.site.contato) +
    '<label>Mensagem institucional<textarea name="resumo" required maxlength="180">' +
    E(db.site.resumo) +
    '</textarea></label><button class="primary">Salvar configurações</button></form>' +
    act('Visualizar site', 'website', 'outline')
  );
}
