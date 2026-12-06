/* Progressive enhancement: the native date input remains available if this script fails. */
window.GlassDate = {
  enhance(field, input, lang) {
    const kn = lang === 'kn';
    const words = kn ? {open:'ದಿನಾಂಕ ಆಯ್ಕೆಮಾಡಿ', month:'ತಿಂಗಳು', year:'ವರ್ಷ', prev:'ಹಿಂದಿನ ತಿಂಗಳು', next:'ಮುಂದಿನ ತಿಂಗಳು', close:'ಮುಚ್ಚಿ'} : {open:'Choose date', month:'Month', year:'Year', prev:'Previous month', next:'Next month', close:'Close'};
    const locale = kn ? 'kn-IN' : 'en-IN';
    const wrap = document.createElement('div'); wrap.className = 'glass-date';
    const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'glass-date__toggle'; toggle.innerHTML = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" stroke-width="2.8"/></svg>';  toggle.setAttribute('aria-label', words.open); toggle.setAttribute('aria-expanded', 'false');
    const panel = document.createElement('div'); panel.className = 'glass-date__panel'; panel.hidden = true; panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', words.open);
    const row = document.createElement('div'); row.className = 'glass-date__row';
    const prev = document.createElement('button'); prev.type = 'button'; prev.textContent = '‹'; prev.setAttribute('aria-label', words.prev);
    const month = document.createElement('select'); month.setAttribute('aria-label', words.month);
    for (let i=0; i<12; i++) { const option = document.createElement('option'); option.value = i; option.textContent = new Intl.DateTimeFormat(locale,{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2024,i,1))); month.append(option); }
    const year = document.createElement('input'); year.type = 'number'; year.min = '1'; year.max = '9999'; year.inputMode = 'numeric'; year.setAttribute('aria-label', words.year);
    const next = document.createElement('button'); next.type = 'button'; next.textContent = '›'; next.setAttribute('aria-label', words.next);
    row.append(prev, month, year, next);
    const weekdays = document.createElement('div'); weekdays.className = 'glass-date__days glass-date__week';
    for (let i=0; i<7; i++) { const day = document.createElement('span'); day.textContent = new Intl.DateTimeFormat(locale,{weekday:'short',timeZone:'UTC'}).format(new Date(Date.UTC(2024,0,7+i))); weekdays.append(day); }
    const days = document.createElement('div'); days.className = 'glass-date__days';
    const close = document.createElement('button'); close.type = 'button'; close.className = 'glass-date__close'; close.textContent = words.close;
    panel.append(row, weekdays, days, close);
    let viewYear, viewMonth;
    const sync = () => { const match = /^(\d{4})-(\d{2})-\d{2}$/.exec(input.value); const now = new Date(); viewYear = match ? Number(match[1]) : now.getFullYear(); viewMonth = match ? Number(match[2])-1 : now.getMonth(); };
    const render = () => {
      month.value = String(viewMonth); year.value = String(viewYear); days.replaceChildren();
      const first = new Date(0); first.setUTCFullYear(viewYear,viewMonth,1); first.setUTCHours(0,0,0,0);
      const count = new Date(0); count.setUTCFullYear(viewYear,viewMonth+1,0); count.setUTCHours(0,0,0,0);
      for (let i=0; i<first.getUTCDay(); i++) days.append(document.createElement('span'));
      for (let day=1; day<=count.getUTCDate(); day++) {
        const value = `${String(viewYear).padStart(4,'0')}-${String(viewMonth+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
        const button = document.createElement('button'); button.type='button'; button.textContent = new Intl.NumberFormat(locale).format(day); button.setAttribute('aria-label', new Intl.DateTimeFormat(locale,{dateStyle:'full',timeZone:'UTC'}).format(new Date(first.getTime()+(day-1)*86400000))); button.setAttribute('aria-pressed', String(value === input.value));
        button.disabled = !!((input.min && value < input.min) || (input.max && value > input.max));
        button.addEventListener('click', () => { input.value = value; input.dispatchEvent(new Event('input',{bubbles:true})); panel.hidden=true; toggle.setAttribute('aria-expanded','false'); input.focus(); }); days.append(button);
      }
      prev.disabled = viewYear === 1 && viewMonth === 0; next.disabled = viewYear === 9999 && viewMonth === 11;
    };
    const hide = () => { panel.hidden=true; toggle.setAttribute('aria-expanded','false'); toggle.focus(); };
    toggle.addEventListener('click', () => { if (!panel.hidden) { hide(); return; } sync(); render(); panel.hidden=false; toggle.setAttribute('aria-expanded','true'); month.focus(); });
    prev.addEventListener('click', () => { if (--viewMonth < 0) { viewMonth=11; viewYear--; } render(); });
    next.addEventListener('click', () => { if (++viewMonth > 11) { viewMonth=0; viewYear++; } render(); });
    month.addEventListener('change', () => { viewMonth=Number(month.value); render(); });
    year.addEventListener('input', () => { const value=Number(year.value); if (year.value.length === 4 && value >= 1 && value <= 9999 && value !== viewYear) { viewYear=value; render(); } });
    year.addEventListener('change', () => { const value=Number(year.value); if (Number.isInteger(value) && value>=1 && value<=9999 && value !== viewYear) { viewYear=value; render(); } else if (value !== viewYear) year.value=String(viewYear); });
    input.addEventListener('input', () => { if (!panel.hidden) { sync(); render(); } });
    panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); hide(); } });
    close.addEventListener('click', hide);
    field.replaceChild(wrap, input); wrap.append(input, toggle, panel); wrap.classList.add('glass-date--ready');
  }
};
