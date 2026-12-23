const header = document.querySelector('header')!;
const menu = header.querySelector('button.menu') as HTMLButtonElement;
const nav = header.querySelector('nav')!;
const compact = matchMedia('(max-width: 930px)');
const page = [document.querySelector('main')!, document.querySelector('footer')!];

// Leave sequential keyboard navigation instant, even between distant sections.
document.addEventListener('click', event => {
  if (event.defaultPrevented || !event.detail || !(event.target as Element).closest('a[href^="#"]')) return;
  document.documentElement.classList.add('smooth-anchor');
  requestAnimationFrame(() => document.documentElement.classList.remove('smooth-anchor'));
});

function toggleMenu(open: boolean) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  page.forEach(element => { element.inert = open });
  if (open) nav.querySelector('a')?.focus({ preventScroll: true });
}
menu.addEventListener('click', () => toggleMenu(!header.classList.contains('open')));
compact.addEventListener('change', () => toggleMenu(false));
header.addEventListener('click', event => {
  if ((event.target as Element).closest('a') && header.classList.contains('open')) {
    toggleMenu(false);
    menu.focus({ preventScroll: true });
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});

const booking = document.querySelector<HTMLDialogElement>('#booking')!;
const form = booking.querySelector('form')!;
const preview = booking.querySelector<HTMLElement>('.preview')!;
document.querySelectorAll('[data-book]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    if (header.classList.contains('open')) {
      toggleMenu(false);
      menu.focus({ preventScroll: true });
    }
    booking.showModal();
  });
});
document.querySelector('[data-privacy]')!.addEventListener('click', () => {
  document.querySelector<HTMLDialogElement>('#privacy')!.showModal();
});
function showForm() {
  preview.hidden = true;
  form.hidden = false;
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const day = String(data.get('dia')).toLocaleLowerCase('pt-BR');
  const time = data.get('periodo') === 'Manhã' ? 'pela manhã' : 'à tarde';
  preview.querySelector('blockquote')!.textContent =
    'Olá, gostaria de marcar uma primeira consulta. Vocês têm algum horário na ' + day + '-feira ' + time + '?';
  form.hidden = true;
  preview.hidden = false;
  preview.querySelector('h3')!.focus();
});
booking.querySelector('[data-edit]')!.addEventListener('click', () => {
  showForm();
  form.querySelector<HTMLInputElement>('input:checked')?.focus();
});
booking.addEventListener('close', () => {
  form.reset();
  preview.querySelector('blockquote')!.textContent = '';
  showForm();
});

const gallery = [...document.querySelectorAll<HTMLButtonElement>('[data-photo]')];
const viewer = document.querySelector<HTMLDialogElement>('#viewer')!;
const frame = viewer.querySelector<HTMLElement>('.enlargement')!;
let current = 0;
function showPhoto(index: number) {
  current = (index + gallery.length) % gallery.length;
  const image = gallery[current].querySelector('img')!.cloneNode() as HTMLImageElement;
  image.loading = 'eager';
  image.sizes = '92vw';
  frame.replaceChildren(image);
  viewer.querySelector('[aria-live]')!.textContent = '0' + (current + 1) + ' / 0' + gallery.length;
}
gallery.forEach((button, index) => button.addEventListener('click', () => {
  showPhoto(index);
  viewer.showModal();
}));
viewer.querySelectorAll<HTMLElement>('[data-step]').forEach(button => {
  button.addEventListener('click', () => showPhoto(current + Number(button.dataset.step)));
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') showPhoto(current + 1);
  if (event.key === 'ArrowLeft') showPhoto(current - 1);
});
let touchX = 0;
frame.addEventListener('touchstart', event => { touchX = event.touches[0].clientX }, { passive: true });
frame.addEventListener('touchend', event => {
  const dx = event.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50 && !event.touches.length) showPhoto(current - Math.sign(dx));
});

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
function mountMotion() {
  if (motion.matches) void import('./motion');
}
mountMotion();
motion.addEventListener('change', mountMotion);
