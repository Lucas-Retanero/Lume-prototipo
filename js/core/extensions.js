function evolutionPage(p, id) {
  const pages = {
    admin: adminCenter,
    approvals: approvalsPage,
    permissions: permissionsPage,
    entities: entitiesPage,
    policies: policiesPage,
    siteconfig: siteConfig,
  };
  if (p === 'website' || p === 'webpage') return websitePage(id);
  if (pages[p]) return pages[p]();
  return null;
}
function extraDetails(m, r) {
  let result = '';
  if (m === 'notices' && role < 2) {
    const read = (db.readNotices[uid] || []).includes(r.id);
    result += btn(
      read ? 'Leitura confirmada' : 'Confirmar leitura',
      'read-notice|' + r.id,
      'outline',
    );
  }
  if (m === 'notices' && role >= 2)
    result += kv(
      'Confirmações de leitura',
      Object.values(db.readNotices).filter((ids) => ids.includes(r.id)).length,
    );
  if (m === 'pages' && r.status === 'Publicado')
    result += act('Ver página publicada', 'webpage/' + r.slug, 'outline');
  if (m === 'spaces' && role >= 2)
    result += '<h2>Manutenções</h2>' + linked('maintenance', (x) => x.area == r.id);
  if (m === 'users' && role === 3)
    result += '<h2>Solicitações de suporte</h2>' + linked('tickets', (x) => x.usuario == r.id);
  return result;
}
function handleEvolutionForm(form, values) {
  if (!['policies', 'siteconfig'].includes(form.dataset.form)) return false;
  if (role !== 3) {
    msg('Ação restrita ao administrador.');
    return true;
  }
  if (form.dataset.form === 'policies') {
    const rules = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, Number(v)]));
    if (
      !Number.isInteger(rules.antecedencia) ||
      rules.antecedencia < 0 ||
      rules.antecedencia > 30 ||
      !Number.isInteger(rules.duracao) ||
      rules.duracao < 1 ||
      rules.duracao > 14 ||
      !Number.isInteger(rules.limite) ||
      rules.limite < 1 ||
      rules.limite > 20
    ) {
      msg('Revise os limites informados.');
      return true;
    }
    db.policy = rules;
    db.log.unshift(stamp() + ' · ' + me().nome + ' · Regras de reserva atualizadas');
  } else {
    db.site = {
      nome: values.nome.trim(),
      contato: values.email.trim(),
      resumo: values.resumo.trim(),
    };
    db.log.unshift(stamp() + ' · ' + me().nome + ' · Informações do site atualizadas');
  }
  save();
  actorDrafts.delete(uid + ':' + route);
  notify('Configurações salvas.');
  return true;
}
