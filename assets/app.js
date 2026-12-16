/* DURANT MEGA MART — static-site interaction layer.
 * Local cart and wishlist are browser conveniences only. They are not orders,
 * authenticated accounts, reservations, inventory or payment records.
 */
(() => {
  'use strict';
  const CART_KEY = 'durant_cart_preview_v2';
  const WISH_KEY = 'durant_wishlist_preview_v2';
  const money = value => new Intl.NumberFormat('en-NG', {style:'currency', currency:'NGN', maximumFractionDigits:0}).format(Number(value)||0);
  const read = key => { try { const v=JSON.parse(localStorage.getItem(key)||'[]'); return Array.isArray(v)?v:[]; } catch { return []; } };
  const write = (key,value) => { try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch { notify('This browser could not save your preview data. Check storage settings.','error'); return false; } };
  const esc = value => String(value??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let toastTimer;
  function notify(message,type='info') {
    let node=document.querySelector('[data-durant-toast]');
    if(!node){node=document.createElement('div');node.dataset.durantToast='';node.setAttribute('role','status');node.setAttribute('aria-live','polite');document.body.append(node);}
    node.className='durant-toast '+type; node.textContent=message; node.hidden=false;
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>node.hidden=true,4200);
  }
  function cartCount(){const n=read(CART_KEY).reduce((sum,item)=>sum+Math.max(0,Number(item.qty)||0),0);document.querySelectorAll('[data-cart-count]').forEach(el=>el.textContent=n);}
  function addCart(button){
    const name=button.dataset.name||button.closest('.card')?.querySelector('h3')?.textContent?.trim()||'Unnamed item';
    const price=Number(String(button.dataset.price||'').replace(/[^0-9.]/g,''));
    if(!Number.isFinite(price)||price<=0){notify('This item has no valid price. A verified catalogue price is required.','error');return;}
    const qtyInput=button.closest('.split')?.querySelector('input[type=number]')||button.parentElement?.querySelector('input[type=number]');
    const quantity=Math.max(1,Math.min(99,Number(qtyInput?.value)||1));
    const cart=read(CART_KEY); const existing=cart.find(x=>x.name===name);
    if(existing){existing.qty=Math.min(99,(Number(existing.qty)||1)+quantity);} else cart.push({id:button.dataset.productId||name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name,price,qty:quantity});
    if(write(CART_KEY,cart)){cartCount();notify(name+' added to your local preview cart. This is not an order.','success');}
  }
  function addWish(button){
    const name=button.dataset.name||button.closest('.card')?.querySelector('h3')?.textContent?.trim()||button.closest('main')?.querySelector('h2')?.textContent?.trim()||'Product';
    const wishes=read(WISH_KEY); const exists=wishes.some(x=>x.name===name);
    const next=exists?wishes.filter(x=>x.name!==name):[...wishes,{name,id:button.dataset.productId||name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}];
    if(write(WISH_KEY,next)){button.setAttribute('aria-pressed',String(!exists));button.textContent=exists?'♡ Wishlist':'♥ Saved';renderWishlist();notify(exists?'Removed from wishlist.':'Saved to your local wishlist preview.', 'success');}
  }
  function renderCart(){
    const el=document.querySelector('#cart-view'); if(!el)return;
    const items=read(CART_KEY);
    if(!items.length){el.innerHTML='<div class="empty"><h2>Your cart is empty</h2><p>Products you add on this device will appear here.</p><a class="btn" href="shop.html">Continue shopping</a></div>';return;}
    const subtotal=items.reduce((sum,x)=>sum+(Number(x.price)||0)*(Number(x.qty)||0),0);
    el.innerHTML='<div class="notice">Local preview cart only. Prices and availability have not been verified by a live catalogue.</div><h2>Your items</h2>'+items.map((x,i)=>`<article class="cart-line"><div><strong>${esc(x.name)}</strong><p class="muted">${money(x.price)} each</p></div><div class="qty-controls"><button class="secondary" type="button" data-qty="${i}" data-step="-1" aria-label="Decrease quantity">−</button><span>${Number(x.qty)||1}</span><button class="secondary" type="button" data-qty="${i}" data-step="1" aria-label="Increase quantity">+</button></div><strong>${money((Number(x.price)||0)*(Number(x.qty)||0))}</strong><button class="text-button" type="button" data-remove-cart="${i}">Remove</button></article>`).join('')+`<div class="cart-total"><span>Preview subtotal</span><strong>${money(subtotal)}</strong></div><p class="muted">Delivery, tax, discounts and final prices are not calculated here.</p><a class="btn" href="checkout.html">Continue to checkout</a><button class="secondary" type="button" data-clear-cart>Clear cart</button>`;
  }
  function renderWishlist(){
    const el=document.querySelector('#wishlist-view'); if(!el)return;
    const items=read(WISH_KEY);
    if(!items.length){el.innerHTML='<div class="empty"><h2>Your wishlist is empty</h2><p>Save products on this device to revisit them later.</p><a class="btn" href="shop.html">Explore products</a></div>';return;}
    el.innerHTML='<div class="notice">Saved locally in this browser. Sign-in and cross-device sync are not connected.</div>'+items.map((x,i)=>`<div class="wish-line"><strong>${esc(x.name)}</strong><button class="secondary" type="button" data-remove-wish="${i}">Remove</button></div>`).join('');
  }
  function filterCards(query){
    const cards=[...document.querySelectorAll('#catalog-grid .card, [data-search-card]')];
    let visible=0; cards.forEach(card=>{const match=card.textContent.toLowerCase().includes(query.toLowerCase());card.hidden=!match;if(match)visible++;});
    let count=document.querySelector('[data-filter-count]');if(count)count.textContent=query?`${visible} matching item(s) in this page's sample content.`:'';
  }
  function csvExport(){
    const table=document.querySelector('.admin-main table, main table');
    if(!table){notify('There is no report table on this page to export.','warning');return;}
    const rows=[...table.querySelectorAll('tr')].map(row=>[...row.querySelectorAll('th,td')].map(cell=>'"'+cell.innerText.replace(/"/g,'""')+'"').join(','));
    const blob=new Blob([rows.join('\r\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='durant-page-export.csv';a.click();URL.revokeObjectURL(url);notify('Visible table exported. This export may contain demonstration content.','success');
  }
  function explainBackend(button){
    const label=(button.textContent||'').trim().toLowerCase();
    if(label.includes('refresh')){notify('This page has no live backend connection to refresh.','warning');return;}
    if(label.includes('export')){csvExport();return;}
    if(label.includes('new record')||label.includes('add product')||label.includes('create')){notify('Record creation is disabled until staff authentication, permissions and the secure database API are connected.','warning');return;}
    notify('This control is reserved for the connected DURANT service. No live record was changed.','info');
  }
  document.addEventListener('click',event=>{
    const add=event.target.closest('[data-add-cart]');if(add){event.preventDefault();addCart(add);return;}
    const wish=event.target.closest('[data-add-wishlist]');if(wish){event.preventDefault();addWish(wish);return;}
    const qty=event.target.closest('[data-qty]');if(qty){const items=read(CART_KEY),i=Number(qty.dataset.qty);if(!items[i])return;items[i].qty=Math.max(1,Math.min(99,(Number(items[i].qty)||1)+Number(qty.dataset.step)));write(CART_KEY,items);renderCart();cartCount();return;}
    const remove=event.target.closest('[data-remove-cart]');if(remove){const items=read(CART_KEY);items.splice(Number(remove.dataset.removeCart),1);write(CART_KEY,items);renderCart();cartCount();notify('Item removed from local cart.');return;}
    const clear=event.target.closest('[data-clear-cart]');if(clear){if(confirm('Clear all items from this local preview cart?')){write(CART_KEY,[]);renderCart();cartCount();}return;}
    const removeWish=event.target.closest('[data-remove-wish]');if(removeWish){const items=read(WISH_KEY);items.splice(Number(removeWish.dataset.removeWish),1);write(WISH_KEY,items);renderWishlist();notify('Item removed from wishlist.');return;}
    const demo=event.target.closest('[data-demo-action]');if(demo){event.preventDefault();explainBackend(demo);return;}
  });
  document.addEventListener('submit',event=>{
    const form=event.target;
    if(form.matches('.searchbar')){
      const input=form.querySelector('input[name="q"]');if(input&&!input.value.trim()){event.preventDefault();input.focus();notify('Enter a product, brand or category to search.','warning');}
      return;
    }
    if(form.matches('.demo-form')){
      event.preventDefault();
      if(!form.reportValidity())return;
      const page=location.pathname.split('/').pop()||'index.html';
      const messages={
        'login.html':'Sign-in is not connected. No password was transmitted or stored.',
        'register.html':'Account creation is not connected. Your details were not submitted or stored.',
        'forgot-password.html':'Password recovery requires the configured authentication service.',
        'checkout.html':'Checkout is not live. No order was created and no payment was taken.',
        'payment.html':'A payment provider has not been connected. Do not enter card or bank details.',
        'track-order.html':'Live order tracking is not connected. No order records were queried.',
        'contact.html':'Contact form is validated locally, but message delivery is not configured.',
        'rfq.html':'Quotation submission requires the secure business backend.',
        'returns.html':'Return requests require a verified order and connected support workflow.'
      };
      const key=page; const msg=messages[key]||'Form validation passed in this browser, but submission is disabled until the secure DURANT backend is connected. No information was sent.';
      let status=form.querySelector('[data-form-status]');if(!status){status=document.createElement('p');status.dataset.formStatus='';status.className='notice';status.setAttribute('role','status');form.append(status);}status.textContent=msg;
    }
  });
  const filter=document.querySelector('#catalog-filter');if(filter){filter.addEventListener('input',()=>filterCards(filter.value));}
  document.addEventListener('DOMContentLoaded',()=>{cartCount();renderCart();renderWishlist();const params=new URLSearchParams(location.search);const q=params.get('q');const searchFilter=document.querySelector('#catalog-filter');if(q&&searchFilter){searchFilter.value=q;filterCards(q);}const searchPage=document.querySelector('[data-search-query]');if(searchPage){const query=q||'';searchPage.textContent=query?`You searched for: ${query}. Live product search is not connected yet.`:'Enter a search term above. Live product search is not connected yet.';}});
  // Native local media previews; no cloud upload is performed by this script.
  (function(){
    const MAX_IMAGE=12*1024*1024,MAX_VIDEO=150*1024*1024,images=['image/jpeg','image/png','image/webp','image/avif'],videos=['video/mp4','video/webm','video/quicktime'];
    function preview(input,target,status){if(!input||!target)return;let urls=[];const draw=()=>{urls.forEach(URL.revokeObjectURL);urls=[];target.innerHTML='';const files=[...input.files||[]];let rejected=[];files.forEach(file=>{const isImage=images.includes(file.type),isVideo=videos.includes(file.type);if((!isImage&&!isVideo)||(isImage&&file.size>MAX_IMAGE)||(isVideo&&file.size>MAX_VIDEO)){rejected.push(file.name);return;}const url=URL.createObjectURL(file);urls.push(url);const card=document.createElement('div');card.className='media-preview-card';const media=document.createElement(isImage?'img':'video');media.src=url;if(isVideo){media.controls=true;media.playsInline=true;}else media.alt='Selected local image preview';const name=document.createElement('p');name.textContent=file.name+' · '+(file.size/1048576).toFixed(1)+' MB';card.append(media,name);target.append(card);});if(status)status.textContent=files.length?`${files.length-rejected.length} valid file(s) previewed on this device. Nothing has been uploaded.${rejected.length?' Rejected: '+rejected.join(', '):''}`:'No files selected.';};input.addEventListener('change',draw);draw();}
    const media=document.querySelector('#media-files');preview(media,document.querySelector('[data-media-preview]'),document.querySelector('[data-media-status]'));preview(document.querySelector('#product-media-files'),document.querySelector('[data-product-media-preview]'),document.querySelector('[data-product-media-status]'));const clear=document.querySelector('[data-clear-media]');if(clear&&media)clear.addEventListener('click',()=>{media.value='';media.dispatchEvent(new Event('change'));});const form=document.querySelector('[data-media-form]');if(form)form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const status=document.querySelector('[data-media-status]');if(status)status.textContent=media?.files?.length?'Selection validated for preview only. Configure authenticated Storage upload before saving or publishing.':'Choose at least one image or video first.';});
  })();
})();
