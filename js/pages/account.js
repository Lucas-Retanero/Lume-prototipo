function report() {
  let bills = db.bills.filter((x) => visible('bills', x)),
    payments = db.pays.filter((x) => visible('pays', x) && x.status === 'Conferido');
  let total = (a) => a.reduce((n, r) => n + Number(r.valor), 0);
  return (
    head(
      'Financeiro',
      role === 0 ? 'Minhas finanças' : 'Relatório financeiro',
      role === 0
        ? 'Movimentações da sua unidade.'
        : 'Totais do cenário demonstrativo, em todos os períodos.',
    ) +
    '<div class="hero"><div><span class="ey">' +
    (role === 0 ? 'Em aberto' : 'Recebido') +
    '</span><b class="metric">' +
    mono(role === 0 ? total(bills.filter((x) => x.status !== 'Paga')) : total(payments)) +
    '</b></div>' +
    art('normal', '') +
    '</div>' +
    row('Cobranças', bills.length + ' lançamento(s)', 'list/bills', 'wallet') +
    row('Histórico de pagamentos', payments.length + ' conferido(s)', 'list/pays', 'clock') +
    (role >= 2
      ? row(
          'Despesas',
          mono(total(db.costs.filter((x) => visible('costs', x)))) + ' lançados',
          'list/costs',
          'chart',
        ) +
        '<div class="card">' +
        kv('Recebimentos conferidos', mono(total(payments))) +
        kv(
          'Despesas pagas',
          mono(total(db.costs.filter((x) => visible('costs', x) && x.dataPagamento))),
        ) +
        kv(
          'Saldo realizado',
          mono(total(payments) - total(db.costs.filter((x) => x.dataPagamento))),
        ) +
        '</div>'
      : '')
  );
}
function profile() {
  return (
    head(roles[role], 'Meu perfil') +
    '<div class="hero"><div><span class="ey">Sua conta</span><b>' +
    E(me().nome) +
    '</b><small>' +
    E(me().email) +
    '</small></div>' +
    art('normal', '') +
    '</div>' +
    row('Editar perfil', 'Dados de contato', 'editprofile', 'person') +
    row('Segurança', 'Alterar senha de demonstração', 'security', 'lock') +
    row('Configurações', 'Preferências e estados do aplicativo', 'settings', 'grid') +
    (role === 0
      ? row(
          'Meu condomínio',
          fmt('cond', get('units', unit())?.cond),
          'detail/condos/' + get('units', unit())?.cond,
          'building',
        ) + row('Meu apartamento', fmt('unidade', unit()), 'detail/units/' + unit(), 'home')
      : '') +
    btn('Sair da demonstração', 'logout')
  );
}
