/* Lightweight interactions for the Faculty Directory page. */
(() => {
  const cards = [...document.querySelectorAll('.profile-card')];
  if (!cards.length) return;

  const style = document.createElement('style');
  style.textContent = `
    .page-tools{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:18px 0 24px}
    .page-tools input,.page-tools select{flex:1 1 220px;min-width:180px;padding:11px 14px;border:1px solid #cbd5e1;border-radius:8px;font:inherit;background:#fff;color:#172033;outline:none}
    .page-tools input:focus,.page-tools select:focus{border-color:#6477c8;box-shadow:0 0 0 3px rgba(100,119,200,.14)}
    .page-tools .tool-count{font-size:.9rem;opacity:.75}
    .profile-card{transition:transform .18s ease,box-shadow .18s ease}
    .profile-card:hover{transform:translateY(-3px)}
    .faculty-actions{margin-top:14px}
    .detail-btn{border:0;border-radius:7px;padding:9px 14px;background:#263b69;color:#fff;font:inherit;font-size:.9rem;cursor:pointer}
    .detail-btn:hover{filter:brightness(1.12)}
    .faculty-modal{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;background:rgba(15,23,42,.58)}
    .faculty-modal[hidden]{display:none}
    .faculty-modal-panel{position:relative;width:min(520px,100%);max-height:85vh;overflow:auto;background:#fff;color:#172033;border-radius:14px;padding:26px;box-shadow:0 20px 60px rgba(0,0,0,.25)}
    .faculty-modal-panel h2{margin:0 34px 8px 0}
    .faculty-modal-close{position:absolute;right:14px;top:12px;border:0;background:transparent;font-size:1.6rem;cursor:pointer;color:inherit}
    .faculty-modal-panel p{line-height:1.6}
    .faculty-modal-panel a{color:#293d70}
    .faculty-empty{padding:18px;border:1px dashed #aab4c5;border-radius:10px;text-align:center;opacity:.8}
    @media(prefers-reduced-motion:reduce){.profile-card{transition:none}}
  `;
  document.head.append(style);

  const header = document.querySelector('.page-header');
  const tools = document.createElement('div');
  tools.className = 'page-tools';
  tools.innerHTML = '<input type="search" placeholder="Search faculty, department or specialization…" aria-label="Search faculty"><select aria-label="Filter by department"><option value="">All departments</option></select><span class="tool-count" aria-live="polite"></span>';
  header.insertAdjacentElement('afterend', tools);
  const search = tools.querySelector('input');
  const select = tools.querySelector('select');
  const count = tools.querySelector('.tool-count');

  const departments = [...new Set(cards.map(card => card.querySelector('.detail')?.textContent.replace('Department:','').trim()).filter(Boolean))];
  departments.forEach(dept => {
    const option = document.createElement('option');
    option.value = dept;
    option.textContent = dept;
    select.append(option);
  });

  const meta = header.querySelector('.meta');
  if (meta) meta.innerHTML = `<strong>${cards.length}</strong> faculty profiles shown`;

  const modal = document.createElement('div');
  modal.className = 'faculty-modal';
  modal.hidden = true;
  modal.innerHTML = '<section class="faculty-modal-panel" role="dialog" aria-modal="true" aria-labelledby="faculty-modal-title"><button class="faculty-modal-close" aria-label="Close details">&times;</button><div class="faculty-modal-content"></div></section>';
  document.body.append(modal);
  const modalContent = modal.querySelector('.faculty-modal-content');
  const close = () => { modal.hidden = true; };
  modal.querySelector('.faculty-modal-close').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  cards.forEach(card => {
    const action = document.createElement('div');
    action.className = 'faculty-actions';
    action.innerHTML = '<button type="button" class="detail-btn">View full details</button>';
    card.append(action);
    action.querySelector('button').addEventListener('click', () => {
      const name = card.querySelector('h3')?.textContent.trim() || 'Faculty details';
      const designation = card.querySelector('.designation')?.textContent.trim() || '';
      const img = card.querySelector('img');
      const details = [...card.querySelectorAll('.detail')].map(p => p.innerHTML);
      const email = [...card.querySelectorAll('.detail')].find(p => p.textContent.includes('Email:'))?.textContent.replace('Email:','').trim();
      modalContent.innerHTML = `${img ? `<img src="${img.getAttribute('src')}" alt="" style="width:76px;height:76px;object-fit:cover;border-radius:50%;float:right">` : ''}<h2 id="faculty-modal-title">${escapeHTML(name)}</h2><p><strong>${escapeHTML(designation)}</strong></p>${details.map(d=>`<p>${d}</p>`).join('')}${email ? `<p><a href="mailto:${encodeURIComponent(email)}">Send email</a></p>` : ''}`;
      modal.hidden = false;
      modal.querySelector('.faculty-modal-close').focus();
    });
  });

  const empty = document.createElement('p');
  empty.className = 'faculty-empty';
  empty.textContent = 'No faculty members match your search.';
  empty.hidden = true;
  cards.at(-1).parentNode.append(empty);

  function filter() {
    const q = search.value.trim().toLowerCase();
    const dept = select.value;
    let visible = 0;
    cards.forEach(card => {
      const cardDept = card.querySelector('.detail')?.textContent.replace('Department:','').trim() || '';
      const match = card.textContent.toLowerCase().includes(q) && (!dept || cardDept === dept);
      card.hidden = !match;
      if (match) visible++;
    });
    count.textContent = `${visible} of ${cards.length} faculty`;
    empty.hidden = visible !== 0;
  }
  search.addEventListener('input', filter);
  select.addEventListener('change', filter);
  filter();

  function escapeHTML(value) {
    return value.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
})();