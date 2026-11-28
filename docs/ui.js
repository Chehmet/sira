export const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
export const esc = escape;
export function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem('sira.' + key)) ?? fallback; }
  catch { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem('sira.' + key, JSON.stringify(value)); return true; }
  catch { return false; }
}
export const language = () => read('language', 'ru') === 'en' ? 'en' : 'ru';
export const t = (ru, en) => language() === 'en' ? en : ru;
export const tr = value => Array.isArray(value) ? (value[language() === 'en' ? 1 : 0] || value[0]) : value ?? '';
export const route = (...parts) => '#/' + parts.map(encodeURIComponent).join('/');
export const record = entries => Object.assign(Object.create(null),Object.fromEntries(entries));
export function icon(name, size = 22) {
  const paths = {
    book: '<path d="M4 5h5a3 3 0 0 1 3 3v13a4 4 0 0 0-4-4H4zM20 5h-5a3 3 0 0 0-3 3v13a4 4 0 0 1 4-4h4z"/>',
    tree: '<path d="M12 8v5M5 17v-4h14v4"/><circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/>',
    qr: '<path d="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM16 14h4v3h-4zM12 12h2v2h-2zM13 18h3v3h-3zM19 20h2v1h-2z"/>',
    spark: '<path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z"/>',
    bulb: '<path d="M9 17h6m-5 4h4m-5-7a5 5 0 1 1 6 0v3H9z"/>',
    compare: '<path d="M4 5h7v14H4zM13 5h7v14h-7zM6 9h3m6 0h3M6 13h3m6 0h3"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    focus: '<circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>'
  };
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || '') + '</svg>';
}
export const anchor = (label, url, kind = '') => '<a class="button ' + kind + '" href="' + esc(url) + '">' + esc(label) + '</a>';
export const button = (label, action, kind = '', extra = '') => '<button class="button ' + kind + '" data-action="' + esc(action) + '" type="button" ' + extra + '>' + esc(label) + '</button>';
export function refs(items = []) {
  return items.filter(ref => /^https:\/\/(quran\.com|sunnah\.com|hadithunlocked\.com|al-islam\.com)(?:\/|$)/.test(ref.url)
    || ref.url === 'https://whc.unesco.org/en/list/170'
    || ref.url === 'https://mosqpedia.org/wp-content/uploads/2024/09/3JkQjHRRTptbZ74sUzVO3LkW5TeUskafu6VRCGTD.pdf'
    || ref.url === 'https://www.adviceforparadise.com/media/books/Tabari_Volume_39.pdf')
    .map(ref => '<a class="cite" href="' + esc(ref.url) + '" target="_blank" rel="noopener">' + esc(tr(ref.label)) + '</a>').join('');
}
export function setNotice(message) {
  const target = document.querySelector('#notice');
  target.textContent = message;
  target.classList.add('shown');
  clearTimeout(setNotice.timer);
  setNotice.timer = setTimeout(() => target.classList.remove('shown'), 3800);
}

