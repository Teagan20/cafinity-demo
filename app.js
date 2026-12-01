/* Cafinity Roasters shared script. Edit the CONFIG and data below to change contact details, products and events. */
var WA='254742993130',EMAIL='info@cafinityroaster.co.ke',IG='https://www.instagram.com/cafinity.roasters?avpt=a2Q4Y2VoZjRzdXl5';
var P=[
{id:'buzz',n:'Daily Buzz',origin:'Kenya, Murang’a, Gathinja. Single estate',note:'Dark chocolate, burnt caramel, medium citrus',proc:'Washed',roast:'Omni roast (medium)',g:'linear-gradient(160deg,#8a4fd0,#4fc3cf)',sizes:{250:1200,500:2200,1000:4000}},
{id:'endel',n:'Endelevu Caffeine',origin:'Kenya, Kiambu. Espresso / brew',note:'Red jam, maple syrup, juicy and bright',proc:'Anaerobic',roast:'Medium roast',g:'linear-gradient(160deg,#f3ec9a,#c98ee0)',sizes:{250:1800}}];
var E=[
{id:'lab',n:'Roastery Lab Visit',d:'See a roast, cup three coffees and take a bag home.',t:'90 min',p:1500},
{id:'corp',n:'Corporate Tasting',d:'A guided tasting and brewing session for your team, at your office or our lab.',t:'2 hours',p:3000},
{id:'group',n:'Group Tasting',d:'Friends, birthdays or clubs. Taste, compare and learn to brew together.',t:'2 hours',p:2500},
{id:'farm',n:'Farm Tour',d:'Visit the estate, see cherry picking and processing, then brew with the farmers.',t:'Full day',p:9500}];

var $=function(i){return document.getElementById(i)};
var money=function(n){return 'KES '+n.toLocaleString('en-US')};
function wa(t){return 'https://wa.me/'+WA+'?text='+encodeURIComponent(t)}
function pr(id){return P.filter(function(p){return p.id===id})[0]}
function sz(v){return v>=1000?'1 kg':v+' g'}
function qs(k){try{return new URLSearchParams(location.search).get(k)}catch(e){return null}}

/* Scroll reveal: elements fade and slide in as they enter the screen */
var rvInit=false,io=null;
if('IntersectionObserver' in window){io=new IntersectionObserver(function(es){var i=0;es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;el.style.transitionDelay=(Math.min(i,5)*0.09)+'s';i++;el.classList.add('in');io.unobserve(el);setTimeout(function(){el.classList.add('done');el.style.transitionDelay=''},1300)})},{threshold:.12,rootMargin:'0px 0px -6% 0px'})}
function rv(sel,cls){document.querySelectorAll(sel).forEach(function(el){if(el.hasAttribute('data-r'))return;el.setAttribute('data-r','1');el.classList.add('reveal');if(cls)el.classList.add(cls);
if(!io||rvInit){el.classList.add('in','done')}else{io.observe(el)}})}
$('fWA').href=wa('Hello Cafinity Roasters!');if($('cIG'))$('cIG').href=IG;$('fIG').href=IG;$('fEM').href='mailto:'+EMAIL;

