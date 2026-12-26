
(function(){"use strict";
var ham=document.getElementById('hamburger'),drawer=document.getElementById('drawer'),
scrim=document.getElementById('scrim'),closeBtn=document.getElementById('drawerClose');
function setDrawer(open){if(!drawer)return;drawer.classList.toggle('open',open);
drawer.setAttribute('aria-hidden',open?'false':'true');
if(ham){ham.setAttribute('aria-expanded',open?'true':'false');ham.setAttribute('aria-label',open?'Close menu':'Open menu');}
if(scrim)scrim.classList.toggle('show',open);}
if(ham)ham.addEventListener('click',function(){setDrawer(!drawer.classList.contains('open'));});
if(closeBtn)closeBtn.addEventListener('click',function(){setDrawer(false);});
if(scrim)scrim.addEventListener('click',function(){setDrawer(false);});
if(drawer)drawer.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){setDrawer(false);});});
document.addEventListener('keydown',function(e){if(e.key==='Escape')setDrawer(false);});
var products=window.PRODUCTS||[],bySku={};products.forEach(function(p){bySku[p.sku]=p;});
var grid=document.getElementById('grid');if(!grid)return;
var cards=Array.prototype.slice.call(grid.querySelectorAll('.card'));
var q=document.getElementById('q'),cat=document.getElementById('cat'),sort=document.getElementById('sort'),count=document.getElementById('count');
function eur(n){return n===0?'Enquiry only':'€'+n.toLocaleString('en-IE',{minimumFractionDigits:2,maximumFractionDigits:2});}
function apply(){var term=(q.value||'').toLowerCase(),c=cat.value,shown=0;
cards.forEach(function(card){var ok=(!c||card.dataset.cat===c)&&(!term||card.dataset.name.indexOf(term)>-1||card.dataset.sku.toLowerCase().indexOf(term)>-1);
card.style.display=ok?'':'none';if(ok)shown++;});
if(sort.value){cards.slice().sort(function(a,b){
if(sort.value==='low')return(+a.dataset.price)-(+b.dataset.price);
if(sort.value==='high')return(+b.dataset.price)-(+a.dataset.price);
return a.dataset.name.localeCompare(b.dataset.name);}).forEach(function(card){grid.appendChild(card);});}
count.textContent='Showing '+shown+' of '+cards.length+' products';
document.querySelectorAll('[data-chip]').forEach(function(ch){ch.classList.toggle('active',ch.dataset.chip===c);});}
[q,cat,sort].forEach(function(el){el.addEventListener('input',apply);el.addEventListener('change',apply);});
document.querySelectorAll('[data-chip]').forEach(function(ch){ch.addEventListener('click',function(){cat.value=ch.dataset.chip;apply();document.getElementById('shop').scrollIntoView({behavior:'smooth'});});});
document.querySelectorAll('[data-catlink]').forEach(function(a){a.addEventListener('click',function(){cat.value=a.dataset.catlink;apply();});});
var params=new URLSearchParams(location.search);if(params.get('q'))q.value=params.get('q');apply();
var dialog=document.getElementById('productDialog'),body=document.getElementById('dialogBody');
document.getElementById('dialogClose').addEventListener('click',function(){dialog.close();});
grid.addEventListener('click',function(e){var v=e.target.closest('[data-view]'),a=e.target.closest('[data-add]');
if(v){var p=bySku[v.dataset.view];
body.innerHTML='<span class="cat">'+p.category+'</span><h2>'+p.name+'</h2><p class="sku">SKU '+p.sku+'</p>'+
'<div class="dialog-gallery">'+p.gallery.map(function(g,i){return '<img loading="lazy" src="'+g+'" alt="'+p.name+' clear example photo '+(i+1)+'">';}).join('')+'</div>'+
'<p>'+p.desc+'</p><p class="price">'+eur(p.price)+'</p>'+
'<p class="muted">Indicative Europe market price incl. VAT — final price, stock and shipping confirmed before payment. Example photos; real supplier photos before trading. Compatibility confirmed by brand, model and motor before payment.</p>'+
'<div class="qty-row"><label for="qtyInput">Quantity</label><input id="qtyInput" type="number" min="1" max="99" value="1"></div>'+
'<button class="btn" data-addqty="'+p.sku+'">Add to enquiry</button>';dialog.showModal();}
if(a)addToCart(a.dataset.add);});
body.addEventListener('click',function(e){var a=e.target.closest('[data-add]');if(a){addToCart(a.dataset.add);dialog.close();}
var aq=e.target.closest('[data-addqty]');if(aq){var n=Math.max(1,Math.min(99,parseInt(document.getElementById('qtyInput').value)||1));
for(var i=0;i<n;i++)cart[aq.dataset.addqty]=(cart[aq.dataset.addqty]||0)+1;save();renderCart();dialog.close();setCart(true);}});
var cart={};try{cart=JSON.parse(localStorage.getItem('ebikeEnquiry')||'{}');}catch(e){cart={};}
function save(){try{localStorage.setItem('ebikeEnquiry',JSON.stringify(cart));}catch(e){}}
function renderCart(){var box=document.getElementById('cartItems'),total=0,n=0,html='';
Object.keys(cart).forEach(function(sku){var p=bySku[sku];if(!p)return;var qty=cart[sku];n+=qty;total+=p.price*qty;
html+='<div class="cart-row"><span>'+p.name+' × '+qty+'</span><span>'+eur(p.price*qty)+' <button data-remove="'+sku+'" aria-label="Remove item">✕</button></span></div>';});
box.innerHTML=html||'<p class="muted">Your enquiry list is empty. Add products above.</p>';
document.getElementById('cartTotal').textContent=eur(total);document.getElementById('cartCount').textContent=n;var di=document.getElementById('cartDrawerItems'),dt=document.getElementById('cartDrawerTotal');if(di)di.innerHTML=html||'<p class="muted">Your enquiry list is empty.</p>';if(dt)dt.textContent=eur(total);}
function addToCart(sku){cart[sku]=(cart[sku]||0)+1;save();renderCart();if(typeof setCart==='function')setCart(true);}
document.getElementById('cartItems').addEventListener('click',function(e){var r=e.target.closest('[data-remove]');
if(r){delete cart[r.dataset.remove];save();renderCart();}});
var cartBtn=document.getElementById('cartBtn');
var cartDrawer=document.getElementById('cartDrawer');
function setCart(open){if(!cartDrawer)return;cartDrawer.classList.toggle('open',open);cartDrawer.setAttribute('aria-hidden',open?'false':'true');if(scrim)scrim.classList.toggle('show',open);}
if(cartBtn)cartBtn.addEventListener('click',function(){setCart(true);});
var cdc=document.getElementById('cartDrawerClose');if(cdc)cdc.addEventListener('click',function(){setCart(false);});
var cdg=document.getElementById('cartDrawerGo');if(cdg)cdg.addEventListener('click',function(){setCart(false);});
if(scrim)scrim.addEventListener('click',function(){setCart(false);});
var hq=document.getElementById('headerQ');
if(hq)hq.addEventListener('input',function(){q.value=hq.value;apply();});
if(hq)hq.addEventListener('keydown',function(e){if(e.key==='Enter'){document.getElementById('shop').scrollIntoView({behavior:'smooth'});}});
renderCart();
document.getElementById('enquiryForm').addEventListener('submit',function(e){e.preventDefault();
var items=Object.keys(cart).map(function(sku){return bySku[sku].name+' ('+sku+') x'+cart[sku];}).join('; ');
document.getElementById('enquiryNote').textContent='Enquiry prepared with '+Object.keys(cart).length+' product line(s): '+(items||'empty')+'. Store email is to be confirmed before launch, so nothing was sent yet. Final price, stock, shipping and payment confirmed by email before any payment.';});
})();
