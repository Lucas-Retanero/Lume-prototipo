// Telas antes do login: site público, boas-vindas, introdução, login e cadastro.
const telaInicialSemSessao = () => (App.modo === 'web' ? 'SITE' : 'BOAS_VINDAS');

function entrarComo(usuarioId) {
  App.sessao = { usuarioId, condominioId: null, papel: null };
  const condominios = meusCondominios();
  if (condominios.length) usarCondominio(condominios[0].id);
  salvar();
  if (!condominios.length) trocar('PRIMEIRO', { etapa: meusVinculos().length ? 'ACOMPANHAR' : 'COMECAR' });
  else if (condominios.length > 1) trocar('PRIMEIRO', { etapa: 'MEUS' });
  else trocar('INICIO');
}

function sair() {
  App.sessao = { usuarioId: null, condominioId: null, papel: null };
  salvar();
  trocar(telaInicialSemSessao());
}

// ---------- Site público ----------
const PRODUTOS = [
  ['Lume Access', 'Controle de acesso', 'lock', 'Sensor de presença, câmera e tranca eletrônica. O porteiro vê quem chegou, consulta visitantes esperados e autoriza a abertura do portão pelo painel.', ''],
  ['Lume Sense', 'Monitoramento de ambientes', 'chart', 'Sensores de presença e contagem de pessoas para academias, salões e outras áreas comuns, mostrando ocupação e horários de maior movimento.', 'Em planejamento'],
  ['Lume Delivery', 'Encomendas inteligentes', 'box', 'Gestão de encomendas integrada a sensores ou armários inteligentes, para acompanhar recebimentos e retiradas.', 'Em planejamento'],
  ['Lume Protect', 'Monitoramento preventivo', 'bell', 'Sensores para identificar vazamentos, consumo de energia e outras condições que pedem atenção ou manutenção.', 'Em planejamento'],
];

const arte = () => `<div class="arte">${CENARIO}${mascote('feliz')}</div>`;

const tituloSecao = (t, d) => `<div class="titulo-secao"><h2>${esc(t)}</h2>${d ? `<p>${esc(d)}</p>` : ''}</div>`;

const itemConferido = (t) => `<li>${icone('check')}<span>${esc(t)}</span></li>`;