/* Cart (saved in this browser so it survives page changes) */
var cart={};
try{cart=JSON.parse(localStorage.getItem('cafinity_cart')||'{}')||{}}catch(e){cart={}}
function save(){try{localStorage.setItem('cafinity_cart',JSON.stringify(cart))}catch(e){}}
function openDrawer(o){$('drawer').classList.toggle('open',o);$('drawer').setAttribute('aria-hidden',o?'false':'true')}
function render(){var ids=Object.keys(cart).filter(function(k){var a=k.split(':');return pr(a[0])&&pr(a[0]).sizes[a[1]]}),tot=0,n=0;
$('lines').innerHTML=ids.length?ids.map(function(k){var a=k.split(':'),x=pr(a[0]),u=x.sizes[a[1]];tot+=u*cart[k];n+=cart[k];return '<div class="line"><span>'+x.n+' '+sz(+a[1])+'<br><span class="meta">'+money(u)+'</span></span><span class="qty"><button data-q="'+k+'|-1" aria-label="Remove one">−</button> '+cart[k]+' <button data-q="'+k+'|1" aria-label="Add one">+</button></span></div>'}).join(''):'<p class="meta">Your cart is empty. Add a coffee from the shop to start.</p>';
$('total').textContent=money(tot);$('count').textContent=n;save()}
$('openCart').onclick=function(){openDrawer(true)};
$('closeCart').onclick=function(){openDrawer(false)};
$('checkout').onclick=function(){var m=$('oMsg'),ids=Object.keys(cart);m.classList.add('on');
if(!ids.length){m.textContent='Add at least one item before ordering.';return}
if(!$('oName').value.trim()||!$('oAddr').value.trim()){m.textContent='Enter your name and delivery address to continue.';return}
var t=0,l=ids.map(function(k){var a=k.split(':'),x=pr(a[0]);t+=x.sizes[a[1]]*cart[k];return cart[k]+' x '+x.n+' '+sz(+a[1])}).join('\n');
m.textContent='Opening WhatsApp to send your order.';
window.open(wa('New order\n'+l+'\nTotal: '+money(t)+'\nName: '+$('oName').value+'\nAddress: '+$('oAddr').value),'_blank')};
render();

