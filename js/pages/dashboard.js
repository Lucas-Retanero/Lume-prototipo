function home() {
  if (role === 3) return adminHome();
  const quick = [
    ['spaces', 'visits', 'parcels', 'issues'],
    ['visits', 'parcels'],
    ['links', 'books', 'issues', 'costs'],
    ['condos', 'users', 'links', 'units'],
  ][role];
  let hero = [
    [
      'Sua unidade',
      'Bloco ' + get('units', unit())?.bloco + ' · ' + get('units', unit())?.numero,
      'Conheça seu apartamento',
      'detail/units/' + unit(),
    ],
    ['Controle de acesso', 'Visitantes esperados', 'Consulte as autorizações', 'list/visits'],
    ['Gestão local', 'Solicitações de vínculo', 'Revise os pedidos de moradores', 'list/links'],
    [
      'Administração',
      'Condomínios ativos',
      db.condos.filter((r) => r.status === 'Ativo').length + ' empreendimento(s)',
      'list/condos',
    ],
  ][role];
  let tasks = [
    ['parcels', 'books'],
    ['visits', 'parcels'],
    ['books', 'links'],
    ['links', 'users'],
  ][role];
  let metrics =
    role === 2
      ? [
          [
            db.books.filter((r) => r.status === 'Aguardando').length,
            'Reservas em análise',
            'list/books',
          ],
          [
            db.issues.filter((r) => r.status !== 'Resolvida').length,
            'Ocorrências abertas',
            'list/issues',
          ],
        ]
      : role === 3
        ? [
            [
              db.condos.filter((r) => r.status === 'Ativo').length,
              'Condomínios ativos',
              'list/condos',
            ],
            [
              db.users.filter((r) => r.status === 'Ativo').length,
              'Contas ativas',
              'list/users',
            ],
          ]
        : role === 1
          ? [
              [
                db.visits.filter((r) => r.status === 'Autorizado').length,
                'Visitas esperadas',
                'list/visits',
              ],
              [
                db.parcels.filter((r) => r.status === 'Na portaria').length,
                'Encomendas na portaria',
                'list/parcels',
              ],
            ]
          : [];
  return (
    head(
      roles[role] + '  /  Início',
      'Olá, ' + me().nome.split(' ')[0] + '.',
      role === 0
        ? 'Seu dia no Residencial Aurora.'
        : role === 1
          ? 'Acompanhe o movimento da portaria.'
          : 'Acompanhe a gestão do condomínio.',
    ) +
    act(
      '<div><span class="ey">' +
        hero[0] +
        '</span><b>' +
        hero[1] +
        '</b><small>' +
        hero[2] +
        ' →</small></div>' +
        art('feliz', ''),
      hero[3],
      'hero',
    ) +
    (metrics.length
      ? '<div class="grid">' +
        metrics
          .map(([n, t, d]) =>
            act('<strong class="metric">' + n + '</strong>' + E(t), d, 'tile'),
          )
          .join('') +
        '</div>'
      : '') +
    '<div class="split"><h2>Acesso rápido</h2>' +
    act('Ver todos', 'services', 'chip') +
    '</div><div class="grid">' +
    quick.map((m) => tile(S[m][0], 'list/' + m, S[m][2])).join('') +
    '</div><h2>Em destaque</h2>' +
    tasks
      .map((m) => {
        let r = db[m].find((x) => visible(m, x));
        return r
          ? row(
              title(m, r),
              r.status + ' · ' + summary(m, r),
              'detail/' + m + '/' + r.id,
              S[m][2],
            )
          : '';
      })
      .join('')
  );
}
function services() {
  if (role === 3) return adminCenter();
  return (
    head(roles[role], 'Central de serviços', 'Escolha o que deseja fazer.') +
    '<div class="grid">' +
    modules[role].map((m) => tile(S[m][0], 'list/' + m, S[m][2])).join('') +
    '</div>' +
    (role === 1
      ? row('Validar credencial', 'Leitura ilustrativa e busca manual', 'scan', 'pass')
      : '') +
    (role !== 1
      ? row(
          role === 0 ? 'Minhas finanças' : 'Relatório financeiro',
          'Resumo e movimentações',
          'report',
          'chart',
        )
      : '')
  );
}
