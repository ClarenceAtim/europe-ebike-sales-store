(function(){"use strict";
var ham=document.getElementById('hamburger'),drawer=document.getElementById('drawer'),
scrim=document.getElementById('scrim'),closeBtn=document.getElementById('drawerClose');
function setDrawer(open){if(!drawer)return;drawer.classList.toggle('open',open);
drawer.setAttribute('aria-hidden',open?'false':'true');
if(ham){ham.setAttribute('aria-expanded',open?'true':'false');ham.setAttribute('aria-label',open?'Close menu':'Open menu');}
if(scrim&&!cartDrawer.classList.contains('open'))scrim.classList.toggle('show',open);}
if(ham)ham.addEventListener('click',function(){setDrawer(!drawer.classList.contains('open'));});
if(closeBtn)closeBtn.addEventListener('click',function(){setDrawer(false);});
if(drawer)drawer.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){setDrawer(false);});});

var products=window.PRODUCTS||[],bySku={};products.forEach(function(p){bySku[p.sku]=p;});
var grid=document.getElementById('grid');if(!grid)return;
var cards=Array.prototype.slice.call(grid.querySelectorAll('.card'));
var q=document.getElementById('q'),cat=document.getElementById('cat'),sort=document.getElementById('sort'),count=document.getElementById('count');
function eur(n){return '€'+n.toLocaleString('en-IE',{minimumFractionDigits:2,maximumFractionDigits:2});}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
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
var hq=document.getElementById('headerQ');
if(hq){hq.addEventListener('input',function(){q.value=hq.value;apply();});
hq.addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('shop').scrollIntoView({behavior:'smooth'});});}
var params=new URLSearchParams(location.search);
if(params.get('q')){q.value=params.get('q');if(hq)hq.value=params.get('q');}
apply();
if(params.get('q'))setTimeout(function(){document.getElementById('shop').scrollIntoView();},50);

