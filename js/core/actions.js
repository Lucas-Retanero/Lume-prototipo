function nextId(m) {
  return Math.max(0, ...db[m].map((x) => x.id)) + 1;
}
function msg(s) {
  dialog('Confira os dados', '<p>' + E(s) + '</p>');
}
function setstatus(m, id, s) {
  let r = get(m, id);
  if (r) {
    const issue = transitionError(m, r, s);
    if (issue) return msg(issue);
  }
  if (!r || !transitions(m, r).some((x) => x[1] === s))
    return msg('Esta ação não está disponível.');
  r.status = s;
  if (m === 'parcels' && s === 'Retirada') r.retirada = day + 'T15:30';
  if (m === 'visits' && s === 'Entrou') r.ultimaVisita = day + 'T15:30';
  if (m === 'links' && s === 'Aprovado') {
    db.links
      .filter((x) => x.id !== r.id && x.usuario === r.usuario && x.status === 'Aprovado')
      .forEach((x) => (x.status = 'Substituído'));
    get('users', r.usuario).unidade = r.unidade;
  }
  if (m === 'pays' && s === 'Conferido') {
    r.confirmado = uid;
    settle(r.cobranca);
  }
  record(m, r, s);
  end();
  render();
  notify('Alteração confirmada.');
}
function settle(id) {
  let bill = get('bills', id);
  if (bill) {
    let sum = db.pays
      .filter((x) => x.cobranca == id && x.status === 'Conferido')
      .reduce((a, r) => a + Number(r.valor), 0);
    bill.status = sum >= bill.valor ? 'Paga' : 'Pendente';
  }
}
function cmd(s) {
  let [k, a, b, c] = s.split('|');
  switch (k) {
    case 'close':
      end();
      break;
    case 'back':
      back();
      break;
    case 'next':
      if (stage < 2) {
        stage++;
        render();
      } else go('signup');
      break;
    case 'enter':
      if (db.users[+a].status !== 'Ativo') return msg('Conta desativada.');
      enter(roles.indexOf(db.users[+a].papel), db.users[+a].id);
      break;
    case 'logout':
      sessionKey++;
      routeScroll.clear();
      role = -1;
      stack = [];
      stage = 0;
      go('login', true);
      break;
    case 'filter':
      filter = a;
      render();
      break;
    case 'month': {
      let [y, m] = month.split('-').map(Number),
        d = new Date(y, m - 1 + +a, 1);
      let v = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      if (v >= day.slice(0, 7)) {
        month = v;
        chosen = v === day.slice(0, 7) ? day : v + '-01';
        slot = '';
        render();
      }
      break;
    }
    case 'day':
      chosen = a;
      slot = '';
      render();
      break;
    case 'slot':
      slot = a;
      render();
      break;
    case 'join':
      selectedCond = +a;
      go('unitpick');
      break;
    case 'unitpick': {
      let r = { id: nextId('links'), usuario: pendingUser, unidade: +a, status: 'Aguardando' };
      db.links.push(r);
      save();
      go('pending');
      break;
    }
    case 'confirm': {
      let r = get(a, b),
        t = transitions(a, r).find((x) => x[1] === c);
      if (t)
        dialog(
          t[0] + '?',
          '<p>' +
            E(title(a, r)) +
            '</p>' +
            kv('Novo status', c) +
            btn('Confirmar', 'status|' + a + '|' + b + '|' + c, 'primary'),
        );
      break;
    }
    case 'status':
      setstatus(a, b, c);
      break;
    case 'pay': {
      if (db.pays.some((x) => x.cobranca == a && x.status === 'Em conferência'))
        return msg('Já existe um pagamento aguardando conferência.');
      go('payment/' + a);
      break;
    }
    case 'permission': {
      if (role !== 3) return;
      let r = get('users', a);
      if (r.id === uid)
        return msg('Use outra conta administrativa para alterar seu próprio perfil.');
      dialog(
        'Alterar permissões',
        '<form data-form="permission" data-id="' +
          r.id +
          '">' +
          field('papel', r.papel) +
          '<button class="primary">Confirmar perfil</button></form>',
      );
      break;
    }
    case 'toggle':
      db.prefs[uid] = db.prefs[uid] === false;
      save();
      render();
      break;
  }
}
