/* Aurelia demo marketplace: single-page app, state kept in localStorage. */
const KEY = 'aurelia_demo_v4';
let S = load();
function load(){ try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.version === 4) return d; } catch(e){} const d = seedData(); localStorage.setItem(KEY, JSON.stringify(d)); return d; }
function save(){ localStorage.setItem(KEY, JSON.stringify(S)); }
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => '$' + Number(n).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 2});
const fdate = d => new Date(d).toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'});
const uid = p => p + Math.random().toString(36).slice(2, 8);
const user = () => S.session ? S.users.find(u => u.id === S.session) : null;
const store = id => S.stores.find(s => s.id === id);
const prod = id => S.products.find(p => p.id === id);
const myStore = () => { const u = user(); return u ? S.stores.find(s => s.ownerId === u.id) : null; };
const liveStores = () => S.stores.filter(s => s.status === 'active');
const liveProducts = () => S.products.filter(p => p.status === 'active' && store(p.storeId)?.status === 'active');
const WIDE = ['aureus2','silver1'];
const COMMISSION = 0.08;
const STAGES = ['paid', 'processing', 'shipped', 'delivered'];
const STAGE_LABEL = {paid:'Paid', processing:'Processing', shipped:'Shipped', delivered:'Delivered', cancelled:'Cancelled'};
const badge = s => `<span class="badge ${({delivered:'b-ok',shipped:'b-info',processing:'b-warn',paid:'b-warn',cancelled:'b-bad',active:'b-ok',pending:'b-warn',suspended:'b-bad',draft:'b-mute',admin:'b-info',merchant:'b-warn',customer:'b-mute'})[s] || 'b-mute'}">${esc(STAGE_LABEL[s] || s)}</span>`;
const cartCount = () => S.cart.reduce((n, i) => n + i.qty, 0);

/* ---------- toast / modal ---------- */
let tt; function toast(m){ const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }
function modal(html){ closeModal(); const m = document.createElement('div'); m.className = 'modal'; m.id = 'modal'; m.innerHTML = `<div class="box fade">${html}</div>`; m.addEventListener('click', e => { if (e.target === m) closeModal(); }); document.body.appendChild(m); }
function closeModal(){ $('#modal')?.remove(); }

