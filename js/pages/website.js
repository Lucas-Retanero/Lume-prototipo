function websitePage(slug) {
  const pages = db.pages.filter((p) => p.status === 'Publicado');
  const main = pages.find((p) => p.slug === 'inicio');
  const selected = slug ? pages.find((p) => p.slug === slug) : main;
  if (slug && !selected)
    return (
      '<div class="pad">' +
      head('Site', 'Página indisponível', 'Esta página foi retirada de publicação.') +
      act('Voltar ao site', 'website') +
      '</div>'
    );
  const title = selected?.titulo || 'Bem-vindo ao Lume.';
  const copy = selected?.mensagem || 'Acompanhe os serviços e a vida em condomínio.';
  return (
    '<div class="website"><header class="site-header">' +
    brand +
    '<span class="site-brand">' +
    E(db.site.nome) +
    '</span>' +
    '<div>' +
    act('Convivência', 'webpage/convivencia', 'quiet') +
    act(
      role < 0 ? 'Acessar minha conta' : 'Voltar ao sistema',
      role < 0 ? 'login' : 'home',
      'primary',
    ) +
    '</div></header>' +
    '<section class="site-hero"><div><span class="ey">Condomínio inteligente · por perto, sempre</span><h1>' +
    E(title) +
    '</h1><p>' +
    E(copy) +
    '</p>' +
    act(
      role < 0 ? 'Conhecer as experiências' : 'Abrir meus serviços',
      role < 0 ? 'demo' : 'services',
      'primary',
    ) +
    '<div class="site-benefits"><span>Espaços compartilhados</span><span>Rotina organizada</span><span>Convivência próxima</span></div></div><div class="site-art">' +
    art('feliz', '') +
    scenescape +
    '</div></section>' +
    '<section class="site-section"><span class="ey">O condomínio na palma da mão</span><h2>Mais tempo para viver o seu lar.</h2><div class="grid">' +
    [
      [
        'cal',
        'Reserve um espaço',
        'Consulte a agenda antes de reunir as pessoas que você gosta.',
      ],
      ['pass', 'Receba suas visitas', 'Acompanhe as autorizações com a portaria.'],
      ['box', 'Acompanhe suas encomendas', 'Consulte o recebimento e o histórico de retirada.'],
    ]
      .map(
        ([i, t, d]) =>
          '<article class="site-feature">' +
          icon(i) +
          '<h3>' +
          t +
          '</h3><p>' +
          d +
          '</p></article>',
      )
      .join('') +
    '</div></section>' +
    (pages.some((p) => p.slug !== 'inicio')
      ? '<section class="site-section"><h2>Conheça o Lume</h2>' +
        pages
          .filter((p) => p.slug !== 'inicio')
          .map((p) =>
            row(p.titulo, 'Conteúdo publicado pela administração', 'webpage/' + p.slug, 'sun'),
          )
          .join('') +
        '</section>'
      : '') +
    '<footer class="site-footer">' +
    brand +
    '<p>' +
    E(db.site.resumo) +
    '</p><a href="mailto:' +
    E(db.site.contato) +
    '">' +
    E(db.site.contato) +
    '</a><small>Conteúdo demonstrativo · gestão de publicação local</small></footer></div>'
  );
}