/* ---- cart: lines {sku,color,qty}, persisted ---- */
var cart=[];
try{cart=JSON.parse(localStorage.getItem('ebikeCartV2')||'[]');}catch(e){cart=[];}
if(!Array.isArray(cart))cart=[];
if(!cart.length){try{var old=JSON.parse(localStorage.getItem('ebikeEnquiry')||'{}');
Object.keys(old).forEach(function(sku){if(bySku[sku])cart.push({sku:sku,color:(bySku[sku].colors||[{}])[0].name||'',qty:old[sku]});});}catch(e){}}
function save(){try{localStorage.setItem('ebikeCartV2',JSON.stringify(cart));}catch(e){}}
function colorOf(p,name){var cs=p.colors||[];for(var i=0;i<cs.length;i++)if(cs[i].name===name)return cs[i];return cs[0]||{name:name||'',image:p.image};}
function cartTotals(){var n=0,total=0,hasEnquiry=false;
cart.forEach(function(l){var p=bySku[l.sku];if(!p)return;n+=l.qty;
if(p.price>0)total+=p.price*l.qty;else hasEnquiry=true;});
return{n:n,total:total,hasEnquiry:hasEnquiry};}
function cartHTML(){if(!cart.length)return '<p class="muted">Your cart is empty. Tap “Add to Cart” or “Buy Now” on any product.</p>';
return cart.map(function(l,i){var p=bySku[l.sku];if(!p)return '';var c=colorOf(p,l.color);
var price=p.price>0?eur(p.price)+' each':'Price confirmed by email';
var line=p.price>0?eur(p.price*l.qty):'TBC';
return '<div class="cart-line"><img src="'+esc(c.image||p.image)+'" alt="'+esc(p.name)+' photo, colour '+esc(l.color)+'" width="72" height="48" loading="lazy">'
+'<div class="cart-line-info"><strong>'+esc(p.name)+'</strong>'
+'<span class="muted">Colour: '+esc(l.color)+' · SKU '+esc(p.sku)+'</span>'
+'<span class="muted">'+price+'</span>'
+'<span class="qty-ctl"><button type="button" data-dec="'+i+'" aria-label="Decrease quantity">−</button>'
+'<span aria-label="Quantity">'+l.qty+'</span>'
+'<button type="button" data-inc="'+i+'" aria-label="Increase quantity">+</button>'
+'<button type="button" class="remove" data-remove="'+i+'">Remove</button></span></div>'
+'<strong class="cart-line-total">'+line+'</strong></div>';}).join('');}
function renderCart(){var t=cartTotals(),html=cartHTML();
document.getElementById('cartItems').innerHTML=html;
var di=document.getElementById('cartDrawerItems');if(di)di.innerHTML=html;
var totalTxt=eur(t.total)+(t.hasEnquiry?' + enquiry item(s) TBC':'');
document.getElementById('cartTotal').textContent=totalTxt;
var dt=document.getElementById('cartDrawerTotal');if(dt)dt.textContent=totalTxt;
document.getElementById('cartCount').textContent=t.n;
var items=cart.map(function(l){var p=bySku[l.sku];
return p.name+' ('+l.sku+') — Colour: '+l.color+' x'+l.qty+' @ '+(p.price>0?eur(p.price):'enquiry only');}).join('\n');
var f=document.getElementById('cartItemsField');if(f)f.value=items;
var tf=document.getElementById('cartTotalField');if(tf)tf.value=totalTxt+' incl. VAT live-checked, shipping TBC';}
function addToCart(sku,color,qty){var p=bySku[sku];if(!p)return;
color=color||(p.colors||[{}])[0].name||'';qty=qty||1;
for(var i=0;i<cart.length;i++){if(cart[i].sku===sku&&cart[i].color===color){cart[i].qty=Math.min(99,cart[i].qty+qty);save();renderCart();return;}}
cart.push({sku:sku,color:color,qty:qty});save();renderCart();}
var cartDrawer=document.getElementById('cartDrawer');
function setCart(open){if(!cartDrawer)return;cartDrawer.classList.toggle('open',open);
cartDrawer.setAttribute('aria-hidden',open?'false':'true');
if(scrim)scrim.classList.toggle('show',open||drawer.classList.contains('open'));}
var cartBtn=document.getElementById('cartBtn');
if(cartBtn)cartBtn.addEventListener('click',function(){setCart(true);});
var cdc=document.getElementById('cartDrawerClose');if(cdc)cdc.addEventListener('click',function(){setCart(false);});
var cdg=document.getElementById('cartDrawerGo');if(cdg)cdg.addEventListener('click',function(){setCart(false);});
if(scrim)scrim.addEventListener('click',function(){setCart(false);setDrawer(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){setDrawer(false);setCart(false);}});
function goCheckout(){setCart(false);
document.getElementById('cart').scrollIntoView({behavior:'smooth'});
var name=document.querySelector('#enquiryForm input[name="name"]');
if(name)setTimeout(function(){name.focus({preventScroll:true});},600);}
function handleCartClick(e){var inc=e.target.closest('[data-inc]'),dec=e.target.closest('[data-dec]'),rem=e.target.closest('[data-remove]');
if(inc){var i=+inc.dataset.inc;cart[i].qty=Math.min(99,cart[i].qty+1);}
else if(dec){var j=+dec.dataset.dec;cart[j].qty-=1;if(cart[j].qty<1)cart.splice(j,1);}
else if(rem){cart.splice(+rem.dataset.remove,1);}
else return;save();renderCart();}
document.getElementById('cartItems').addEventListener('click',handleCartClick);
var drawerItems=document.getElementById('cartDrawerItems');
if(drawerItems)drawerItems.addEventListener('click',handleCartClick);

