const scenescape =
  '<svg class="tower" viewBox="0 0 550 245" fill="none" stroke="#986d4c" stroke-width="1.5" aria-hidden="true"><path d="M0 234h550M25 234V112l97-36 98 36v122M17 113l105-42 106 42M49 234v-92h39v92m20 0v-92h39v92m20 0v-92h32v92M240 234V44l102-28 105 28v190M232 45l110-34 114 34M259 71h35v27h-35zm59 0h35v27h-35zm63 0h35v27h-35zm-122 55h35v27h-35zm59 0h35v27h-35zm63 0h35v27h-35zm-72 108v-53h54v53M465 234v-78l32-18 39 18v78"/></svg>';
function publicFrame(body) {
  const caption =
    route === 'login' || route === 'recover'
      ? [
          'Bem-vindo de volta.',
          'Entre para acompanhar sua unidade, seus visitantes e suas reservas.',
        ]
      : route === 'signup' || route === 'join' || route === 'unitpick'
        ? ['Seu lugar no Aurora.', 'Crie sua conta e solicite o vínculo com a sua unidade.']
        : [
            'A vida no Aurora.',
            'Os espaços, as pessoas e os cuidados que fazem parte do seu condomínio.',
          ];
  return (
    '<div class="public-frame"><aside class="public-art"><span class="ey">Lume &nbsp; / &nbsp; Condomínio inteligente</span><div>' +
    art('normal') +
    '<h2>' +
    caption[0] +
    '</h2><p>' +
    caption[1] +
    '</p></div><footer>Residencial Aurora · Campinas</footer>' +
    scenescape +
    '</aside><div class="public-main">' +
    body +
    '</div></div>'
  );
}
const cues = {
  spaces: [
    'feliz',
    'Espaços de convivência',
    'Confira a capacidade e as regras antes de escolher o horário.',
  ],
  books: [
    'normal',
    'Sua agenda',
    'O histórico mostra o que aconteceu depois de cada solicitação.',
  ],
  visits: [
    'normal',
    'Visitas com autorização',
    'Consulte o responsável e a unidade antes de liberar uma entrada.',
  ],
  parcels: [
    'feliz',
    'Na portaria',
    'O código da encomenda acompanha o registro até a retirada.',
  ],
  issues: [
    'duvida',
    'Acompanhamento',
    'Abra a ocorrência para consultar as últimas atualizações.',
  ],
  bills: [
    'normal',
    'Por competência',
    'Confira a unidade, o valor e o vencimento de cada cobrança.',
  ],
  pays: ['normal', 'Conferência', 'O pagamento está relacionado à cobrança de origem.'],
  costs: [
    'normal',
    'Prestação de contas',
    'Consulte a categoria, o vencimento e a data do pagamento.',
  ],
  users: [
    'normal',
    'Pessoas do condomínio',
    'Consulte os dados e o perfil antes de alterar um cadastro.',
  ],
  links: [
    'duvida',
    'Primeiro acesso',
    'Confira a unidade e o solicitante antes de aprovar o vínculo.',
  ],
  condos: [
    'feliz',
    'Residenciais',
    'Cada condomínio reúne os dados de endereço e as unidades vinculadas.',
  ],
  units: ['normal', 'Cada unidade', 'Identifique o apartamento pelo bloco e pelo número.'],
  services: [
    'feliz',
    'Por onde começar?',
    'Escolha um serviço para ver os registros disponíveis no seu perfil.',
  ],
  settings: [
    'normal',
    'Suas preferências',
    'Personalize os avisos e explore os estados do aplicativo.',
  ],
  profile: [
    'feliz',
    'Sua conta',
    'Confira os dados de contato e as preferências do seu perfil.',
  ],
  scan: [
    'duvida',
    'Credencial ilustrativa',
    'Digite o código da credencial para consultar a autorização.',
  ],
  calendar: [
    'feliz',
    'Escolha um horário',
    'Os períodos ocupados ficam indisponíveis para novas solicitações.',
  ],
  reserve: ['normal', 'Antes de enviar', 'Revise a área, o horário e o motivo da reserva.'],
  instructions: [
    'normal',
    'Sua cobrança',
    'Confira os dados da unidade antes de informar um pagamento.',
  ],
  payment: [
    'normal',
    'Registro local',
    'O síndico poderá conferir o lançamento na demonstração.',
  ],
  notifications: [
    'feliz',
    'Atualizações',
    'Toque em um aviso para abrir o registro correspondente.',
  ],
  report: [
    'normal',
    'Visão financeira',
    'Os totais usam os lançamentos disponíveis para este perfil.',
  ],
};
function rail() {
  const host = $('#rail');
  if (role < 0) {
    host.innerHTML = '';
    return;
  }
  const item = (r, label, i) => act(icon(i) + E(label), r, route === r ? 'active' : '');
  host.innerHTML =
    brand.replace(assets.normal, assets.branco) +
    (role === 3
      ? item('admin', 'Administração geral', 'grid') +
        item('approvals', 'Aprovações', 'check') +
        item('policies', 'Regras de reserva', 'cal') +
        item('siteconfig', 'Configurações do site', 'grid')
      : '') +
    '<span class="ey">Navegação</span>' +
    item('home', 'Início', 'home') +
    item('services', 'Serviços', 'grid') +
    item('notifications', 'Notificações', 'bell') +
    '<span class="ey">' +
    E(roles[role]) +
    '</span>' +
    modules[role]
      .map((m) =>
        item('list/' + m, role === 2 && m === 'users' ? 'Moradores' : S[m][0], S[m][2]),
      )
      .join('') +
    item('profile', 'Meu perfil', 'person') +
    '<div class="identity"><b>' +
    E(me().nome) +
    '</b><br><small>' +
    E(roles[role]) +
    '</small></div>';
}
function enrich(page) {
  const [p, m] = route.split('/'),
    cue = cues[m] ||
      cues[p] || [
        'normal',
        'Residencial Aurora',
        'A navegação acompanha as permissões do seu perfil.',
      ];
  if (p === 'home' && role !== 3) {
    let container = document.createElement('div');
    container.className = 'homeboard';
    let focus = [...page.children].find(
      (e) => e.tagName === 'H2' && e.textContent === 'Em destaque',
    );
    if (focus) {
      let aside = document.createElement('section');
      aside.className = 'home-highlights';
      let nodes = [...page.childNodes],
        index = nodes.indexOf(focus);
      nodes.slice(index).forEach((n) => aside.append(n));
      let split = page.querySelector('.split');
      if (split) {
        let group = document.createElement('section');
        page.insertBefore(container, split);
        while (container.nextSibling) group.append(container.nextSibling);
        container.append(group, aside);
      } else page.append(aside);
    }
    return;
  }
  const addMobile = ['services', 'list', 'calendar', 'scan', 'instructions'].includes(p);
  if (addMobile) {
    let hint = document.createElement('div');
    hint.className = 'moment';
    hint.innerHTML =
      art(cue[0], '') + '<div><strong>' + E(cue[1]) + '</strong><p>' + E(cue[2]) + '</p></div>';
    let heading = page.querySelector('h1');
    heading?.after(hint);
  }
  if (
    [
      'detail',
      'form',
      'reserve',
      'calendar',
      'policies',
      'siteconfig',
      'settings',
      'security',
      'scan',
      'instructions',
      'payment',
      'editprofile',
      'adminsettings',
      'preferences',
      'notifications',
    ].includes(p)
  ) {
    let main = document.createElement('section');
    main.className = 'desk-main';
    while (page.firstChild) main.append(page.firstChild);
    let shell = document.createElement('div');
    shell.className = 'desktop-zone';
    let info = document.createElement('aside');
    info.className = 'side-art';
    info.innerHTML =
      '<span class="ey">Guia do Lumi</span>' +
      art(cue[0], '') +
      '<h3>' +
      E(cue[1]) +
      '</h3><p>' +
      E(cue[2]) +
      '</p>' +
      act('Central de serviços', 'services', 'quiet');
    shell.append(main, info);
    page.append(shell);
  }
}
function finishPage() {
  document.body.dataset.auth = role < 0 ? 'no' : 'yes';
  document.body.dataset.route = route.split('/')[0];
  rail();
  $('#profile-select').value = role < 0 ? 'public' : String(role);
  restoreDraft();
  $('#location').textContent =
    role < 0
      ? 'Lume · Site público'
      : roles[role] + ' / ' + ($('#screen h1')?.textContent || 'Início');
  let screen = $('#screen');
  if (role >= 0) enrich(screen.querySelector('.pad'));
  if (lastPage !== route) {
    screen.classList.remove('enter');
    void screen.offsetWidth;
    screen.classList.add('enter');
    screen.focus({ preventScroll: true });
    lastPage = route;
  }
}
document.addEventListener('focusin', (e) => {
  if (e.target.name === 'senha') {
    const mascot = e.target.closest('.auth')?.querySelector('.login-art img');
    mascot?.setAttribute('src', assets.privado);
  }
});
document.addEventListener('focusout', (e) => {
  if (e.target.name === 'senha') {
    const container = e.target.closest('.auth');
    const mascot = container?.querySelector('.login-art img');
    mascot?.setAttribute(
      'src',
      container?.querySelector('[data-form="signup"]') ? assets.acolher : assets.branco,
    );
  }
});
let touchOrigin = null;
document.addEventListener(
  'touchstart',
  (e) => {
    if (route === 'intro') {
      touchOrigin = [e.touches[0].clientX, e.touches[0].clientY];
    }
  },
  { passive: true },
);
document.addEventListener(
  'touchend',
  (e) => {
    if (route !== 'intro' || !touchOrigin) return;
    let dx = e.changedTouches[0].clientX - touchOrigin[0],
      dy = e.changedTouches[0].clientY - touchOrigin[1];
    touchOrigin = null;
    if (Math.abs(dx) > 50 && Math.abs(dy) < Math.abs(dx) / 2) {
      stage = Math.max(0, Math.min(2, stage + (dx < 0 ? 1 : -1)));
      render();
    }
  },
  { passive: true },
);
let lastPage = '';
