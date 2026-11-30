'use strict';

// Edit these details when the showroom's contact information changes.
const SHOP = Object.freeze({ name: 'Sri Vel Furnitures', whatsapp: '919655679261' });

// Illustrative catalogue: replace these entries and photos with verified showroom stock.
// Prices and material specifications are intentionally left for the showroom to confirm.
const PRODUCTS = Object.freeze([
  { id: 'SV-01', name: 'Aara lounge chair', category: 'living', image: 'chair.jpg', tag: 'A quiet favourite', detail: 'An inviting accent for your favourite corner', description: 'A soft silhouette and an easy-going feel. Picture a quiet corner, a good book, and a little time for yourself.', position: 'center' },
  { id: 'SV-02', name: 'Mellow sofa', category: 'living', image: 'hero.jpg', tag: 'Room to unwind', detail: 'A relaxed centrepiece for everyday living', description: 'Room for slow evenings and good company. This sofa inspiration brings an understated, welcoming mood to your living space.', position: 'center' },
  { id: 'SV-03', name: 'Gather dining set', category: 'dining', image: 'dining.jpg', tag: 'Better together', detail: 'For shared meals and longer conversations', description: 'Bring everyone to the table. Explore a dining space that feels just as right for everyday breakfasts as it does for a full house.', position: 'center' },
  { id: 'SV-04', name: 'Haven upholstered bed', category: 'bedroom', image: 'bed.jpg', tag: 'Rest, beautifully', detail: 'A softer landing at the end of the day', description: 'A restful bedroom starts with a feeling of calm. Take inspiration from soft textures, welcoming proportions, and a place to switch off.', position: 'center' },
  { id: 'SV-05', name: 'Nook accent chair', category: 'living', image: 'chair.jpg', tag: 'Your own little corner', detail: 'A simple way to make a space your own', description: 'A comfortable accent can change the mood of a room. Find a chair that works with your space and the way you like to unwind.', position: '65% center' },
  { id: 'SV-06', name: 'Sunday living edit', category: 'living', image: 'hero.jpg', tag: 'Easy everyday living', detail: 'Living room inspiration, brought together', description: 'Layers of texture and a relaxed arrangement make space for everyday life. Bring your room ideas to our showroom and explore the possibilities.', position: 'center' },
  { id: 'SV-07', name: 'Arc storage edit', category: 'storage', image: 'storage.jpg', tag: 'A place for everything', detail: 'Storage inspiration for a calmer home', description: 'Make room for the things that matter. Let’s talk about storage options, the space you have, and the look you want to create.', position: 'center' },
  { id: 'SV-08', name: 'Rest bedroom edit', category: 'bedroom', image: 'bed.jpg', tag: 'Your daily retreat', detail: 'A fresh perspective on your personal space', description: 'Build a bedroom around the way you rest. Explore this room inspiration and ask our team about available beds and complementary furniture.', position: 'center' }
]);

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const roomNames = { living: 'Living room', bedroom: 'Bedroom', dining: 'Dining room', storage: 'Storage' };
const state = { category: 'all', query: '', savedOnly: false, expanded: false, saved: new Set() };
let toastTimeout;
let preparedMessage = '';

try {
  const saved = JSON.parse(localStorage.getItem('sri-vel-favourites') || '[]');
  if (Array.isArray(saved)) state.saved = new Set(saved.filter(id => PRODUCTS.some(product => product.id === id)));
} catch { /* The catalogue still works when browser storage is unavailable. */ }

function notify(message) {
  const toast = $('#toast');
  clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add('visible');
  toastTimeout = setTimeout(() => toast.classList.remove('visible'), 2800);
}

function updateSavedButtons() {
  $('#saved-count').textContent = state.saved.size;
  $('#saved-count').hidden = !state.saved.size;
  $('#saved-open').setAttribute('aria-label', `View saved furniture, ${state.saved.size} saved`);
  $$('[data-save]').forEach(button => {
    const saved = state.saved.has(button.dataset.save);
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', `${saved ? 'Remove' : 'Save'} ${PRODUCTS.find(p => p.id === button.dataset.save).name}${saved ? ' from favourites' : ' to favourites'}`);
    if (button.classList.contains('detail-save')) button.innerHTML = `${icon('heart')} ${saved ? 'Saved to your favourites' : 'Save to your favourites'}`;
  });
}

function toggleSaved(id) {
  const product = PRODUCTS.find(item => item.id === id);
  if (!product) return;
  const removing = state.saved.has(id);
  removing ? state.saved.delete(id) : state.saved.add(id);
  try { localStorage.setItem('sri-vel-favourites', JSON.stringify([...state.saved])); } catch { /* Favourites remain available for this visit. */ }
  if (state.savedOnly) renderProducts();
  updateSavedButtons();
  notify(removing ? 'Removed from your favourites' : 'Saved! Find it using the heart in the menu.');
}

