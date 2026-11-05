function publicPage() {
  if (route === 'website' || route.startsWith('webpage/'))
    return websitePage(route.split('/')[1]);
  const lightBrand = brand.replace(assets.normal, assets.branco);
  let brandtop =
    '<div class="top">' +
    (route === 'welcome' ? lightBrand : brand) +
    '<small>CONDOMÍNIO INTELIGENTE</small></div>';
  if (route === 'splash')
    return (
      '<section class="welcome intro">' +
      brandtop +
      '<div class="warmart">' +
      art('normal', '') +
      '</div><h1>Lume</h1><p>Condomínio inteligente</p><div class="foot">' +
      act('Continuar', 'welcome') +
      '</div></section>'
    );
  if (route === 'welcome')
    return (
      '<section class="welcome warm">' +
      brandtop +
      '<div class="warmart">' +
      art('branco', '') +
      '</div><div class="ey" style="color:#f5d7af">CONVIVÊNCIA · CUIDADO · LAR</div><h1>Faça parte<br>do Lume.</h1><p class="copy">Seu condomínio mais perto, da portaria à porta de casa.</p><div class="foot">' +
      act('Cadastrar-se', 'signup', 'primary') +
      act('Fazer login', 'login', 'outline') +
      '<div class="welcome-links">' +
      act('Conhecer o Lume', 'intro', 'quiet') +
      act('Explorar perfis', 'demo', 'quiet') +
      '</div>' +
      '</div></section>'
    );
  if (route === 'intro') {
    let t = [
      'Reserve espaços e cadastre visitantes.',
      'Resolva as suas pendências.',
      'Mantenha o controle de acesso seguro.',
    ];
    return (
      '<section class="welcome intro">' +
      brandtop +
      '<div class="warmart">' +
      art(['feliz', 'duvida', 'sono'][stage], '') +
      '</div><div class="ey">Boas-vindas · 0' +
      (stage + 1) +
      ' / 03</div><h1>' +
      t[stage] +
      '</h1><div class="dots">' +
      ['●○○', '○●○', '○○●'][stage] +
      '</div><div class="foot">' +
      btn(stage === 2 ? 'Criar minha conta' : 'Continuar', 'next', 'primary') +
      act('Já tenho conta', 'login', 'quiet') +
      '</div></section>'
    );
  }
  if (route === 'demo')
    return (
      '<div class="pad">' +
      brand +
      head(
        'Demonstração',
        'Escolha seu perfil',
        'Cada conta tem sua própria navegação. As alterações são salvas neste navegador.',
      ) +
      roles
        .map((x, i) =>
          btn(
            icon(['home', 'pass', 'chart', 'building'][i]) +
              ' <span class="main"><strong>' +
              x +
              '</strong><small>' +
              E(db.users[i].nome) +
              '</small></span> ›',
            'enter|' + i,
            'row',
          ),
        )
        .join('') +
      act('Voltar', 'welcome', 'quiet') +
      '</div>'
    );
  if (['login', 'signup', 'recover'].includes(route)) {
    let reg = route === 'signup',
      rec = route === 'recover';
    return (
      '<div class="auth">' +
      lightBrand +
      '<div class="login-art" aria-hidden="true">' +
      art(reg ? 'acolher' : 'branco', '') +
      '</div>' +
      '<h1>' +
      (reg ? 'Cadastre-se' : rec ? 'Recuperar senha' : 'Faça login') +
      '</h1><p>' +
      (reg
        ? 'Crie sua conta de morador.'
        : rec
          ? 'Informe o e-mail cadastrado.'
          : 'Entre na sua conta de demonstração.') +
      '</p><form data-form="' +
      route +
      '">' +
      (reg ? field('nome') + field('cpf') + field('telefone', '', { optional: true }) : '') +
      field('email', route === 'login' ? 'mariana@example.com' : '') +
      (!rec ? field('senha', route === 'login' ? 'lume123' : '') : '') +
      '<button class="primary">' +
      (reg ? 'Criar conta' : rec ? 'Solicitar recuperação' : 'Entrar') +
      '</button></form>' +
      (route === 'login'
        ? act('Esqueci minha senha', 'recover', 'quiet') +
          act('Criar conta', 'signup', 'quiet') +
          act('Explorar perfis demonstrativos', 'demo', 'quiet')
        : act('Voltar ao login', 'login', 'quiet')) +
      '</div>'
    );
  }
  if (route === 'recovered')
    return publicState(
      'Solicitação recebida',
      'Em produção, você receberia as instruções no e-mail cadastrado. O envio está simulado.',
      'Voltar ao login',
      'login',
    );
  if (route === 'first')
    return publicState(
      'Bem-vindo ao Lume',
      'Agora vincule sua conta ao condomínio e à unidade em que você mora.',
      'Escolher condomínio',
      'join',
    );
  if (route === 'join' || route === 'unitpick') {
    let isCond = route === 'join',
      m = isCond ? 'condos' : 'units';
    return (
      '<div class="pad">' +
      brand +
      head(
        'Primeiro acesso · ' + (isCond ? '1/2' : '2/2'),
        isCond ? 'Seu condomínio' : 'Seu apartamento',
      ) +
      tip('Evolução proposta · a solicitação será analisada pelo síndico.') +
      db[m]
        .filter((x) => isCond || x.cond === selectedCond)
        .map((x) =>
          btn(
            '<span class="main"><strong>' +
              E(title(m, x)) +
              '</strong><small>' +
              E(summary(m, x)) +
              '</small></span> ›',
            (isCond ? 'join|' : 'unitpick|') + x.id,
            'row',
          ),
        )
        .join('') +
      '</div>'
    );
  }
  if (route === 'pending')
    return publicState(
      'Aguardando aprovação',
      db.orientacao ||
        'Seu pedido de vínculo foi encaminhado. O síndico pode analisá-lo em Serviços → Vínculos.',
      'Voltar ao login',
      'login',
    );
  return '';
}
function publicState(title, desc, label, to) {
  return (
    '<div class="pad">' +
    brand +
    '<div class="center">' +
    art('feliz') +
    '</div>' +
    head('Lume', title, desc) +
    act(label, to) +
    '</div>'
  );
}
