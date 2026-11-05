function render() {
  let content = '';
  if (role < 0) {
    content = publicPage();
    if (!content) {
      route = 'welcome';
      content = publicPage();
    }
  } else {
    let [p, m, id] = route.split('/');
    if (['list', 'detail', 'form'].includes(p)) {
      let r = get(m, id);
      content = !allowed(m)
        ? state('denied')
        : p === 'list'
          ? list(m)
          : p === 'detail'
            ? r && visible(m, r)
              ? detail(m, r)
              : state('denied')
            : (id ? r && canEdit(m, r) : writableMod(m))
              ? form(m, id)
              : state('denied');
    } else content = other(p, m);
    content =
      '<header class="bar">' +
      (role === 3
        ? '<label class="scope-label"><span class="sr-only">Escopo do condomínio</span><select id="condo-scope"><option value="all">Todos os condomínios</option>' +
          db.condos
            .filter((c) => c.status === 'Ativo')
            .map(
              (c) =>
                '<option value="' +
                c.id +
                '" ' +
                (activeCondo == c.id ? 'selected' : '') +
                '>' +
                E(c.nome) +
                '</option>',
            )
            .join('') +
          '</select></label>'
        : '') +
      (route === 'home'
        ? brand
        : btn(icon('back') + '<span class="sr-only">Voltar</span>', 'back', 'chip') + brand) +
      act(
        icon('bell') +
          '<span style="position:absolute;clip-path:inset(50%)">Notificações</span>',
        'notifications',
        'chip',
      ) +
      '</header><div class="pad">' +
      content +
      '</div>';
  }
  $('#screen').innerHTML =
    role < 0 && !['website', 'webpage'].includes(route.split('/')[0])
      ? publicFrame(content)
      : content;
  $('#screen').scrollTop = 0;
  nav();
  document.title = 'Lume · ' + ($('#screen h1')?.textContent || 'Início');
  finishPage();
}
