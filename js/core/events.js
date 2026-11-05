document.addEventListener('click', (e) => {
  let b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.go) {
    end();
    go(b.dataset.go);
  } else if (b.dataset.cmd) cmd(b.dataset.cmd);
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'search') {
    search = e.target.value;
    $('#results').innerHTML = rows(route.split('/')[1]);
  }
});
const digest = async (v) => {
  let b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v));
  return Array.from(new Uint8Array(b), (c) => c.toString(16).padStart(2, '0')).join('');
};
const pendingForms = new WeakSet();
document.addEventListener('submit', async (e) => {
  let f = e.target;
  if (!f.dataset.form) return;
  e.preventDefault();
  if (pendingForms.has(f)) return;
  pendingForms.add(f);
  let d = Object.fromEntries(new FormData(f));
  try {
    if (handleEvolutionForm(f, d)) return;
    switch (f.dataset.form) {
      case 'login': {
        let u = db.users.find((x) => norm(x.email) === norm(d.email));
        const passwordHash = u?.hash ? await digest(d.senha) : null;
        if (f.isConnected === false) return;
        if (
          !u ||
          u.status !== 'Ativo' ||
          (u.hash ? u.hash !== passwordHash : d.senha !== 'lume123')
        )
          return msg('E-mail ou senha inválidos, ou conta desativada.');
        if (
          u.papel === 'Morador' &&
          !db.links.some((l) => l.usuario == u.id && l.status === 'Aprovado')
        ) {
          pendingUser = u.id;
          go(
            db.links.some((l) => l.usuario == u.id && l.status === 'Aguardando')
              ? 'pending'
              : 'first',
          );
          return;
        }
        enter(roles.indexOf(u.papel), u.id);
        break;
      }
      case 'signup': {
        if (db.users.some((x) => norm(x.email) === norm(d.email) || x.cpf === d.cpf))
          return msg('E-mail ou CPF já cadastrado.');
        const passwordHash = await digest(d.senha);
        if (f.isConnected === false) return;
        let u = {
          id: nextId('users'),
          nome: d.nome.trim(),
          cpf: d.cpf,
          email: d.email.trim(),
          telefone: d.telefone,
          hash: passwordHash,
          papel: 'Morador',
          status: 'Ativo',
        };
        db.users.push(u);
        pendingUser = u.id;
        save();
        go('first');
        break;
      }
      case 'recover':
        go('recovered');
        break;
      case 'entity': {
        let [, m, id] = route.split('/'),
          r = get(m, id);
        if (r ? !canEdit(m, r) : !writableMod(m)) return msg('Perfil sem permissão.');
        if (role === 0)
          Object.assign(d, { usuario: uid, unidade: unit(), cond: get('units', unit()).cond });
        if (m === 'tickets' && role < 2)
          Object.assign(d, { usuario: uid, cond: recordCondo('users', me()) });
        for (let k of Object.keys(d))
          if (rel[k] || ['numero', 'capacidade', 'valor'].includes(k)) d[k] = Number(d[k]);
        if (
          m === 'users' &&
          db.users.some(
            (x) =>
              x.id != id && (x.cpf === d.cpf || (d.email && norm(x.email) === norm(d.email))),
          )
        )
          return msg('CPF ou e-mail já cadastrado.');
        if (m === 'condos' && db.condos.some((x) => x.id != id && x.cnpj === d.cnpj))
          return msg('CNPJ já cadastrado.');
        const issue = businessError(m, d, id);
        if (issue) return msg(issue);
        if (d.senha) {
          d.hash = await digest(d.senha);
          delete d.senha;
        }
        if (
          m === 'books' &&
          (d.fim <= d.inicio ||
            db.books.some(
              (x) =>
                x.id != id &&
                x.area == d.area &&
                ['Aprovada', 'Aguardando'].includes(x.status) &&
                x.inicio < d.fim &&
                x.fim > d.inicio,
            ))
        )
          return msg(
            'Confira o período. O término deve ser posterior ao início e o espaço deve estar livre.',
          );
        let created = !r;
        if (!r) {
          r = {
            id: nextId(m),
            status:
              {
                notices: 'Rascunho',
                pages: 'Rascunho',
                maintenance: 'Programada',
                tickets: 'Aberta',
                spaces: 'Ativa',
                visits: 'Cadastrado',
                books: 'Aguardando',
                issues: 'Aberta',
                parcels: 'Na portaria',
                bills: 'Pendente',
                pays: 'Conferido',
                links: 'Aguardando',
              }[m] || 'Ativo',
          };
          db[m].push(r);
        }
        let oldBill = r.cobranca;
        Object.assign(r, d);
        if (m === 'costs') r.status = d.dataPagamento ? 'Paga' : 'Pendente';
        if (m === 'pays') {
          settle(r.cobranca);
          if (oldBill) settle(oldBill);
        }
        actorDrafts.delete(uid + ':' + route);
        record(m, r, created ? 'Cadastro realizado' : 'Dados atualizados');
        go('detail/' + m + '/' + r.id, true);
        notify('Dados salvos.');
        break;
      }
      case 'reserve': {
        let id = +route.split('/')[1],
          inicio = chosen + 'T' + slot,
          fim = chosen + 'T' + String(Number(slot.slice(0, 2)) + 2).padStart(2, '0') + ':00';
        if (!slot || conflict(id, inicio, fim))
          return msg('O período já está ocupado. Escolha outro horário.');
        const issue = reservationError(id, inicio, fim);
        if (issue) return msg(issue);
        let r = {
          id: nextId('books'),
          area: id,
          usuario: uid,
          inicio,
          fim,
          ...d,
          status: 'Aguardando',
        };
        db.books.push(r);
        record('books', r, 'Solicitação enviada');
        go('detail/books/' + r.id, true);
        notify('Reserva enviada ao síndico.');
        break;
      }
      case 'payment': {
        let id = +route.split('/')[1],
          b = get('bills', id);
        if (
          b.status === 'Paga' ||
          db.pays.some((x) => x.cobranca === id && x.status === 'Em conferência')
        )
          return msg('Esta cobrança já tem pagamento registrado.');
        let r = {
          id: nextId('pays'),
          cobranca: id,
          valor:
            b.valor -
            db.pays
              .filter((x) => x.cobranca === id && x.status === 'Conferido')
              .reduce((s, x) => s + Number(x.valor), 0),
          ...d,
          status: 'Em conferência',
        };
        db.pays.push(r);
        record('pays', r, 'Pagamento informado');
        go('detail/pays/' + r.id, true);
        break;
      }
      case 'permission': {
        let r = get('users', f.dataset.id);
        if (role !== 3 || r.id === uid) return;
        if (
          r.papel === 'Administrador' &&
          d.papel !== 'Administrador' &&
          db.users.filter((x) => x.papel === 'Administrador' && x.status === 'Ativo').length < 2
        )
          return msg('Mantenha ao menos um administrador ativo.');
        r.papel = d.papel;
        record('users', r, 'Perfil alterado para ' + d.papel);
        end();
        render();
        break;
      }
      case 'scan': {
        let r = db.visits.find(
          (x) => 'LUM-V' + String(x.id).padStart(4, '0') === d.codigo.trim().toUpperCase(),
        );
        if (!r) return msg('Credencial não encontrada. Verifique o código.');
        if (!['Autorizado', 'Entrou'].includes(r.status))
          return msg('Esta visita não tem autorização ativa.');
        go('detail/visits/' + r.id);
        break;
      }
      case 'editprofile':
        if (db.users.some((x) => x.id !== uid && norm(x.email) === norm(d.email)))
          return msg('E-mail já cadastrado.');
        Object.assign(me(), d);
        save();
        go('profile');
        notify('Perfil atualizado.');
        break;
      case 'adminsettings':
        if (role === 3) {
          db.orientacao = d.orientacao.trim();
          save();
          notify('Orientação atualizada.');
        }
        break;
      case 'security':
        me().hash = await digest(d.senha);
        save();
        go('profile');
        notify('Senha atualizada.');
        break;
    }
  } catch (err) {
    msg('Não foi possível concluir a ação. ' + err.message);
  } finally {
    pendingForms.delete(f);
  }
});
/* A visualização é uma preferência local. Trocar a largura não monta o formulário de novo. */
