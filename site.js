(function(){
var sim=document.getElementById('simulador'); if(!sim) return;
var WA='351920720675', BASE=77, PERM2=1.19, MAXA=200, MULT={basico:1,inter:2.1,premium:3}, IVA_M=0.23, NAMES={basico:'Básico',inter:'Intermédio',premium:'Premium'};
var COM=['Loja','Restaurante','Escritório','Imobiliária'];
var st={tipo:'Apartamento',area:70,plano:'inter'};
try{var p=new URLSearchParams(location.search).get('plano'); if(MULT[p]) st.plano=p;}catch(e){}
var $=function(id){return document.getElementById(id)};
function calc(pl,a){return Math.round((BASE+PERM2*a)*MULT[pl])}
function press(g,v){sim.querySelectorAll('[data-group='+g+'] button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.v==String(v)))})}
function render(){
 var a=st.area, prop=a>MAXA, price=calc(st.plano,a), base=Math.round(BASE*MULT[st.plano]), n=NAMES[st.plano];
 $('area').value=a; $('areaOut').textContent=a+' m²'; $('areaTxt').textContent=a;
 $('price').textContent=price; $('priceIva').textContent=Math.round(price*(1+IVA_M)); $('baseVal').textContent=base; $('areaVal').textContent=price-base; $('planName').textContent=n;
 $('priceBox').hidden=prop; $('propBox').hidden=!prop; $('comNote').hidden=COM.indexOf(st.tipo)<0;
 press('tipo',st.tipo); press('plano',st.plano); press('preset',a);
 var t=prop?'Olá! Gostaria de uma proposta de manutenção (plano '+n+') para '+st.tipo+' com '+a+' m². Podem agendar a visita de avaliação gratuita?'
  :'Olá! Fiz a simulação no site da Remodela Pro: '+st.tipo+' com '+a+' m², plano '+n+', cerca de '+price+' €/mês + IVA ('+Math.round(price*(1+IVA_M))+' € com IVA). Gostaria de agendar a visita de avaliação gratuita.';
 $('waSim').href='https://wa.me/'+WA+'?text='+encodeURIComponent(t);
}
sim.addEventListener('click',function(e){var b=e.target.closest('[data-group] button'); if(!b) return; var g=b.parentNode.dataset.group;
 if(g==='preset') st.area=Number(b.dataset.v); else st[g]=b.dataset.v; render();});
$('area').addEventListener('input',function(e){st.area=Number(e.target.value);render()});
document.querySelectorAll('[data-plan]').forEach(function(a){a.addEventListener('click',function(){st.plano=a.dataset.plan;render()})});
render();
})();
(function(){
 if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 var els=document.querySelectorAll('.card,.plan,.steps>div,.soon,.faq details');
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -40px 0px'});
 els.forEach(function(el){el.classList.add('reveal');io.observe(el)});
})();
(function(){
 /* Aviso de novo pedido para a empresa, por EmailJS (funciona em qualquer alojamento). */
 window.RP_notify=function(ref,campos){var EJ=(window.RP_CFG||{}).emailjs||{};if(!EJ.publicKey)return Promise.resolve(false);
  var esc=function(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var html='<div style="font-family:Arial,sans-serif;color:#171B26"><h2 style="color:#FD5A21;margin:0 0 12px">Novo pedido no site: '+esc(ref)+'</h2><table cellpadding="6" style="border-collapse:collapse">'+
   campos.filter(function(c){return c[1]}).map(function(c){return '<tr><td style="font-weight:bold;vertical-align:top;border-bottom:1px solid #eee">'+esc(c[0])+'</td><td style="border-bottom:1px solid #eee;white-space:pre-line">'+esc(c[1])+'</td></tr>'}).join('')+'</table><p style="font-size:12px;color:#666">Enviado pelo formulário do site em '+new Date().toLocaleString('pt-PT',{timeZone:'Europe/Lisbon'})+'.</p></div>';
  return fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({service_id:EJ.serviceId,template_id:EJ.templateId,user_id:EJ.publicKey,
   template_params:{to_email:'geral.remodelapro@gmail.com',to_name:'Remodela Pro',ref:ref,orcamento_html:html}})}).then(function(r){return r.ok},function(){return false})};
 document.querySelectorAll('form.contact').forEach(function(f){f.addEventListener('submit',function(e){
  if(location.protocol==='file:') return; e.preventDefault(); if(!f.reportValidity()) return;
  var b=f.querySelector('[type=submit]'); b.disabled=true; b.textContent='A enviar…';
  var fd=new FormData(f); if(fd.get('empresa_site')) return;
  var d=new Date();try{var o={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Lisbon',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).forEach(function(x){o[x.type]=+x.value});d=new Date(o.year,o.month-1,o.day,o.hour%24,o.minute)}catch(e){}var p=function(n){return String(n).padStart(2,'0')},ref='CONTACTO-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes());
  var mail=window.RP_notify(ref,[['Nome',fd.get('nome')],['Telemóvel',fd.get('telefone')],['Email',fd.get('email')],['Mensagem',fd.get('mensagem')],['Página',location.pathname]]);
  var net=fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(fd).toString()}).then(function(r){return r.ok&&/netlify/i.test(r.headers.get('server')||'')},function(){return false});
  Promise.all([mail,net]).then(function(r){f.innerHTML=(r[0]||r[1])?'<h3>Obrigado!</h3><p>Recebemos o seu pedido e ligamos em breve. Se for urgente, fale connosco pelo WhatsApp: 920 720 675.</p>':'<h3>Não foi possível enviar</h3><p>Fale connosco pelo <a href="https://wa.me/351920720675">WhatsApp</a> ou ligue <a href="tel:+351920720675">920 720 675</a>.</p>'});
 })});
})();

(function(){var v=document.querySelector('.hvid video');if(!v)return;
 var ok=matchMedia('(min-width:701px)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(!ok)return;v.src=v.getAttribute('data-src');document.documentElement.classList.add('has-hvid');var p=v.play();if(p&&p.catch)p.catch(function(){});})();
