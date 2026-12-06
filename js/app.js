// Desenho das telas e tratamento dos eventos.
const TELAS_PUBLICAS = ['SITE', 'BOAS_VINDAS', 'INTRO', 'LOGIN', 'CADASTRO'];
let chaveDesenhada = null;

// Atualiza o que mudou sem recriar a página: foco, rolagem e animações continuam onde estavam.
function conciliar(atual, novo) {
  const antigos = [...atual.childNodes];
  const novos = [...novo.childNodes];
  novos.forEach((n, i) => {
    const a = antigos[i];
    if (!a) atual.appendChild(n);
    else if (a.nodeType !== n.nodeType || a.nodeName !== n.nodeName || a.namespaceURI !== n.namespaceURI) atual.replaceChild(n, a);
    else if (a.nodeType !== 1) { if (a.nodeValue !== n.nodeValue) a.nodeValue = n.nodeValue; }
    else conciliarElemento(a, n);
  });
  antigos.slice(novos.length).forEach((a) => atual.removeChild(a));
}

function conciliarElemento(a, n) {
  [...a.attributes].forEach((x) => { if (!n.hasAttribute(x.name)) a.removeAttribute(x.name); });
  [...n.attributes].forEach((x) => { if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value); });
  const valor = a.nodeName === 'TEXTAREA' ? n.textContent : a.nodeName === 'INPUT' && a.type !== 'file' ? n.getAttribute('value') ?? '' : null;
  conciliar(a, n);
  if (valor !== null && a.value !== valor) a.value = valor;
  if (a.nodeName === 'SELECT') a.value = a.querySelector('option[selected]')?.value ?? '';
}

function escrever(destino, html, recriar) {
  const molde = document.createElement('template');
  molde.innerHTML = html;
  if (recriar) destino.replaceChildren(molde.content);
  else conciliar(destino, molde.content);
}

function ajustarSessao() {
  if (!autenticado()) {
    if (!TELAS_PUBLICAS.includes(App.rota.pagina)) trocar(telaInicialSemSessao());
    return;
  }
  if (['BOAS_VINDAS', 'INTRO', 'LOGIN', 'CADASTRO'].includes(App.rota.pagina)) trocar('INICIO');
  const ativo = condominioAtivo();
  if (!ativo && meusCondominios().length) usarCondominio(meusCondominios()[0].id);
  else if (ativo && !ativo.papeis.includes(App.sessao.papel)) App.sessao.papel = ativo.papeis[0];
}

function render() {
  ajustarSessao();
  const chave = [JSON.stringify(App.rota), App.sessao.usuarioId, App.sessao.condominioId, App.modo].join('|');
  const recriar = chave !== chaveDesenhada;
  chaveDesenhada = chave;
  const conteudo = (Telas[App.rota.pagina] || Telas.INICIO)();
  const brinde = App.aviso ? `<div class="brinde" role="status">${icone('check')}${esc(App.aviso)}</div>` : '';
  escrever(document.getElementById('app'), autenticado() ? moldura(conteudo) : conteudo + brinde, recriar);
  escrever(document.getElementById('camada'), desenharDialogo(), !App.dialogo);
  atualizarPalco();
}

function agir(nome, argumento) {
  if (App.menu && nome !== 'menu' && nome !== 'escolher') App.menu = null;
  Acoes[nome]?.(argumento);
  salvar();
  render();
}

document.addEventListener('click', (e) => {
  const alvo = e.target.closest('#tela [data-ac]');
  if (alvo) {
    if (!alvo.disabled) agir(alvo.dataset.ac, alvo.dataset.a);
    return;
  }
  if (App.menu && !e.target.closest('.suspensa, .ancora')) {
    App.menu = null;
    render();
  }
});

let compondo = false;
function aoDigitar(alvo) {
  const { campo: nome, dialogo } = alvo.dataset;
  if (nome) {
    App.tela.campos[nome] = alvo.value;
    delete App.tela.erros[nome];
  } else if (dialogo && App.dialogo) App.dialogo.campos[dialogo] = alvo.value;
  else if ('menuBusca' in alvo.dataset) App.buscaDoMenu = alvo.value;
  else return;
  // Nos campos numéricos e de data o navegador controla o cursor: não redesenhar durante a digitação.
  if (!compondo && !['number', 'date', 'month', 'datetime-local'].includes(alvo.type)) render();
}
document.addEventListener('input', (e) => aoDigitar(e.target));
document.addEventListener('compositionstart', () => (compondo = true));
document.addEventListener('compositionend', (e) => { compondo = false; aoDigitar(e.target); });

document.addEventListener('change', (e) => {
  const alvo = e.target;
  if (alvo.dataset.foto && alvo.files?.[0]) lerFoto(alvo.files[0], alvo.dataset.foto);
  else if (alvo.dataset.dialogo || ['date', 'month', 'datetime-local', 'number'].includes(alvo.type)) { aoDigitar(alvo); render(); }
});

// A fotografia é reduzida e fica apenas neste navegador.
function lerFoto(arquivo, destino) {
  const leitor = new FileReader();
  leitor.onload = () => {
    const imagem = new Image();
    imagem.onload = () => {
      const escala = Math.min(1, 480 / Math.max(imagem.width, imagem.height));
      const tela = document.createElement('canvas');
      tela.width = Math.round(imagem.width * escala);
      tela.height = Math.round(imagem.height * escala);
      tela.getContext('2d').drawImage(imagem, 0, 0, tela.width, tela.height);
      const dados = tela.toDataURL('image/jpeg', 0.82);
      if (destino === 'perfil') eu().foto = dados;
      else App.tela.campos[destino] = dados;
      salvar();
      render();
    };
    imagem.onerror = () => { mensagem('Aviso', 'Escolha um arquivo de imagem.', 'atencao'); render(); };
    imagem.src = leitor.result;
  };
  leitor.readAsDataURL(arquivo);
}

document.addEventListener('submit', (e) => e.preventDefault());

document.addEventListener('keydown', (e) => {
  const alvo = e.target;
  if (e.key === 'Escape' && (App.dialogo || App.menu)) {
    if (App.dialogo) fecharDialogo();
    App.menu = null;
    return render();
  }
  if (e.key === 'Enter' && alvo.nodeName === 'INPUT') {
    const formulario = alvo.closest('form[data-enviar]');
    if (formulario) { e.preventDefault(); agir(formulario.dataset.enviar); }
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && alvo.matches?.('article[data-ac]')) {
    e.preventDefault();
    return agir(alvo.dataset.ac, alvo.dataset.a);
  }
  if (App.modo === 'desktop' && autenticado()) {
    if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); agir('voltar'); }
    else if (e.key === 'F5') { e.preventDefault(); agir('recarregar'); }
  }
});

// O mascote fecha os olhos enquanto a senha é digitada.
const ehSenha = (el) => el.matches?.('.acesso input[data-campo="senha"], .acesso input[data-campo="confirmacao"]');
document.addEventListener('focusin', (e) => { if (ehSenha(e.target) && !App.focoNaSenha) { App.focoNaSenha = true; render(); } });
document.addEventListener('focusout', (e) => { if (ehSenha(e.target)) { App.focoNaSenha = false; setTimeout(render, 0); } });

carregar();
iniciarPalco();
if (autenticado()) trocar('INICIO');
else trocar(telaInicialSemSessao());
render();
