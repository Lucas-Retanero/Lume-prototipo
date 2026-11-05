document
  .querySelector('#profile-select')
  .addEventListener('change', (event) => profileSwitch(event.target.value));
document.addEventListener('change', (event) => {
  if (event.target.id === 'condo-scope' && role === 3) {
    activeCondo = event.target.value;
    go('home', true);
  }
});
document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-cmd]');
  if (target?.dataset.cmd.startsWith('read-notice|')) {
    const id = Number(target.dataset.cmd.split('|')[1]);
    const notice = get('notices', id);
    if (notice && visible('notices', notice)) {
      db.readNotices[uid] ||= [];
      if (!db.readNotices[uid].includes(id)) db.readNotices[uid].push(id);
      save();
      render();
      notify('Leitura confirmada.');
    }
  }
});
