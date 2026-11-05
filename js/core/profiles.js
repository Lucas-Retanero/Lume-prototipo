function captureDraft() {
  const formNode = $('#screen form');
  if (!formNode || role < 0) return;
  actorDrafts.set(uid + ':' + route, Object.fromEntries(new FormData(formNode)));
}
function restoreDraft() {
  const values = actorDrafts.get(uid + ':' + route);
  if (!values) return;
  for (const [name, value] of Object.entries(values)) {
    const input = $('#screen form [name="' + name + '"]');
    if (input && !input.disabled) input.value = value;
  }
}
function profileSwitch(value) {
  captureDraft();
  end();
  if (value === 'public') {
    sessionKey++;
    role = -1;
    uid = 1;
    stack = [];
    activeCondo = 'all';
    go('website', true);
    return;
  }
  const nextRole = Number(value);
  const actor = db.users.find(
    (user) => user.papel === roles[nextRole] && user.status === 'Ativo',
  );
  if (!actor) return msg('Este perfil está sem uma conta ativa na demonstração.');
  const destination = route;
  role = nextRole;
  uid = actor.id;
  sessionKey++;
  stack = [];
  activeCondo = 'all';
  const [kind, module, id] = destination.split('/');
  const entityRoute = ['list', 'detail', 'form'].includes(kind);
  const record = get(module, id);
  let keep =
    entityRoute &&
    allowed(module) &&
    (kind === 'list' || (record && visible(module, record))) &&
    (kind !== 'form' || (record ? canEdit(module, record) : writableMod(module)));
  if (['home', 'services', 'profile', 'notifications', 'settings'].includes(kind)) keep = true;
  if (kind === 'admin' && nextRole === 3) keep = true;
  go(keep ? destination : 'home', true);
}