Telas.SITE = () => {
  const logado = autenticado();
  const entrar = logado ? 'irInicio' : 'irLogin';
  const cadastrar = logado ? 'irInicio' : 'irCadastro';
  const barra = `<div class="barra-site">${marca()}<div class="acoes">${logado
    ? botao('Voltar ao painel', 'irInicio', null, { classe: 'compacto' })
    : `<button type="button" class="link"${ac('irLogin')}><span class="longo-rotulo">Entrar na minha conta</span><span class="curto-rotulo">Entrar</span></button>
       <button type="button" class="botao primario compacto"${ac('irCadastro')}><span class="longo-rotulo">Criar conta grátis</span><span class="curto-rotulo">Criar conta</span></button>`}</div></div>`;
  const heroi = `<div class="heroi"><div class="heroi-texto">
      <h1>Todo condomínio pode ser inteligente.</h1>
      <p>Plataforma gratuita de gestão condominial para síndicos, moradores e porteiros. Dispositivos inteligentes são opcionais e vendidos à parte.</p>
      <div class="pilha estreito">${logado ? botao('Voltar ao painel', 'irInicio') : botao('Cadastrar meu condomínio', 'irCadastro') + secundario('Já tenho conta', 'irLogin')}</div>
    </div>${arte()}</div>`;
  const passos = [
    ['1', 'Cadastre o condomínio', 'O síndico cria a conta e informa blocos, unidades e áreas comuns. O painel de síndico abre assim que o condomínio é cadastrado.'],
    ['2', 'Conecte moradores e equipe', 'Moradores e porteiros criam a conta, encontram o condomínio na busca e aguardam a aprovação do síndico.'],
    ['3', 'Automação opcional', 'Dispositivos inteligentes são vendidos à parte. Hoje está disponível o Lume Access, de controle de acesso.'],
  ].map(([n, t, d]) => painel(`<span class="numero">${n}</span><h3>${t}</h3><p>${d}</p>`));
  const perfis = [
    ['Síndicos', 'building', ['Cadastre e administre o condomínio sozinho', 'Aprove moradores e funcionários', 'Acompanhe ocorrências, reservas e cobranças', 'Registre despesas e pagamentos recebidos']],
    ['Moradores', 'person', ['Autorize visitantes antecipadamente', 'Acompanhe suas encomendas', 'Reserve áreas comuns', 'Registre ocorrências e acompanhe cobranças']],
    ['Porteiros', 'pass', ['Controle visitantes e entradas', 'Registre e entregue encomendas', 'Veja os visitantes esperados', 'Registre ocorrências da portaria']],
  ].map(([t, i, itens]) => painel(`<div class="cabeca-cartao">${selo(i, 'creme-claro')}<h3>${t}</h3></div><ul class="conferidos">${itens.map(itemConferido).join('')}</ul>`));
  const gratuitas = ['Cadastro do condomínio', 'Gestão de moradores', 'Gestão de funcionários', 'Cobranças e despesas', 'Reserva de áreas comuns', 'Controle de visitantes', 'Controle de encomendas', 'Registro de ocorrências'];
  const modelos = `<div class="modelos">
    <section class="modelo disponivel"><span class="etiqueta destaque-et">Disponível agora</span><h3>Gestão gratuita</h3><p>Para síndicos, moradores e porteiros.</p><hr><ul class="conferidos duas-listas">${gratuitas.map(itemConferido).join('')}</ul></section>
    <section class="modelo"><span class="etiqueta">Vendido à parte</span><h3>Automação por dispositivos</h3><p>Módulos que acompanham cada equipamento.</p><hr><ul class="conferidos">${itemConferido('Controle de acesso')}</ul><p class="rodape-modelo">Os dispositivos são vendidos à parte. Hoje, o único módulo disponível é o Lume Access.</p></section>
  </div>`;
  const catalogo = PRODUTOS.map(([n, f, i, d, s]) => painel(`<div class="cabeca-cartao">${selo(i, 'creme-claro')}<div><h3>${n}</h3><small>${f}</small></div></div><p>${d}</p>
    <div class="pe">${s ? `<span class="etiqueta">Indisponível atualmente</span><small>${s}</small>` : '<span class="etiqueta destaque-et">Disponível agora</span>'}</div>`, 'produto'));

  return pagina(`${barra}<hr>${heroi}
    <div class="respiro"></div>${tituloSecao('Como funciona')}${grade(passos, 250, 'igual')}
    <div class="respiro"></div>${tituloSecao('Para cada perfil', 'O que cada pessoa vê depende do vínculo com o condomínio.')}${grade(perfis, 250, 'igual')}
    <div class="respiro"></div>${tituloSecao('Gestão gratuita, automação à parte', 'A gestão funciona sem comprar nenhum equipamento.')}${modelos}
    <div class="respiro"></div>${tituloSecao('Catálogo de dispositivos', 'Opcionais e separados da gestão. Hoje só o Lume Access está disponível.')}${grade(catalogo, 250, 'igual')}
    <div class="respiro"></div><div class="chamada"><h2>Cadastre seu condomínio gratuitamente</h2><p>Moradores e porteiros que não encontrarem o condomínio podem indicar o Lume ao síndico.</p>
      <div class="pilha estreito">${logado ? botao('Voltar ao painel', 'irInicio') : botao('Criar conta grátis', cadastrar) + secundario('Entrar', entrar)}</div></div>
    <hr><small class="assinatura">Lume · Gestão condominial</small><small class="assinatura menor">Os produtos Lume Sense, Delivery e Protect ainda não estão à venda.</small>`, 'site');
};