/* ---------- router ---------- */
const root = $('#app');
function go(h){ if (location.hash === h) route(); else location.hash = h; }
window.addEventListener('hashchange', route);
function route(){
  closeModal(); closeCart();
  const h = location.hash.replace(/^#\/?/, '');
  const [a, b, c] = h.split('/');
  window.scrollTo(0, 0);
  const u = user();
  try {
    if (a === 'merchant') return merchantApp(b, c);
    if (a === 'admin') return adminApp(b);
    let v;
    if (!a) v = pgHome();
    else if (a === 'stores') v = pgStores();
    else if (a === 'collection') v = pgCollection(decodeURIComponent(b || ''));
    else if (a === 'store') v = pgStore(b);
    else if (a === 'product') v = pgProduct(b);
    else if (a === 'checkout') v = pgCheckout();
    else if (a === 'order') v = pgOrder(b);
    else if (a === 'login') v = pgLogin();
    else if (a === 'register') v = pgRegister(b);
    else if (a === 'account') v = pgAccount();
    else if (a === 'sell') v = pgSell();
    else v = `<div class="empty wrap"><h3>Page not found</h3><a class="btn" href="#/">Back to home</a></div>`;
    root.innerHTML = shell(v, a);
  } catch (e) { console.error(e); root.innerHTML = shell(`<div class="empty wrap"><h3>Something went wrong</h3><a class="btn" href="#/">Back to home</a></div>`); }
  renderCart();
}

/* ---------- storefront shell ---------- */
function shell(inner, active){
  const u = user();
  const dash = u ? (u.role === 'admin' ? '#/admin' : u.role === 'merchant' ? '#/merchant' : '#/account') : '#/login';
  return `<div class="announce">Complimentary shipping on orders over <b>$500</b> &nbsp;·&nbsp; Demo store, test payments only</div>
  <header class="top"><div class="wrap row">
    <nav><a href="#/collection/all" class="${active==='collection'?'on':''}">Shop</a><a href="#/stores" class="${active==='stores'||active==='store'?'on':''}">Dealers</a><a href="#/sell" class="${active==='sell'?'on':''}">Sell on Aurelia</a></nav>
    <a class="logo" href="#/">AURELIA</a>
    <div class="right">${u ? `<a href="${dash}">${esc(u.name.split(' ')[0])}</a><button data-act="logout" class="hide-s">Sign out</button>` : `<a href="#/login">Sign in</a>`}
      <button class="cartbtn" data-act="cart">Bag<span class="n">${cartCount()}</span></button></div>
  </div></header>
  <main class="fade">${inner}</main>
  <footer class="site"><div class="wrap"><div class="cols">
    <div><a class="logo" href="#/">AURELIA</a><p style="max-width:340px">A marketplace for collectors and dealers. Every piece carries a certificate of authenticity, a documented provenance and an honest condition grade.</p></div>
    <div><h5>Shop</h5>${CATEGORIES.map(c => `<a href="#/collection/${encodeURIComponent(c)}">${c}</a>`).join('')}</div>
    <div><h5>Platform</h5><a href="#/stores">All dealers</a><a href="#/sell">Sell on Aurelia</a><a href="#/login">Sign in</a></div>
    <div><h5>Demo</h5><a href="#/login">Demo accounts</a><a href="#" data-act="reset">Reset demo data</a></div>
  </div><div class="base"><span>© 2026 Aurelia Marketplace. Demonstration build.</span><span>Payments are simulated. No real charges.</span></div></div></footer>
  <div class="scrim" id="scrim" data-act="closecart"></div><aside class="drawer" id="drawer"></aside>`;
}

/* ---------- product card ---------- */
function pcard(p, showStore = true){
  const s = store(p.storeId);
  return `<a class="pcard" href="#/product/${p.id}"><div class="im"><img loading="lazy" class="${WIDE.includes(p.img) ? 'wide' : ''}" src="${IMG(p.img)}" alt="${esc(p.title)}">
    ${p.unique && p.stock < 1 ? '<span class="tag sold-tag">Sold</span>' : p.tag ? `<span class="tag">${esc(p.tag)}</span>` : (p.unique ? '<span class="tag">One of a kind</span>' : '')}
    ${p.stock > 0 ? `<span class="quick" data-add="${p.id}">Add to bag</span>` : ''}</div>
    <div class="meta"><div>${showStore ? `<div class="st">${esc(s.name)}</div>` : ''}<h4>${esc(p.title)}</h4>${p.era ? `<div class="era">${esc(p.era)}${p.condition ? ' · ' + esc(p.condition) : ''}</div>` : ''}</div>
    <div class="price">${p.compare ? `<s>${money(p.compare)}</s>` : ''}${money(p.price)}</div></div></a>`;
}

/* ---------- pages ---------- */
function pgHome(){
  const stores = liveStores();
  const prods = liveProducts();
  const total = S.orders.filter(o => o.status !== 'cancelled').length;
  return `<section class="hero" style="background-image:url(${IMG('hero-pharaoh')})"><div class="wrap">
    <div class="eyebrow">Collectibles, authenticated</div><h1>Rare things, properly documented.</h1>
    <p>Coins, vintage watches, antiques, sporting and film memorabilia from trusted dealers. Or open a dealer storefront of your own in minutes.</p>
    <div class="ctas"><a class="btn light" href="#/collection/all">Shop the collection</a><a class="btn outline-light" href="#/sell">Open your store</a></div>
    <div class="stats"><div><b>${stores.length}</b><span>Dealers</span></div><div><b>${prods.length}</b><span>Pieces</span></div><div><b>${total}</b><span>Orders shipped</span></div></div>
  </div></section>
  <section class="section"><div class="wrap">
    <div class="sec-head"><div><div class="eyebrow">Trusted dealers</div><h2>Shop by dealer</h2></div><a class="link" href="#/stores">View all dealers</a></div>
    <div class="store-grid">${stores.slice(0, 5).map(s => `<a class="store-tile" href="#/store/${s.slug}"><img loading="lazy" src="${IMG(s.cover)}" alt=""><div class="cap"><small>${esc(s.category)}</small><h3>${esc(s.name)}</h3><span>${S.products.filter(p => p.storeId === s.id && p.status === 'active').length} pieces</span></div></a>`).join('')}</div>
  </div></section>
  <section class="section tight" style="padding-top:0"><div class="wrap">
    <div class="sec-head"><div><div class="eyebrow">New and noted</div><h2>Selected pieces</h2></div>
      <div class="chips" id="homeChips">${['All',...CATEGORIES].map((c, i) => `<button class="chip ${i===0?'on':''}" data-homecat="${c}">${c}</button>`).join('')}</div></div>
    <div class="pgrid" id="homeGrid">${prods.filter(p => p.tag).slice(0, 8).map(p => pcard(p)).join('')}</div>
  </div></section>
  <section class="band dark"><div class="l"><div class="eyebrow">For merchants</div><h2>Your gallery, open for business.</h2>
    <div class="steps"><div><b>01</b>Create your store and choose your name</div><div><b>02</b>List products with images, price and stock</div><div><b>03</b>Receive orders and manage fulfilment from your dashboard</div></div>
    <div><a class="btn light" href="#/sell">Start selling</a></div></div><div class="r" style="background-image:url(${IMG('hero-watch')})"></div></section>
  <section class="section"><div class="wrap"><div class="values">
    <div><div class="eyebrow">Curated</div><h3>Every piece is documented</h3><p>Certificate of authenticity, provenance and condition grade appear on every listing.</p></div>
    <div><div class="eyebrow">Secure</div><h3>One of a kind, truly</h3><p>Unique pieces are held at a single copy. Once purchased, they are marked sold for everyone.</p></div>
    <div><div class="eyebrow">Transparent</div><h3>Simple commission</h3><p>Merchants keep 92% of every sale. Payouts and orders are visible in real time.</p></div>
  </div></div></section>`;
}
function pgStores(){
  const st = liveStores();
  return `<div class="wrap"><div class="crumbs"><a href="#/">Home</a> / Dealers</div>
  <div class="sec-head"><div><div class="eyebrow">The marketplace</div><h2>All dealers</h2></div></div>
  <div class="store-grid" style="margin-bottom:100px">${st.map(s => `<a class="store-tile" style="grid-column:span 4;aspect-ratio:4/5;min-height:0;grid-row:auto" href="#/store/${s.slug}"><img loading="lazy" src="${IMG(s.cover)}" alt=""><div class="cap"><small>${esc(s.category)}</small><h3>${esc(s.name)}</h3><span>${esc(s.tagline)}</span></div></a>`).join('')}</div></div>`;
}
function pgCollection(cat){
  const all = liveProducts();
  const list = (!cat || cat === 'all') ? all : all.filter(p => p.cat === cat);
  const cats = ['all', ...new Set(all.map(p => p.cat))];
  return `<div class="wrap"><div class="crumbs"><a href="#/">Home</a> / ${cat && cat !== 'all' ? esc(cat) : 'Shop'}</div>
  <div class="sec-head"><div><div class="eyebrow">${list.length} pieces</div><h2>${cat && cat !== 'all' ? esc(cat) : 'The collection'}</h2></div></div>
  <div class="toolbar"><div class="chips">${cats.map(c => `<a class="chip ${((cat||'all')===c)?'on':''}" href="#/collection/${c}">${c === 'all' ? 'All' : c}</a>`).join('')}</div></div>
  <div class="pgrid" style="margin-bottom:100px">${list.map(p => pcard(p)).join('')}</div></div>`;
}
function pgStore(slug){
  const s = S.stores.find(x => x.slug === slug); const u = user();
  if (!s || (s.status !== 'active' && !(u && (u.role === 'admin' || u.id === s.ownerId)))) return `<div class="empty wrap"><h3>Dealer unavailable</h3><a class="btn" href="#/stores">Browse dealers</a></div>`;
  const list = S.products.filter(p => p.storeId === s.id && p.status === 'active');
  return `${s.status !== 'active' ? `<div class="banner">This store is <b>${s.status}</b> and only visible to you and the platform team.</div>` : ''}
  <section class="s-hero" style="background-image:url(${IMG(s.cover)})"><div class="wrap"><div><div class="eyebrow" style="color:var(--brass2)">${esc(s.category)}</div><h1>${esc(s.name)}</h1><p>${esc(s.tagline)}</p></div><div class="eyebrow" style="color:#ddd">${list.length} pieces</div></div></section>
  <div class="wrap"><div class="crumbs"><a href="#/">Home</a> / <a href="#/stores">Dealers</a> / ${esc(s.name)}</div>
  <div class="toolbar"><span class="eyebrow" style="color:var(--mute)">Collection</span><select class="sel" id="sortSel" data-slug="${s.slug}"><option value="">Featured</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select></div>
  <div class="pgrid" id="storeGrid" style="margin-bottom:100px">${list.length ? list.map(p => pcard(p, false)).join('') : '<div class="empty" style="grid-column:1/-1"><h3>No products yet</h3></div>'}</div></div>`;
}
function pgProduct(id){
  const p = prod(id); if (!p) return `<div class="empty wrap"><h3>Product not found</h3><a class="btn" href="#/collection/all">Continue shopping</a></div>`;
  const s = store(p.storeId);
  const more = S.products.filter(x => x.storeId === s.id && x.id !== p.id && x.status === 'active').slice(0, 4);
  return `<div class="wrap"><div class="crumbs"><a href="#/">Home</a> / <a href="#/store/${s.slug}">${esc(s.name)}</a> / ${esc(p.title)}</div>
  <div class="pd"><div class="gal"><img class="${WIDE.includes(p.img) ? 'wide' : ''}" src="${IMG(p.img)}" alt="${esc(p.title)}"></div>
  <div class="info"><div class="eyebrow">${esc(p.cat)}</div><h1>${esc(p.title)}</h1>
  <div class="pr price">${p.compare ? `<s>${money(p.compare)}</s>` : ''}${money(p.price)}</div>
  ${p.unique ? `<div class="oak">${p.stock > 0 ? 'One of a kind · single piece' : 'One of a kind · this piece has found its owner'}</div>` : ''}
  <p class="desc">${esc(p.desc)}</p>
  <div class="coll"><div class="cg"><span>Period</span><b>${esc(p.era || 'n/a')}</b></div><div class="cg"><span>Condition</span><b>${esc(p.condition || 'n/a')}</b><i class="gbar"><u style="width:${Math.max(10, (GRADES.indexOf(p.condition) + 1) / GRADES.length * 100)}%"></u></i></div></div>
  ${p.cert ? `<div class="cert"><div class="seal">✦</div><div><div class="eyebrow">Certificate of authenticity</div><b>No. ${esc(p.cert.id)}</b><span>Issued by ${esc(p.cert.issuer)}, ${fdate(p.cert.date)}</span></div></div>` : ''}
  ${p.provenance ? `<div class="prov"><div class="eyebrow">Provenance</div><p>${esc(p.provenance)}</p></div>` : ''}
  <a class="sold" href="#/store/${s.slug}"><div class="mono">${esc(s.name[0])}</div><div><div class="eyebrow" style="color:var(--mute)">Sold by</div><b>${esc(s.name)}</b></div></a>
  ${p.stock > 0 ? `<div class="buy">${p.unique ? '' : '<div class="qty"><button data-q="-1">−</button><span id="pq">1</span><button data-q="1">+</button></div>'}<button class="btn" data-addq="${p.id}">Add to bag</button></div>` : `<div class="buy"><button class="btn" disabled style="opacity:.4">${p.unique ? 'Sold' : 'Sold out'}</button></div>`}
  <div class="facts"><div><span>Availability</span><b>${p.unique ? (p.stock > 0 ? 'Available, 1 of 1' : 'Sold') : p.stock > 10 ? 'In stock' : p.stock > 0 ? 'Only ' + p.stock + ' left' : 'Sold out'}</b></div><div><span>Shipping</span><b>Insured, free over $500</b></div><div><span>Returns</span><b>14 days, authenticity guaranteed</b></div></div></div></div>
  ${more.length ? `<div style="padding-bottom:100px"><div class="sec-head"><div><div class="eyebrow">${esc(s.name)}</div><h2 style="font-size:40px">More from this dealer</h2></div></div><div class="pgrid">${more.map(x => pcard(x, false)).join('')}</div></div>` : ''}</div>`;
}

/* cart */
function addToCart(id, q = 1){
  const p = prod(id); const it = S.cart.find(i => i.pid === id);
  if (it && p.unique) { toast('This one-of-a-kind piece is already in your bag'); return openCart(); }
  if (it) it.qty = Math.min(it.qty + q, p.unique ? 1 : Math.min(10, p.stock)); else S.cart.push({pid: id, qty: p.unique ? 1 : Math.min(q, p.stock)});
  save(); renderCart(); openCart(); updateBagCount(); toast(`${p.title} added to your bag`);
}
function updateBagCount(){ const n = $('.cartbtn .n'); if (n) n.textContent = cartCount(); }
function cartLines(){ return S.cart.map(i => ({...i, p: prod(i.pid)})).filter(i => i.p); }
function cartTotals(){ const sub = cartLines().reduce((s, i) => s + i.p.price * i.qty, 0); const ship = sub === 0 || sub >= 500 ? 0 : 18; return {sub, ship, total: sub + ship}; }
function renderCart(){
  const d = $('#drawer'); if (!d) return;
  const L = cartLines(), t = cartTotals();
  d.innerHTML = `<div class="dh"><h3>Your bag</h3><button data-act="closecart" class="eyebrow" style="color:var(--ink)">Close</button></div>
  <div class="db">${L.length ? L.map(i => `<div class="li"><img src="${IMG(i.p.img)}" alt=""><div><small>${esc(store(i.p.storeId).name)}</small><h4>${esc(i.p.title)}</h4><div class="mini"><button data-cq="${i.pid}:-1">−</button><span>${i.qty}</span>${i.p.unique ? '' : `<button data-cq="${i.pid}:1">+</button>`}</div>${i.p.unique ? '<small>One of a kind</small>' : ''}<button class="rm" data-rm="${i.pid}">Remove</button></div><div class="price">${money(i.p.price * i.qty)}</div></div>`).join('') : `<div class="empty"><h3>Your bag is empty</h3><p>Discover something worth keeping.</p></div>`}</div>
  ${L.length ? `<div class="df"><div class="tot"><span>Subtotal</span><span>${money(t.sub)}</span></div><div class="tot"><span>Shipping</span><span>${t.ship ? money(t.ship) : 'Free'}</span></div><div class="tot big"><span>Total</span><span>${money(t.total)}</span></div><a class="btn block" href="#/checkout">Checkout</a></div>` : ''}`;
}
function openCart(){ renderCart(); $('#drawer')?.classList.add('on'); $('#scrim')?.classList.add('on'); }
function closeCart(){ $('#drawer')?.classList.remove('on'); $('#scrim')?.classList.remove('on'); }

/* checkout */
function pgCheckout(){
  const L = cartLines(), t = cartTotals(), u = user();
  if (!L.length) return `<div class="empty wrap" style="padding:120px 0"><h3>Your bag is empty</h3><a class="btn" href="#/collection/all">Continue shopping</a></div>`;
  return `<div class="wrap"><div class="crumbs"><a href="#/">Home</a> / Checkout</div><form id="coForm" class="co">
  <div><section><h2>Contact</h2><div class="two"><div class="field"><label>Full name</label><input class="inp" name="name" required value="${esc(u?.name || 'Layla Mansour')}"></div><div class="field"><label>Email</label><input class="inp" type="email" name="email" required value="${esc(u?.email || 'layla@example.com')}"></div></div></section>
  <section><h2>Delivery</h2><div class="field"><label>Address</label><input class="inp" name="addr" required value="14 Nile Corniche"></div><div class="three"><div class="field"><label>City</label><input class="inp" name="city" required value="Cairo"></div><div class="field"><label>Postal code</label><input class="inp" name="zip" required value="11511"></div><div class="field"><label>Country</label><input class="inp" name="country" required value="Egypt"></div></div></section>
  <section><h2>Payment</h2><div class="testbox"><b>Test mode.</b> No real payment is taken. Use the prefilled test card <b>4242 4242 4242 4242</b>, any future date and any CVC.</div>
  <div class="field"><label>Card number</label><input class="inp" name="card" id="cardInp" required inputmode="numeric" value="4242 4242 4242 4242" maxlength="19"></div><div class="three"><div class="field"><label>Expiry</label><input class="inp" name="exp" required value="12 / 30"></div><div class="field"><label>CVC</label><input class="inp" name="cvc" required value="123" maxlength="4"></div><div class="field"><label>Name on card</label><input class="inp" name="cn" required value="${esc(u?.name || 'Layla Mansour')}"></div></div></section>
  <button class="btn block" id="payBtn" style="height:56px">Pay ${money(t.total)}</button></div>
  <aside class="sum"><h3 class="serif" style="font-size:26px;margin-bottom:8px">Order summary</h3>${L.map(i => `<div class="li"><img src="${IMG(i.p.img)}" alt=""><div><small>${esc(store(i.p.storeId).name)}</small><h4 style="font-size:16px">${esc(i.p.title)}</h4><small>Qty ${i.qty}</small></div><div class="price">${money(i.p.price * i.qty)}</div></div>`).join('')}
  <div style="margin-top:18px"><div class="tot"><span>Subtotal</span><span>${money(t.sub)}</span></div><div class="tot"><span>Shipping</span><span>${t.ship ? money(t.ship) : 'Free'}</span></div><div class="tot big" style="margin-bottom:0"><span>Total</span><span>${money(t.total)}</span></div></div></aside></form></div>`;
}
function placeOrder(f){
  const L = cartLines(), t = cartTotals(), u = user();
  const o = {id: uid('o'), no: 'AU-' + (10240 + S.orders.length), userId: u?.id || null, customer: f.name.value, email: f.email.value, city: `${f.city.value}, ${f.country.value}`, address: f.addr.value,
    items: L.map(i => ({pid: i.pid, storeId: i.p.storeId, title: i.p.title, price: i.p.price, qty: i.qty, img: i.p.img})), subtotal: t.sub, shipping: t.ship, total: t.total, status: 'paid', date: new Date().toISOString()};
  L.forEach(i => { const p = prod(i.pid); p.stock = Math.max(0, p.stock - i.qty); });
  S.orders.push(o); S.cart = []; save(); return o;
}
function pgOrder(no){
  const o = S.orders.find(x => x.no === no); if (!o) return `<div class="empty wrap"><h3>Order not found</h3></div>`;
  return `<div class="wrap"><div class="done"><div class="tick">✓</div><div class="eyebrow">Payment successful (test)</div><h1>Thank you, ${esc(o.customer.split(' ')[0])}.</h1><p style="color:var(--mute)">Order <b style="color:var(--ink)">${o.no}</b> is confirmed. A receipt would be sent to ${esc(o.email)}.</p>
  <div class="recap">${o.items.map(i => `<div class="li" style="grid-template-columns:64px 1fr auto"><img src="${IMG(i.img)}" style="width:64px;height:80px" alt=""><div><small>${esc(store(i.storeId)?.name || '')}</small><h4>${esc(i.title)}</h4><small>Qty ${i.qty}</small></div><div class="price">${money(i.price * i.qty)}</div></div>`).join('')}
  <div class="tot big" style="margin:14px 0"><span>Total paid</span><span>${money(o.total)}</span></div></div>
  <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn" href="#/collection/all">Continue shopping</a>${user() ? '<a class="btn ghost" href="#/account">View my orders</a>' : ''}</div></div></div>`;
}

/* auth */
const DEMOS = [['admin@aurelia.demo','Platform admin','Admin Aurelia','admin'],['numis@aurelia.demo','Merchant: Numismatica Aurum','Karim Fouad','merchant'],['antiqua@aurelia.demo','Merchant: Galerie Antiqua','Adam Naguib','merchant'],['customer@aurelia.demo','Customer','Layla Mansour','customer']];
function pgLogin(){
  return `<div class="auth"><div class="art" style="background-image:url(${IMG('hero-head')})"><div><div class="eyebrow" style="color:var(--brass2)">Welcome back</div><h2>One platform. Every boutique.</h2><p style="color:#ddd6c8">Sign in to shop, manage your store or oversee the marketplace.</p></div></div>
  <div class="form"><div class="eyebrow">Sign in</div><h1>Welcome to Aurelia</h1>
  <form id="loginForm"><div class="field"><label>Email</label><input class="inp" name="email" type="email" required placeholder="you@example.com"></div><div class="field"><label>Password</label><input class="inp" name="password" type="password" required></div><div id="loginErr" style="color:var(--bad);font-size:13px;margin-bottom:12px"></div><button class="btn block">Sign in</button></form>
  <p style="margin-top:18px;font-size:14px;color:var(--mute)">New here? <a class="link" href="#/register/customer">Create an account</a> &nbsp; <a class="link" href="#/register/merchant">Open a store</a></p>
  <div class="demo"><h5>Demo accounts · password demo1234 · click to sign in</h5>${DEMOS.map(d => `<button data-demo="${d[0]}"><b>${d[1]}</b><em>${d[3]}</em><span>${d[0]}</span></button>`).join('')}</div></div></div>`;
}
function pgRegister(role){
  role = role === 'merchant' ? 'merchant' : 'customer';
  return `<div class="auth"><div class="art" style="background-image:url(${IMG('hero-head')})"><div><div class="eyebrow" style="color:var(--brass2)">Join Aurelia</div><h2>Shop independent. Sell independent.</h2></div></div>
  <div class="form"><div class="eyebrow">Create account</div><h1>Join the marketplace</h1><form id="regForm">
  <div class="roles"><label><input type="radio" name="role" value="customer" ${role==='customer'?'checked':''}><div><b>Customer</b><span>Shop and track orders</span></div></label><label><input type="radio" name="role" value="merchant" ${role==='merchant'?'checked':''}><div><b>Merchant</b><span>Open and run a store</span></div></label></div>
  <div class="field"><label>Full name</label><input class="inp" name="name" required></div><div class="field"><label>Email</label><input class="inp" name="email" type="email" required></div><div class="field"><label>Password</label><input class="inp" name="password" type="password" minlength="6" required></div>
  <div id="regErr" style="color:var(--bad);font-size:13px;margin-bottom:12px"></div><button class="btn block">Create account</button></form>
  <p style="margin-top:18px;font-size:14px;color:var(--mute)">Already registered? <a class="link" href="#/login">Sign in</a></p></div></div>`;
}
function pgSell(){
  return `<section class="hero" style="background-image:url(${IMG('hero-watch')});height:min(78vh,680px)"><div class="wrap"><div class="eyebrow">Sell on Aurelia</div><h1>Open your gallery today.</h1><p>Create a storefront, list your certified pieces and start taking orders. We handle the marketplace, you keep 92% of every sale.</p><div class="ctas"><a class="btn light" href="#/register/merchant">Open a store</a><a class="btn outline-light" href="#/login">Try the merchant demo</a></div></div></section>
  <section class="section"><div class="wrap"><div class="values"><div><div class="eyebrow">01</div><h3>Create your store</h3><p>Choose a name, a category and a cover image. Your storefront gets its own address on the marketplace.</p></div><div><div class="eyebrow">02</div><h3>List your products</h3><p>Add images, prices, compare-at prices and stock. Edit or hide pieces whenever you like.</p></div><div><div class="eyebrow">03</div><h3>Run your orders</h3><p>See sales, revenue and every order in one dashboard. Move orders from paid to delivered.</p></div></div></div></section>`;
}
function pgAccount(){
  const u = user(); if (!u) { go('#/login'); return ''; }
  if (u.role !== 'customer') { go(u.role === 'admin' ? '#/admin' : '#/merchant'); return ''; }
  const os = S.orders.filter(o => o.userId === u.id).sort((a, b) => new Date(b.date) - new Date(a.date));
  return `<div class="wrap acc"><div class="eyebrow">My account</div><h1>Hello, ${esc(u.name.split(' ')[0])}</h1><p style="color:var(--mute);margin-bottom:40px">${esc(u.email)} · ${os.length} order${os.length===1?'':'s'}</p>
  ${os.length ? os.map(o => `<div class="ord"><div class="oh"><div><b>${o.no}</b><div style="color:var(--mute);font-size:13px">${fdate(o.date)} · ${money(o.total)}</div></div>${badge(o.status)}</div>
  ${o.status !== 'cancelled' ? `<div class="tl">${STAGES.map((s, i) => `<div class="${STAGES.indexOf(o.status) >= i ? 'on' : ''}">${STAGE_LABEL[s]}</div>`).join('')}</div>` : ''}
  <div class="oi">${o.items.map(i => `<img src="${IMG(i.img)}" title="${esc(i.title)}" alt="">`).join('')}</div></div>`).join('') : `<div class="empty"><h3>No orders yet</h3><a class="btn" href="#/collection/all">Start shopping</a></div>`}</div>`;
}

/* ---------- dashboards ---------- */
function dashShell(kind, active, title, sub, body, actions = ''){
  const u = user();
  const items = kind === 'admin'
    ? [['', 'Overview'], ['stores', 'Stores', S.stores.filter(s => s.status === 'pending').length || ''], ['users', 'Users'], ['orders', 'Orders']]
    : [['', 'Overview'], ['products', 'Products'], ['orders', 'Orders'], ['settings', 'Store settings']];
  const base = '#/' + kind;
  root.innerHTML = `<div class="dash"><aside class="side"><a class="logo" href="#/">AURELIA</a><div class="role">${kind === 'admin' ? 'Admin console' : 'Merchant studio'}</div>
  <nav>${items.map(i => `<a href="${base}${i[0] ? '/' + i[0] : ''}" class="${active === i[0] ? 'on' : ''}">${i[1]}${i[2] ? `<i>${i[2]}</i>` : ''}</a>`).join('')}<a href="#/">View marketplace ↗</a>${kind === 'merchant' && myStore() ? `<a href="#/store/${myStore().slug}">View my storefront ↗</a>` : ''}</nav>
  <div class="foot"><b>${esc(u.name)}</b>${esc(u.email)}<br><button data-act="logout">Sign out</button></div></aside>
  <main class="main fade"><div class="ph"><div><div class="eyebrow">${kind === 'admin' ? 'Platform' : esc(myStore()?.name || 'Merchant')}</div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div>${actions}</div></div>${body}</main></div>
  <div id="toastHolder"></div>`;
}
const validOrders = os => os.filter(o => o.status !== 'cancelled');
function lastDays(orders, n, valFn){
  const days = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - i); days.push({d, v: 0}); }
  orders.forEach(o => { const od = new Date(o.date); od.setHours(0,0,0,0); const x = days.find(y => y.d.getTime() === od.getTime()); if (x) x.v += valFn(o); });
  return days;
}
function chart(days){
  const W = 760, H = 240, pad = 34, max = Math.max(10, ...days.map(d => d.v)) * 1.1, bw = (W - pad * 2) / days.length;
  const bars = days.map((d, i) => { const h = (H - 50) * d.v / max; return `<rect x="${pad + i * bw + bw * .18}" y="${H - 30 - h}" width="${bw * .64}" height="${Math.max(h, 1)}" fill="${i === days.length - 1 ? '#9b7a3f' : '#111010'}"><title>${d.d.toLocaleDateString('en-GB', {day:'numeric', month:'short'})}: ${money(Math.round(d.v))}</title></rect>`; }).join('');
  const grid = [0, .5, 1].map(f => `<line x1="${pad}" x2="${W - 6}" y1="${H - 30 - (H - 50) * f}" y2="${H - 30 - (H - 50) * f}" stroke="#e5dfd3"/><text x="0" y="${H - 26 - (H - 50) * f}" font-size="10" fill="#6f6a63">${f ? '$' + Math.round(max * f / 1.1 / 100) / 10 + 'k' : '0'}</text>`).join('');
  const labels = days.map((d, i) => i % 5 === 0 || i === days.length - 1 ? `<text x="${pad + i * bw + bw / 2}" y="${H - 10}" font-size="10" text-anchor="middle" fill="#6f6a63">${d.d.getDate()}/${d.d.getMonth() + 1}</text>` : '').join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${grid}${bars}${labels}</svg>`;
}
const sellerItems = (o, sid) => o.items.filter(i => i.storeId === sid);
const sellerTotal = (o, sid) => sellerItems(o, sid).reduce((s, i) => s + i.price * i.qty, 0);

/* merchant */
function merchantApp(sec, arg){
  const u = user();
  if (!u || u.role !== 'merchant') { root.innerHTML = shell(`<div class="empty wrap" style="padding:120px 0"><h3>Merchant sign-in required</h3><p>Use a merchant demo account to continue.</p><br><a class="btn" href="#/login">Sign in</a></div>`); renderCart(); return; }
  const s = myStore();
  if (!s) return onboard();
  sec = sec || '';
  const mine = S.orders.filter(o => o.items.some(i => i.storeId === s.id)).sort((a, b) => new Date(b.date) - new Date(a.date));
  const prods = S.products.filter(p => p.storeId === s.id);
  const pend = s.status === 'pending' ? `<div class="banner" style="margin:-8px 0 24px;border:1px solid #d9c694">Your store is <b>pending approval</b>. You can add products now; it goes live on the marketplace once the platform team approves it.</div>` : s.status === 'suspended' ? `<div class="banner" style="margin:-8px 0 24px;border:1px solid #d9c694;background:#f1d9d9">Your store is suspended by the platform team.</div>` : '';
  if (sec === '') {
    const vo = validOrders(mine); const rev = vo.reduce((t, o) => t + sellerTotal(o, s.id), 0);
    const top = {}; vo.forEach(o => sellerItems(o, s.id).forEach(i => top[i.title] = (top[i.title] || 0) + i.price * i.qty));
    const topA = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5); const mx = topA[0]?.[1] || 1;
    return dashShell('merchant', '', 'Overview', `Good to see you, ${esc(u.name.split(' ')[0])}. Here is how ${esc(s.name)} is performing.`, pend + `
    <div class="kpis"><div class="kpi"><small>Net revenue</small><b>${money(Math.round(rev * (1 - COMMISSION)))}</b><span>after 8% commission</span></div><div class="kpi"><small>Orders</small><b>${vo.length}</b><span>${mine.filter(o => ['paid','processing'].includes(o.status)).length} to fulfil</span></div><div class="kpi"><small>Products</small><b>${prods.filter(p => p.status === 'active').length}</b><span>${prods.filter(p => p.stock < 6).length} low on stock</span></div><div class="kpi"><small>Avg. order</small><b>${money(Math.round(vo.length ? rev / vo.length : 0))}</b><span>gross</span></div></div>
    <div class="cols2"><div class="panel"><div class="pt"><h3>Sales, last 30 days</h3></div><div class="pb">${chart(lastDays(vo, 30, o => sellerTotal(o, s.id)))}</div></div>
    <div class="panel"><div class="pt"><h3>Top products</h3></div><div class="pb">${topA.length ? topA.map(t => `<div class="bar"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t[0])}</span><i><u style="width:${t[1] / mx * 100}%"></u></i><b class="num">${money(t[1])}</b></div>`).join('') : '<p style="color:var(--mute)">No sales yet.</p>'}</div></div></div>
    <div class="panel"><div class="pt"><h3>Recent orders</h3><a class="link" href="#/merchant/orders">View all</a></div>${ordersTable(mine.slice(0, 5), s.id)}</div>`);
  }
  if (sec === 'products' && !arg) {
    return dashShell('merchant', 'products', 'Products', `${prods.length} products in your catalogue.`, pend + `<div class="panel"><table><thead><tr><th>Product</th><th>Category</th><th class="num">Price</th><th class="num">Stock</th><th>Status</th><th></th></tr></thead><tbody>
    ${prods.map(p => `<tr><td><div class="pi"><img src="${IMG(p.img)}" alt=""><div><b>${esc(p.title)}</b></div></div></td><td>${esc(p.cat)}</td><td class="num">${money(p.price)}</td><td class="num" ${p.stock < 6 ? 'style="color:var(--bad)"' : ''}>${p.stock}</td><td>${badge(p.status === 'active' ? 'active' : 'draft')}</td>
    <td><div class="acts"><a class="btn sm ghost" href="#/merchant/products/${p.id}">Edit</a><button class="btn sm danger" data-delprod="${p.id}">Delete</button></div></td></tr>`).join('') || '<tr><td colspan="6" style="text-align:center;padding:48px;color:var(--mute)">No products yet. Add your first piece.</td></tr>'}</tbody></table></div>`,
      `<a class="btn" href="#/merchant/products/new">Add product</a>`);
  }
  if (sec === 'products' && arg) {
    const p = arg === 'new' ? {title:'',price:'',compare:'',cat:s.category,img:s.cover.startsWith('hero') ? 'head' : s.cover,desc:'',stock:1,status:'active',unique:true,condition:'Very Fine',era:'',provenance:'',cert:null} : prod(arg);
    if (!p || (arg !== 'new' && p.storeId !== s.id)) { go('#/merchant/products'); return; }
    return dashShell('merchant', 'products', arg === 'new' ? 'New product' : 'Edit product', '', `<form id="prodForm" data-id="${arg}" class="formgrid"><div class="panel"><div class="pb">
    <div class="field"><label>Title</label><input class="inp" name="title" required value="${esc(p.title)}"></div>
    <div class="field"><label>Description</label><textarea class="inp" name="desc" required>${esc(p.desc)}</textarea></div>
    <div class="three"><div class="field"><label>Price (USD)</label><input class="inp" type="number" min="1" step="1" name="price" required value="${p.price}"></div><div class="field"><label>Compare-at (optional)</label><input class="inp" type="number" min="0" name="compare" value="${p.compare || ''}"></div><div class="field"><label>Stock</label><input class="inp" type="number" min="0" name="stock" required value="${p.stock}"></div></div>
    <div class="two"><div class="field"><label>Period / year</label><input class="inp" name="era" placeholder="e.g. Rome, AD 163" value="${esc(p.era || '')}"></div><div class="field"><label>Condition grade</label><select class="inp" name="condition">${GRADES.map(g => `<option ${g === p.condition ? 'selected' : ''}>${g}</option>`).join('')}</select></div></div>
    <div class="field"><label>Provenance (ownership history)</label><textarea class="inp" name="provenance" placeholder="Where it came from, previous owners, exhibitions">${esc(p.provenance || '')}</textarea></div>
    <div class="two"><div class="field"><label>Certificate of authenticity, issued by</label><input class="inp" name="certIssuer" placeholder="e.g. Aurelia Numismatic Lab" value="${esc(p.cert ? p.cert.issuer : '')}"></div><label class="chk"><input type="checkbox" name="unique" ${p.unique ? 'checked' : ''}><span><b>One-of-a-kind piece</b><em>Single copy. Shows Sold after purchase.</em></span></label></div>
    <div class="two"><div class="field"><label>Category</label><input class="inp" name="cat" required value="${esc(p.cat)}"></div><div class="field"><label>Status</label><select class="inp" name="status"><option value="active" ${p.status==='active'?'selected':''}>Active</option><option value="draft" ${p.status==='draft'?'selected':''}>Hidden (draft)</option></select></div></div>
    <button class="btn">${arg === 'new' ? 'Publish product' : 'Save changes'}</button> <a class="btn ghost" href="#/merchant/products">Cancel</a></div></div>
    <div class="panel"><div class="pt"><h3>Image</h3></div><div class="pb"><input type="hidden" name="img" value="${p.img}"><img id="imgPrev" src="${IMG(p.img)}" style="width:100%;aspect-ratio:4/5;object-fit:cover" alt=""><div class="imgpick">${GALLERY.map(g => `<button type="button" data-pick="${g}" class="${g === p.img ? 'on' : ''}"><img src="${IMG(g)}" alt=""></button>`).join('')}</div></div></div></form>`);
  }
  if (sec === 'orders') {
    return dashShell('merchant', 'orders', 'Orders', `${mine.length} orders containing your products.`, `<div class="panel">${ordersTable(mine, s.id, true)}</div>`);
  }
  if (sec === 'settings') {
    return dashShell('merchant', 'settings', 'Store settings', 'How your gallery appears on the marketplace.', `<form id="storeForm" class="formgrid"><div class="panel"><div class="pb">
    <div class="field"><label>Store name</label><input class="inp" name="name" required value="${esc(s.name)}"></div><div class="field"><label>Tagline</label><input class="inp" name="tagline" required value="${esc(s.tagline)}"></div>
    <div class="field"><label>Category</label><input class="inp" name="category" required value="${esc(s.category)}"></div><div class="field"><label>Status</label><div>${badge(s.status)}</div></div>
    <button class="btn">Save settings</button></div></div><div class="panel"><div class="pt"><h3>Cover image</h3></div><div class="pb"><input type="hidden" name="cover" value="${s.cover}"><img id="imgPrev" src="${IMG(s.cover)}" style="width:100%;aspect-ratio:4/3;object-fit:cover" alt=""><div class="imgpick">${GALLERY.concat(['hero-pharaoh','hero-watch']).map(g => `<button type="button" data-pick="${g}" class="${g === s.cover ? 'on' : ''}"><img src="${IMG(g)}" alt=""></button>`).join('')}</div></div></div></form>`);
  }
  go('#/merchant');
}
function ordersTable(list, sid, edit){
  if (!list.length) return `<div class="empty"><h3>No orders yet</h3></div>`;
  return `<table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th class="num">${sid ? 'Your total' : 'Total'}</th><th>Status</th><th></th></tr></thead><tbody>${list.map(o => `<tr><td><b>${o.no}</b><small>${fdate(o.date)}</small></td><td>${esc(o.customer)}<small>${esc(o.city)}</small></td><td>${(sid ? sellerItems(o, sid) : o.items).map(i => `${esc(i.title)} ×${i.qty}`).join('<br>')}</td><td class="num">${money(sid ? sellerTotal(o, sid) : o.total)}</td>
  <td>${edit ? `<select class="sel" data-ostatus="${o.id}">${['paid','processing','shipped','delivered','cancelled'].map(x => `<option value="${x}" ${o.status === x ? 'selected' : ''}>${STAGE_LABEL[x]}</option>`).join('')}</select>` : badge(o.status)}</td><td class="acts"><button class="btn sm ghost" data-order="${o.id}">Details</button></td></tr>`).join('')}</tbody></table>`;
}
function orderModal(id){
  const o = S.orders.find(x => x.id === id); if (!o) return;
  modal(`<div class="eyebrow">Order</div><h3>${o.no}</h3><p style="color:var(--mute);margin-bottom:18px">${fdate(o.date)} · ${esc(o.customer)} · ${esc(o.email)} · ${esc(o.city)}</p>${badge(o.status)}
  ${o.items.map(i => `<div class="li" style="grid-template-columns:64px 1fr auto"><img src="${IMG(i.img)}" style="width:64px;height:80px" alt=""><div><small>${esc(store(i.storeId)?.name || '')}</small><h4>${esc(i.title)}</h4><small>Qty ${i.qty}</small></div><div class="price">${money(i.price * i.qty)}</div></div>`).join('')}
  <div class="tot"><span>Subtotal</span><span>${money(o.subtotal)}</span></div><div class="tot"><span>Shipping</span><span>${o.shipping ? money(o.shipping) : 'Free'}</span></div><div class="tot big"><span>Total</span><span>${money(o.total)}</span></div><button class="btn ghost" data-act="closemodal">Close</button>`);
}
function onboard(){
  root.innerHTML = shell(`<div class="onboard"><div class="eyebrow">Step 1 of 1</div><h1>Create your store</h1><p style="color:var(--mute);margin-bottom:28px">Name your boutique and tell shoppers what you sell. You can change everything later.</p>
  <form id="newStore"><div class="field"><label>Store name</label><input class="inp" name="name" required placeholder="e.g. Heritage Numismatics"></div><div class="field"><label>Tagline</label><input class="inp" name="tagline" required placeholder="One line about your boutique"></div>
  <div class="field"><label>Category</label><select class="inp" name="category">${CATEGORIES.map(c => `<option>${c}</option>`).join('')}</select></div><button class="btn block">Create store</button></form></div>`); renderCart();
}

/* admin */
function adminApp(sec){
  const u = user();
  if (!u || u.role !== 'admin') { root.innerHTML = shell(`<div class="empty wrap" style="padding:120px 0"><h3>Admin sign-in required</h3><p>Use the admin demo account to continue.</p><br><a class="btn" href="#/login">Sign in</a></div>`); renderCart(); return; }
  sec = sec || '';
  const vo = validOrders(S.orders); const gmv = vo.reduce((t, o) => t + o.total, 0);
  if (sec === '') {
    const per = S.stores.map(s => ({s, v: vo.reduce((t, o) => t + sellerTotal(o, s.id), 0)})).sort((a, b) => b.v - a.v).slice(0, 5); const mx = per[0]?.v || 1;
    return dashShell('admin', '', 'Overview', 'Marketplace health at a glance.', `
    <div class="kpis"><div class="kpi"><small>Gross sales</small><b>${money(Math.round(gmv))}</b><span>all time</span></div><div class="kpi"><small>Platform revenue</small><b>${money(Math.round(gmv * COMMISSION))}</b><span>8% commission</span></div><div class="kpi"><small>Stores</small><b>${S.stores.length}</b><span>${S.stores.filter(s => s.status === 'pending').length} awaiting approval</span></div><div class="kpi"><small>Users</small><b>${S.users.length}</b><span>${S.orders.length} orders</span></div></div>
    <div class="cols2"><div class="panel"><div class="pt"><h3>Gross sales, last 30 days</h3></div><div class="pb">${chart(lastDays(vo, 30, o => o.total))}</div></div>
    <div class="panel"><div class="pt"><h3>Top stores</h3></div><div class="pb">${per.map(t => `<div class="bar"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.s.name)}</span><i><u style="width:${t.v / mx * 100}%"></u></i><b class="num">${money(Math.round(t.v))}</b></div>`).join('')}</div></div></div>
    <div class="panel"><div class="pt"><h3>Latest orders</h3><a class="link" href="#/admin/orders">View all</a></div>${ordersTable([...S.orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6))}</div>`);
  }
  if (sec === 'stores') {
    return dashShell('admin', 'stores', 'Stores', 'Approve new dealers and manage existing ones.', `<div class="panel"><table><thead><tr><th>Store</th><th>Owner</th><th class="num">Products</th><th class="num">Sales</th><th>Status</th><th></th></tr></thead><tbody>${S.stores.map(s => { const ow = S.users.find(x => x.id === s.ownerId);
      return `<tr><td><div class="pi"><img src="${IMG(s.cover)}" alt=""><div><b>${esc(s.name)}</b><small>${esc(s.category)}</small></div></div></td><td>${esc(ow?.name || '')}<small>${esc(ow?.email || '')}</small></td><td class="num">${S.products.filter(p => p.storeId === s.id).length}</td><td class="num">${money(Math.round(vo.reduce((t, o) => t + sellerTotal(o, s.id), 0)))}</td><td>${badge(s.status)}</td>
      <td><div class="acts"><a class="btn sm ghost" href="#/store/${s.slug}">View</a>${s.status === 'pending' ? `<button class="btn sm" data-sstatus="${s.id}:active">Approve</button>` : s.status === 'active' ? `<button class="btn sm danger" data-sstatus="${s.id}:suspended">Suspend</button>` : `<button class="btn sm" data-sstatus="${s.id}:active">Reinstate</button>`}</div></td></tr>`; }).join('')}</tbody></table></div>`);
  }
  if (sec === 'users') {
    return dashShell('admin', 'users', 'Users', `${S.users.length} registered accounts.`, `<div class="panel"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th><th></th></tr></thead><tbody>${S.users.map(x => `<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.email)}</td><td>${badge(x.role)}</td><td>${fdate(x.joined)}</td><td>${badge(x.active ? 'active' : 'suspended')}</td><td class="acts">${x.role === 'admin' ? '' : `<button class="btn sm ${x.active ? 'danger' : ''}" data-utoggle="${x.id}">${x.active ? 'Suspend' : 'Reinstate'}</button>`}</td></tr>`).join('')}</tbody></table></div>`);
  }
  if (sec === 'orders') {
    return dashShell('admin', 'orders', 'Orders', `${S.orders.length} orders across all stores.`, `<div class="panel">${ordersTable([...S.orders].sort((a, b) => new Date(b.date) - new Date(a.date)), null, true)}</div>`);
  }
  go('#/admin');
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-add],[data-addq],[data-q],[data-cq],[data-rm],[data-demo],[data-homecat],[data-pick],[data-delprod],[data-order],[data-sstatus],[data-utoggle]');
  if (!t) return;
  const d = t.dataset;
  if (d.add) { e.preventDefault(); e.stopPropagation(); return addToCart(d.add); }
  if (d.act === 'cart') return openCart();
  if (d.act === 'closecart') return closeCart();
  if (d.act === 'closemodal') return closeModal();
  if (d.act === 'logout') { S.session = null; save(); toast('Signed out'); return go('#/'); }
  if (d.act === 'reset') { e.preventDefault(); localStorage.removeItem(KEY); S = load(); toast('Demo data reset'); return go('#/'); }
  if (d.addq) { const q = $('#pq') ? +$('#pq').textContent : 1; return addToCart(d.addq, q); }
  if (d.q) { const el = $('#pq'); el.textContent = Math.max(1, Math.min(10, +el.textContent + +d.q)); return; }
  if (d.cq) { const [id, dq] = d.cq.split(':'); const it = S.cart.find(i => i.pid === id); it.qty = Math.min(it.qty + +dq, prod(id).unique ? 1 : prod(id).stock); if (it.qty < 1) S.cart = S.cart.filter(i => i !== it); save(); renderCart(); return updateBagCount(); }
  if (d.rm) { S.cart = S.cart.filter(i => i.pid !== d.rm); save(); renderCart(); return updateBagCount(); }
  if (d.demo) { const u = S.users.find(x => x.email === d.demo); return signIn(u); }
  if (d.homecat) { $('#homeChips').querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === t)); const ps = liveProducts().filter(p => d.homecat === 'All' ? p.tag : p.cat === d.homecat); $('#homeGrid').innerHTML = ps.slice(0, 8).map(p => pcard(p)).join(''); return; }
  if (d.pick) { document.querySelector('[name=img],[name=cover]').value = d.pick; $('#imgPrev').src = IMG(d.pick); document.querySelectorAll('.imgpick button').forEach(b => b.classList.toggle('on', b === t)); return; }
  if (d.delprod) { if (confirm('Delete this product?')) { S.products = S.products.filter(p => p.id !== d.delprod); save(); toast('Product deleted'); route(); } return; }
  if (d.order) return orderModal(d.order);
  if (d.sstatus) { const [id, st] = d.sstatus.split(':'); store(id).status = st; save(); toast(st === 'active' ? 'Store is live' : 'Store suspended'); return route(); }
  if (d.utoggle) { const u = S.users.find(x => x.id === d.utoggle); u.active = !u.active; save(); toast(u.active ? 'User reinstated' : 'User suspended'); return route(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.ostatus) { S.orders.find(o => o.id === t.dataset.ostatus).status = t.value; save(); toast('Order updated to ' + STAGE_LABEL[t.value]); }
  if (t.id === 'sortSel') { const s = S.stores.find(x => x.slug === t.dataset.slug); let l = S.products.filter(p => p.storeId === s.id && p.status === 'active'); if (t.value === 'lo') l.sort((a, b) => a.price - b.price); if (t.value === 'hi') l.sort((a, b) => b.price - a.price); $('#storeGrid').innerHTML = l.map(p => pcard(p, false)).join(''); }
});
document.addEventListener('input', e => { if (e.target.id === 'cardInp') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); });
function signIn(u){
  if (!u) return false;
  if (!u.active) { toast('This account is suspended'); return false; }
  S.session = u.id; save(); toast('Welcome back, ' + u.name.split(' ')[0]);
  go(u.role === 'admin' ? '#/admin' : u.role === 'merchant' ? '#/merchant' : (S.cart.length ? '#/checkout' : '#/account')); return true;
}
document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  if (f.id === 'loginForm') { const u = S.users.find(x => x.email.toLowerCase() === f.email.value.trim().toLowerCase() && x.pw === f.password.value); if (!u) return $('#loginErr').textContent = 'Incorrect email or password.'; signIn(u); }
  if (f.id === 'regForm') {
    const em = f.email.value.trim().toLowerCase(); if (S.users.find(x => x.email === em)) return $('#regErr').textContent = 'An account with this email already exists.';
    const role = f.role.value; const u = {id: uid('u'), name: f.name.value.trim(), email: em, pw: f.password.value, role, joined: new Date().toISOString().slice(0, 10), active: true}; S.users.push(u); save(); signIn(u);
  }
  if (f.id === 'newStore') {
    const u = user(); let slug = f.name.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'store'; if (S.stores.find(s => s.slug === slug)) slug += '-' + Math.floor(Math.random() * 99);
    S.stores.push({id: uid('s'), slug, name: f.name.value.trim(), tagline: f.tagline.value.trim(), category: f.category.value, ownerId: u.id, status: 'pending', cover: 'painting', created: new Date().toISOString().slice(0, 10)}); save(); toast('Store created. Add your first product.'); go('#/merchant/products/new'); route();
  }
  if (f.id === 'prodForm') {
    const s = myStore(); const id = f.dataset.id; const data = {title: f.title.value.trim(), desc: f.desc.value.trim(), price: +f.price.value, compare: +f.compare.value || null, stock: +f.stock.value, cat: f.cat.value.trim(), status: f.status.value, img: f.img.value, era: f.era.value.trim(), condition: f.condition.value, provenance: f.provenance.value.trim(), unique: f.unique.checked};
    if (data.unique) data.stock = Math.min(data.stock, 1) || 0;
    const issuer = f.certIssuer.value.trim(); const old = id === 'new' ? null : prod(id).cert; data.cert = issuer ? {id: old ? old.id : 'AU-C-' + (70000 + Math.floor(Math.random() * 9999)), issuer, date: old ? old.date : new Date().toISOString().slice(0, 10)} : null;
    if (id === 'new') S.products.push({id: uid('p'), storeId: s.id, tag: 'New', ...data}); else Object.assign(prod(id), data);
    save(); toast(id === 'new' ? 'Product published' : 'Changes saved'); go('#/merchant/products');
  }
  if (f.id === 'storeForm') { const s = myStore(); Object.assign(s, {name: f.name.value.trim(), tagline: f.tagline.value.trim(), category: f.category.value.trim(), cover: f.cover.value}); save(); toast('Store settings saved'); route(); }
  if (f.id === 'coForm') {
    if (f.card.value.replace(/\s/g, '').length < 16) return toast('Enter a 16-digit test card number');
    const b = $('#payBtn'); b.innerHTML = '<span class="spin"></span> Processing payment'; b.disabled = true;
    setTimeout(() => { const o = placeOrder(f); go('#/order/' + o.no); }, 1300);
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeCart(); } });
document.body.insertAdjacentHTML('beforeend', '<div id="toast"></div>');
route();
