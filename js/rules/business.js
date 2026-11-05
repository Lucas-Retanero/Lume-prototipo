function activeMaintenance(area, start, end) {
  return db.maintenance.some(
    (r) =>
      r.area == area &&
      ['Programada', 'Em andamento'].includes(r.status) &&
      r.inicio < end &&
      r.fim > start,
  );
}
function reservationError(area, start, end, owner = uid) {
  if (get('spaces', area)?.status !== 'Ativa') return 'Esta área está indisponível.';
  if (activeMaintenance(area, start, end))
    return 'Este período está bloqueado para manutenção.';
  const hours = (new Date(end) - new Date(start)) / 3600000;
  if (!(hours > 0) || hours > db.policy.duracao)
    return 'A reserva deve durar até ' + db.policy.duracao + ' horas.';
  const days = (new Date(start) - new Date(day + 'T00:00')) / 86400000;
  if (days < db.policy.antecedencia)
    return 'Solicite com pelo menos ' + db.policy.antecedencia + ' dia(s) de antecedência.';
  const count = db.books.filter(
    (r) => r.usuario == owner && ['Aguardando', 'Aprovada'].includes(r.status),
  ).length;
  if (count >= db.policy.limite)
    return 'O responsável atingiu o limite de ' + db.policy.limite + ' reservas ativas.';
  return '';
}
function businessError(m, d, id) {
  const current = get(m, id);
  for (const [key, value] of Object.entries(d)) {
    if (typeof value === 'string' && !optional.includes(key) && !value.trim())
      return 'Preencha os campos obrigatórios.';
    if (rel[key] && value) {
      const linked = get(rel[key], value);
      if (!linked || ['Desativado', 'Arquivado'].includes(linked.status))
        return 'Escolha um vínculo ativo para ' + names[key] + '.';
      if (!scopeVisible(rel[key], linked))
        return 'O registro relacionado pertence a outro condomínio.';
    }
  }
  if (
    m === 'units' &&
    db.units.some(
      (r) =>
        r.id != id &&
        r.status !== 'Arquivado' &&
        r.cond == d.cond &&
        norm(r.bloco) === norm(d.bloco) &&
        r.numero == d.numero,
    )
  ) {
    return 'Já existe um apartamento com este bloco e número no condomínio.';
  }
  if (
    m === 'visits' &&
    recordCondo('users', get('users', d.usuario)) !==
      recordCondo('units', get('units', d.unidade))
  ) {
    return 'O responsável e a unidade devem pertencer ao mesmo condomínio.';
  }
  if (m === 'links') {
    if (get('users', d.usuario)?.papel !== 'Morador')
      return 'O vínculo residencial deve apontar para um morador.';
    if (
      db.links.some(
        (r) =>
          r.id != id &&
          r.usuario == d.usuario &&
          r.unidade == d.unidade &&
          ['Aguardando', 'Aprovado'].includes(r.status),
      )
    ) {
      return 'Já existe uma solicitação ativa para esta pessoa e unidade.';
    }
  }
  if (m === 'parcels') {
    if (db.parcels.some((r) => r.id != id && r.codigo === d.codigo && r.status !== 'Arquivado'))
      return 'O código da encomenda já foi cadastrado.';
    if (d.retirada && d.retirada < d.recebida)
      return 'A retirada deve acontecer depois do recebimento.';
  }
  if (m === 'bills') {
    if (
      db.bills.some(
        (r) =>
          r.id != id &&
          r.unidade == d.unidade &&
          r.competencia === d.competencia &&
          norm(r.descricao) === norm(d.descricao) &&
          r.status !== 'Arquivado',
      )
    )
      return 'Esta cobrança já existe para a unidade e competência.';
    if (current && db.pays.some((r) => r.cobranca == id))
      return 'Uma cobrança com pagamentos mantém seus dados financeiros. Registre uma nova cobrança para um lançamento diferente.';
  }
  if (m === 'pays') {
    if (current?.status === 'Conferido')
      return 'O pagamento conferido fica preservado no histórico.';
    const bill = get('bills', d.cobranca);
    const paid = db.pays
      .filter(
        (r) =>
          r.id != id &&
          r.cobranca == d.cobranca &&
          ['Conferido', 'Em conferência'].includes(r.status),
      )
      .reduce((sum, r) => sum + Number(r.valor), 0);
    if (!bill || Number(d.valor) <= 0 || paid + Number(d.valor) > Number(bill.valor))
      return 'O valor ultrapassa o saldo disponível da cobrança.';
    if (d.dataPagamento > day)
      return 'A data do pagamento deve ser até a data de referência da demonstração.';
  }
  if (m === 'books' && !current) {
    const issue = reservationError(d.area, d.inicio, d.fim, d.usuario);
    if (issue) return issue;
  }
  if (m === 'maintenance') {
    if (d.fim <= d.inicio) return 'O término precisa ser posterior ao início.';
    if (
      db.books.some(
        (r) =>
          r.area == d.area &&
          ['Aguardando', 'Aprovada'].includes(r.status) &&
          r.inicio < d.fim &&
          r.fim > d.inicio,
      )
    )
      return 'Há uma reserva neste período. Resolva a reserva antes de programar a manutenção.';
    if (
      db.maintenance.some(
        (r) =>
          r.id != id &&
          r.area == d.area &&
          ['Programada', 'Em andamento'].includes(r.status) &&
          r.inicio < d.fim &&
          r.fim > d.inicio,
      )
    )
      return 'Já existe manutenção programada para este intervalo.';
  }
  if (
    m === 'pages' &&
    (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.slug) ||
      db.pages.some((r) => r.id != id && r.slug === d.slug))
  )
    return 'Use um endereço único com letras minúsculas, números e hífens.';
  if (
    m === 'cars' &&
    db.cars.some(
      (r) => r.id != id && r.status !== 'Arquivado' && norm(r.placa) === norm(d.placa),
    )
  )
    return 'Esta placa já está cadastrada.';
  if (m === 'tickets' && role < 2) d.resposta = '';
  return '';
}
function transitionError(m, r, status) {
  if (m === 'tickets' && status === 'Resolvida' && !r.resposta?.trim())
    return 'Adicione uma resposta antes de resolver a solicitação.';
  if (m === 'links' && status === 'Aprovado') {
    if (get('units', r.unidade)?.status !== 'Ativo') return 'A unidade precisa estar ativa.';
    if (get('users', r.usuario)?.status !== 'Ativo')
      return 'O morador precisa ter uma conta ativa.';
  }
  if (status === 'Arquivado') {
    if (m === 'condos' && db.units.some((x) => x.cond == r.id && x.status === 'Ativo'))
      return 'Este condomínio ainda possui unidades ativas.';
    if (
      m === 'units' &&
      (db.links.some((x) => x.unidade == r.id && x.status === 'Aprovado') ||
        db.bills.some(
          (x) => x.unidade == r.id && x.status !== 'Paga' && x.status !== 'Arquivado',
        ))
    )
      return 'Resolva os vínculos e as cobranças em aberto antes de arquivar a unidade.';
    if (
      m === 'spaces' &&
      db.books.some((x) => x.area == r.id && ['Aguardando', 'Aprovada'].includes(x.status))
    )
      return 'Esta área possui reservas ativas.';
    if (m === 'bills' && db.pays.some((x) => x.cobranca == r.id))
      return 'Preserve a cobrança com pagamentos no histórico financeiro.';
  }
  return '';
}