// ---------- Autenticação ----------
function acesso({ titulo, descricao, cadastro = false, reacao = 'normal', inicio = false, conteudo }) {
  const vantagens = [
    ['building', 'Para quem vive o condomínio', 'Síndicos, moradores e porteiros no mesmo sistema.'],
    ['link', 'Um acesso, vários condomínios', 'Troque de condomínio sem sair da conta.'],
    ['gate', 'Lume Access', 'Automação de portaria com equipamento ativado.'],
  ];
  const expressao = App.focoNaSenha ? 'sono' : cadastro ? 'feliz' : reacao;
  return `<div class="acesso ${cadastro ? 'cadastro' : ''}">
    <div class="institucional"><div class="texto">${marca()}<h2>Gestão gratuita para o seu condomínio.</h2>
      ${vantagens.map(([i, t, d]) => `<div class="vantagem"><span>${icone(i)}</span><div><b>${t}</b><small>${d}</small></div></div>`).join('')}</div>${CENARIO}</div>
    <div class="degrade"><i class="bolha cima"></i><i class="bolha baixo"></i>
      <div class="rolavel" data-rolagem="acesso"><div class="formulario">
        ${inicio ? `<button type="button" class="voltar-inicio"${ac('irAbertura')}>${icone('back')}Voltar ao início</button>` : ''}
        <span class="marca-acesso">${marca(true)}</span>
        <div class="simbolo"><i></i><i></i>${mascote(expressao, { claro: true })}</div>
        <h1>${esc(titulo)}</h1>${descricao ? `<p>${esc(descricao)}</p>` : ''}
        ${conteudo}
      </div></div></div></div>`;
}

const linkDeAcesso = (t, a) => `<button type="button" class="link-acesso"${ac(a)}>${esc(t)}</button>`;

Telas.BOAS_VINDAS = () => acesso({
  titulo: 'Crie sua conta', descricao: 'Depois do cadastro, encontre o seu condomínio ou registre um novo.',
  conteudo: botao('Criar minha conta', 'irCadastro') + secundario('Entrar', 'irLogin') + linkDeAcesso('Conhecer o Lume', 'conhecer'),
});

Telas.INTRO = () => {
  const etapa = App.tela.etapa || 0;
  const textos = [['Gestão', ' gratuita para qualquer condomínio.'], ['Reservas,', ' visitantes e encomendas no mesmo sistema.'], ['Automação', ' opcional, com dispositivos vendidos à parte.']];
  return pagina(`${marca()}<div class="introducao">
    ${mascote(['feliz', 'duvida', 'sono'][etapa], { classe: 'grande' })}
    <p class="frase"><span>${textos[etapa][0]}</span>${textos[etapa][1]}</p>
    <div class="pontos">${textos.map((_, i) => `<i class="${i === etapa ? 'ativo' : ''}"></i>`).join('')}</div>
    <div class="pilha estreito">${botao(etapa === 2 ? 'Criar minha conta' : 'Continuar', etapa === 2 ? 'irCadastro' : 'avancarIntro')}${secundario('Já tenho conta', 'irLogin')}</div>
  </div>`);
};

Telas.LOGIN = () => {
  const t = App.tela;
  return acesso({
    titulo: 'Faça login', inicio: true, reacao: t.falha ? 'triste' : t.entrando ? 'duvida' : 'normal',
    conteudo: `<form class="pilha larga" data-enviar="entrar">
      ${t.recado ? aviso(t.recado, 'confirmacao') : ''}
      ${campo('email', 'E-mail', { dica: 'nome@exemplo.com', modo: 'email' })}
      ${campo('senha', 'Senha', { tipo: 'password', dica: 'Sua senha' })}
      ${t.falha ? aviso(t.falha, 'erro') : ''}
      ${botao(t.entrando ? 'Entrando...' : 'Entrar', 'entrar', null, { desabilitado: t.entrando })}
      ${secundario('Criar conta', 'irCadastro')}
    </form>`,
  });
};