/* ---- colour swatches + card buttons (grid + featured) ---- */
function selectedColor(el){var card=el.closest('[data-sku]');
return card?card.dataset.color:undefined;}
document.addEventListener('click',function(e){
var sw=e.target.closest('[data-swatch]');
if(sw){var card=sw.closest('[data-sku]');if(card){card.dataset.color=sw.dataset.color;
var img=card.querySelector('[data-card-img]');if(img){img.src=sw.dataset.imgSm||sw.dataset.img;if(sw.dataset.imgSm)img.srcset=sw.dataset.imgSm+' 480w, '+sw.dataset.img+' 900w';img.alt=img.alt.replace(/in [^,]+,/,'in '+sw.dataset.color+',');}
card.querySelectorAll('[data-swatch]').forEach(function(b){var on=b===sw;
b.classList.toggle('active',on);b.setAttribute('aria-pressed',on?'true':'false');});
var lbl=card.querySelector('[data-color-name]');if(lbl)lbl.textContent='Colour: '+sw.dataset.color;}
return;}
var add=e.target.closest('[data-add]');
if(add&&!e.target.closest('#productDialog')){addToCart(add.dataset.add,selectedColor(add),1);setCart(true);return;}
var buy=e.target.closest('[data-buy]');
if(buy&&!e.target.closest('#productDialog')){addToCart(buy.dataset.buy,selectedColor(buy),1);goCheckout();return;}
var view=e.target.closest('[data-view]');
if(view&&!e.target.closest('#productDialog'))openDialog(view.dataset.view,selectedColor(view));});
document.addEventListener('keydown',function(e){
if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('img[data-view]')){
e.preventDefault();openDialog(e.target.dataset.view,selectedColor(e.target));}});

