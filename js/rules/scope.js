function recordCondo(m, record) {
  if (!record) return null;
  if (m === 'condos') return record.id;
  if (record.cond) return Number(record.cond);
  if (record.unidade) return get('units', record.unidade)?.cond;
  if (record.area) return get('spaces', record.area)?.cond;
  if (record.cobranca) return recordCondo('bills', get('bills', record.cobranca));
  if (record.usuario) return recordCondo('users', get('users', record.usuario));
  return null;
}
function scopeVisible(m, r) {
  if (m === 'pages') return role === 3;
  const condo = recordCondo(m, r);
  if (role === 3 && activeCondo !== 'all' && condo !== Number(activeCondo)) return false;
  if ([1, 2].includes(role) && condo && condo !== recordCondo('users', me())) return false;
  if (m === 'notices' && role < 2) {
    return (
      r.status === 'Publicado' &&
      ['Todos', roles[role]].includes(r.publico) &&
      condo === recordCondo('users', me())
    );
  }
  if (m === 'tickets' && role < 2) return r.usuario === uid;
  return true;
}
function expandedTransitions(m, r) {
  if (!visible(m, r)) return [];
  if (m === 'notices' || m === 'pages') {
    if (role < 2 || (m === 'pages' && role !== 3)) return [];
    return r.status === 'Publicado'
      ? [['Retirar de publicação', 'Rascunho']]
      : [['Publicar', 'Publicado']];
  }
  if (m === 'maintenance' && role >= 2) {
    return r.status === 'Programada'
      ? [
          ['Iniciar manutenção', 'Em andamento'],
          ['Cancelar manutenção', 'Cancelada'],
        ]
      : r.status === 'Em andamento'
        ? [['Concluir manutenção', 'Concluída']]
        : [];
  }
  if (m === 'tickets' && role >= 2) {
    return r.status === 'Aberta'
      ? [['Iniciar atendimento', 'Em atendimento']]
      : r.status === 'Em atendimento'
        ? [['Resolver solicitação', 'Resolvida']]
        : [];
  }
  return [];
}
function expandedEdit(m, r) {
  if (!visible(m, r)) return false;
  if (['pages', 'maintenance', 'notices'].includes(m)) {
    return writableMod(m) && !['Concluída', 'Cancelada'].includes(r.status);
  }
  if (m === 'tickets') return role >= 2 || (r.usuario === uid && r.status === 'Aberta');
  return null;
}
