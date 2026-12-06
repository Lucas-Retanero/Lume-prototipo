const esc = (valor) =>
  String(valor ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const dois = (n) => String(n).padStart(2, '0');

const paraIso = (data) =>
  `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}T${dois(data.getHours())}:${dois(data.getMinutes())}:${dois(data.getSeconds())}`;

const agoraIso = () => paraIso(new Date());
const hojeIso = () => agoraIso().slice(0, 10);

function deslocar({ dias = 0, horas = 0, minutos = 0, segundos = 0, hora = null }) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  if (hora !== null) d.setHours(hora, 0, 0, 0);
  d.setHours(d.getHours() + horas, d.getMinutes() + minutos, d.getSeconds() + segundos);
  return paraIso(d);
}

const dataBr = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '—');
const dataHoraBr = (iso) => (iso ? `${dataBr(iso)} ${iso.slice(11, 16) || '00:00'}` : '—');
const comSegundos = (iso) => (iso ? `${dataBr(iso)} ${iso.slice(11, 19)}` : '—');
const diaEHora = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)} ${iso.slice(11, 16)}` : '—');

const moeda = (n) => 'R$ ' + Number(n || 0).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const competenciaBr = (c) => (c ? `${c.slice(5, 7)}/${c.slice(0, 4)}` : '—');

const digitos = (t) => String(t ?? '').replace(/\D/g, '');
function telefoneBr(t) {
  const d = digitos(t);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return d || '—';
}
const cnpjBr = (t) => digitos(t).replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5') || '—';
const cpfBr = (t) => digitos(t).replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4') || '—';
const cepBr = (t) => digitos(t).replace(/^(\d{5})(\d{3})$/, '$1-$2') || '—';
const documentoBr = (t) => t || '—';

const primeiroNome = (nome) => String(nome ?? '').split(' ')[0];
const iniciais = (nome) => {
  const partes = String(nome ?? '').trim().split(/\s+/);
  return ((partes[0]?.[0] ?? '') + (partes.length > 1 ? partes.at(-1)[0] : '')).toUpperCase();
};
const semAcento = (t) => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const contem = (texto, busca) => semAcento(texto).includes(semAcento(busca).trim());
const plural = (n, um, varios) => (n === 1 ? um : varios);