/* ---- quick view dialog ---- */
var dialog=document.getElementById('productDialog'),body=document.getElementById('dialogBody');
document.getElementById('dialogClose').addEventListener('click',function(){dialog.close();});
var dlgState={sku:null,color:null,qty:1};
function openDialog(sku,color){var p=bySku[sku];if(!p)return;
dlgState={sku:sku,color:color||(p.colors||[{}])[0].name||'',qty:1};
var c=colorOf(p,dlgState.color);
var thumbs=(p.colors||[]).map(function(col){
return '<button type="button" class="thumb'+(col.name===dlgState.color?' active':'')+'" data-dlg-color="'+esc(col.name)+'" data-img="'+esc(col.image)+'" aria-label="Colour '+esc(col.name)+'"><img loading="lazy" src="'+esc(col.image)+'" alt="'+esc(p.name)+' photo in '+esc(col.name)+'"></button>';}).join('');
var swatches=(p.colors||[]).map(function(col){
return '<button type="button" class="swatch big'+(col.name===dlgState.color?' active':'')+'" data-dlg-color="'+esc(col.name)+'" data-img="'+esc(col.image)+'" title="'+esc(col.name)+'" aria-label="Colour '+esc(col.name)+'" aria-pressed="'+(col.name===dlgState.color)+'" style="background:'+col.hex+'"></button>';}).join('');
body.innerHTML='<span class="cat">'+esc(p.category)+'</span><h2>'+esc(p.name)+'</h2><p class="sku">SKU '+esc(p.sku)+' · Photos</p>'
+'<img id="dlgImg" class="dlg-main" src="'+esc(c.image||p.image)+'" alt="'+esc(p.name)+' studio photo, colour '+esc(dlgState.color)+'">'
+'<div class="thumbs">'+thumbs+(p.detail?'<button type="button" class="thumb" data-dlg-detail="'+esc(p.detail)+'" aria-label="Detail view"><img loading="lazy" src="'+esc(p.detail)+'" alt="'+esc(p.name)+' detail photo"></button>':'')+'</div>'+'<p class="dlg-zoom-hint">Tap the photo to zoom in for detail.</p>'
+'<p>'+esc(p.desc)+'</p><p class="price">'+(p.price>0?eur(p.price):'Enquiry only')+'</p>'
+'<p class="vat">incl. VAT · price checked 28 Dec 2026 at '+esc(p.retailer||'')+'</p>'+(p.source_url?'<p class="muted">Source: <a href="'+esc(p.source_url)+'" target="_blank" rel="noopener">'+esc(p.retailer||'retailer listing')+'</a></p>':'')
+'<div class="swatches"><span class="color-name" id="dlgColorName">Colour: '+esc(dlgState.color)+'</span>'+swatches+'</div>'
+'<div class="qty-row"><label>Quantity</label><span class="qty-ctl"><button type="button" id="dlgDec" aria-label="Decrease quantity">−</button><span id="dlgQty">1</span><button type="button" id="dlgInc" aria-label="Increase quantity">+</button></span></div>'
+'<div class="card-btns dlg-btns"><button type="button" class="btn alt" id="dlgAdd">🛒 Add to Cart</button>'
+'<button type="button" class="btn buy" id="dlgBuy">Buy Now</button></div>'
+'<p class="muted">Live-checked Europe market price incl. VAT — final price, stock and shipping confirmed before payment. Photos per colour; real supplier photos before trading. Compatibility confirmed by brand, model and motor before payment.</p>';
dialog.showModal();}
body.addEventListener('click',function(e){
if(e.target.id==='dlgImg'){e.target.classList.toggle('zoomed');return;}
var det=e.target.closest('[data-dlg-detail]');
if(det){var di=document.getElementById('dlgImg');di.src=det.dataset.dlgDetail;di.classList.remove('zoomed');return;}
if(e.target.id==='dlgImg'){e.target.classList.toggle('zoomed');return;}
var det=e.target.closest('[data-dlg-detail]');
if(det){var di=document.getElementById('dlgImg');di.src=det.dataset.dlgDetail;di.classList.remove('zoomed');return;}
var col=e.target.closest('[data-dlg-color]');
if(col){dlgState.color=col.dataset.dlgColor;
var dimg=document.getElementById('dlgImg');dimg.src=col.dataset.img;dimg.classList.remove('zoomed');
document.getElementById('dlgColorName').textContent='Colour: '+dlgState.color;
body.querySelectorAll('[data-dlg-color]').forEach(function(b){var on=b.dataset.dlgColor===dlgState.color;
b.classList.toggle('active',on);if(b.classList.contains('swatch'))b.setAttribute('aria-pressed',on?'true':'false');});
return;}
if(e.target.id==='dlgInc'||e.target.id==='dlgDec'){
dlgState.qty=Math.max(1,Math.min(99,dlgState.qty+(e.target.id==='dlgInc'?1:-1)));
document.getElementById('dlgQty').textContent=dlgState.qty;return;}
if(e.target.id==='dlgAdd'){addToCart(dlgState.sku,dlgState.color,dlgState.qty);dialog.close();setCart(true);}
if(e.target.id==='dlgBuy'){addToCart(dlgState.sku,dlgState.color,dlgState.qty);dialog.close();goCheckout();}});

/* ---- checkout: Netlify Forms order request ---- */
renderCart();
document.getElementById('enquiryForm').addEventListener('submit',function(e){e.preventDefault();
var note=document.getElementById('enquiryNote'),btn=document.getElementById('orderSubmit');
if(!cart.length){note.textContent='Your cart is empty — tap “Add to Cart” or “Buy Now” on a product first, then send the order request.';
document.getElementById('shop').scrollIntoView({behavior:'smooth'});return;}
renderCart();
var data=new FormData(e.target);
btn.disabled=true;btn.textContent='Sending order request…';
fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
body:new URLSearchParams(data).toString()})
.then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);
note.innerHTML='<strong>✅ Order request sent.</strong> We will confirm stock, final price incl. VAT, shipping and payment by email before any payment. No payment has been taken.';
cart=[];save();renderCart();e.target.reset();})
.catch(function(){note.textContent='Sending failed — your cart is saved on this device. Please try again, or note the items and contact us once the store email is confirmed. Nothing was charged.';})
.finally(function(){btn.disabled=false;btn.textContent='Place Order Request (no payment yet)';});});
})();
