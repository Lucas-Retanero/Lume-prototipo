function calendar(id) {
  let r = get('spaces', id),
    [y, m] = month.split('-').map(Number),
    first = new Date(y, m - 1, 1).getDay(),
    days = new Date(y, m, 0).getDate();
  let cal =
    '<div class="dategrid">' +
    ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((x) => '<b>' + x + '</b>').join('') +
    '<i></i>'.repeat(first);
  for (let i = 1; i <= days; i++) {
    let date = month + '-' + String(i).padStart(2, '0');
    cal +=
      '<button ' +
      (date < day ? 'disabled' : '') +
      ' data-cmd="day|' +
      date +
      '" class="' +
      (date === chosen ? 'on' : '') +
      '">' +
      i +
      '</button>';
  }
  let times = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
  return (
    head('Reservas', r.nome, 'Escolha o dia e um período de duas horas.') +
    '<div class="card"><div class="split">' +
    btn('‹', 'month|-1', 'chip') +
    '<b>' +
    new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) +
    '</b>' +
    btn('›', 'month|1', 'chip') +
    '</div>' +
    cal +
    '</div></div><h2>Horários disponíveis</h2><div class="grid">' +
    times
      .map((t) => {
        let a = chosen + 'T' + t,
          b = chosen + 'T' + String(+t.slice(0, 2) + 2).padStart(2, '0') + ':00';
        let blocked = conflict(id, a, b);
        return (
          '<button class="chip ' +
          (slot === t ? 'on' : '') +
          '" ' +
          (blocked ? 'disabled' : '') +
          ' data-cmd="slot|' +
          t +
          '">' +
          t +
          (blocked ? ' · ocupado' : '') +
          '</button>'
        );
      })
      .join('') +
    '</div>' +
    (slot
      ? act('Solicitar reserva', 'reserve/' + id)
      : note('Selecione um horário para continuar.'))
  );
}
function conflict(id, a, b) {
  if (activeMaintenance(id, a, b)) return true;
  return db.books.some(
    (x) =>
      x.area == id &&
      ['Aprovada', 'Aguardando'].includes(x.status) &&
      x.inicio < b &&
      x.fim > a,
  );
}
function reserve(id) {
  return (
    head('Reserva · revisão', get('spaces', id).nome) +
    '<div class="card">' +
    kv('Data', fmt('data', chosen)) +
    kv('Início', slot) +
    kv('Término', Number(slot.slice(0, 2)) + 2 + ':00') +
    kv('Responsável', me().nome) +
    '</div><form data-form="reserve">' +
    field('motivo') +
    field('recorrencia', 'Sem repetição', { choices: ['Sem repetição'] }) +
    tip(
      'Evolução proposta · o síndico analisa a solicitação. O período fica indisponível enquanto aguarda decisão.',
    ) +
    '<button class="primary">Confirmar solicitação</button></form>'
  );
}