/* Shop page */
var sel={buzz:250,endel:250},flt='all';
function drawShop(){$('products').innerHTML=P.filter(function(x){return flt==='all'||x.proc.toLowerCase()===flt}).map(function(x){var ks=Object.keys(x.sizes);
return '<div class="card"><div class="lab" style="background:'+x.g+'"><small>'+x.roast+'</small><strong>'+x.n+'</strong></div><p class="meta">'+x.origin+'</p><p>Notes of '+x.note.toLowerCase()+'. Process: '+x.proc+'.</p>'+(ks.length>1?'<div class="opts" role="group" aria-label="Bag size for '+x.n+'">'+ks.map(function(k){return '<button type="button" data-sel="'+x.id+':'+k+'" aria-pressed="'+(sel[x.id]==k)+'">'+sz(+k)+'</button>'}).join('')+'</div>':'<span class="meta">Net weight 250 g</span>')+'<div class="foot"><span class="price">'+money(x.sizes[sel[x.id]])+'</span><button class="btn" data-add="'+x.id+'">Add to cart</button></div></div>'}).join('');
document.querySelectorAll('#flt button').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-filter')===flt)});rv('#products > .card')}
if($('products')){var q0=qs('type');if(q0==='washed'||q0==='anaerobic')flt=q0;drawShop()}

document.addEventListener('click',function(e){var t=e.target.closest?(e.target.closest('[data-filter],[data-add],[data-sel],[data-q],[data-book]')||e.target):e.target,g=function(k){return t.getAttribute&&t.getAttribute(k)};
var f=g('data-filter');if(f&&$('products')){flt=f;drawShop()}
var s=g('data-sel');if(s){var a=s.split(':');sel[a[0]]=+a[1];drawShop()}
var ad=g('data-add');if(ad){var k=ad+':'+sel[ad];cart[k]=(cart[k]||0)+1;render();openDrawer(true)}
var q=g('data-q');if(q){var c=q.split('|');cart[c[0]]=Math.max(0,(cart[c[0]]||0)+(+c[1]));if(!cart[c[0]])delete cart[c[0]];render()}
var b=g('data-book');if(b&&$('bEvent')){$('bEvent').value=b;updTotal();$('bookForm').scrollIntoView()}});

/* Subscribe page */
var S={c:'buzz',s:250,f:'Every 2 weeks'},SF={'Every week':4,'Every 2 weeks':2,'Every month':1};
function opts(el,items,key,fmt){$(el).innerHTML=items.map(function(v){return '<button type="button" data-k="'+key+'" data-v="'+v+'" aria-pressed="'+(S[key]==v)+'">'+fmt(v)+'</button>'}).join('')}
function drawS(){var p=pr(S.c),ks=Object.keys(p.sizes).map(Number);if(ks.indexOf(S.s)<0)S.s=ks[0];
opts('sCoffee',['buzz','endel'],'c',function(v){return pr(v).n});opts('sSize',ks,'s',sz);opts('sFreq',Object.keys(SF),'f',function(v){return v});
var base=p.sizes[S.s],unit=Math.round(base*.9),per=unit*SF[S.f];
$('sText').textContent=p.n+', '+sz(S.s)+', '+S.f.toLowerCase()+', '+$('sGrind').value.toLowerCase();
$('sPrice').textContent=money(unit)+' / delivery';$('sSave').textContent='About '+money(per)+' per month. You save '+money(base-unit)+' each delivery.'}
if($('subscribe')||$('sCoffee')){
document.querySelector('main').addEventListener('click',function(e){var k=e.target.getAttribute('data-k');if(k){S[k]=k==='s'?+e.target.getAttribute('data-v'):e.target.getAttribute('data-v');drawS()}});
$('sGrind').onchange=drawS;drawS();
$('sGo').onclick=function(){window.open(wa('Subscription request\n'+$('sText').textContent+'\n'+$('sPrice').textContent),'_blank')}}

/* Tasting experiences and booking */
function updTotal(){var x=E.filter(function(e){return e.id===$('bEvent').value})[0],s=Math.max(1,+$('bSeats').value||1);$('bTotal').textContent='Estimated total: '+money(x.p*s)}
if($('exps')){
$('exps').innerHTML=E.filter(function(x){return x.id!=='lab'}).map(function(x){return '<div class="card"><h3>'+x.n+'</h3><p>'+x.d+'</p><span class="meta">'+x.t+' · per person</span><div class="foot"><span class="price">'+money(x.p)+'</span><button class="btn" data-book="'+x.id+'">Book</button></div></div>'}).join('');
rv('#exps > .card');
$('bEvent').innerHTML=E.map(function(x){return '<option value="'+x.id+'">'+x.n+' ('+money(x.p)+' per person)</option>'}).join('');
var ev=qs('event');if(ev&&E.some(function(x){return x.id===ev}))$('bEvent').value=ev;
$('bEvent').onchange=updTotal;$('bSeats').oninput=updTotal;updTotal();
var d=new Date();d.setDate(d.getDate()+2);$('bDate').min=d.toISOString().slice(0,10);
$('bookForm').onsubmit=function(e){e.preventDefault();var x=E.filter(function(v){return v.id===$('bEvent').value})[0],s=+$('bSeats').value,m=$('bMsg');
m.classList.add('on');m.textContent='Opening WhatsApp to send your booking request. We will confirm there.';
window.open(wa('Booking request\n'+x.n+'\nDate: '+$('bDate').value+'\nGuests: '+s+'\nEstimated total: '+money(x.p*s)+'\nName: '+$('bName').value+'\nPhone: '+$('bPhone').value),'_blank')}}

/* Contact page */
if($('cForm')){var via='email';
$('cForm').addEventListener('click',function(e){var v=e.target.getAttribute('data-via');if(v)via=v});
$('cForm').onsubmit=function(e){e.preventDefault();var t=$('cType').value,body='Topic: '+t+'\nName: '+$('cName').value+'\nEmail: '+$('cEmail').value+'\n\n'+$('cMsg').value;
if(via==='wa')window.open(wa(body),'_blank');else location.href='mailto:'+EMAIL+'?subject='+encodeURIComponent('['+t+'] '+$('cName').value)+'&body='+encodeURIComponent(body)}}

/* Start animations on static content, then header shadow and scroll progress bar */
try{window.__rv=true;
rv('.hero h1,.hero p,.hero .row');rv('.hero > img','right');
rv('.prose h3,.prose p,.info > div,main h2,main .lede,.statement,.facts > div,.grid > .card,.grid > a.card,.split > *,.form,.band .row,.center a.btn');
rvInit=true;
var hd=document.querySelector('header'),pg=document.createElement('div');pg.id='prog';document.body.appendChild(pg);
function onScroll(){var y=window.pageYOffset||0,h=document.documentElement.scrollHeight-window.innerHeight;hd.classList.toggle('scrolled',y>8);pg.style.width=(h>0?Math.min(100,y/h*100):0)+'%'}
window.addEventListener('scroll',onScroll,{passive:true});onScroll()}catch(err){document.documentElement.classList.remove('js')}
