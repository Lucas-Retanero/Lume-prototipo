// Barra do protótipo, molduras de cada plataforma e o equipamento simulado. Nada disto faz parte do aplicativo.
const MODOS = ['mobile', 'web', 'desktop'];
const INTERVALO_DE_MOVIMENTO = 30000;

function modoInicial() {
  const pedido = new URLSearchParams(location.search).get('modo');
  if (MODOS.includes(pedido)) return pedido;
  let guardado = null;
  try { guardado = localStorage.getItem('lume.view'); } catch { /* sem armazenamento */ }
  return MODOS.includes(guardado) ? guardado : window.innerWidth < 700 ? 'mobile' : 'web';
}

function barraDoAparelho(modo) {
  if (modo === 'mobile') {
    return `<span data-hora-curta>${agoraIso().slice(11, 16)}</span><span class="sinais"><b>5G</b><i class="sinal"></i><i class="bateria"></i></span>`;
  }
  if (modo === 'web') return '<span class="pontos-da-janela"><i></i><i></i><i></i></span><span class="endereco">Lume · versão web</span>';
  return `<span class="titulo-da-janela">${mascote('normal', { animado: false })}Lume · Condomínio Inteligente</span><span class="controles-da-janela" aria-hidden="true"><i>—</i><i>□</i><i>×</i></span>`;
}

function usarModo(modo) {
  App.modo = modo;
  try { localStorage.setItem('lume.view', modo); } catch { /* sem armazenamento */ }
  document.getElementById('aparelho').className = `aparelho ${modo}`;
  document.body.dataset.modo = modo;
  document.getElementById('barra-do-aparelho').innerHTML = barraDoAparelho(modo);
  document.querySelectorAll('[data-modo-escolha]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.modoEscolha === modo));
}

// Equipamento que recebe o próximo movimento: o que está na tela ou o primeiro ativo.
function equipamentoSimulado() {
  const ativos = App.db.dispositivos.filter((d) => d.condominioId && d.status === 'ATIVADO');
  if (autenticado() && condominioAtivo()) {
    const daqui = ativos.filter((d) => d.condominioId === App.sessao.condominioId);
    const naTela = App.rota.pagina === 'CENTRAL' ? equipamentoEscolhido() : null;
    if (naTela) return daqui.find((d) => d.id === naTela.id) || null;
    return daqui[0] || null;
  }
  return ativos[0] || null;
}

function moverAgora(dispositivo) {
  if (!dispositivo || !simularMovimento(dispositivo.id)) return false;
  if (autenticado() && ['CENTRAL', 'DISPOSITIVOS', 'EQUIPAMENTOS', 'INICIO'].includes(App.rota.pagina)) {
    if (App.rota.pagina === 'CENTRAL') App.tela.atualizadoEm = agoraIso();
    render();
    setTimeout(render, 950);
  }
  atualizarPalco();
  return true;
}

function atualizarPalco() {
  if (!App.db) return;
  const d = equipamentoSimulado();
  const recente = (marca, duracao) => !!marca && !!d && marca.dispositivoId === d.id && Date.now() - marca.em < duracao;
  const acesos = { pir: recente(App.pulso, 4000), camera: recente(App.pulso, 2200), portao: recente(App.portao, 5000) };
  Object.entries(acesos).forEach(([nome, aceso]) => document.getElementById(`led-${nome}`).classList.toggle('aceso', aceso));
  document.getElementById('simulado-nome').textContent = d ? d.deviceId : 'nenhum equipamento ativo';
  document.getElementById('simular').disabled = !d;
  const conta = document.getElementById('entrar-como');
  const email = eu()?.email || '';
  conta.value = CONTAS_DE_EXEMPLO.some((c) => c.email === email) ? email : autenticado() ? 'outra' : '';
}

function iniciarPalco() {
  const conta = document.getElementById('entrar-como');
  conta.innerHTML = `<option value="">Sem login (site e acesso)</option>${CONTAS_DE_EXEMPLO.map((c) => `<option value="${c.email}">${c.rotulo}</option>`).join('')}<option value="outra" hidden>Outra conta</option>`;
  usarModo(modoInicial());

  document.querySelectorAll('[data-modo-escolha]').forEach((botaoDeModo) => botaoDeModo.addEventListener('click', () => {
    const naEntrada = !autenticado() && ['SITE', 'BOAS_VINDAS'].includes(App.rota.pagina);
    usarModo(botaoDeModo.dataset.modoEscolha);
    if (naEntrada) trocar(telaInicialSemSessao());
    render();
  }));

  conta.addEventListener('change', () => {
    const usuario = App.db.usuarios.find((u) => u.email === conta.value);
    if (usuario) entrarComo(usuario.id);
    else sair();
    render();
    conta.blur();
  });

  document.getElementById('simular').addEventListener('click', () => moverAgora(equipamentoSimulado()));
  document.getElementById('reiniciar').addEventListener('click', () => {
    reiniciarDados();
    Object.assign(App, { pulso: null, portao: null, envio: null, aviso: null, buscaDoMenu: '' });
    trocar(telaInicialSemSessao());
    render();
  });

  setInterval(() => {
    document.querySelectorAll('[data-relogio]').forEach((el) => (el.textContent = comSegundos(agoraIso())));
    document.querySelectorAll('[data-hora-curta]').forEach((el) => (el.textContent = agoraIso().slice(11, 16)));
    atualizarPalco();
  }, 500);
  setInterval(() => { if (!document.hidden) moverAgora(equipamentoSimulado()); }, INTERVALO_DE_MOVIMENTO);
}