function productCard(product) {
  return `<article class="product-card"><div class="product-photo"><button data-product="${product.id}" aria-label="View ${product.name}"><img src="assets/${product.image}" alt="${product.name} — illustrative furniture inspiration" loading="lazy" width="500" height="600" style="object-position:${product.position}"></button><span class="product-tag">${product.tag}</span><button class="icon-button save-product" data-save="${product.id}" aria-label="Save ${product.name} to favourites" aria-pressed="false">${icon('heart')}</button><button class="quick-view" data-product="${product.id}">Take a closer look ↗</button></div><p class="product-category">${roomNames[product.category]}</p><h3><button class="product-name" data-product="${product.id}">${product.name}</button></h3><p class="product-meta">${product.detail}</p><div class="product-footer"><span>Enquire for price</span><button data-enquire="${product.id}" aria-label="Enquire about ${product.name}">Let’s talk ${icon('arrow')}</button></div></article>`;
}

function renderProducts() {
  const query = state.query.toLocaleLowerCase();
  const filtered = PRODUCTS.filter(product => (state.category === 'all' || product.category === state.category) && (!state.savedOnly || state.saved.has(product.id)) && (!query || `${product.name} ${product.category} ${roomNames[product.category]} ${product.detail} ${product.tag}`.toLocaleLowerCase().includes(query)));
  const visible = state.expanded ? filtered : filtered.slice(0, 4);
  $('#product-grid').innerHTML = visible.map(productCard).join('');
  $('#empty-state').hidden = filtered.length > 0;
  $('#product-count').textContent = `${visible.length} ${visible.length === 1 ? 'piece' : 'pieces'} to explore`;
  $('#active-search').hidden = !state.query;
  $('#active-search').textContent = `Results for “${state.query}”`;
  $('#empty-description').textContent = state.savedOnly ? 'Tap the heart on any piece to keep your favourites together.' : 'Try a different search or explore all furniture.';
  $('#products-title').innerHTML = state.savedOnly ? 'A little collection. <em>All yours.</em>' : 'Good company <em>for your home.</em>';
  $('#clear-filters').hidden = state.category === 'all' && !state.query && !state.savedOnly;
  $$('.category-tab').forEach(button => {
    const active = button.dataset.filter === state.category && !state.savedOnly;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const viewAll = $('#view-all');
  viewAll.hidden = filtered.length <= 4;
  viewAll.innerHTML = `${state.expanded ? 'Show fewer pieces' : 'Explore all pieces'} ${icon('arrow')}`;
  viewAll.setAttribute('aria-expanded', String(state.expanded));
  updateSavedButtons();
}

function scrollToCatalogue() { $('#favourites').scrollIntoView({ block: 'start' }); }
function resetProducts() {
  Object.assign(state, { category: 'all', query: '', savedOnly: false, expanded: false });
  renderProducts();
}

function closeMenu() {
  $('#mobile-nav').hidden = true;
  $('#menu-toggle').setAttribute('aria-expanded', 'false');
  $('#menu-toggle').setAttribute('aria-label', 'Open menu');
}

function showDialog(dialog) {
  closeMenu();
  $$('dialog[open]').forEach(open => open.close());
  dialog.showModal();
  document.body.classList.add('modal-open');
}

function showProduct(id) {
  const product = PRODUCTS.find(item => item.id === id);
  if (!product) return;
  $('#product-detail').innerHTML = `<div class="product-detail-grid"><div class="detail-image"><img src="assets/${product.image}" alt="${product.name} — illustrative design" style="object-position:${product.position}" width="600" height="700"></div><div class="detail-content"><p class="eyebrow">${roomNames[product.category]} · ${product.id}</p><h2 id="product-detail-title">${product.name}</h2><p class="detail-description">${product.description}</p><p class="detail-inspiration">An illustrative design from our inspiration collection. Ask us about current stock, sizes, finishes, and pricing at the showroom.</p><button class="button" data-enquire="${product.id}">Enquire about this piece ${icon('arrow')}</button><button class="text-button detail-save" data-save="${product.id}" aria-pressed="false">${icon('heart')} Save to your favourites</button></div></div>`;
  updateSavedButtons();
  showDialog($('#product-dialog'));
}

function showEnquiry(id) {
  const product = PRODUCTS.find(item => item.id === id);
  const form = $('#enquiry-form');
  form.reset();
  form.hidden = false;
  $('#enquiry-result').hidden = true;
  $('#manual-copy').hidden = true;
  $('#enquiry-interest').value = product ? `${roomNames[product.category]} furniture` : 'Finding furniture for my home';
  if (product) $('#enquiry-message').value = `I like the ${product.name} inspiration (${product.id}). Could you share similar available pieces, sizes and prices?`;
  showDialog($('#enquiry-dialog'));
}

function runSearch(query) {
  Object.assign(state, { category: 'all', query: query.trim().slice(0, 100), savedOnly: false, expanded: true });
  $('#search-dialog').close();
  renderProducts();
  scrollToCatalogue();
}

document.addEventListener('click', event => {
  const save = event.target.closest('[data-save]');
  if (save) { toggleSaved(save.dataset.save); return; }
  const detail = event.target.closest('[data-product]');
  if (detail) { showProduct(detail.dataset.product); return; }
  const enquiry = event.target.closest('[data-enquire]');
  if (enquiry) { showEnquiry(enquiry.dataset.enquire); return; }
  const close = event.target.closest('[data-close]');
  if (close) { close.closest('dialog').close(); return; }
  const category = event.target.closest('[data-category-link]');
  if (category) {
    Object.assign(state, { category: category.dataset.categoryLink, query: '', savedOnly: false, expanded: true });
    renderProducts();
  }
  const filter = event.target.closest('[data-filter]');
  if (filter) {
    Object.assign(state, { category: filter.dataset.filter, query: '', savedOnly: false, expanded: false });
    renderProducts();
  }
  const suggestion = event.target.closest('[data-search]');
  if (suggestion) runSearch(suggestion.dataset.search);
  if (event.target.closest('#mobile-nav a')) closeMenu();
  if (!event.target.closest('.site-header')) closeMenu();
});

$$('dialog').forEach(dialog => {
  dialog.addEventListener('close', () => {
    if (!$('dialog[open]')) document.body.classList.remove('modal-open');
  });
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
});

$('#search-open').addEventListener('click', () => {
  $('#search-input').value = state.query;
  showDialog($('#search-dialog'));
  $('#search-input').focus();
});
$('#search-form').addEventListener('submit', event => {
  event.preventDefault();
  runSearch($('#search-input').value);
});
$('#saved-open').addEventListener('click', () => {
  Object.assign(state, { savedOnly: true, category: 'all', query: '', expanded: true });
  renderProducts();
  closeMenu();
  scrollToCatalogue();
});
$('#clear-filters').addEventListener('click', resetProducts);
$('#reset-products').addEventListener('click', resetProducts);
$('#view-all').addEventListener('click', () => {
  state.expanded = !state.expanded;
  renderProducts();
  if (!state.expanded) scrollToCatalogue();
});
$('#menu-toggle').addEventListener('click', () => {
  const opening = $('#mobile-nav').hidden;
  $('#mobile-nav').hidden = !opening;
  $('#menu-toggle').setAttribute('aria-expanded', String(opening));
  $('#menu-toggle').setAttribute('aria-label', opening ? 'Close menu' : 'Open menu');
});
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
window.matchMedia('(min-width: 761px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

$('#enquiry-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const name = String(data.get('name')).trim();
  if (!name) { $('[name="name"]').setCustomValidity('Please enter your name.'); $('[name="name"]').reportValidity(); return; }
  const phone = String(data.get('phone')).trim();
  const message = String(data.get('message')).trim();
  preparedMessage = `Hello ${SHOP.name}!\n\nMy name is ${name}.${phone ? `\nMy phone number: ${phone}` : ''}\nI’m interested in: ${data.get('interest')}.${message ? `\n\n${message}` : ''}\n\nPlease help me with available options. Thank you!`;
  const url = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(preparedMessage)}`;
  $('#whatsapp-continue').href = url;
  $('#manual-copy').value = preparedMessage;
  event.currentTarget.hidden = true;
  $('#enquiry-result').hidden = false;
  window.open(url, '_blank', 'noopener,noreferrer');
});
$('[name="name"]').addEventListener('input', event => event.target.setCustomValidity(''));
$('#edit-enquiry').addEventListener('click', () => {
  $('#enquiry-result').hidden = true;
  $('#enquiry-form').hidden = false;
  $('[name="name"]').focus();
});
$('#copy-enquiry').addEventListener('click', async () => {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(preparedMessage);
    notify('Enquiry copied. Paste it into your conversation.');
  } catch {
    $('#manual-copy').hidden = false;
    $('#manual-copy').focus();
    $('#manual-copy').select();
    notify('Select and copy your enquiry below.');
  }
});
$('#year').textContent = new Date().getFullYear();
renderProducts();