Telas.CADASTRO = () => {
  const senha = valorDoCampo('senha');
  const confirmacao = valorDoCampo('confirmacao');
  const diferente = confirmacao && confirmacao !== senha ? 'As senhas ainda não são iguais.' : undefined;
  return acesso({
    titulo: 'Crie sua conta', descricao: 'Depois de criar a conta, você escolhe como deseja começar.', cadastro: true, inicio: true,
    conteudo: `<form class="pilha media" data-enviar="cadastrar">
      ${campo('nome', 'Nome', { limite: 100 })}
      ${campo('email', 'E-mail', { dica: 'nome@exemplo.com', modo: 'email' })}
      ${campo('senha', 'Senha', { tipo: 'password', dica: 'De 6 a 50 caracteres', limite: 50 })}
      ${campo('confirmacao', 'Confirmar senha', { tipo: 'password', dica: 'Repita a senha', limite: 50, erro: erroDoCampo('confirmacao') || diferente })}
      ${App.tela.falha ? aviso(App.tela.falha, 'erro') : ''}
      ${botao(App.tela.criando ? 'Criando conta...' : 'Criar conta', 'cadastrar', null, { desabilitado: App.tela.criando })}
      ${linkDeAcesso('Voltar ao login', 'irLogin')}${linkDeAcesso('Limpar campos', 'limparCadastro')}
    </form>`,
  });
};

Acoes.irLogin = () => ir('LOGIN');
Acoes.irCadastro = () => ir('CADASTRO');
Acoes.irInicio = () => trocar('INICIO');
Acoes.irAbertura = () => trocar(telaInicialSemSessao());
Acoes.conhecer = () => ir(App.modo === 'web' ? 'SITE' : 'INTRO');
Acoes.avancarIntro = () => (App.tela.etapa = (App.tela.etapa || 0) + 1);
Acoes.limparCadastro = () => { App.tela.campos = {}; App.tela.erros = {}; App.tela.falha = null; };

const emailValido = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

Acoes.entrar = () => {
  const t = App.tela;
  const email = valorDoCampo('email').trim().toLowerCase();
  t.erros = {};
  t.falha = null;
  if (!emailValido(email)) t.erros.email = email ? 'Informe um e-mail válido.' : 'Informe o e-mail.';
  if (!valorDoCampo('senha')) t.erros.senha = 'Informe a senha.';
  if (Object.keys(t.erros).length) return;
  t.entrando = true;
  setTimeout(() => {
    if (App.tela !== t) return;
    t.entrando = false;
    const usuario = App.db.usuarios.find((u) => u.email.toLowerCase() === email);
    if (usuario) entrarComo(usuario.id);
    else t.falha = 'E-mail ou senha incorretos.';
    render();
  }, 800);
};

Acoes.cadastrar = () => {
  const t = App.tela;
  const nome = valorDoCampo('nome').trim();
  const email = valorDoCampo('email').trim().toLowerCase();
  const senha = valorDoCampo('senha');
  t.erros = {};
  t.falha = null;
  if (nome.length < 3 || !/^[\p{L} \-'’.]+$/u.test(nome)) t.erros.nome = 'Informe o nome com 3 a 100 letras.';
  if (!emailValido(email)) t.erros.email = 'Informe um e-mail válido.';
  if (senha.length < 6) t.erros.senha = 'A senha precisa ter de 6 a 50 caracteres.';
  if (valorDoCampo('confirmacao') !== senha) t.erros.confirmacao = 'As senhas ainda não são iguais.';
  if (App.db.usuarios.some((u) => u.email.toLowerCase() === email)) t.falha = 'Já existe uma conta com este e-mail.';
  if (Object.keys(t.erros).length || t.falha) return;
  t.criando = true;
  setTimeout(() => {
    if (App.tela !== t) return;
    const id = proximoId('usuarios');
    App.db.usuarios.push({ id, nome, email, telefone: '', cpf: '', foto: null, dataCadastro: agoraIso() });
    entrarComo(id);
    render();
  }, 800);
};
