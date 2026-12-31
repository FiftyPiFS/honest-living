/* The front page: the ledger you can cross things off, sharing, and noticing that there's a game to go back to. */
const $ = s => document.querySelector(s),
  COUNT = ['Nothing', 'One thing', 'Two things', 'Three things', 'Four things', 'Five things', 'Six things'];
$('#ledger').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const back = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', back);
  b.querySelector('i').textContent = back ? 'returned to' : 'owed to';
  const n = document.querySelectorAll('#ledger [aria-pressed=false]').length;
  $('#sum').textContent = n ? `${COUNT[n]} owed.` : "Nothing owed. That's the whole idea.";
};
try {
  const s = JSON.parse(localStorage.getItem('honest-living')),
    f = s?.f;
  if (f) {
    const n = f.ch5 ? 5 : f.ch4 ? 4 : f.ch3 ? 3 : f.ch2 ? 2 : 1;
    $('#play').textContent = 'Carry on';
    $('#saved').textContent = `You left Tobin in chapter ${n}. He's still there.`;
  }
} catch (e) {}
$('#share').onclick = async e => {
  const b = e.currentTarget,
    url = 'https://honestliving.fiftypifs.dev/',
    data = {
      title: 'An Honest Living',
      text: 'A point-and-click adventure about a boy who gives everything back.',
      url,
    };
  if (navigator.share) return navigator.share(data).catch(() => {});
  try {
    await navigator.clipboard.writeText(url);
    b.textContent = 'Link copied';
  } catch (x) {
    b.textContent = 'honestliving.fiftypifs.dev';
  }
  setTimeout(() => (b.textContent = 'Share'), 2500);
};
