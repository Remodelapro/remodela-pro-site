/* Orçamento online Remodela Pro. Preços sem IVA, POR VALIDAR pelo Alex (doc "Tabela de preços por m²", secções 6 e 7).
   Gera um orçamento estimativo no formato do modelo 222/2026: PDF no navegador, email (EmailJS, plano grátis) e WhatsApp. */
(function(){
var root=document.getElementById('wizard'); if(!root) return;
var CFG=window.RP_CFG||{}, EJ=CFG.emailjs||{};
var DESCONTO=0.05, MO=0.6, IVA_MO=0.06, IVA_MAT=0.23, VALIDADE=60;
var WA='351920720675';
var EMP={nome:'Remodela Pro',legal:'All2Expand Unipessoal Lda',nif:'518725596',morada:'Alameda Capitães de Abril, 2600-126 Vila Franca de Xira',iban:'PT50 0018 0003 6575 5969 0209 6 · Banco Santander',tel:'920 720 675',email:'geral.remodelapro@gmail.com',resp:'Alex Cavalcanti'};
var COND_PAG='Até 5.000 €: 50% no início e 50% na conclusão. Acima de 5.000 €: 40% no início, 30% a meio e 30% na conclusão.';
var GERAIS=['O valor final é confirmado após visita técnica e medição em obra.','Os trabalhos incluem a remoção e o descarte dos resíduos de obra produzidos, salvo indicação em contrário.','Cabe ao cliente garantir o acesso à obra, o fornecimento de água e eletricidade e que os locais estão livres e desimpedidos.','Os materiais de acabamento só estão incluídos quando expressamente indicados.','Trabalhos adicionais ou alterações ao orçamento são orçados à parte e dependem da aprovação do cliente.','O prazo de execução pode ser afetado por condições climatéricas, atrasos de fornecimento ou atraso nos pagamentos acordados.','Pagamento por transferência bancária para o IBAN indicado no cabeçalho.'];
var n2=function(v){return v.toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.')};
var eur=function(v){return n2(v)+' €'};
var eur0=function(v){return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' €'};
var r1=function(v){return Math.round(v*10)/10};
function walls(A){return Math.max(4*Math.sqrt(A)*2.5-1.6,0)}
var esc=function(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

var BATH={min:4,opts:[
 {k:'tipo',t:'Tipo',c:[['completa','Completa'],['servico','WC de serviço (só sanita e lavatório)']]},
 {k:'canal',t:'Canalização',c:[['renovar','Renovar'],['manter','Manter a existente']]},
 {k:'parede',t:'Revestimento de parede',c:[['duche','Só zona de duche, resto pintado'],['120','Azulejo até 1,20 m'],['teto','Até ao teto, 60×60'],['grande','Grande formato 90×90 / 120']]},
 {k:'pav',t:'Pavimento',c:[['normal','Normal',50],['60','60×60',55],['grande','Grande formato',65]]},
 {k:'duche',t:'Duche ou banheira',c:[['nenhum','Nenhum',0],['painel','Base de duche com painel fixo',650],['cabine','Base de duche com cabine fechada',850],['nivel','Duche de nível com ralo linear',1100],['banheira','Banheira simples',700],['hidro','Banheira de hidromassagem',2200]]},
 {k:'torn',t:'Chuveiro e torneiras',c:[['normais','Normais',0],['chuv','Chuveiro embutido',350],['ambos','Chuveiro e torneira embutidos',500]]},
 {k:'sanita',t:'Sanita',c:[['simples','Simples',250],['moderna','Moderna, encostada à parede',400],['suspensa','Suspensa com autoclismo embutido',600]]},
 {k:'lav',t:'Lavatório',c:[['simples','Com móvel simples',300],['moderno','Moderno com móvel',500],['pousar','De pousar ou de encastre',650]]},
 {k:'teto',t:'Teto',c:[['pintura','Pintura'],['falso','Teto falso hidrófugo']]},
 {k:'luz',t:'Iluminação',c:[['central','1 ponto central'],['focos','4 focos LED'],['focosnicho','4 focos LED + 1 nicho com LED']]},
 {k:'espelho',t:'Espelho e acessórios',c:[['simples','Simples',150],['led','Espelho LED',250]]}],
 levels:{basico:{tipo:'completa',canal:'renovar',parede:'duche',pav:'normal',duche:'painel',torn:'normais',sanita:'simples',lav:'simples',teto:'pintura',luz:'central',espelho:'simples'},
  standard:{tipo:'completa',canal:'renovar',parede:'teto',pav:'60',duche:'painel',torn:'chuv',sanita:'moderna',lav:'moderno',teto:'pintura',luz:'central',espelho:'simples'},
  premium:{tipo:'completa',canal:'renovar',parede:'grande',pav:'grande',duche:'cabine',torn:'ambos',sanita:'suspensa',lav:'moderno',teto:'falso',luz:'focosnicho',espelho:'led'}},
 items:function(s,A){var W=walls(A),o=pick(BATH,s),I=[],srv=s.tipo==='servico';
  I.push(['Demolição, remoção de entulho e impermeabilização','vg',1,450+50*A]);
  if(s.canal==='renovar') I.push([srv?'Canalização para sanita e lavatório':'Canalização nova de água e esgoto','vg',1,srv?350:650]);
  var p=srv?'120':s.parede;
  if(p==='duche'){I.push(['Revestimento cerâmico na zona de duche','m²',r1(Math.min(5,W)),55]);if(W>5)I.push(['Estuque e pintura nas restantes paredes','m²',r1(W-5),25])}
  if(p==='120'){I.push(['Revestimento cerâmico até 1,20 m de altura','m²',r1(W*0.48),55]);I.push(['Estuque e pintura acima do azulejo','m²',r1(W*0.52),25])}
  if(p==='teto') I.push(['Revestimento cerâmico 60×60 até ao teto','m²',r1(W),55]);
  if(p==='grande') I.push(['Revestimento cerâmico de grande formato até ao teto','m²',r1(W),65]);
  I.push(['Pavimento cerâmico ('+o.pav[1].toLowerCase()+')','m²',A,o.pav[2]]);
  if(!srv&&o.duche[2]) I.push([o.duche[1]+', com instalação','un',1,o.duche[2]]);
  if(!srv&&o.torn[2]) I.push([o.torn[1],'un',1,o.torn[2]]);
  I.push(['Sanita '+o.sanita[1].toLowerCase()+', com instalação','un',1,o.sanita[2]]);
  I.push(['Lavatório '+o.lav[1].toLowerCase()+', com torneira e instalação','un',1,o.lav[2]]);
  if(s.teto==='falso') I.push(['Teto falso em placa hidrófuga','m²',A,45]);
  if(s.luz!=='central') I.push(['Focos LED encastrados','un',4,45]);
  if(s.luz==='focosnicho') I.push(['Nicho com iluminação LED','un',1,180]);
  I.push([o.espelho[1]==='Simples'?'Espelho e acessórios':'Espelho LED e acessórios','un',1,o.espelho[2]]);
  return I}};
var KIT={min:8,opts:[
 {k:'canal',t:'Canalização de água e esgoto',c:[['renovar','Renovar'],['manter','Manter a existente']]},
 {k:'gas',t:'Gás ou elétrico',c:[['eletrico','Tudo elétrico, com circuito para placa de indução'],['gas','Canalização de gás com certificação']]},
 {k:'elet',t:'Eletricidade da cozinha',c:[['renovar','Renovar circuitos'],['manter','Manter']]},
 {k:'parede',t:'Revestimento',c:[['entre','Só entre móveis, resto pintado'],['60','Geral 60×60'],['grande','Geral grande formato']]},
 {k:'pav',t:'Pavimento',c:[['normal','Normal',50],['60','60×60',55],['grande','Grande formato',70]]},
 {k:'teto',t:'Teto falso',c:[['sim','Sim'],['nao','Não']]},
 {k:'luz',t:'Iluminação',c:[['central','1 ponto central',0],['4','4 focos LED',4],['6','6 focos LED',6],['8fita','8 focos LED + fita LED sob os móveis',8]]},
 {k:'moveis',t:'Móveis, com tampo, lava-loiça e torneira',c:[['nao','Não',0],['basicos','Básicos',550],['medios','Médios',750],['premium','Premium com tampo de pedra',1000]]}],
 levels:{basico:{canal:'renovar',gas:'eletrico',elet:'renovar',parede:'entre',pav:'normal',teto:'sim',luz:'4',moveis:'basicos'},
  standard:{canal:'renovar',gas:'eletrico',elet:'renovar',parede:'60',pav:'60',teto:'sim',luz:'6',moveis:'medios'},
  premium:{canal:'renovar',gas:'eletrico',elet:'renovar',parede:'grande',pav:'grande',teto:'sim',luz:'8fita',moveis:'premium'}},
 items:function(s,A,ml){var W=walls(A),o=pick(KIT,s),I=[];
  I.push(['Demolição e remoção de entulho','vg',1,450+50*A]);
  if(s.canal==='renovar') I.push(['Canalização nova de água e esgoto','vg',1,600]);
  if(s.gas==='gas') I.push(['Canalização de gás com certificação','vg',1,650]);
  if(s.elet==='renovar') I.push(['Eletricidade da cozinha: circuitos novos'+(s.gas==='eletrico'?', incluindo placa de indução':''),'vg',1,600]);
  if(s.parede==='entre'){var e=r1(ml*0.6);I.push(['Revestimento cerâmico entre móveis','m²',e,55]);I.push(['Estuque e pintura nas restantes paredes','m²',r1(Math.max(W-e,0)),25])}
  if(s.parede==='60') I.push(['Revestimento cerâmico 60×60 nas paredes','m²',r1(W),60]);
  if(s.parede==='grande') I.push(['Revestimento cerâmico de grande formato nas paredes','m²',r1(W),80]);
  I.push(['Pavimento cerâmico ('+o.pav[1].toLowerCase()+')','m²',A,o.pav[2]]);
  if(s.teto==='sim') I.push(['Teto falso em pladur','m²',A,45]);
  if(o.luz[2]) I.push(['Focos LED encastrados','un',o.luz[2],45]);
  if(s.luz==='8fita') I.push(['Fita LED sob os móveis','un',1,150]);
  if(o.moveis[2]&&ml>0) I.push(['Móveis de cozinha '+o.moveis[1].toLowerCase()+', com tampo, lava-loiça e torneira','m.l.',ml,o.moveis[2]]);
  return I}};
function pick(D,s){var o={};D.opts.forEach(function(x){if(x.n)return;o[x.k]=x.c.filter(function(c){return c[0]===s[x.k]})[0]||x.c[0]});return o}
var CASA={basico:485,standard:625,premium:775};
/* Remodelação completa por opções (por m² de área útil, sem IVA, antes do desconto). Com as opções de cada nível,
   o total por m² é igual a CASA[nível]. Valores por trabalho POR CONFIRMAR pelo Alex (29/12/2026). */
var CP={demol:{basico:35,standard:40,premium:45},canal:{basico:45,standard:55,premium:65},elet:{basico:50,standard:60,premium:75},
 teto:{basico:35,standard:40,premium:50},estuque:{basico:45,standard:55,premium:65},pintura:{basico:20,standard:24,premium:28},
 portas:{basico:25,standard:35,premium:45},cozwc:{basico:210,standard:279,premium:347},limpeza:{basico:5,standard:6,premium:8}};
var CASAD={min:1,opts:[
 {k:'demol',t:'Demolições e remoção de entulho',c:[['sim','Incluir'],['nao','Não incluir']]},
 {k:'canal',t:'Canalização',c:[['renovar','Renovar toda a canalização'],['manter','Manter a existente']]},
 {k:'elet',t:'Eletricidade',c:[['renovar','Renovar toda a instalação elétrica'],['manter','Manter a existente']]},
 {k:'gas',t:'Instalação de gás',c:[['nao','Não incluir',0],['sim','Incluir, com certificação',950]]},
 {k:'divis',t:'Paredes divisórias',c:[['manter','Manter a distribuição'],['alterar','Abrir ou criar paredes',0]]},
 {k:'teto',t:'Teto falso',c:[['sim','Em toda a casa'],['wc','Só na cozinha e casas de banho'],['nao','Não incluir']]},
 {k:'paredes',t:'Paredes',c:[['estuque','Estucar tudo e pintar'],['pintura','Reparações e pintura'],['nada','Sem trabalhos nas paredes']]},
 {k:'isol',t:'Isolamento térmico e acústico',c:[['nao','Não incluir',0],['sim','Nas paredes exteriores, pelo interior',28]]},
 {k:'pav',t:'Pavimento',c:[['vinilico','Vinílico',35],['flutuante','Flutuante',40],['ceramico','Cerâmico 60×60',55],['grande','Cerâmico de grande formato',75],['manter','Manter o existente',0]]},
 {k:'radiante',t:'Chão radiante',c:[['nao','Não incluir',0],['eletrico','Elétrico',55],['hidraulico','Hidráulico',85]]},
 {k:'portas',t:'Portas interiores',c:[['sim','Substituir'],['nao','Manter']]},
 {k:'entrada',t:'Porta de entrada',c:[['manter','Manter',0],['comum','Substituir por porta comum',650],['blindada','Substituir por porta blindada',1400]]},
 {k:'cozwc',t:'Cozinha e casas de banho',c:[['sim','Incluir (móveis, loiças e revestimentos)'],['nao','Não incluir']]},
 {k:'led',t:'Iluminação',c:[['normal','Pontos de luz normais',0],['led','Focos LED encastrados em toda a casa',12]]},
 {k:'janelas',t:'Janelas (caixilharia): m² de janela a substituir',n:1,max:150,p:320},
 {k:'estores',t:'Estores nas janelas novas',c:[['sem','Sem estores',0],['manuais','Com estores manuais',90],['eletricos','Com estores elétricos',160]]},
 {k:'ac',t:'Ar condicionado (quantas divisões)',n:1,max:10,p:1100},
 {k:'roupeiros',t:'Roupeiros embutidos (metros lineares)',n:1,max:30,p:420}],
 levels:{basico:{q:'basico',demol:'sim',canal:'renovar',elet:'renovar',gas:'nao',teto:'sim',paredes:'estuque',pav:'vinilico',radiante:'nao',portas:'sim',entrada:'manter',cozwc:'sim',divis:'manter',isol:'nao',led:'normal',estores:'sem',janelas:'0',ac:'0',roupeiros:'0'},
  standard:{q:'standard',demol:'sim',canal:'renovar',elet:'renovar',gas:'nao',teto:'sim',paredes:'estuque',pav:'ceramico',radiante:'nao',portas:'sim',entrada:'manter',cozwc:'sim',divis:'manter',isol:'nao',led:'normal',estores:'sem',janelas:'0',ac:'0',roupeiros:'0'},
  premium:{q:'premium',demol:'sim',canal:'renovar',elet:'renovar',gas:'nao',teto:'sim',paredes:'estuque',pav:'grande',radiante:'nao',portas:'sim',entrada:'manter',cozwc:'sim',divis:'manter',isol:'nao',led:'normal',estores:'sem',janelas:'0',ac:'0',roupeiros:'0'}},
 items:function(s,A){var L=s.q||st.nivel,o=pick(CASAD,s),I=[],n=' (nível '+LV[L].toLowerCase()+')';
  if(s.demol==='sim') I.push(['Demolições e remoção de entulho','m²',A,CP.demol[L]]);
  if(s.canal==='renovar') I.push(['Canalização nova de água e esgoto','m²',A,CP.canal[L]]);
  if(s.elet==='renovar') I.push(['Eletricidade nova: quadro, circuitos, tomadas e iluminação','m²',A,CP.elet[L]]);
  if(o.gas[2]) I.push(['Instalação de gás com certificação','vg',1,o.gas[2]]);
  if(s.divis==='alterar') I.push(['Demolição e construção de paredes divisórias em pladur (estimativa)','m²',r1(A*0.3),45]);
  if(s.teto==='sim') I.push(['Teto falso em pladur','m²',A,CP.teto[L]]);
  if(s.teto==='wc') I.push(['Teto falso hidrófugo na cozinha e casas de banho','m²',r1(A*0.25),CP.teto[L]+10]);
  if(s.paredes==='estuque') I.push(['Estuque e pintura de paredes e tetos','m²',A,CP.estuque[L]]);
  if(s.paredes==='pintura') I.push(['Reparações pontuais e pintura de paredes e tetos','m²',A,CP.pintura[L]]);
  if(o.isol[2]) I.push(['Isolamento térmico e acústico das paredes exteriores, pelo interior','m²',r1(A*0.6),o.isol[2]]);
  if(o.pav[2]) I.push(['Pavimento '+o.pav[1].toLowerCase()+', com rodapé','m²',A,o.pav[2]]);
  if(o.radiante[2]) I.push(['Chão radiante '+o.radiante[1].toLowerCase(),'m²',A,o.radiante[2]]);
  if(s.portas==='sim') I.push(['Portas interiores novas'+n,'m²',A,CP.portas[L]]);
  if(o.entrada[2]) I.push([o.entrada[1].replace('Substituir por p','P')+' de entrada, com instalação','un',1,o.entrada[2]]);
  if(s.cozwc==='sim') I.push(['Cozinha e casas de banho: móveis, loiças e revestimentos'+n,'m²',A,CP.cozwc[L]]);
  if(o.led[2]) I.push(['Focos LED encastrados em toda a casa','m²',A,o.led[2]]);
  CASAD.opts.forEach(function(x){if(!x.n)return;var q=Math.max(0,Math.min(x.max,Number(s[x.k])||0));if(!q)return;
   I.push([{janelas:'Substituição de janelas (caixilharia em PVC ou alumínio com corte térmico e vidro duplo), com instalação',ac:'Ar condicionado (split por divisão), com instalação',roupeiros:'Roupeiros embutidos com portas'}[x.k],{janelas:'m²',roupeiros:'m.l.'}[x.k]||'un',q,x.p]);
   if(x.k==='janelas'&&o.estores[2]) I.push([o.estores[1].replace('Com e','E')+' nas janelas novas','m²',q,o.estores[2]])});
  I.push(['Limpeza final da obra','m²',A,CP.limpeza[L]]);
  return I}};
var CASA_DESC={basico:'demolições, canalização e eletricidade novas, teto falso, portas, piso vinílico, estuque e pintura, cozinha simples, loiças e limpeza final',standard:'como o básico, com acabamentos médios: cerâmica 60×60, loiças modernas e cozinha de gama média',premium:'como o standard, com acabamentos premium: grande formato, peças suspensas e embutidas, iluminação LED e cozinha premium'};
/* ---------- Comercial e condomínios; fachada e telhado de moradia ----------
   Preços sem IVA, antes do desconto de 5%. Calibrados pelos exemplos dele:
   prédio de 150 m² e 3 pisos, trabalho completo (lavagem, reparação e pintura da fachada, mais telhado) = 13.000 a 18.000 €,
   cerca de 4.000 € por cada piso a mais, e o dobro para o dobro da área (fachPredio: m² de fachada por m² de base e por piso); moradia de 150 m² com 2 pisos = 8.000 a 9.000 €;
   telhado de 150 m² com limpeza, reparação e hidrofugação = 4.500 a 6.000 €.
   5.º campo do item = 1: limpeza, que fica fora da verba 2.27 (IVA sempre a 23%). */
var EXT={alt:3,fachPredio:0.94,andaime:8,prep:3,pintura:15,rep:{nao:0,pequenas:4,medias:7,grandes:18},
 lav:{simples:6,fungos:10,hidro:16},pinTel:14,ren:{ligeira:14,telhas:18,muitas:23,ceramica:110,sandwich:70,tela:45},acLav:400,acRen:1200,caleiras:250,caleirasAlto:550,piso:950,fibro:0,wc:3000,montra:320};
var O_REP={k:'rep',t:'Reparação da fachada',c:[['nao','Sem reparações'],['pequenas','Pequenas reparações e fissuras'],['medias','Fissuras e reboco solto em várias zonas'],['grandes','Reboco muito danificado']]};
var O_LAV={k:'lav',t:'Lavagem do telhado',c:[['nao','Não incluir'],['simples','Lavagem com pressão controlada'],['fungos','Lavagem e tratamento contra fungos e musgos'],['hidro','Lavagem, tratamento e hidrofugante']]};
var O_REN={k:'ren',t:'Reparação ou renovação do telhado',c:[['nao','Não incluir'],['ligeira','Reparação ligeira: poucas telhas e remates'],['telhas','Reparação média: substituição de telhas partidas'],['muitas','Reparação grande: muitas telhas a substituir'],['ceramica','Telhado novo em telha cerâmica, com subtelha'],['sandwich','Cobertura nova em painel sandwich'],['tela','Cobertura plana: impermeabilização nova com tela']]};
var O_PIN={k:'pin',t:'Pintura do telhado',c:[['nao','Não incluir'],['sim','Pintura impermeabilizante']]};
var O_COB={k:'cob',t:'Cobertura atual',c:[['telha','Telha, chapa ou terraço'],['fibro','Fibrocimento (pode ter amianto)'],['nsei','Não sei']]};
function telhado(s,T,I){if(!(T>0)) return;var c=s.ren;
 if(c==='ligeira'||c==='telhas'||c==='muitas') I.push([{ligeira:'Reparação ligeira do telhado: algumas telhas e remates',telhas:'Reparação do telhado: substituição de telhas partidas, cumeeiras e remates',muitas:'Reparação grande do telhado: substituição de muitas telhas, cumeeiras e remates'}[c],'m²',T,EXT.ren[c]]);
 if(c==='ceramica') I.push(['Telhado novo em telha cerâmica, com subtelha, remoção da cobertura antiga e remates','m²',T,EXT.ren.ceramica]);
 if(c==='sandwich') I.push(['Cobertura nova em painel sandwich com isolamento, remoção da antiga e remates do telhado','m²',T,EXT.ren.sandwich]);
 if(c==='tela') I.push(['Impermeabilização da cobertura plana com tela nova e remates','m²',T,EXT.ren.tela]);
 if(s.lav!=='nao'&&novo(s)===false) I.push([{simples:'Lavagem do telhado com pressão controlada',fungos:'Lavagem do telhado e tratamento contra fungos e musgos',hidro:'Lavagem do telhado, tratamento contra fungos e musgos e hidrofugante'}[s.lav],'m²',T,EXT.lav[s.lav],1]);
 if(s.pin==='sim'&&!novo(s)) I.push(['Pintura impermeabilizante do telhado','m²',T,EXT.pinTel])}
function novo(s){return s.ren==='ceramica'||s.ren==='sandwich'||s.ren==='tela'}
function fachada(s,F,I){if(!(F>0)) return;
 I.push(['Andaimes e proteções','m²',F,EXT.andaime]);
 I.push(['Preparação da fachada: lavagem e remoção de tinta solta','m²',F,EXT.prep]);
 if(EXT.rep[s.rep]) I.push([{pequenas:'Pequenas reparações da fachada e tratamento de fissuras',medias:'Reparação da fachada: fissuras e reboco solto em várias zonas',grandes:'Reparação geral do reboco da fachada'}[s.rep],'m²',F,EXT.rep[s.rep]]);
 I.push(['Primário e pintura da fachada com tinta de exterior, duas demãos','m²',F,EXT.pintura])}
function acesso(s,I){I.push(['Meios de acesso e segurança para o telhado','vg',1,novo(s)?EXT.acRen:EXT.acLav])}
function num(s,k){return Math.max(0,Number(s[k])||0)}
function areaFach(s,A,cond){return num(s,'fm2')||Math.round((cond?A*EXT.fachPredio:4*Math.sqrt(A)*EXT.alt)*Math.max(1,num(s,'pisos'))*({todas:1,duas:0.5,uma:0.25}[s.lados]||0))}
/* "Só o telhado" esconde as opções da fachada, e vice-versa */
var AMB={ambos:{lados:'todas',lav:'hidro',ren:'ligeira'},telhado:{lados:'nao',fm2:'0',lav:'hidro',ren:'ligeira'},fachada:{lados:'todas',lav:'nao',ren:'nao',pin:'nao',cob:'telha'}};
function oculta(k){var a=st.cfg.ambito;return a==='telhado'?/^(lados|rep|fm2)$/.test(k):a==='fachada'?/^(lav|ren|pin|cob)$/.test(k):false}
function predio(cond){var L={ambito:cond?'ambos':'fachada',pisos:cond?'3':'2',lados:'todas',fm2:'0',rep:'pequenas',lav:cond?'hidro':'nao',ren:cond?'ligeira':'nao',pin:'nao',cob:'telha',cal:'nao',escadas:'0',uso:'hab'};
 return {min:cond?60:40,sem:1,opts:[
  {k:'ambito',t:'O que quer orçamentar?',c:[['ambos','Fachada e telhado'],['telhado','Só o telhado'],['fachada','Só a fachada']]},
  {k:'pisos',t:'Número de pisos',n:1,max:15,min:1},
  {k:'lados',t:'Pintura da fachada',c:[['todas','Todas as fachadas'],['duas','Frente e trás'],['uma','Só uma fachada']]},O_REP,
  {k:'fm2',t:'Área de fachada em m², se souber (0 = calcular)',n:1,max:5000},O_LAV,O_REN,O_PIN,O_COB,
  {k:'cal',t:'Limpeza de caleiras e algerozes',c:[['nao','Não incluir'],['sim','Incluir']]}].concat(cond?[
  {k:'escadas',t:'Pintura das escadas e zonas comuns: quantos pisos',n:1,max:15},
  {k:'uso',t:'Utilização do prédio (para o IVA)',c:[['hab','Só habitação'],['misto','Habitação com lojas ou escritórios'],['com','Só comércio ou escritórios']]}]:[]),
  levels:{basico:L,standard:L,premium:L},
  items:function(s,A){var I=[],P=Math.max(1,num(s,'pisos')),F=s.lados==='nao'?0:areaFach(s,A,cond);
   fachada(s,F,I); if(!F&&(s.lav!=='nao'||s.ren!=='nao'||s.pin==='sim')) acesso(s,I); telhado(s,A,I);
   if(s.cal==='sim') I.push(['Limpeza de caleiras e algerozes','vg',1,P>2?EXT.caleirasAlto:EXT.caleiras,1]);
   if(cond&&num(s,'escadas')) I.push(['Pintura de escadas e zonas comuns, por piso','un',num(s,'escadas'),EXT.piso]);
   return I}}}
var COND=predio(true),MORADIA=predio(false);
var LOJA_L={paredes:'pintura',demol:'nao',teto:'nao',pav:'manter',elet:'manter',led:'normal',divis:'0',montra:'0',wc:'0',ac:'0',fm2:'0',rep:'pequenas',tm2:'0',lav:'fungos',ren:'nao',pin:'nao',cob:'telha'};
var LOJA={min:10,sem:1,opts:[
 {k:'paredes',t:'Paredes e tetos do interior',c:[['pintura','Reparações e pintura'],['estuque','Estucar tudo e pintar'],['nada','Sem trabalhos']]},
 {k:'demol',t:'Demolições e remoção de entulho',c:[['nao','Não incluir'],['sim','Incluir']]},
 {k:'teto',t:'Teto falso',c:[['nao','Não incluir'],['sim','Incluir']]},
 {k:'pav',t:'Pavimento',c:[['manter','Manter o existente',0],['vinilico','Vinílico',35],['flutuante','Flutuante',40],['ceramico','Cerâmico 60×60',55],['grande','Cerâmico de grande formato',75]]},
 {k:'elet',t:'Eletricidade',c:[['manter','Manter a existente'],['renovar','Renovar toda a instalação elétrica']]},
 {k:'led',t:'Iluminação',c:[['normal','Manter',0],['led','Focos LED encastrados',12]]},
 {k:'divis',t:'Paredes divisórias novas em pladur (m²)',n:1,max:500},
 {k:'montra',t:'Montra ou janelas novas (m²)',n:1,max:150},
 {k:'wc',t:'Casas de banho de serviço a remodelar',n:1,max:10},
 {k:'ac',t:'Ar condicionado (quantas unidades)',n:1,max:20},
 {k:'fm2',t:'Fachada a pintar (m²)',n:1,max:5000},O_REP,
 {k:'tm2',t:'Telhado a tratar (m²)',n:1,max:5000},O_LAV,O_REN,O_PIN,O_COB],
 levels:{basico:LOJA_L,standard:LOJA_L,premium:LOJA_L},
 items:function(s,A){var I=[],o=pick(LOJA,s),L='standard';
  if(s.demol==='sim') I.push(['Demolições e remoção de entulho','m²',A,CP.demol[L]]);
  if(s.elet==='renovar') I.push(['Eletricidade nova: quadro, circuitos, tomadas e iluminação','m²',A,CP.elet[L]]);
  if(num(s,'divis')) I.push(['Paredes divisórias novas em pladur','m²',num(s,'divis'),45]);
  if(s.teto==='sim') I.push(['Teto falso em pladur','m²',A,CP.teto[L]]);
  if(s.paredes==='pintura') I.push(['Reparações pontuais e pintura de paredes e tetos','m²',A,CP.pintura[L]]);
  if(s.paredes==='estuque') I.push(['Estuque e pintura de paredes e tetos','m²',A,CP.estuque[L]]);
  if(o.pav[2]) I.push(['Pavimento '+o.pav[1].toLowerCase()+', com rodapé','m²',A,o.pav[2]]);
  if(o.led[2]) I.push(['Focos LED encastrados','m²',A,o.led[2]]);
  if(num(s,'montra')) I.push(['Montra ou janelas novas com vidro duplo, com instalação','m²',num(s,'montra'),EXT.montra]);
  if(num(s,'wc')) I.push(['Remodelação de casa de banho de serviço','un',num(s,'wc'),EXT.wc]);
  if(num(s,'ac')) I.push(['Ar condicionado (split), com instalação','un',num(s,'ac'),1100]);
  if(I.length) I.push(['Limpeza final da obra','m²',A,CP.limpeza[L]]);
  fachada(s,num(s,'fm2'),I); if(num(s,'tm2')&&!num(s,'fm2')&&(s.lav!=='nao'||s.ren!=='nao'||s.pin==='sim')) acesso(s,I); telhado(s,num(s,'tm2'),I);
  return I}};
var ESP={condominio:'Condomínio ou prédio',loja:'Loja',escritorio:'Escritório'};
function ext(){return st.tipo==='moradia'||st.tipo==='comercial'}
function nome(){return st.tipo==='moradia'?{telhado:'Telhado de moradia',fachada:'Fachada de moradia'}[st.cfg.ambito]||'Fachada e telhado':st.tipo==='comercial'?ESP[st.esp]:(TIPOS[st.tipo]||st.tipo)}
/* IVA: remodelação de habitação 6%/23%; limpeza 23%; lojas, escritórios e prédios com lojas 23% em tudo. */
function regime23(){return st.tipo==='comercial'&&(st.esp!=='condominio'||(st.cfg.uso&&st.cfg.uso!=='hab'))}
var LV={basico:'Básico',standard:'Standard',premium:'Premium'};
var TIPOS={banho:'Casa de banho',cozinha:'Cozinha',casa:'Remodelação completa',comercial:'Comercial e condomínios',moradia:'Fachada e telhado de moradia',projeto:'Tenho um projeto'};
var st={tipo:null,esp:'condominio',area:null,concelho:'',nivel:'standard',cfg:{},ml:5,step:1,ref:null,quote:null};
var $=function(s){return root.querySelector(s)}, $$=function(s){return Array.prototype.slice.call(root.querySelectorAll(s))};
function def(){return st.tipo==='banho'?BATH:st.tipo==='cozinha'?KIT:st.tipo==='casa'?CASAD:st.tipo==='moradia'?MORADIA:st.tipo==='comercial'?(st.esp==='condominio'?COND:LOJA):null}
function show(n){st.step=n;$$('.wz-step').forEach(function(el){el.hidden=Number(el.dataset.step)!==n});
 $$('.wz-dots span').forEach(function(d,i){d.className=i+1<=n?'on':''});
 var top=root.getBoundingClientRect().top+window.scrollY-90; if(window.scrollY>top) window.scrollTo({top:top});}
function areaDefault(){return st.tipo==='banho'?5:st.tipo==='cozinha'?10:st.tipo==='moradia'?150:st.tipo==='comercial'?(st.esp==='condominio'?150:60):70}
function items(){var A=st.area||areaDefault(),d=def();
 return d.items(st.cfg,Math.max(A,d.min),st.ml)}
function totals(I){var sub=I.reduce(function(a,i){return a+i[2]*i[3]},0),desc=sub*DESCONTO,base=sub-desc,limp=I.reduce(function(a,i){return a+(i[4]?i[2]*i[3]:0)},0)*(1-DESCONTO),r23=regime23(),obra=r23?0:base-limp,iva6=obra*MO*IVA_MO,iva23=obra*(1-MO)*IVA_MAT+(base-obra)*IVA_MAT;
 return {ivaTxt:r23||(limp&&base-limp<0.01)?'IVA a 23%':'Mão de obra 60% a 6% · material 40% a 23%'+(limp?' · limpeza a 23%':''),sub:sub,desc:desc,base:base,iva6:iva6,iva23:iva23,total:base+iva6+iva23}}
function nearest(){var d=def(); if(!d||d.sem) return LV[st.nivel]; var A=Math.max(st.area||areaDefault(),d.min),t=totals(d.items(st.cfg,A,st.ml)).sub,best='basico',bd=1e12;
 Object.keys(d.levels).forEach(function(l){var v=Math.abs(totals(d.items(d.levels[l],A,5)).sub-t); if(v<bd){bd=v;best=l}}); return LV[best]}
function renderCfg(){var d=def(),box=$('#wz-cfg'); box.innerHTML=''; if(!d){box.hidden=true;live();return} box.hidden=false;
 d.opts.forEach(function(o){if(oculta(o.k)) return;var f=document.createElement('label');f.className='wz-opt';
  if(o.n){f.innerHTML='<span>'+o.t+'</span><input type="number" min="'+(o.min||0)+'" max="'+o.max+'" step="1" value="'+(st.cfg[o.k]||0)+'" data-k="'+o.k+'" data-num>';box.appendChild(f);return}
  f.innerHTML='<span>'+o.t+'</span><select data-k="'+o.k+'">'+o.c.map(function(c){return '<option value="'+c[0]+'"'+(st.cfg[o.k]===c[0]?' selected':'')+'>'+c[1]+'</option>'}).join('')+'</select>';box.appendChild(f)});
 if(st.tipo==='cozinha'){var f=document.createElement('label');f.className='wz-opt';f.innerHTML='<span>Metros lineares de móveis</span><input type="number" min="0" max="20" step="0.5" value="'+st.ml+'" data-ml>';box.appendChild(f)}
 live()}
function live(){var I=items(),t=totals(I),A=Math.max(st.area||areaDefault(),(def()||{min:1}).min);$('#wz-live').textContent='Estimativa atual: '+eur0(t.base)+' + IVA (com 5% de desconto)'+(st.tipo==='casa'?' · cerca de '+eur0(t.base/A)+' por m²':'')+(ext()&&fachM2(I)?' · fachada: cerca de '+fachM2(I)+' m²':'');if(!I.length) $('#wz-live').textContent='Escolha pelo menos um trabalho para ver a estimativa.'}
function fachM2(I){var f=I.filter(function(i){return /pintura da fachada/.test(i[0])})[0];return f?f[2]:0}
function sizes(){return st.tipo==='banho'?[['Pequena 3 m²',3],['Média 5 m²',5],['Grande 8 m²',8]]:st.tipo==='cozinha'?[['Pequena 6 m²',6],['Média 10 m²',10],['Grande 15 m²',15]]:st.tipo==='moradia'?[['Pequena 80 m²',80],['Média 150 m²',150],['Grande 220 m²',220]]:st.tipo==='comercial'?(st.esp==='condominio'?[['Pequeno 100 m²',100],['Médio 150 m²',150],['Grande 300 m²',300]]:[['Pequeno 30 m²',30],['Médio 60 m²',60],['Grande 120 m²',120]]):[['T1 45 m²',45],['T2 70 m²',70],['T3 100 m²',100],['Moradia 150 m²',150]]}
function resumo(){if(st.tipo==='projeto') return 'Pedido com projeto';var d=def(),n=nearest(),L=[nome()+', '+st.area+' m²'+(st.concelho?', '+st.concelho:'')];if(!d||!d.sem) L.push('Nível: '+LV[st.nivel]+(d&&n!==LV[st.nivel]?' (mais próximo: '+n+')':''));
 if(d){d.opts.forEach(function(o){if(oculta(o.k)) return;if(o.n){var v=Number(st.cfg[o.k])||0;if(v)L.push(o.t+': '+v);return}var c=o.c.filter(function(c){return c[0]===st.cfg[o.k]})[0];L.push(o.t+': '+c[1])}); if(st.tipo==='cozinha')L.push('Móveis: '+st.ml+' m lineares')}
 return L.join('\n')}
function dd(n){return String(n).padStart(2,'0')}
function lisboa(d){try{var o={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Lisbon',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(d).forEach(function(p){o[p.type]=+p.value});return new Date(o.year,o.month-1,o.day,o.hour%24,o.minute,o.second)}catch(e){return d}}
function fdate(d){return dd(d.getDate())+'/'+dd(d.getMonth()+1)+'/'+d.getFullYear()}
function buildQuote(c){var now=lisboa(new Date()),val=new Date(now.getTime()+VALIDADE*864e5),I=items();
 return {ref:'WEB-'+now.getFullYear()+dd(now.getMonth()+1)+dd(now.getDate())+'-'+dd(now.getHours())+dd(now.getMinutes())+dd(now.getSeconds()),
  data:fdate(now),validade:fdate(val),cliente:c,titulo:'ORÇAMENTO ESTIMATIVO — '+nome().toUpperCase()+(st.concelho&&st.concelho!=='Outro'?', '+st.concelho.toUpperCase():''),
  items:I,t:totals(I),obra:{tipo:nome(),area:st.area,nivel:LV[st.nivel],concelho:st.concelho&&st.concelho!=='Outro'?st.concelho:''}}}
/* ---------- conteúdo comum do orçamento (partes, valores, pagamento) ---------- */
var SLOGAN_Q='Qualidade que se vê, confiança que se sente.';
var GARANTIA='5 anos';
var FOTO_TIPO={banho:'img/obras/obra-1.jpg',cozinha:'img/obras/obra-0.jpg',casa:'img/obras/obra-9.jpg'};
function partes(q){
 if(st.tipo==='casa'&&items().length<2){var L=CASA_DESC.basico.replace(' e ',', ').split(', ').map(function(x){return x.charAt(0).toUpperCase()+x.slice(1)});
  if(st.nivel!=='basico') L.push('Acabamentos de nível '+LV[st.nivel].toLowerCase()+': '+CASA_DESC[st.nivel].replace(/^como o \S+, com /,''));
  return [['Remodelação completa ('+q.obra.area+' m²)',L]]}
 var P=[['Demolição e preparação',/demoli|entulho|remoção/i],['Canalização, eletricidade e iluminação',/canaliza|eletric|gás|radiante|focos|fita led|nicho/i],['Revestimentos, pavimentos e tetos',/revestimento|pavimento|estuque|teto/i],['Equipamentos e acabamentos',/./]];
 if(ext()) P=[['Telhado',/telh|cobertura|caleira/i],['Fachada',/fachada|andaime/i],[st.esp==='condominio'?'Zonas comuns':'Interior',/./]];
 var out=P.map(function(p){return [p[0],[]]});
 q.items.forEach(function(i){for(var k=0;k<P.length;k++){if(P[k][1].test(i[0])){out[k][1].push(i[0]+(i[1]==='m²'||i[1]==='m.l.'?' ('+n2(i[2]).replace(/,00$/,'')+' '+i[1]+')':(i[1]==='un'&&i[2]>1?' ('+i[2]+' un.)':'')));break}}});
 return out.filter(function(p){return p[1].length})}
/* Regra do Alex (20/12): até 5.000 € (sem IVA) 50/50; acima de 5.000 € 40/30/30 */
function pagamentos(q){return (q.t.base<=5000?[[50,'No início da obra'],[50,'Na conclusão da obra']]:[[40,'No início da obra'],[30,'A meio da obra'],[30,'Na conclusão da obra']]).map(function(p){return [p[0]+'%',p[1],eur(q.t.total*p[0]/100)]})}
function composicao(q){return [['Material (40%)',eur(q.t.sub*0.4)],['Mão de obra (60%)',eur(q.t.sub*0.6)]]}
function obs(){if(!ext()) return OBS;var L=OBS.slice(0,2),c=st.cfg;
 L.push('Áreas de fachada e telhado estimadas. Licença de ocupação da via pública, se for precisa, faturada à parte.');
 if(regime23()) L.push(st.esp==='condominio'&&c.uso==='misto'?'Prédio com lojas ou escritórios: estimativa com IVA a 23%. A parte da habitação pode ter taxa reduzida se for faturada em separado.':'IVA a 23%. Se a empresa cliente deduzir IVA, pode aplicar-se a autoliquidação.');
 if(c.cob==='fibro'||c.cob==='nsei') L.push('Se a cobertura tiver amianto, a remoção é feita por empresa autorizada e orçada à parte.');
 L.push('Garantia de '+GARANTIA+' na pintura, reparação e obra nova; não abrange lavagens e limpezas.');return L}
var OBS=['Simulação feita no site, a partir das opções escolhidas pelo cliente.','O valor final é confirmado na visita técnica gratuita, após medição.','Prazo de execução a definir após aprovação.','Garantia no trabalho executado: '+GARANTIA+'.'];
/* ---------- email (design moderno, estilos em linha para Gmail/Outlook) ---------- */
function quoteHtml(q){var N='#171B26',O='#FD5A21',Y='#FDA621',C='#FFF1E8',G='#5B6578',B='#E3E7EE';
 var col=function(w,inner,st){return '<div style="display:inline-block;vertical-align:top;width:100%;max-width:'+w+'px;box-sizing:border-box;'+(st||'')+'">'+inner+'</div>'};
 var head=function(t){return '<div style="background:'+N+';color:#fff;font-weight:bold;font-size:13px;letter-spacing:1px;padding:9px 14px;border-radius:10px 10px 0 0">'+t+'</div>'};
 var field=function(l,v){return '<div style="margin:0 0 8px"><div style="font-size:11px;color:'+G+'">'+l+'</div><div style="font-size:14px;font-weight:bold;color:'+N+';word-break:break-word;overflow-wrap:anywhere">'+v+'</div></div>'};
 var card=function(t,body){return col(316,'<div style="border:1.5px solid '+O+';border-radius:11px">'+head(t)+'<div style="padding:12px 14px 6px">'+body+'</div></div>','padding:0 5px 10px')};
 var parts=partes(q).map(function(p,k){return '<tr><td style="vertical-align:top;width:34px;padding:8px 0"><div style="width:26px;height:26px;line-height:26px;border-radius:13px;background:'+O+';color:#fff;text-align:center;font-weight:bold">✓</div></td><td style="padding:8px 0"><div style="background:'+C+';border-radius:6px;padding:5px 10px;font-size:12px;font-weight:bold;color:'+N+'">PARTE '+(k+1)+' · '+p[0].toUpperCase()+'</div><ul style="margin:6px 0 0;padding-left:20px;color:'+N+';font-size:13px;line-height:1.55">'+p[1].map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></td></tr>'}).join('');
 var PGs=pagamentos(q),pay=PGs.map(function(p){return col(Math.floor(630/PGs.length),'<div style="border:1px solid '+B+';border-top:4px solid '+O+';border-radius:10px;text-align:center;padding:12px 6px"><div style="font-size:22px;font-weight:bold;color:'+O+'">'+p[0]+'</div><div style="font-size:11px;font-weight:bold;color:'+N+';margin:4px 0 8px">'+p[1].toUpperCase()+'</div><div style="background:'+C+';border-radius:6px;font-size:12px;font-weight:bold;color:'+O+';padding:4px">'+p[2]+'</div></div>','padding:0 4px 8px')}).join('');
 var comp=composicao(q).map(function(r){return '<tr><td style="font-size:13px;font-weight:bold;color:'+N+';padding:4px 0">'+r[0].toUpperCase()+'</td><td style="font-size:13px;font-weight:bold;text-align:right;color:'+N+'">'+r[1]+'</td></tr>'}).join('');
 return '<div style="background:#EEF1F5;padding:22px 8px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:660px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden">'+
 '<div style="background:#fff">'+col(300,'<div style="font-size:26px;font-weight:bold;color:#fff;line-height:1.05">REMODELA<br><span style="color:'+O+'">PRO</span></div><div style="font-size:10px;letter-spacing:2px;color:'+Y+';margin-top:6px">TRANSFORME O SEU ESPAÇO</div>','background:'+N+';padding:22px 24px')+col(360,'<div style="font-size:30px;font-weight:900;color:'+N+';line-height:1">ORÇAMENTO</div><div style="font-size:16px;font-weight:bold;color:'+N+';margin-top:4px">'+esc(q.obra.tipo.toUpperCase())+'</div><div style="height:3px;background:'+O+';margin:8px 0"></div><div style="font-size:12px;color:'+G+'">'+q.ref+' · '+q.data+' · válido até '+q.validade+'</div>','padding:18px 22px')+'</div>'+
 '<div style="padding:18px 19px 4px"><p style="font-size:15px;color:'+N+';margin:0 0 4px">Olá '+esc(q.cliente.nome)+',</p><p style="font-size:13px;color:'+G+';margin:0;line-height:1.6">Aqui está a simulação que fez no site da Remodela Pro. O valor final é confirmado na visita técnica gratuita.</p></div>'+
 '<div style="padding:12px 9px 2px">'+card('DADOS DA EMPRESA',field('Empresa',EMP.legal)+field('NIF',EMP.nif)+field('Telemóvel',EMP.tel)+field('Morada',EMP.morada))+card('DADOS DO CLIENTE',field('Cliente',esc(q.cliente.nome))+field('Telemóvel',esc(q.cliente.telefone))+field('Email',esc(q.cliente.email))+(q.obra.concelho?field('Zona da obra',esc(q.obra.concelho)):''))+'</div>'+
 '<div style="padding:6px 19px"><div style="display:inline-block;background:'+N+';color:#fff;font-weight:bold;font-size:13px;padding:8px 16px;border-radius:0 18px 18px 0">DESCRIÇÃO DOS TRABALHOS</div><table width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px">'+parts+'</table></div>'+
 '<div style="padding:8px 19px"><div style="background:'+N+';border-radius:12px;border:2px solid '+O+'">'+col(330,'<div style="font-size:15px;font-weight:bold">MATERIAIS INCLUÍDOS</div><div style="font-size:11px;color:'+Y+';font-weight:bold">NO VALOR DO ORÇAMENTO</div>','padding:14px 18px;color:#fff')+col(280,'<div style="font-size:11px;font-weight:bold">GARANTIA DE</div><div style="font-size:22px;font-weight:bold;color:'+Y+'">'+GARANTIA.toUpperCase()+'</div><div style="font-size:10px;color:#C9CED8">NOS TRABALHOS EXECUTADOS</div>','padding:14px 18px;color:#fff')+'</div></div>'+
 '<div style="padding:8px 19px"><div style="border:1px solid '+B+';border-radius:12px;padding:12px 16px"><div style="font-size:13px;font-weight:bold;color:'+N+';border-bottom:3px solid '+O+';display:inline-block;padding-bottom:3px;margin-bottom:6px">COMPOSIÇÃO DOS VALORES</div><table width="100%" cellpadding="0" cellspacing="0">'+comp+'</table><div style="border:1px solid '+O+';background:'+C+';border-radius:8px;padding:8px 10px;margin-top:8px"><table width="100%" cellpadding="0" cellspacing="0"><tr><td style="font-size:12px;font-weight:bold;color:'+N+'">DESCONTO: CAMPANHA DE ANO NOVO (5%)</td><td style="font-size:13px;font-weight:bold;color:'+O+';text-align:right;white-space:nowrap">-'+eur(q.t.desc)+'</td></tr></table></div></div></div>'+
 '<div style="padding:8px 19px"><div style="background:'+N+';border-radius:12px;padding:14px 18px;color:#fff"><div style="font-size:12px;font-weight:bold">VALOR TOTAL ESTIMADO (SEM IVA)</div><div style="font-size:30px;font-weight:bold;color:'+O+';text-align:right">'+eur(q.t.base)+'</div></div>'+
 '<div style="border:1px solid '+B+';border-radius:12px;padding:12px;text-align:center;margin-top:8px"><div style="font-size:11px;font-weight:bold;color:'+N+'">VALOR COM IVA INCLUÍDO ('+q.t.ivaTxt.toUpperCase()+')</div><div style="font-size:26px;font-weight:bold;color:'+O+'">'+eur(q.t.total)+'</div></div></div>'+
 '<div style="padding:8px 19px"><div style="font-size:13px;font-weight:bold;color:'+N+';border-bottom:3px solid '+O+';display:inline-block;padding-bottom:3px;margin:4px 0 10px">CONDIÇÕES DE PAGAMENTO</div><div>'+pay+'</div></div>'+
 '<div style="padding:10px 19px"><div style="border:1px solid '+B+';border-radius:12px;padding:12px 16px"><div style="font-size:14px;font-weight:bold;color:'+N+'"><span style="display:inline-block;width:20px;height:20px;line-height:20px;border-radius:10px;background:'+O+';color:#fff;text-align:center">!</span> OBSERVAÇÕES</div><ul style="margin:8px 0 0;padding-left:20px;font-size:12px;color:'+N+';line-height:1.6">'+obs().map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul></div></div>'+
 '<div style="padding:12px 19px 18px;text-align:center"><div style="font-family:Georgia,serif;font-style:italic;font-size:20px;color:'+N+'">'+SLOGAN_Q+'</div><div style="width:180px;height:3px;background:'+O+';margin:6px auto 16px;border-radius:2px"></div><a href="https://wa.me/'+WA+'" style="display:inline-block;background:#25D366;color:#fff;text-decoration:none;font-weight:bold;font-size:14px;padding:12px 22px;border-radius:24px">Marcar a visita pelo WhatsApp</a><div style="font-size:12px;color:'+G+';margin-top:8px">Ou responda a este email · Tel. '+EMP.tel+'</div><div style="font-size:11px;color:'+G+';margin-top:10px">Para guardar ou imprimir este orçamento, use a opção Imprimir do seu email (pode escolher Guardar como PDF).</div></div>'+
 '<div style="background:'+N+';padding:16px 24px;font-size:11px;color:#C9CED8;line-height:1.6"><b style="color:#fff;font-size:14px">REMODELA <span style="color:'+O+'">PRO</span></b> · nome comercial de '+EMP.legal+' · NIF '+EMP.nif+'<br>'+EMP.morada+' · IBAN '+EMP.iban+'<br><span style="color:'+Y+'">'+EMP.tel+' · '+EMP.email+'</span></div></div></div>'}
/* ---------- PDF (jsPDF + autotable, no navegador) ---------- */
function loadImg(src){return fetch(src).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){return new Promise(function(res){var fr=new FileReader();fr.onload=function(){res(fr.result)};fr.readAsDataURL(b)})}).catch(function(){return null})}
function coverImg(src,w,h){return loadImg(src).then(function(d){if(!d)return null;return new Promise(function(res){var im=new Image();im.onload=function(){var c=document.createElement('canvas');c.width=w;c.height=h;var r=Math.max(w/im.width,h/im.height),sw=w/r,sh=h/r;c.getContext('2d').drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,0,0,w,h);res(c.toDataURL('image/jpeg',0.85))};im.onerror=function(){res(null)};im.src=d})})}
function makePdf(q){return Promise.all([loadImg('img/logo-pdf-v.png'),ext()?null:coverImg(FOTO_TIPO[st.tipo]||FOTO_TIPO.casa,680,330)]).then(function(R){var logo=R[0],foto=R[1];
 var J=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),N=[23,27,38],O=[253,90,33],Y=[253,166,33],C=[255,241,232],G=[91,101,120],W=[255,255,255],B=[227,231,238];
 var F=function(c){J.setFillColor.apply(J,c)},D=function(c){J.setDrawColor.apply(J,c)},T=function(c){J.setTextColor.apply(J,c)},S=function(st,sz){J.setFont('helvetica',st);J.setFontSize(sz)};
 // cabeçalho: painel azul com corte diagonal + título
 F(N);J.triangle(0,0,96,0,82,58,'F');J.rect(0,0,82,58,'F');F(O);J.triangle(96,0,100,0,86,58,'F');J.triangle(96,0,86,58,82,58,'F');F(N);J.triangle(0,0,95,0,81.5,58,'F');J.rect(0,0,81.5,58,'F');
 if(logo) J.addImage(logo,'PNG',18,7,44,35); S('bold',8.5);T(Y);J.text('TRANSFORME O SEU ESPAÇO',40,50,{align:'center'});
 S('bold',30);T(N);J.text('ORÇAMENTO',104,20);S('bold',15);J.text(J.splitTextToSize(q.obra.tipo.toUpperCase(),92)[0],104,29);F(O);J.rect(104,32.5,92,1.1,'F');
 S('normal',8);T(G);J.text(q.ref+'  ·  '+q.data+'  ·  válido até '+q.validade,104,38);
 // coluna esquerda: cartões
 var cardL=function(y,h,t,rows){D(O);J.setLineWidth(0.5);J.roundedRect(8,y,80,h,3,3,'S');F(N);J.roundedRect(8,y,80,10,3,3,'F');J.rect(8,y+5,80,5,'F');F(O);J.circle(15,y+5,4.2,'F');F(W);J.circle(15,y+5,2,'F');S('bold',10);T(W);J.text(t,22,y+6.8);
  var yy=y+17;rows.forEach(function(r){F(O);J.circle(12.5,yy-1.2,1.3,'F');S('normal',7.5);T(G);J.text(r[0]+':',16,yy);S('bold',9.5);T(N);var L=J.splitTextToSize(String(r[1]),68);J.text(L,16,yy+4.2);yy+=5+L.length*3.9})};
 cardL(62,58,'DADOS DA EMPRESA',[['Empresa',EMP.legal],['NIF',EMP.nif],['Telemóvel',EMP.tel],['Morada',EMP.morada]]);
 var cli=[['Cliente',q.cliente.nome],['Telemóvel',q.cliente.telefone],['Email',q.cliente.email]];if(q.obra.concelho)cli.push(['Zona da obra',q.obra.concelho]);
 cardL(125,cli.length*8.9+15,'DADOS DO CLIENTE',cli);
 var yf=125+cli.length*8.9+20;
 if(foto){J.addImage(foto,'JPEG',8,yf,80,38.8,undefined,'FAST');D(B);J.setLineWidth(0.3);J.roundedRect(8,yf,80,38.8,2,2,'S')} yf+=ext()?6:45;
 S('bolditalic',13);T(N);J.text('Qualidade que se vê,',14,yf);J.text('confiança que se sente.',20,yf+6.5);F(O);J.rect(22,yf+9,58,0.9,'F');
 var yo=yf+13;D(B);J.roundedRect(8,yo,80,266-yo,3,3,'S');F(O);J.circle(15,yo+7,3.6,'F');S('bold',10);T(W);J.text('!',15,yo+8.6,{align:'center'});T(N);J.text('OBSERVAÇÕES',21,yo+8.5);
 S('normal',7.5);var yy=yo+14;obs().slice(0,ext()?6:2).forEach(function(o){var L=J.splitTextToSize(o,70);T(O);J.text('•',11,yy);T(N);J.text(L,14,yy);yy+=L.length*3.5+1.2});
 // coluna direita
 var x=94,wR=108,y=44;F(N);J.roundedRect(x,y,64,9,4.5,4.5,'F');J.rect(x,y,8,9,'F');S('bold',10);T(W);J.text('DESCRIÇÃO DOS TRABALHOS',x+4,y+6.2);
 y+=13;D(B);var y0=y;
 partes(q).forEach(function(p,k){F(O);J.circle(x+5,y+3.5,4,'F');D(W);J.setLineWidth(0.9);J.line(x+3.2,y+3.6,x+4.6,y+5);J.line(x+4.6,y+5,x+7,y+2);F(C);J.roundedRect(x+11,y,x+97-x-11+5,7,2,2,'F');S('bold',8);T(N);J.text(J.splitTextToSize('PARTE '+(k+1)+' · '+p[0].toUpperCase().replace('M²','m²'),88)[0],x+13,y+4.7);y+=10.5;
  S('normal',8);p[1].forEach(function(b){var L=J.splitTextToSize(b,84);F(O);J.circle(x+14,y-1,0.9,'F');T(N);J.text(L,x+17,y);y+=L.length*3.5+0.4});y+=1});
 // materiais + garantia
 y+=1;F(N);D(O);J.setLineWidth(0.6);J.roundedRect(x,y,108,17,3,3,'FD');F(O);J.circle(x+9,y+8.5,5.5,'F');F(W);J.roundedRect(x+5.5,y+5.3,7,1.6,0.8,0.8,'F');J.roundedRect(x+5.5,y+7.8,7,1.6,0.8,0.8,'F');J.roundedRect(x+5.5,y+10.3,7,1.6,0.8,0.8,'F');
 S('bold',10);T(W);J.text('MATERIAIS INCLUÍDOS',x+17,y+8);S('bold',6.5);T(Y);J.text('NO VALOR DO ORÇAMENTO',x+17,y+12);D(O);J.line(x+66,y+3,x+66,y+14);
 S('bold',6.5);T(W);J.text('GARANTIA DE',x+70,y+6);S('bold',13);T(Y);J.text(GARANTIA.toUpperCase(),x+70,y+12);S('normal',5.5);T([201,206,216]);J.text('NOS TRABALHOS EXECUTADOS',x+70,y+15);
 y+=21;
 // composição
 D(B);J.setLineWidth(0.3);J.roundedRect(x,y,108,30,3,3,'S');S('bold',9);T(N);J.text('COMPOSIÇÃO DOS VALORES',x+5,y+6.5);F(O);J.rect(x+5,y+8,46,0.8,'F');
 S('bold',8.5);composicao(q).forEach(function(r,k){T(N);J.text(r[0].toUpperCase(),x+6,y+14+k*5);J.text(r[1],x+103,y+14+k*5,{align:'right'})});
 F(C);D(O);J.roundedRect(x+4,y+21.5,100,7,2,2,'FD');S('bold',7.5);T(N);J.text('DESCONTO: CAMPANHA DE ANO NOVO (5%)',x+7,y+26);T(O);S('bold',9);J.text('-'+eur(q.t.desc),x+101,y+26.2,{align:'right'});
 y+=33;F(N);J.roundedRect(x,y,108,13,3,3,'F');S('bold',8);T(W);J.text('VALOR TOTAL ESTIMADO (SEM IVA)',x+5,y+8);S('bold',16);T(O);J.text(eur(q.t.base),x+103,y+9,{align:'right'});
 y+=16;D(B);J.roundedRect(x,y,108,13,3,3,'S');S('bold',6.5);T(N);J.text('VALOR COM IVA INCLUÍDO',x+5,y+5.5);S('normal',6);T(G);J.text(q.t.ivaTxt,x+5,y+9.5);S('bold',15);T(O);J.text(eur(q.t.total),x+103,y+9,{align:'right'});
 y+=16;S('bold',9);T(N);J.text('CONDIÇÕES DE PAGAMENTO',x,y+4);F(O);J.rect(x,y+5.5,44,0.8,'F');y+=8;
 var PG=pagamentos(q),pw=(108-(PG.length-1)*3)/PG.length;PG.forEach(function(p,k){var cx=x+k*(pw+3),m=cx+pw/2;D(B);J.roundedRect(cx,y,pw,29,2.5,2.5,'S');F(O);J.roundedRect(cx+3,y+1.5,pw-6,1.3,0.6,0.6,'F');D(O);J.setLineWidth(0.6);J.circle(m,y+10,5.5,'S');S('bold',9.5);T(O);J.text(p[0],m,y+11.4,{align:'center'});S('bold',5.8);T(N);J.text(p[1].toUpperCase(),m,y+19.5,{align:'center'});F(C);J.roundedRect(cx+3,y+22,pw-6,5.5,1.5,1.5,'F');S('bold',7.5);T(O);J.text(p[2],m,y+25.9,{align:'center'});J.setLineWidth(0.3)});
 // rodapé
 var pages=J.getNumberOfPages();for(var pg=1;pg<=pages;pg++){J.setPage(pg);F(N);J.rect(0,270,210,27,'F');F(O);J.rect(0,270,210,1.2,'F');
  S('bold',15);T(W);J.text('REMODELA',196-J.getTextWidth('REMODELA PRO'),279);T(O);J.text('PRO',196,279,{align:'right'});S('bold',7.5);T(Y);J.text('TRANSFORME O SEU ESPAÇO',196,284,{align:'right'});
  S('normal',7.5);T([201,206,216]);J.text(EMP.nome+' · nome comercial de '+EMP.legal+' · NIF '+EMP.nif,10,277);J.text(EMP.morada,10,281.5);J.text('IBAN '+EMP.iban,10,286);T(Y);J.text(EMP.tel+' · '+EMP.email,10,290.5)}
 return J})}
/* ---------- eventos ---------- */
function passo2(){st.cfg={};$('#area').value=areaDefault();
 $('#wz-sizes').innerHTML=sizes().map(function(s){return '<button type="button" class="chip" data-size="'+s[1]+'">'+s[0]+'</button>'}).join('');
 $('#wz-esp').hidden=st.tipo!=='comercial';$('#wz-niveis').hidden=ext();
 $('#wz-area-t').textContent=st.tipo==='moradia'||(st.tipo==='comercial'&&st.esp==='condominio')?'Área do telhado ou da base do edifício (m²)':'Área aproximada (m²)';
 $('#wz-h3').textContent=ext()?'3. Que trabalhos quer incluir?':'3. Nível de acabamento'}
$('#esp').addEventListener('change',function(e){st.esp=e.target.value;passo2()});
root.addEventListener('click',function(e){var b=e.target.closest('[data-tipo],[data-nivel],[data-go],[data-size]');if(!b) return;
 if(b.dataset.tipo){st.tipo=b.dataset.tipo;
  if(st.tipo==='manutencao'){location.href=root.dataset.manut;return}
  $$('[data-tipo]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
  if(st.tipo==='projeto'){$('#wz-projeto').hidden=false;show(4);return} $('#wz-projeto').hidden=true;
  passo2();show(2)}
 if(b.dataset.size){$('#area').value=b.dataset.size}
 if(b.dataset.nivel){st.nivel=b.dataset.nivel;$$('[data-nivel]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
  var d=def(); if(d){st.cfg=JSON.parse(JSON.stringify(d.levels[st.nivel]));st.ml=5} renderCfg()}
 if(b.dataset.go){var n=Number(b.dataset.go);
  if(n===3&&st.tipo==='projeto'){$('#wz-projeto').hidden=true;show(1);return}
  if(n===3){var a=Number($('#area').value);if(!(a>0)){$('#area').focus();return}st.area=a;st.concelho=$('#concelho').value;
   var d=def(); if(d&&!Object.keys(st.cfg).length) {st.cfg=JSON.parse(JSON.stringify(d.levels[st.nivel]));if(st.pre&&d.levels.standard.ambito){st.cfg.ambito=st.pre;for(var x in AMB[st.pre]) st.cfg[x]=AMB[st.pre][x]}} renderCfg()}
  if(n===4&&ext()&&!items().length){live();return}
  show(n)}});
root.addEventListener('change',function(e){var k=e.target.dataset.k; if(k){st.cfg[k]=e.target.value;if(k==='ambito'){var a=AMB[e.target.value];for(var x in a) st.cfg[x]=a[x];renderCfg();$('[data-k=ambito]').focus()}else live()} if(e.target.hasAttribute('data-ml')){st.ml=Number(e.target.value)||0;live()}});
$('#area').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();root.querySelector('[data-step="2"] [data-go="3"]').click()}});
function emailReady(){return !!(EJ.publicKey&&EJ.serviceId&&EJ.templateId&&window.emailjs)}
function sendEmail(q){if(!emailReady()) return Promise.reject('off'); emailjs.init({publicKey:EJ.publicKey});
 return emailjs.send(EJ.serviceId,EJ.templateId,{to_email:q.cliente.email,to_name:q.cliente.nome,ref:q.ref,total:eur(q.t.total),orcamento_html:quoteHtml(q),telefone:q.cliente.telefone,resumo:resumo()})}
var form=$('#wz-form');
form.addEventListener('submit',function(e){e.preventDefault(); if(!form.reportValidity()) return;
 var proj=st.tipo==='projeto', fd=new FormData(form), cli={nome:fd.get('nome'),email:fd.get('email'),telefone:fd.get('telefone')};
 var q=proj?null:buildQuote(cli); st.quote=q;
 fd.set('form-name','orcamento-online'); fd.set('tipo_obra',nome()); fd.set('resumo',resumo()); fd.set('estimativa',q?q.ref+': '+eur(q.t.base)+' + IVA ('+eur(q.t.total)+' c/ IVA)':'');
 fd.set('consentimento_texto','Li e aceito a política de privacidade'+(fd.get('promocoes')?' | Aceita promoções':' | Não aceita promoções')+' | '+new Date().toISOString());
 var btn=form.querySelector('[type=submit]');btn.disabled=true;btn.textContent='A preparar…';
 var mail=q?sendEmail(q).then(function(){return true},function(){return false}):Promise.resolve(false);
 if(window.RP_notify) window.RP_notify((q?q.ref:'PROJETO-'+Date.now().toString().slice(-6)),[['Tipo',nome()],['Nome',cli.nome],['Telemóvel',cli.telefone],['Email',cli.email],['Estimativa',q?eur(q.t.base)+' + IVA ('+eur(q.t.total)+' com IVA)':''],['Resumo',resumo()],['Perfil',fd.get('perfil')],['Empresa',fd.get('empresa')],['Visita',fd.get('visita')?'Quer marcar visita gratuita':''],['Promoções',fd.get('promocoes')?'Aceita':'Não aceita'],['Ficheiro',fd.get('ficheiro')&&fd.get('ficheiro').name?'O cliente anexou '+fd.get('ficheiro').name+' (só chega se o site estiver no Netlify; se não, peça-o por WhatsApp)':'']]);
 Promise.all([fetch('/',{method:'POST',body:fd}).catch(function(){}),mail]).then(function(r){var sent=r[1],out=$('#wz-result');
  if(proj){out.innerHTML='<h3>Recebemos o seu projeto</h3><p>Vamos analisá-lo e entramos em contacto para enviar uma base de orçamento.</p>'}
  else{out.innerHTML='<div class="eyebrow">O seu orçamento estimativo · '+esc(q.ref)+'</div><div class="big">'+eur0(q.t.base)+' <small>+ IVA</small></div>'+
   '<p class="iva">Total com IVA: '+eur(q.t.total)+' ('+(ext()?q.t.ivaTxt:'IVA de 6% sobre a mão de obra, 60% do valor, e de 23% sobre o material, 40%')+'). Já inclui o desconto de 5% da campanha de Ano Novo.</p>'+
   '<p id="wz-mailmsg">'+(sent?'Enviámos o orçamento completo para <b>'+esc(cli.email)+'</b>. Veja também a pasta de spam.':'Descarregue o orçamento em PDF ou envie-o pelo WhatsApp.')+' O valor fica confirmado na visita técnica gratuita.</p>'}
  var waTxt='Olá! Fiz o orçamento online no site da Remodela Pro.\nNome: '+cli.nome+'\nTelefone: '+cli.telefone+(q?'\nOrçamento: '+q.ref:'')+'\n'+resumo()+(q?'\nValor: '+eur(q.t.base)+' + IVA ('+eur(q.t.total)+' com IVA), com 5% de desconto de Ano Novo':'')+'\n'+(fd.get('visita')?'Quero marcar a visita gratuita.':'Gostaria de falar convosco.');
  out.innerHTML+='<div class="row">'+(proj?'':'<button type="button" class="btn dk" id="wz-pdf">Descarregar PDF</button>'+(emailReady()?'<button type="button" class="btn dk" id="wz-mail">'+(sent?'Reenviar por email':'Enviar para o meu email')+'</button>':''))+'<a class="btn wa" id="wz-wa" target="_blank" rel="noopener">Enviar pelo WhatsApp</a></div>';
  $('#wz-wa').href='https://wa.me/'+WA+'?text='+encodeURIComponent(waTxt);
  var pb=$('#wz-pdf'); if(pb) pb.addEventListener('click',function(){if(!window.jspdf||!window.jspdf.jsPDF.API.autoTable){pb.textContent='PDF indisponível, tente de novo';return} pb.disabled=true;makePdf(q).then(function(J){J.save('Remodela-Pro-orcamento-'+q.ref+'.pdf');pb.disabled=false})});
  var mb=$('#wz-mail'); if(mb) mb.addEventListener('click',function(){mb.disabled=true;mb.textContent='A enviar…';sendEmail(q).then(function(){mb.textContent='Enviado para '+cli.email},function(){mb.disabled=false;mb.textContent='Não foi possível enviar. Tentar de novo'})});
  show(5)})});
/* Ligações da página inicial: ?obra=moradia|comercial&fazer=telhado|fachada abre logo o passo 2 */
try{var P=new URLSearchParams(location.search),ob=P.get('obra'),fz=P.get('fazer'),cb=/^[a-z]+$/.test(ob||'')&&$('[data-tipo="'+ob+'"]');
 if(cb&&ob!=='manutencao'){if(AMB.hasOwnProperty(fz)) st.pre=fz;cb.click();window.addEventListener('load',function(){window.scrollTo(0,root.getBoundingClientRect().top+window.scrollY-110)})}}catch(e){}
})();
