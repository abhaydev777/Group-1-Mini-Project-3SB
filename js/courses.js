/* Lightweight interactions for the Course Catalogue page. */
(() => {
  const cards = [...document.querySelectorAll('.course-card')];
  const sections = [...document.querySelectorAll('.course-section')];
  if (!cards.length) return;

  const style = document.createElement('style');
  style.textContent = `
    .page-tools{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:18px 0 24px}
    .page-tools input{flex:1 1 240px;min-width:190px;padding:11px 14px;border:1px solid #cbd5e1;border-radius:8px;font:inherit;background:#fff;color:#172033;outline:none}
    .page-tools input:focus{border-color:#6477c8;box-shadow:0 0 0 3px rgba(100,119,200,.14)}
    .page-tools .tool-count{font-size:.9rem;opacity:.75}
    .course-card{transition:transform .18s ease,box-shadow .18s ease}
    .course-card:hover{transform:translateY(-3px)}
    .course-actions{padding:0 18px 18px}
    .detail-btn{border:0;border-radius:7px;padding:9px 14px;background:#263b69;color:#fff;font:inherit;font-size:.9rem;cursor:pointer}
    .detail-btn:hover{filter:brightness(1.12)}
    .course-modal{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;background:rgba(15,23,42,.58)}
    .course-modal[hidden]{display:none}
    .course-modal-panel{position:relative;width:min(520px,100%);max-height:85vh;overflow:auto;background:#fff;color:#172033;border-radius:14px;padding:26px;box-shadow:0 20px 60px rgba(0,0,0,.25)}
    .course-modal-panel h2{margin:0 34px 8px 0}
    .course-modal-panel p{line-height:1.6}
    .course-modal-close{position:absolute;right:14px;top:12px;border:0;background:transparent;font-size:1.6rem;cursor:pointer;color:inherit}
    .course-modal-meta{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
    .course-modal-meta span{background:#eef2ff;color:#293d70;padding:5px 9px;border-radius:20px;font-size:.85rem}
    .course-empty{padding:18px;border:1px dashed #aab4c5;border-radius:10px;text-align:center;opacity:.8}
    @media(prefers-reduced-motion:reduce){.course-card{transition:none}}
  `;
  document.head.append(style);

  const tools = document.createElement('div');
  tools.className = 'page-tools';
  tools.innerHTML = '<input type="search" id="course-search" placeholder="Search by course, code, faculty or topic…" aria-label="Search courses"><span class="tool-count" aria-live="polite"></span>';
  const firstSection = sections[0];
  firstSection.parentNode.insertBefore(tools, firstSection);
  const search = tools.querySelector('input');
  const count = tools.querySelector('.tool-count');

  const modal = document.createElement('div');
  modal.className = 'course-modal';
  modal.hidden = true;
  modal.setAttribute('role','presentation');
  modal.innerHTML = `<section class="course-modal-panel" role="dialog" aria-modal="true" aria-labelledby="course-modal-title"><button class="course-modal-close" aria-label="Close details">&times;</button><div class="course-modal-content"></div></section>`;
  document.body.append(modal);
  const modalContent = modal.querySelector('.course-modal-content');
  const close = () => { modal.hidden = true; };
  modal.querySelector('.course-modal-close').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  cards.forEach(card => {
    const body = card.querySelector('.course-body');
    const action = document.createElement('div');
    action.className = 'course-actions';
    action.innerHTML = '<button type="button" class="detail-btn">View course details</button>';
    card.append(action);
    action.querySelector('button').addEventListener('click', () => {
      const title = card.querySelector('h3')?.textContent.trim() || 'Course details';
      const code = card.querySelector('.course-code')?.textContent.trim() || '';
      const meta = [...card.querySelectorAll('.course-meta p')].map(p => p.textContent.trim());
      const syllabus = card.querySelector('.syllabus')?.textContent.trim() || 'No course description available.';
      modalContent.innerHTML = `<h2 id="course-modal-title">${escapeHTML(title)}</h2><div class="course-modal-meta"><span>${escapeHTML(code)}</span>${meta.map(x=>`<span>${escapeHTML(x)}</span>`).join('')}</div><h3>Course overview</h3><p>${escapeHTML(syllabus)}</p>`;
      modal.hidden = false;
      modal.querySelector('.course-modal-close').focus();
    });
  });

  let empty = document.createElement('p');
  empty.className = 'course-empty';
  empty.textContent = 'No courses match your search.';
  empty.hidden = true;
  sections[0].parentNode.insertBefore(empty, sections[0]);

  function filter() {
    const q = search.value.trim().toLowerCase();
    let visible = 0;
    sections.forEach(section => {
      let sectionVisible = 0;
      section.querySelectorAll('.course-card').forEach(card => {
        const match = card.textContent.toLowerCase().includes(q);
        card.hidden = !match;
        if (match) sectionVisible++, visible++;
      });
      section.hidden = sectionVisible === 0;
    });
    count.textContent = `${visible} of ${cards.length} courses`;
    empty.hidden = visible !== 0;
  }
  search.addEventListener('input', filter);
  filter();

  function escapeHTML(value) {
    return value.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
})();