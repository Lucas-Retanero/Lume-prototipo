function field(k, v = '', opts = {}) {
  let label = opts.label || names[k] || k,
    req = opts.optional ? '' : ' required',
    lock = opts.lock ? ' disabled' : '',
    choices = opts.choices;
  if (rel[k] && !choices)
    choices = db[rel[k]]
      .filter((x) => !['Desativado', 'Arquivado'].includes(x.status) && scopeVisible(rel[k], x))
      .map((x) => [x.id, title(rel[k], x)]);
  if (!choices)
    choices = {
      papel: roles,
      categoria: opts.category,
      formaPagamento: ['Pix', 'Boleto', 'Transferência', 'Dinheiro'],
      recorrencia: ['Sem repetição', 'Semanal', 'Mensal'],
    }[k];
  let control;
  if (['mensagem', 'resposta', 'descricao', 'regras'].includes(k)) {
    return (
      '<label>' +
      E(label) +
      '<textarea name="' +
      k +
      '"' +
      req +
      lock +
      ' maxlength="' +
      (k === 'mensagem' ? 2000 : k === 'resposta' ? 1000 : 255) +
      '">' +
      E(v) +
      '</textarea></label>'
    );
  }
  if (k === 'publico') choices = ['Todos', 'Morador', 'Portaria'];
  if (k === 'prioridade') choices = ['Normal', 'Alta'];
  if (choices)
    control =
      '<select name="' +
      k +
      '"' +
      req +
      lock +
      '>' +
      choices
        .map((pair) => {
          let [id, t] = Array.isArray(pair) ? pair : [pair, pair];
          return (
            '<option value="' +
            E(id) +
            '" ' +
            (String(id) === String(v) ? 'selected' : '') +
            '>' +
            E(t) +
            '</option>'
          );
        })
        .join('') +
      '</select>';
  else {
    let type =
      {
        cpf: 'text',
        cnpj: 'text',
        senha: 'password',
        email: 'email',
        telefone: 'tel',
        numero: 'number',
        capacidade: 'number',
        valor: 'number',
        inicio: 'datetime-local',
        fim: 'datetime-local',
        recebida: 'datetime-local',
        retirada: 'datetime-local',
        criada: 'datetime-local',
        vencimento: 'date',
        dataPagamento: 'date',
        competencia: 'month',
        foto: 'url',
      }[k] || 'text';
    let limits = {
      senha: 50,
      rua: 80,
      cidade: 80,
      bairro: 80,
      tipo: 50,
      categoria: 50,
      codigo: 50,
      foto: 255,
      motivo: 30,
      recorrencia: 30,
      nome: 100,
      documento: 20,
      telefone: 20,
      descricao: 255,
      bloco: 10,
      andar: 10,
      interfone: 10,
    };
    control =
      '<input name="' +
      k +
      '" type="' +
      type +
      '" value="' +
      E(v) +
      '"' +
      req +
      lock +
      (limits[k] ? ' maxlength="' + limits[k] + '"' : '') +
      (k === 'dataPagamento'
        ? ' max="' + day + '"'
        : k === 'recebida' || k === 'retirada'
          ? ' max="' + day + 'T23:59"'
          : k === 'inicio' || k === 'fim'
            ? ' min="' + day + 'T00:00"'
            : '') +
      (k === 'telefone'
        ? ' minlength="8"'
        : k === 'documento'
          ? ' minlength="5"'
          : k === 'nome'
            ? ' minlength="' +
              (route === 'signup' || route.includes('spaces') || route.includes('visits')
                ? '3'
                : route.includes('users')
                  ? '2'
                  : '1') +
              '"'
            : k === 'descricao' && route.includes('issues')
              ? ' minlength="10"'
              : '') +
      (type === 'number'
        ? k === 'valor'
          ? ' min="0.01" step="0.01"'
          : ' min="1" step="1"'
        : '') +
      (k === 'cpf'
        ? ' pattern="[0-9]{11}" title="Informe os 11 dígitos do CPF"'
        : k === 'cnpj'
          ? ' pattern="[0-9]{14}" title="Informe 14 dígitos"'
          : k === 'senha'
            ? ' minlength="6" autocomplete="off"'
            : '') +
      '>';
  }
  return '<label>' + E(label) + control + '</label>';
}
const defaults = {
  cond: 1,
  unidade: 1,
  usuario: 1,
  area: 1,
  confirmado: 3,
  cobranca: 1,
  papel: 'Morador',
  competencia: '2026-11',
  vencimento: '2026-11-10',
  dataPagamento: day,
  recebida: day + 'T09:00',
  criada: day + 'T10:00',
  recorrencia: 'Sem repetição',
};
function form(m, id) {
  let r = get(m, id),
    d = {
      ...defaults,
      cond: recordCondo('users', me()) || 1,
      unidade: unit(),
      usuario: uid,
      confirmado: uid,
      ...(m === 'pays' ? draft : {}),
      ...r,
    };
  let keys = S[m][3].split(' ');
  if (m === 'tickets' && role < 2) keys = keys.filter((k) => k !== 'resposta');
  if (m === 'users' && id) keys = keys.filter((k) => !['papel', 'email'].includes(k));
  if (m === 'users' && !id) keys.push('senha');
  let locks =
    role < 2
      ? ['usuario', 'cond', ...(role === 0 ? ['unidade', 'cobranca', 'valor'] : [])]
      : [];
  return (
    (m === 'users' && !id
      ? tip('Evolução proposta · a API atual cadastra contas pelo fluxo público de morador.')
      : '') +
    head(S[m][0], (id ? 'Editar' : 'Adicionar') + ' ' + S[m][1].toLowerCase()) +
    provenance(m) +
    '<form data-form="entity">' +
    keys
      .map((k) =>
        field(k, d[k], {
          optional:
            (optional.includes(k) && !(k === 'email' && m === 'users')) ||
            (m === 'costs' && k === 'dataPagamento'),
          lock: locks.includes(k),
          category:
            m === 'issues'
              ? ['Manutenção', 'Convivência', 'Segurança', 'Outros']
              : ['Manutenção', 'Limpeza', 'Energia', 'Outros'],
        }),
      )
      .join('') +
    '<button class="primary">Salvar ' +
    S[m][1].toLowerCase() +
    '</button></form>'
  );
}
