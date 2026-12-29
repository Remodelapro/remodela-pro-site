# Gera o site estático Remodela Pro. Uso: python3 build.py  (escreve em ../remodela-pro-site e ../remodela-pro-site.zip)
# Para mudar o domínio, altere DOMAIN e volte a correr.
import os, json, shutil, re, html, zipfile, datetime
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
PREVIEW=os.environ.get('PREVIEW')=='1'
OUT=os.environ.get('OUTDIR') or os.path.join(ROOT,'remodela-pro-site'); KIT=os.path.join(HERE,'kit')
PRECOS_VALIDADOS=True    # validado pelo Alex a 29/12/2026
EMAILJS={'publicKey':'ju75_fO7oeeWXUlSS','serviceId':'service_remodelapro','templateId':'template_6qn992n'}  # conta EmailJS grátis (geral.remodelapro@gmail.com)
DOMAIN='https://www.remodelapro.pt'   # <- domínio por confirmar
TODAY=datetime.date.today().isoformat()
PHONE_INTL='+351920720675'; PHONE='920 720 675'; WA='351920720675'; EMAIL='geral.remodelapro@gmail.com'
ADDR={'street':'Alameda Capitães de Abril','postal':'2600-126','locality':'Vila Franca de Xira','region':'Lisboa'}
WAQ='https://wa.me/'+WA+'?text='
import urllib.parse as U
wa=lambda t: WAQ+U.quote(t)
WA_HELLO=wa('Olá! Gostaria de saber mais sobre os serviços da Remodela Pro.')
WA_QUOTE=wa('Olá! Gostaria de pedir um orçamento gratuito para uma remodelação. Posso enviar fotos e medidas.')
WA_VISIT=wa('Olá! Gostaria de pedir um orçamento e agendar uma visita técnica gratuita.')
WA_MAINT=wa('Olá! Gostaria de saber mais sobre os planos de manutenção da Remodela Pro.')

# Fotos reais da ficha Google da Remodela Pro (pelo proprietário), guardadas em _gerador/fotos (capturas a ~635x848; trocar pelos originais quando houver).
FOTOS=['ALf8eb5HhYi88lRSZVg5qP9lcvppWnrPs3VrW-Fklo36Pof6_vQ28lHPToofvGWSsG0gtnU2zkBWaE2-xUVe2UsZZtzHnoRj-PBvktoe1H0wBXCvkb-5ajJB8cCJ81GCK_l0rtTV67EzRHCtu3M', 'ALf8eb5z3sSwda8hlQb4ZkYYVHJZt6Wqd5aQqbAhEUPORIdUHJN5pBKo4CR-cyCBmb0itPGZGet4XLttyhZGHqR5CgBpbuVkKZndVAhTbcByo_l6QgOt58ThFaAUDmiyeOSkvrGaMEuKhdGR-jWJ', 'ALf8eb7b4HFjECC8V1VfwJwyC1aPSrf1HBj9-PzmTywf7tJ0ChkVowfobJLnEtBJOKf2C5ASOuNVXZlMJM-NA2aYUzk89I4D_qxzHtmD_lOsodJ0ttcoW5PZUvloHC29XFm6T5svmUy0taBAJbqO', 'ALf8eb6qj-NQexapW2CfQE2vPc7LFtSnIJNzKQjdCjZU63FxG7lYsXQYBj0ryEryRe21ru9Il60cXwbdkcUZXVPsoKpcAx0KqfQU6DGbgcS4VMEtkk-UOxu5Bgn-2X85PnQTW7rE5VSaWNauceoa', 'ALf8eb4r578MLgXxsHEnXFhiPRvHCmjh0NixzLCnJatGXCVK68d6UdHziuWzUW5FJXwNalq9Go8s4xWmi6KsQ84N_T82wLH3hYokus4CCLlBukmzahMuP5uRQFp2Gsr6s02HiNp3tw8iGC0eiMI', 'ALf8eb4fFEbExmrbkJ4pVrPvZAAxELISZov42Lu9CwpbDKCn6-v7sXAYtvJFq9NfWQAsUpFhjSLuVgvbo1DI_567ISfu0shs5bOhQqN2IiDNNrpfQ8t-RfzmuLJC88_y6igyzl_VOE3rAlwuWJFS', 'ALf8eb4ZjUGz4rMJDM18UibL_RCYFAOoCx6Ue8M-dm7p0B5qQwrr1JjE20kIVSppMsdPXtC9ePa-Eau5M6oPGRPoKBKZJrOxQ_L5B0LtL2tlkMGSU-Z7JSru3bJBeTOB2htYVqDbJisDTZaJARAp', 'ALf8eb6Nb5xHQUpcrykJi_asBBk7jmjwapB_7KQOw2GLQpeDFuOAAhGbJoCxCjdFcZ9M3Wm0zOqA5UPaZiHm0Xwip_0oH6U5yI7_bMg08gYoBkNsCKpufHLODhUDlnwMbYS5BqaDvxNHQw7_LA0O', 'ALf8eb6Wlai26YaCaUB0RFbIhzejRoC1lLrjgOec7uR1w5VbjRyESD5TJDLtQ5dle0mQxi9PFRVsVEXsQAUc8QBW1DiwQQpqYleU8Z0R9qEJ0YmghcmxcXZz-2sFlDu6iaEQUJ3zLTiwvcXc_Hoh', 'ALf8eb5-D5-R8NRS6IjSe2XOx5plM4mS1uA0YcSlG8GSnB9jZGBDKkuAUxjp_VIx3sbogPGKHJNlCYF15O8dgHARn6FvPCHVWlfRj-Fnj479s8smwNyQpt9pYzHmxV-jwYqxdKi0pqzQuQpmatM']
FOTO=lambda i,w=800: f'@@PRE@@img/obras/obra-{i}.jpg'
FOTO_ALT=['Cozinha remodelada com móveis brancos e madeira','Casa de banho remodelada com banheira e móvel suspenso','Moradia com fachada pintada de novo','Cozinha remodelada com móveis verdes','Casa de banho em obra, com azulejo a ser assente','Teto falso em pladur hidrófugo em obra','Revestimento de parede de duche em obra','Divisão com pavimento cerâmico novo','Moradia com telhado e fachada intervencionados','Divisão remodelada com lambrim e piso flutuante']
ILU=lambda k,pre='': f'@@PRE@@img/servicos/foto-{k}.jpg' if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),'img-servicos',f'foto-{k}.jpg')) else f'@@PRE@@img/servicos/ilu-{k}.svg'
GOOGLE_URL='https://www.google.com/maps?cid=2423131943417346146'
GOOGLE_NOTA='4,2'; GOOGLE_N=6   # ficha Google, verificado a 20/12/2026; atualizar quando mudar
OPINIOES=[('Joana B.','Gostei muito de trabalhar com estes profissionais. Relação qualidade/preço bastante competitiva. Sempre que surgiu algum desafio durante a obra, a equipa esteve sempre disponível para o superar.',5),
 ('Miguel G.','Bem esforçados para cumprir o solicitado. Boa relação qualidade/preço.',4),
 ('Dayane J.','Muito bom!! Recomendo',5)]
GARANTIAS=[('Visita técnica gratuita','Vamos ao local, medimos e ouvimos o que precisa, sem compromisso.'),
 ('Orçamento por escrito','Detalhado por partes da obra e válido por 60 dias.'),
 ('Pagamento faseado','Até 5.000 €: 50% no início e 50% no fim. Acima: 40%, 30% e 30%.'),
 ('Garantia de 5 anos','Nos trabalhos executados, indicada no orçamento.'),
 ('Uma só equipa','Um responsável pela obra do início ao fim, sem andar a coordenar vários técnicos.'),
 ('Obra limpa','Remoção do entulho e dos materiais retirados, e limpeza no fim da obra.')]
STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.8.8-5 4.6 1.4 6.7L12 17.4l-6.1 3.4 1.4-6.7-5-4.6 6.8-.8z"/></svg>'
def nota_html(cls=''): return f'<a class="gnota {cls}" href="{GOOGLE_URL}" target="_blank" rel="noopener"><span class="stars">{STAR*4}<span class="half">{STAR}</span></span><b>{GOOGLE_NOTA}</b> no Google · {GOOGLE_N} avaliações</a>'
def opinioes_html(): return '<section class="white"><div class="wrap"><div class="eyebrow">Opiniões de clientes</div><h2>O que dizem de nós no Google</h2>'+nota_html('sec')+'<div class="grid3 ops">'+''.join(f'<figure class="op"><div class="stars">{STAR*n}</div><blockquote>“{e(t)}”</blockquote><figcaption>{e(a)} · avaliação no Google</figcaption></figure>' for a,t,n in OPINIOES)+f'</div><p class="more"><a href="{GOOGLE_URL}" target="_blank" rel="noopener">Ver todas as avaliações no Google →</a></p></div></section>'
def garantias_html(): return '<section class="cream"><div class="wrap"><div class="eyebrow">O nosso compromisso</div><h2>O que fica por escrito no seu orçamento</h2><div class="grid3 gar">'+''.join(f'<div class="g"><span class="gi">{CHECK}</span><div><h3>{t}</h3><p>{d}</p></div></div>' for t,d in GARANTIAS)+'</div></div></section>'
e=html.escape
SIMB=lambda href,cls='or': f'<a class="btn {cls} sim-btn" href="{href}"><span>Simule o seu orçamento</span><small>Simulação online, resultado em segundos</small></a>'
VISB=lambda cls='ol': f'<a class="btn {cls} sim-btn" href="#contactos"><span>Pedir orçamento</span><small>Agendar visita técnica gratuita</small></a>'

if os.path.exists(OUT): shutil.rmtree(OUT)
os.makedirs(OUT+'/img'); os.makedirs(OUT+'/servicos'); os.makedirs(OUT+'/zonas')
# imagens
for src,dst in [('svg/manutencao-logo-horizontal-fundo-escuro.svg','img/logo-manutencao.svg')]:
    shutil.copy(f'{KIT}/{src}',f'{OUT}/{dst}')
os.makedirs(f'{OUT}/video',exist_ok=True); [shutil.copy(os.path.join(HERE,'video',x),f'{OUT}/video/'+x) for x in ('obra-topo.mp4','obra-topo.jpg')]; shutil.copy(os.path.join(HERE,'logo-horizontal-sem-slogan.svg'),f'{OUT}/img/logo-remodela-pro.svg'); shutil.copytree(os.path.join(HERE,'img-servicos'),f'{OUT}/img/servicos'); shutil.copytree(os.path.join(HERE,'fotos'),f'{OUT}/img/obras')
ic=Image.open(f'{KIT}/png/icone-perfil-fundo-escuro.png').convert('RGB')
ic.resize((180,180)).save(f'{OUT}/img/apple-touch-icon.png'); ic.resize((512,512)).save(f'{OUT}/img/icone-512.png')
ic.resize((48,48)).save(f'{OUT}/favicon.ico',sizes=[(48,48),(32,32),(16,16)])
lg=Image.open(f'{KIT}/png/logo-horizontal-fundo-escuro.png').convert('RGB')
og=Image.new('RGB',(1200,630),(23,27,38)); w=1040; h=int(lg.height*w/lg.width); og.paste(lg.resize((w,h)),(80,(630-h)//2)); og.save(f'{OUT}/img/partilha.jpg',quality=88)

SERVICES=[
 dict(slug='remodelacao-de-casas',name='Remodelação de casas e apartamentos',short='Remodelação total',
  desc='Remodelação total, interior e exterior, de apartamentos, moradias e prédios, de ponta a ponta, com um único responsável pela obra.',
  items=['Demolições e alteração de divisões','Eletricidade e canalização novas','Pavimentos, paredes e tetos','Telhados e fachadas','Pintura interior e exterior','Coordenação de todas as especialidades','Limpeza no fim da obra']),
 dict(slug='remodelacao-de-cozinhas',name='Remodelação de cozinhas',short='Cozinhas',
  desc='Cozinhas renovadas com canalização, eletricidade, revestimentos e montagem coordenados pela mesma equipa.',
  items=['Remoção da cozinha antiga','Pontos de água, esgoto e eletricidade','Azulejos e revestimentos','Montagem de móveis e bancadas','Ligação de eletrodomésticos','Pintura e acabamentos']),
 dict(slug='remodelacao-de-casas-de-banho',name='Remodelação de casas de banho',short='Casas de banho',
  desc='Casas de banho renovadas: troca de banheira por base de duche, louças, azulejos e impermeabilização.',
  items=['Troca de banheira por base de duche','Impermeabilização','Azulejos e revestimentos','Louças, torneiras e móveis','Ventilação e iluminação','Canalização nova']),
 dict(slug='manutencao-preventiva-e-corretiva',name='Manutenção preventiva e corretiva',short='Manutenção',
  desc='Planos mensais de manutenção para casas, Alojamento Local e negócios: visitas regulares e reparações quando algo avaria.',
  items=['Canalização e fugas','Desentupimentos','Eletricidade, tomadas e iluminação','Retoques de pintura','Infiltrações e humidade','Portas, fechaduras e pequenas obras']),
]
OTHER_SERV=[('Pavimentos e revestimentos','Cerâmico, flutuante e vinílico, rodapés e paredes com acabamento limpo.'),
 ('Telhados: lavagem, reparação e hidrofugação','Lavagem, manutenção e reparação do telhado, tratamento contra fungos e musgos e hidrofugação. Pode pedir só o telhado, em moradias e prédios.'),
 ('Pintura de fachadas','Lavagem, reparação de fissuras e reboco, e pintura exterior de moradias, prédios e lojas.'),
 ('Eletricidade e canalização','Instalações novas ou renovadas, quadros elétricos e redes de água.')]
ZONES=[
 dict(slug='vila-franca-de-xira',name='Vila Franca de Xira',places=['Castanheira do Ribatejo','Vila Franca de Xira','Alverca do Ribatejo','Póvoa de Santa Iria','Forte da Casa','Vialonga','Alhandra','Sobralinho'],
  intro='A Remodela Pro tem sede na cidade de Vila Franca de Xira. É aqui que estamos mais perto, por isso as visitas são rápidas e a obra é acompanhada de perto.'),
 dict(slug='loures',name='Loures',places=['Sacavém','Moscavide','Portela','Santa Iria de Azóia','Bobadela','São João da Talha','Camarate','Loures'],
  intro='Fazemos remodelações e manutenção em todo o concelho de Loures, a poucos minutos da nossa sede em Vila Franca de Xira.'),
 dict(slug='lisboa',name='Lisboa',places=['Parque das Nações','Olivais','Marvila','Lumiar','Alvalade','Areeiro','Benfica','Penha de França'],
  intro='Trabalhamos em Lisboa, com especial frequência na zona oriental e norte da cidade, em apartamentos, lojas e Alojamento Local.'),
]
PLANS=[('Básico',89,['Mão de obra de pequenas reparações incluída','Uma visita preventiva por trimestre','Atendimento em até 48 horas','Material por conta do cliente']),
 ('Intermédio',187,['Tudo do Básico','Material de pequeno valor incluído','Atendimento em até 24 horas','Retoques de pintura por semestre']),
 ('Premium',267,['Tudo do Intermédio','Material incluído até um teto mensal','Atendimento prioritário 24 h, inclusive fins de semana','Vistoria completa por trimestre'])]
FAQ=[
 ('Em que zonas trabalha a Remodela Pro?','Trabalhamos nos concelhos de Vila Franca de Xira, Loures e Lisboa. A sede fica em Vila Franca de Xira. Para outras zonas próximas, fale connosco.'),
 ('Qual é o IVA de uma remodelação?','Em obras de remodelação de habitação, a mão de obra pode ter IVA a 6% e os materiais 23%, conforme as regras do IVA. No orçamento mostramos sempre o valor sem IVA e com IVA.'),
 ('Os trabalhos têm garantia?','Sim. Os trabalhos executados têm garantia de 5 anos, indicada por escrito no orçamento.'),
 ('A visita e o orçamento são gratuitos?','Sim. Vamos ao local, vemos o que é preciso e enviamos um orçamento por escrito, sem compromisso.'),
 ('Quanto tempo é válido o orçamento?','O orçamento é válido por 60 dias e detalha os trabalhos por divisão.'),
 ('Como funciona o pagamento de uma remodelação?','O pagamento é feito por fases ao longo da obra, conforme o que fica escrito no orçamento.'),
 ('Que tipo de obras fazem?','Remodelações completas de casas e apartamentos, cozinhas, casas de banho, pavimentos, pintura, eletricidade e canalização, e também manutenção preventiva e corretiva.'),
 ('O que é a manutenção preventiva?','São visitas regulares para verificar a casa e resolver pequenos problemas antes de crescerem, como fugas, humidade ou avarias elétricas.'),
 ('O que é a manutenção corretiva?','É a reparação quando algo avaria: uma torneira, um disjuntor, um entupimento ou uma infiltração. Com um plano, basta ligar e a equipa resolve.'),
 ('Quanto custa um plano de manutenção?','Os planos começam em 89 € por mês mais IVA (109 € com IVA a 23%) para um espaço de 10 m² e o valor sobe com a área. Pode simular o valor no site, e o preço final é confirmado na visita gratuita.'),
 ('Fazem manutenção para Alojamento Local e negócios?','Sim. Fazemos manutenção em Alojamento Local, lojas, restaurantes, escritórios e imobiliárias, além de casas e apartamentos.'),
 ('Como peço um orçamento?','Envie uma mensagem pelo WhatsApp para o 920 720 675, de preferência com fotos e medidas, ou ligue para o mesmo número. Também pode escrever para geral.remodelapro@gmail.com.'),
]
CHECK='<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>'

def org_ld():
    return {"@type":"HomeAndConstructionBusiness","@id":DOMAIN+"/#empresa","name":"Remodela Pro",
     "alternateName":["Remodela Pro Manutenção"],"legalName":"All2Expand Unipessoal Lda","taxID":"518725596","vatID":"PT518725596",
     "slogan":"Transforme o seu espaço","description":"Empresa de remodelações e manutenção preventiva e corretiva de casas, apartamentos, Alojamento Local e espaços comerciais em Vila Franca de Xira, Loures e Lisboa.",
     "url":DOMAIN+"/","logo":DOMAIN+"/img/icone-512.png","image":DOMAIN+"/img/partilha.jpg",
     "telephone":PHONE_INTL,"email":EMAIL,
     "address":{"@type":"PostalAddress","streetAddress":ADDR['street'],"postalCode":ADDR['postal'],"addressLocality":ADDR['locality'],"addressRegion":ADDR['region'],"addressCountry":"PT"},
     "areaServed":[{"@type":"AdministrativeArea","name":z['name']} for z in ZONES],
     "contactPoint":{"@type":"ContactPoint","telephone":PHONE_INTL,"contactType":"customer service","availableLanguage":["pt"]},
     "hasOfferCatalog":{"@type":"OfferCatalog","name":"Serviços","itemListElement":[{"@type":"Offer","itemOffered":{"@type":"Service","name":s['name'],"url":f"{DOMAIN}/servicos/{s['slug']}.html"}} for s in SERVICES]},
     "knowsLanguage":"pt-PT","priceRange":"€€"}

def page(path,title,desc,body,ld=None,cur='',js=''):
    EXTRA_JS=js
    depth=path.count('/'); pre='../'*depth
    canon=DOMAIN+'/'+(path[:-len('index.html')] if path.endswith('index.html') else path)
    lds=[org_ld()]+(ld or [])
    ldjson=json.dumps({"@context":"https://schema.org","@graph":lds},ensure_ascii=False,indent=1)
    nav=''.join(f'<a href="{pre}{h}"{" aria-current=\"page\"" if cur==k else ""}>{t}</a>' for k,h,t in [
      ('rem','servicos/remodelacao-de-casas','Remodelações'),('man','servicos/manutencao-preventiva-e-corretiva','Manutenção'),('orc','orcamento-online','Simular orçamento'),('faq','perguntas-frequentes','Perguntas'),('cont','#contactos','Contactos')])
    nav=nav.replace(f'href="{pre}#contactos"','href="#contactos"')
    doc=f'''<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>{'<meta name="claude:search" content="Pré-visualização do site da Remodela Pro, empresa de remodelações e manutenção: páginas de serviços, zonas, simulador de orçamento online e formulário de contacto. Site de empresa de obras com cores azul-marinho e laranja.">' if PREVIEW else ''}
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{canon}">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_PT"><meta property="og:site_name" content="Remodela Pro">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{canon}"><meta property="og:image" content="{DOMAIN}/img/partilha.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#171B26">{"<meta name=robots content=noindex>" if path=="obrigado.html" else ""}
<link rel="icon" href="{pre}favicon.ico" sizes="any"><link rel="apple-touch-icon" href="{pre}img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{pre}estilo.css">
<script type="application/ld+json">
{ldjson}
</script>
</head>
<body>
<div class="promo">Campanha de Ano Novo: 5% de desconto em remodelações · <a href="{pre}orcamento-online">Simule o seu orçamento online em segundos</a> · <a href="tel:{PHONE_INTL}">Ligue {PHONE}</a></div>
<header class="top"><div class="wrap bar">
<a class="brand" href="{pre or './'}"><img src="{pre}img/logo-remodela-pro.svg" alt="Remodela Pro" width="230" height="65"><span>Transforme o seu espaço</span></a>
<nav><div class="links">{nav}</div><a class="btn or wa-top" href="#contactos">Pedir orçamento</a><details class="menu"><summary aria-label="Abrir menu">Menu</summary><div class="menu-box">{nav}</div></details></nav>
</div></header>
<main>
{body}
</main>
<section id="contactos" class="cta"><div class="wrap cta-in">
<div class="cta-txt">{nota_html("sec")}<h2>Peça o seu orçamento e agende a visita técnica</h2><p>Para um orçamento definitivo, vamos ao local, medimos e ouvimos o que precisa. A visita é gratuita e sem compromisso, em Vila Franca de Xira, Loures e Lisboa. Escolha a forma que preferir:</p>
<div class="row"><a class="btn wa" href="{WA_VISIT}" target="_blank" rel="noopener">Pedir pelo WhatsApp</a><a class="btn dk" href="mailto:{EMAIL}?subject=Pedido%20de%20or%C3%A7amento%20e%20visita%20t%C3%A9cnica">Pedir por email</a></div>
<p class="small">Ou ligue para <a href="tel:{PHONE_INTL}">{PHONE}</a>. Só quer ter uma ideia de valores? <a href="{pre}orcamento-online">Simule o seu orçamento online</a>.</p></div>
<form class="contact" name="contacto" method="POST" data-netlify="true" netlify-honeypot="empresa_site" action="{pre}obrigado">
<input type="hidden" name="form-name" value="contacto"><p hidden><label>Não preencher <input name="empresa_site"></label></p>
<h3>Pedir orçamento e agendar visita</h3>
<label>Nome<input name="nome" required autocomplete="name"></label>
<label>Telemóvel<input name="telefone" type="tel" required autocomplete="tel" inputmode="tel"></label>
<label>Email (opcional)<input name="email" type="email" autocomplete="email"></label>
<label>Que obra ou serviço precisa? Melhor dia para a visita? (opcional)<textarea name="mensagem" rows="3"></textarea></label>
<label class="chk"><input type="checkbox" name="privacidade" required> <span>Li e aceito a <a href="{pre}politica-de-privacidade">política de privacidade</a>.</span></label>
<button class="btn dk" type="submit">Pedir orçamento e visita</button>
</form>
</div></section>
<a class="wa-float" href="{WA_HELLO}" target="_blank" rel="noopener" aria-label="Falar connosco no WhatsApp"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.7c-2 0-4-.5-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7zm5.9-8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.8 8.8 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.5 1.1 2.9 1.2 3.1 2.1 3.2 5.1 4.5c1.9.8 2.6.9 3.6.7.6-.1 1.9-.8 2.1-1.5s.3-1.4.2-1.5-.2-.2-.5-.3z"/></svg></a>
<footer class="foot"><div class="wrap cols">
<div><img src="{pre}img/logo-remodela-pro.svg" alt="Remodela Pro" width="200" height="56"><div class="slog">Transforme o seu espaço</div><p>Remodelações · Manutenção preventiva e corretiva</p>
<p>{' · '.join(f'<a href="{pre}zonas/{z["slug"]}">{z["name"]}</a>' for z in ZONES)}</p></div>
<div><h3>Contactos</h3><p>Telefone e WhatsApp: <a href="tel:{PHONE_INTL}">{PHONE}</a><br>E-mail: <a href="mailto:{EMAIL}">{EMAIL}</a></p>
<h3>Serviços</h3><p>{'<br>'.join(f'<a href="{pre}servicos/{s["slug"]}">{s["name"]}</a>' for s in SERVICES)}</p></div>
<div><h3>Empresa</h3><p>Remodela Pro e Remodela Pro Manutenção são marcas de All2Expand Unipessoal Lda<br>NIF 518 725 596<br>{ADDR['street']}, {ADDR['postal']} {ADDR['locality']}</p>
<p><a href="https://www.livroreclamacoes.pt" target="_blank" rel="noopener">Livro de Reclamações Eletrónico</a><br><a href="{pre}politica-de-privacidade">Política de privacidade</a></p></div>
</div><div class="copy">© {datetime.date.today().year} Remodela Pro · Todos os direitos reservados</div></footer>
<script>window.RP_CFG={json.dumps({"emailjs":EMAILJS,"precosValidados":PRECOS_VALIDADOS})};</script>
{EXTRA_JS}<script src="{pre}site.js" defer></script>
</body>
</html>'''
    if True:  # links com .html: funciona em qualquer alojamento
        doc=re.sub(r'href="((?:\.\./)*)((?:servicos|zonas)/[a-z-]+|perguntas-frequentes|politica-de-privacidade|orcamento-online|obrigado)(?=[#?"])',lambda m:f'href="{m.group(1)}{m.group(2)}.html',doc)
        doc=re.sub(r'href="((?:\.\./)+|\./)"',lambda m:f'href="{m.group(1) if m.group(1)!="./" else ""}index.html"',doc)
        doc=doc.replace('action="'+pre+'obrigado"','action="'+pre+'obrigado.html"')
    full=os.path.join(OUT,path); os.makedirs(os.path.dirname(full),exist_ok=True)
    doc=doc.replace('@@PRE@@',pre)
    open(full,'w',encoding='utf-8').write(doc)
    return canon

def crumbs(items):
    return {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":u} for i,(n,u) in enumerate(items)]}
def faq_ld(qs): return {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in qs]}
def faq_html(qs): return '<div class="faq">'+''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q,a in qs)+'</div>'
def cards(lst): return '<div class="grid3">'+''.join(f'<div class="card{" has-img" if len(c)>2 else ""}">'+(f'<img class="card-img" src="{c[2]}" alt="{e(c[3]) if len(c)>3 else ""}" loading="lazy" width="400" height="250">' if len(c)>2 else '')+f'<h3>{c[0]}</h3><p>{c[1]}</p></div>' for c in lst)+'</div>'
def plans_html(pre=''):
    out='<div class="plans">'
    for i,(n,p,b) in enumerate(PLANS):
        out+=f'<div class="plan{" feat" if i==1 else ""}">{"<span class=tag>Recomendado</span>" if i==1 else ""}<h3>{n}</h3><div class="from">A partir de</div><div class="price"><b>{p} €</b> / mês + IVA</div><p class="note">{round(p*1.23)} € com IVA (23%). Para um espaço de 10 m². O valor sobe com a área.</p><ul>'+''.join(f'<li>{CHECK}{x}</li>' for x in b)+f'</ul><a class="btn {"or" if i==1 else "dk"}" href="{pre}servicos/manutencao-preventiva-e-corretiva?plano={["basico","inter","premium"][i]}#simulador" data-plan="{["basico","inter","premium"][i]}">Simular este plano</a></div>'
    return out+'</div>'
STEPS_R=[('01','Visita gratuita','Vamos ao local, ouvimos o que quer e tiramos as medidas.'),('02','Orçamento detalhado','Recebe um orçamento por escrito, por divisão e por trabalho, válido por 60 dias.'),('03','Obra acompanhada','Uma equipa, um responsável e pagamento faseado ao longo da obra.')]
STEPS_M=[('01','Simule o seu plano','Indique o tipo e a área do imóvel e veja o valor mensal na hora.'),('02','Visita de avaliação gratuita','Vamos ao local, confirmamos o estado do imóvel e fechamos o valor, sem compromisso.'),('03','Chame quando precisar','Lâmpada, curto-circuito, entupimento ou infiltração: um telefonema e a equipa avança.')]
def steps(lst): return '<div class="steps">'+''.join(f'<div><div class="num">{n}</div><h3>{t}</h3><p>{d}</p></div>' for n,t,d in lst)+'</div>'
SIM='''<section id="simulador" class="dark"><div class="wrap">
<div class="eyebrow or-t">Simulador</div><h2>Quanto custa manter o seu espaço em dia?</h2>
<p class="lead">Escolha o tipo de espaço, a área e o plano. O valor aparece na hora e pode enviar a simulação direto para o nosso WhatsApp.</p>
<div class="sim">
<div class="sim-in">
<fieldset><legend>1. Tipo de espaço</legend><div class="pills" data-group="tipo">'''+''.join(f'<button type="button" aria-pressed="{str(t=="Apartamento").lower()}" data-v="{t}">{t}</button>' for t in ['Apartamento','Moradia','Alojamento Local','Loja','Restaurante','Escritório','Imobiliária'])+'''</div></fieldset>
<fieldset><legend><label for="area">2. Área do espaço</label> <output id="areaOut">70 m²</output></legend>
<input id="area" type="range" min="5" max="300" step="5" value="70">
<div class="pills small" data-group="preset">'''+''.join(f'<button type="button" aria-pressed="{str(m==70).lower()}" data-v="{m}">{l}</button>' for l,m in [('Quarto 10 m²',10),('T1 45 m²',45),('T2 70 m²',70),('T3 100 m²',100),('Moradia 180 m²',180),('Vivenda 300 m²',300)])+'''</div></fieldset>
<fieldset><legend>3. Plano</legend><div class="pills" data-group="plano">'''+''.join(f'<button type="button" aria-pressed="{str(k=="inter").lower()}" data-v="{k}">{n}</button>' for k,n in [('basico','Básico'),('inter','Intermédio'),('premium','Premium')])+'''</div></fieldset>
</div>
<div class="sim-out" aria-live="polite">
<div class="eyebrow">A sua simulação · <span id="planName">Intermédio</span></div>
<div id="priceBox"><div class="big"><span id="price">337</span> € <small>/ mês + IVA</small></div>
<p class="iva">Com IVA (23%): <b><span id="priceIva">415</span> € / mês</b></p>
<div class="split"><div><span>Disponibilidade e deslocação</span><b><span id="baseVal">162</span> €</b></div><div><span>Área (<span id="areaTxt">70</span> m²)</span><b><span id="areaVal">175</span> €</b></div></div></div>
<div id="propBox" hidden><div class="big2">Sob proposta</div><p>Espaços acima de 200 m² têm proposta própria, com vistoria prévia e visitas mais frequentes. Envie o pedido e entramos em contacto.</p></div>
<p id="comNote" hidden><b>Para espaços comerciais, o valor final é confirmado na visita técnica gratuita.</b></p>
<a id="waSim" class="btn dk" href="#" target="_blank" rel="noopener">Enviar simulação por WhatsApp</a>
<a class="btn ol-dk" href="tel:'''+PHONE_INTL+'''">Ligar '''+PHONE+'''</a>
</div></div>
<p class="small-note">Valores sem IVA; acresce IVA à taxa de 23%. Indicativos, confirmados na visita de avaliação gratuita.</p>
</div></section>'''
MAINT_INTRO=lambda pre: f'''<section id="manutencao" class="dark"><div class="wrap split2">
<div><div class="eyebrow yl">Manutenção preventiva e corretiva</div>
<h2>Cuidar hoje da sua casa <span class="or-t">é poupar amanhã.</span></h2>
<p class="lead">A manutenção é o que mantém a sua casa sempre em bom estado. Pequenos cuidados regulares evitam avarias, obras caras e surpresas, e o seu imóvel conserva o valor por muitos anos.</p>
<ul class="ticks"><li>{CHECK}<span><b>Preventiva:</b> visitas regulares para detetar e resolver problemas antes de crescerem.</span></li><li>{CHECK}<span><b>Corretiva:</b> quando algo avaria, uma chamada e a equipa resolve.</span></li></ul>
<a class="btn or" href="{pre}servicos/manutencao-preventiva-e-corretiva#simulador">Elabore o seu plano</a></div>
<div class="center"><img src="{pre}img/logo-manutencao.svg" alt="Remodela Pro Manutenção" width="480" height="121" loading="lazy"></div>
</div></section>'''
HERO_SLIDES=[(0,'Cozinhas remodeladas do projeto à montagem'),(1,'Casas de banho completas, com uma só equipa'),(9,'Remodelação total de casas e apartamentos'),(3,'Acabamentos à sua escolha, com orçamento claro')]
HERO_CARD='<div class="hero-photo"><div class="hvid"><video muted loop playsinline preload="none" poster="@@PRE@@video/obra-topo.jpg" data-src="@@PRE@@video/obra-topo.mp4" aria-label="Vídeo de uma casa de banho remodelada pela Remodela Pro"></video><span class="vcap">Casa de banho remodelada pela Remodela Pro</span></div><div class="slides" style="--n:%d">'%len(HERO_SLIDES)+''.join(f'<figure class="sl" style="--i:{k}"><img src="{FOTO(i)}" alt="{FOTO_ALT[i]}" width="476" height="600"{"" if k==0 else " loading=\"lazy\""}><figcaption>{t}</figcaption></figure>' for k,(i,t) in enumerate(HERO_SLIDES))+f'''</div><div class="hcard">{nota_html()}<div class="hc-t">Preço em segundos, com PDF no seu email</div><div class="hc-s">Simule online e receba o orçamento detalhado. Sem esperar por uma visita para saber quanto custa.</div></div></div>'''
REM_CARDS=[(f'<a href="servicos/{s["slug"]}">{s["short"]}</a>',s['desc'],FOTO(i,640),FOTO_ALT[i]) for s,i in zip(SERVICES[:3],[9,0,1])]+[OTHER_SERV[0]+(FOTO(7,640),FOTO_ALT[7]),OTHER_SERV[3]+(ILU('eletricidade-canalizacao'),'Imagem ilustrativa: eletricidade e canalização')]
# Cartões com ligação direta ao simulador (?obra=moradia|comercial&fazer=telhado|fachada)
def ext_card(o,ilu,alt,faz):
    L=lambda ob,t: f'<a href="orcamento-online?obra={ob}&amp;fazer={faz}">{t} →</a>'
    return (o[0],o[1]+f' <small class="ilu-tag">Imagem ilustrativa.</small></p><p class="sim-links">Simular preço: {L("moradia","Moradia")} {L("comercial","Prédio")}',ILU(ilu),'Imagem ilustrativa: '+alt)
REM_CARDS[3:3]=[ext_card(OTHER_SERV[1],'lavagem-telhado','lavagem de um telhado de telha','telhado'),ext_card(OTHER_SERV[2],'telhados-fachadas','moradia com fachada pintada de novo','fachada')]
MAN_ILU=['canalizacao','desentupimento','eletricidade','pintura','infiltracoes','portas']
def man_cards(pre=''): return cards([(x,'',ILU(k,pre),'Imagem ilustrativa: '+x) for x,k in zip(SERVICES[3]['items'],MAN_ILU)]).replace('<p></p>','')
GAL={'remodelacao-de-casas':[9,7,5],'remodelacao-de-cozinhas':[0,3],'remodelacao-de-casas-de-banho':[1,4]}
def gallery(ids,title='Obras realizadas pela Remodela Pro'): return f'<section class="white"><div class="wrap"><div class="eyebrow">Fotos reais</div><h2>{title}</h2><div class="gallery">'+''.join(f'<figure><img src="{FOTO(i,700)}" alt="{e(FOTO_ALT[i])}" loading="lazy"></figure>' for i in ids)+'</div></div></section>'

urls=[]
# HOME
body=f'''<section class="hero"><div class="wrap split2">
<div><div class="badge"><span class="dot"></span>Remodelações e manutenção</div>
<h1>Transforme<br><span class="or-t">o seu espaço.</span></h1>
<p class="lead">Remodelação total de casas, moradias e prédios, por dentro e por fora: cozinhas, casas de banho, lavagem e reparação de telhados e pintura de fachadas. Em Vila Franca de Xira, Loures e Lisboa, com orçamento claro e uma só equipa. Depois da obra, um plano de manutenção mantém tudo como novo.</p>
<div class="row">{SIMB("orcamento-online")}{VISB()}</div>
<p class="more"><a href="servicos/manutencao-preventiva-e-corretiva#simulador">Simular plano de manutenção →</a></p>
<div class="meta"><span>✓ Visita técnica gratuita</span><span>✓ Garantia de 5 anos</span><span>✓ Vila Franca de Xira · Loures · Lisboa</span></div></div>
{HERO_CARD}</div></section>
<section id="remodelacoes" class="cream"><div class="wrap">
<div class="eyebrow">Remodelações</div><h2>Da ideia à obra entregue, com uma só equipa</h2>
{cards(REM_CARDS).replace('grid3','grid3 g7',1)}{steps(STEPS_R)}</div></section>
{gallery([0,1,3,9,4,5,7])}
{opinioes_html()}
{garantias_html()}
<section id="orcamento-online" class="white"><div class="wrap"><div class="soon">
<div><div class="eyebrow">Orçamento online · campanha de Ano Novo −5%</div><h2>Simule o seu orçamento online</h2>
<p>Na maioria das empresas espera dias por uma visita só para saber quanto custa a obra. Aqui escolhe a obra, a área e os acabamentos e vê o preço em segundos, com o orçamento detalhado em PDF e no seu email. Depois confirmamos tudo na visita gratuita.</p></div>
{SIMB('orcamento-online')}</div></div></section>
{MAINT_INTRO('')}
<section class="cream"><div class="wrap"><div class="eyebrow">Manutenção · o que fazemos</div><h2>Pequenos problemas, resolvidos antes de crescerem</h2>
{man_cards()}</div></section>
<section id="planos" class="white"><div class="wrap"><div class="eyebrow">Planos mensais</div><h2>Em vez de pagar um seguro, pague quem resolve</h2>{plans_html()}
<p class="more"><a href="servicos/manutencao-preventiva-e-corretiva#simulador">Simular o valor para o meu espaço →</a></p></div></section>
<section class="cream"><div class="wrap"><div class="eyebrow">Porquê a Remodela Pro</div><h2>Uma equipa de obras ao seu serviço, antes e depois da obra</h2>
{cards([('Um único contacto','Eletricidade, canalização, pintura e infiltrações com a mesma equipa. Sem andar à procura de vários técnicos.'),('Experiência de obra','Somos uma empresa de remodelações. Se o problema crescer, já temos quem faça a obra.'),('Preço claro','Orçamentos por escrito e planos de manutenção calculados pela área do seu espaço.'),('Ideal para Alojamento Local','Retoques, lâmpadas, tomadas e avarias resolvidas entre hóspedes, para o imóvel não parar.')])}</div></section>
<section class="white"><div class="wrap"><div class="eyebrow">Perguntas frequentes</div><h2>Antes de pedir o orçamento</h2>{faq_html(FAQ[:6])}<p class="more"><a href="perguntas-frequentes">Ver todas as perguntas →</a></p></div></section>'''
urls.append(page('index.html','Remodela Pro · Remodelações e manutenção em Vila Franca de Xira, Loures e Lisboa',
 'Remodelações de casas, cozinhas e casas de banho e planos de manutenção preventiva e corretiva em Vila Franca de Xira, Loures e Lisboa. Visita e orçamento gratuitos. 920 720 675.',
 body,[{"@type":"WebSite","@id":DOMAIN+"/#site","url":DOMAIN+"/","name":"Remodela Pro","inLanguage":"pt-PT","publisher":{"@id":DOMAIN+"/#empresa"}},faq_ld(FAQ[:6])]))

# SERVIÇOS
for s in SERVICES:
    path=f'servicos/{s["slug"]}.html'; isM=s['slug'].startswith('manut')
    media=(f'<section class="white"><div class="wrap"><div class="eyebrow">Serviços de manutenção</div><h2>Pequenos problemas, resolvidos depressa</h2>{man_cards("../")}</div></section>' if isM else gallery(GAL[s['slug']],'Obras reais da Remodela Pro'))
    extra=''
    if isM:
        extra=MAINT_INTRO('../').replace('id="manutencao" ','')+f'<section class="white"><div class="wrap"><div class="eyebrow">Como funciona</div><h2>Três passos, zero surpresas</h2>{steps(STEPS_M)}</div></section><section id="planos" class="cream"><div class="wrap"><div class="eyebrow">Planos mensais</div><h2>Em vez de pagar um seguro, pague quem resolve</h2>{plans_html("../")}</div></section>'+SIM
        qs=[q for q in FAQ if 'manuten' in q[0].lower() or 'Alojamento' in q[0]]
    else:
        extra=f'<section class="white"><div class="wrap"><div class="eyebrow">Como trabalhamos</div><h2>Da visita à obra entregue</h2>{steps(STEPS_R)}</div></section>'
        qs=[FAQ[1],FAQ[2],FAQ[3],FAQ[0]]
    others=' · '.join(f'<a href="{o["slug"]}">{o["name"]}</a>' for o in SERVICES if o is not s)
    body=f'''<section class="hero small"><div class="wrap"><p class="crumb"><a href="../">Início</a> › {s["short"]}</p>
<h1>{s["name"]}</h1><p class="lead">{s["desc"]} Trabalhamos em Vila Franca de Xira, Loures e Lisboa, com visita e orçamento gratuitos.</p>
<div class="row">{"<a class=\"btn or\" href=\"#simulador\">Simular o meu plano</a>" if isM else SIMB("../orcamento-online")}{VISB()}</div></div></section>
<section class="cream"><div class="wrap"><div class="eyebrow">O que inclui</div><h2>O que fazemos</h2><ul class="ticks cols2">{"".join(f"<li>{CHECK}<span>{x}</span></li>" for x in s["items"])}</ul></div></section>
{media}
{extra}
<section class="white"><div class="wrap"><div class="eyebrow">Perguntas frequentes</div><h2>Dúvidas comuns</h2>{faq_html(qs)}<p class="more">Outros serviços: {others}</p></div></section>'''
    svc={"@type":"Service","name":s['name'],"serviceType":s['name'],"description":s['desc'],"provider":{"@id":DOMAIN+"/#empresa"},"areaServed":[{"@type":"AdministrativeArea","name":z['name']} for z in ZONES],"url":f"{DOMAIN}/servicos/{s['slug']}.html"}
    if isM: svc["offers"]=[{"@type":"Offer","name":"Plano "+n,"price":str(p),"priceCurrency":"EUR","description":"A partir de, por mês, sem IVA (IVA 23%), para 10 m²"} for n,p,_ in PLANS]
    urls.append(page(path,f'{s["name"]} em Vila Franca de Xira, Loures e Lisboa · Remodela Pro',s['desc']+' Visita e orçamento gratuitos. 920 720 675.',body,
      [svc,crumbs([('Início',DOMAIN+'/'),(s['short'],f"{DOMAIN}/servicos/{s['slug']}.html")]),faq_ld(qs)],cur='man' if isM else 'rem'))

# ZONAS
for z in ZONES:
    path=f'zonas/{z["slug"]}.html'
    body=f'''<section class="hero small"><div class="wrap"><p class="crumb"><a href="../">Início</a> › {z["name"]}</p>
<h1>Remodelações e manutenção em {z["name"]}</h1><p class="lead">{z["intro"]}</p>
<div class="row">{SIMB("../orcamento-online")}{VISB()}</div></div></section>
<section class="cream"><div class="wrap"><div class="eyebrow">Onde trabalhamos</div><h2>Localidades em {z["name"]}</h2><p class="lead dk">{", ".join(z["places"][:-1])} e {z["places"][-1]}, entre outras.</p></div></section>
<section class="white"><div class="wrap"><div class="eyebrow">Serviços em {z["name"]}</div><h2>O que fazemos</h2>{cards([(f'<a href="../servicos/{s["slug"]}">{s["name"]}</a>',s["desc"],(FOTO(i,640) if i>=0 else ILU('canalizacao','../')),(FOTO_ALT[i] if i>=0 else 'Ilustração: manutenção')) for s,i in zip(SERVICES,[9,0,1,-1])])}{steps(STEPS_R)}</div></section>'''
    urls.append(page(path,f'Remodelações e manutenção em {z["name"]} · Remodela Pro',f'Remodelações de casas, cozinhas e casas de banho e manutenção preventiva e corretiva em {z["name"]} ({", ".join(z["places"][:3])}). Visita e orçamento gratuitos. 920 720 675.',body,
      [crumbs([('Início',DOMAIN+'/'),(z['name'],f"{DOMAIN}/zonas/{z['slug']}.html")]),{"@type":"Service","name":f"Remodelações e manutenção em {z['name']}","provider":{"@id":DOMAIN+"/#empresa"},"areaServed":{"@type":"AdministrativeArea","name":z['name']}}]))

# ORÇAMENTO ONLINE
tipos=[('banho','Casa de banho','Remodelação completa ou WC de serviço'),('cozinha','Cozinha','Canalização, eletricidade, móveis e revestimentos'),('casa','Remodelação completa','Apartamento ou moradia, de ponta a ponta'),('comercial','Comercial e condomínios','Prédios, lojas e escritórios: fachada, só telhado ou interiores'),('moradia','Fachada e telhado de moradia','Só a fachada, só o telhado ou os dois: pintura, reparação, lavagem e hidrofugação'),('manutencao','Manutenção','Planos mensais preventivos e corretivos'),('projeto','Tenho um projeto','Para arquitetos, gabinetes e empresas')]
niveis=[('basico','Básico','Remodelação completa com materiais simples e de boa qualidade.'),('standard','Standard','Acabamentos modernos: sanita moderna, chuveiro embutido, cerâmica 60×60.'),('premium','Premium','Grande formato, peças suspensas e embutidas, teto falso e LED.')]
valid='' if PRECOS_VALIDADOS else '<div class="draft">Pré-visualização interna: preços ainda por validar pela Remodela Pro.</div>'
body=f"""<section class="hero small"><div class="wrap"><p class="crumb"><a href="./">Início</a> › Orçamento online</p>
<h1>Simule o seu orçamento</h1><p class="lead"><b>Simulação online, resultado em segundos.</b> É uma estimativa indicativa: o orçamento definitivo é feito depois da visita técnica gratuita. <a href="#contactos">Prefere agendar já a visita?</a></p><p class="lead">Escolha a obra, a área e os acabamentos. Vê logo uma estimativa e recebe-a também por email. Campanha de Ano Novo: 5% de desconto já incluído.</p></div></section>
<section class="cream"><div class="wrap">{valid}
<div id="wizard" class="wizard" data-manut="servicos/manutencao-preventiva-e-corretiva.html">
<noscript><p>Para usar o orçamento online, ative o JavaScript, ou envie-nos fotos e medidas pelo <a href="{WA_QUOTE}">WhatsApp {PHONE}</a>.</p></noscript>
<div class="wz-dots" aria-hidden="true"><span class="on"></span><span></span><span></span><span></span><span></span></div>
<div class="wz-step" data-step="1"><h2>1. Que obra quer fazer?</h2><div class="wz-cards">"""+''.join(f'<button type="button" class="wz-card" data-tipo="{k}" aria-pressed="false"><b>{t}</b><span>{d}</span></button>' for k,t,d in tipos)+f"""</div></div>
<div class="wz-step" data-step="2" hidden><h2>2. Área e localidade</h2>
<div class="wz-grid"><label class="wz-opt" id="wz-esp" hidden><span>Tipo de espaço</span><select id="esp"><option value="condominio">Condomínio ou prédio</option><option value="loja">Loja</option><option value="escritorio">Escritório</option></select></label><label class="wz-opt"><span id="wz-area-t">Área aproximada (m²)</span><input id="area" type="number" min="1" max="1000" inputmode="decimal"></label>
<label class="wz-opt"><span>Concelho</span><select id="concelho"><option>Vila Franca de Xira</option><option>Loures</option><option>Lisboa</option><option>Outro</option></select></label></div>
<p class="hint">Não sabe a área? Escolha um tamanho:</p><div id="wz-sizes" class="chips"></div>
<div class="row"><button type="button" class="btn ol-dk" data-go="1">Voltar</button><button type="button" class="btn dk" data-go="3">Continuar</button></div></div>
<div class="wz-step" data-step="3" hidden><h2 id="wz-h3">3. Nível de acabamento</h2><div class="wz-cards three" id="wz-niveis">"""+''.join(f'<button type="button" class="wz-card" data-nivel="{k}" aria-pressed="{str(k=="standard").lower()}"><b>{t}</b><span>{d}</span></button>' for k,t,d in niveis)+f"""</div>
<p class="hint">Pode afinar cada opção abaixo. O preço muda logo.</p><div id="wz-cfg" class="wz-grid"></div>
<p id="wz-live" class="live" aria-live="polite"></p>
<div class="row"><button type="button" class="btn ol-dk" data-go="2">Voltar</button><button type="button" class="btn dk" data-go="4">Ver a minha estimativa</button></div></div>
<div class="wz-step" data-step="4" hidden><h2>4. Para onde enviamos a estimativa?</h2>
<form id="wz-form" name="orcamento-online" method="POST" data-netlify="true" netlify-honeypot="empresa_site" enctype="multipart/form-data">
<input type="hidden" name="form-name" value="orcamento-online"><input type="hidden" name="tipo_obra"><input type="hidden" name="resumo"><input type="hidden" name="estimativa"><input type="hidden" name="consentimento_texto">
<p hidden><label>Não preencher <input name="empresa_site"></label></p>
<div class="wz-grid"><label class="wz-opt"><span>Nome</span><input name="nome" required autocomplete="name"></label>
<label class="wz-opt"><span>Telemóvel / WhatsApp</span><input name="telefone" type="tel" required autocomplete="tel"></label>
<label class="wz-opt"><span>Email</span><input name="email" type="email" required autocomplete="email"></label></div>
<div id="wz-projeto" hidden><div class="wz-grid"><label class="wz-opt"><span>Quem é</span><select name="perfil"><option>Sou particular</option><option>Sou arquiteto ou empresa</option></select></label>
<label class="wz-opt"><span>Empresa e NIF (opcional)</span><input name="empresa"></label></div>
<p class="hint">A Remodela Pro faz o levantamento a partir do projeto e envia-lhe uma base de orçamento.</p></div>
<label class="wz-opt"><span>Fotos, plantas ou projeto (opcional: PDF, DWG, imagens, até 8 MB)</span><input type="file" name="ficheiro" accept=".pdf,.dwg,.dxf,.jpg,.jpeg,.png,.heic,.xlsx"></label>
<label class="chk"><input type="checkbox" name="privacidade" required> <span>Li e aceito a <a href="politica-de-privacidade">política de privacidade</a>.</span></label>
<label class="chk"><input type="checkbox" name="visita" value="sim"> <span>Quero marcar uma visita gratuita.</span></label>
<label class="chk"><input type="checkbox" name="promocoes" value="sim"> <span>Quero receber promoções e novidades da Remodela Pro por email ou WhatsApp (opcional).</span></label>
<div class="row"><button type="button" class="btn ol-dk" data-go="3">Voltar</button><button type="submit" class="btn or">Receber a estimativa</button></div>
</form></div>
<div class="wz-step" data-step="5" hidden><div id="wz-result" class="wz-result"></div></div>
</div>
<p class="small-note">Estimativa indicativa, sem IVA, sujeita a visita técnica gratuita. Não inclui eletrodomésticos.</p>
</div></section>"""
urls.append(page('orcamento-online.html','Orçamento online de remodelação · Remodela Pro','Simule o preço da remodelação da sua casa, loja, escritório ou condomínio, incluindo fachadas e telhados, e receba o orçamento no email em minutos. Vila Franca de Xira, Loures e Lisboa.',body,
 [crumbs([('Início',DOMAIN+'/'),('Simular orçamento',DOMAIN+'/orcamento-online.html')])],cur='orc',
 js=('<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js" defer></script>\n' if EMAILJS['publicKey'] else '')+'<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js" defer></script>\n<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js" defer></script>\n<script src="orcamento.js" defer></script>\n'))
page('obrigado.html','Obrigado · Remodela Pro','Recebemos o seu pedido.','<section class="hero small"><div class="wrap"><h1>Obrigado!</h1><p class="lead">Recebemos o seu pedido e entramos em contacto em breve. Se for urgente, fale connosco pelo WhatsApp ou ligue 920 720 675.</p><div class="row"><a class="btn or" href="./">Voltar ao início</a></div></div></section>')

# FAQ
urls.append(page('perguntas-frequentes.html','Perguntas frequentes · Remodela Pro','Respostas sobre orçamentos, zonas, pagamentos e planos de manutenção da Remodela Pro.',
 f'<section class="hero small"><div class="wrap"><p class="crumb"><a href="./">Início</a> › Perguntas frequentes</p><h1>Perguntas frequentes</h1></div></section><section class="white"><div class="wrap">{faq_html(FAQ)}</div></section>',[faq_ld(FAQ)],cur='faq'))
# Privacidade
urls.append(page('politica-de-privacidade.html','Política de privacidade · Remodela Pro','Como a Remodela Pro trata os seus dados pessoais.',
 f'''<section class="hero small"><div class="wrap"><h1>Política de privacidade</h1></div></section><section class="white"><div class="wrap prose">
<p>O responsável pelo tratamento dos dados é a All2Expand Unipessoal Lda (NIF 518 725 596), {ADDR['street']}, {ADDR['postal']} {ADDR['locality']}, contacto {EMAIL}.</p>
<p>Recolhemos os dados que nos envia nos formulários de contacto e de orçamento online (nome, telemóvel, email, mensagem, dados da obra e ficheiros) e quando nos contacta por WhatsApp, telefone ou email. Usamos estes dados para responder ao pedido, enviar a estimativa, fazer o orçamento e prestar o serviço.</p>
<p>Só enviamos promoções e novidades a quem marcar essa opção, que é sempre facultativa. Guardamos a data e o texto do consentimento, e cada envio tem forma fácil de cancelar. Pode retirar o consentimento a qualquer momento.</p>
<p>Os formulários são processados pelo nosso fornecedor de alojamento e o envio de emails por um serviço de email, que tratam os dados por nossa conta.</p>
<p>Guardamos os pedidos sem seguimento durante 2 anos e, quando há contrato, durante os prazos exigidos por lei, nomeadamente fiscais. Não vendemos nem cedemos os seus dados a terceiros para marketing.</p>
<p>Pode pedir acesso, retificação ou apagamento dos seus dados, ou opor-se ao seu tratamento, através de {EMAIL}. Pode também apresentar reclamação à Comissão Nacional de Proteção de Dados (www.cnpd.pt).</p>
<p>O site usa fontes do Google Fonts, carregadas a partir dos servidores da Google. Não usamos cookies de publicidade nem de análise. Se isso mudar, por exemplo para medir anúncios, pediremos primeiro o seu consentimento.</p>
<p>Última atualização: {TODAY}.</p></div></section>'''))

# robots, sitemap, llms
bots=['Googlebot','Bingbot','OAI-SearchBot','ChatGPT-User','GPTBot','Claude-SearchBot','Claude-User','ClaudeBot','PerplexityBot','Perplexity-User','Google-Extended','Applebot','Applebot-Extended','MistralAI-User','DuckAssistBot','meta-externalagent']
open(OUT+'/robots.txt','w').write('# Remodela Pro: motores de busca e assistentes de IA são bem-vindos\n'+''.join(f'User-agent: {b}\nAllow: /\n\n' for b in bots)+'User-agent: *\nAllow: /\n\nSitemap: '+DOMAIN+'/sitemap.xml\n')
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{u}</loc><lastmod>{TODAY}</lastmod></url>\n' for u in urls)+'</urlset>\n'
open(OUT+'/sitemap.xml','w').write(sm)
llms=f'''# Remodela Pro

> Remodela Pro é uma empresa portuguesa de remodelações e de manutenção preventiva e corretiva (marca Remodela Pro Manutenção). Trabalha nos concelhos de Vila Franca de Xira, Loures e Lisboa, com sede em Vila Franca de Xira. Visita e orçamento gratuitos. Telefone e WhatsApp {PHONE} ({PHONE_INTL}), e-mail {EMAIL}. Empresa: All2Expand Unipessoal Lda, NIF 518725596.

Slogan: "Transforme o seu espaço". Clientes: particulares (casas e apartamentos), Alojamento Local, lojas, restaurantes, escritórios e imobiliárias.

## Serviços
'''+''.join(f'- [{s["name"]}]({DOMAIN}/servicos/{s["slug"]}.html): {s["desc"]}\n' for s in SERVICES)+''.join(f'- {n}: {d} Simulador: {DOMAIN}/orcamento-online.html\n' for n,d in OTHER_SERV)+f'''
## Planos de manutenção (preço por mês sem IVA, mais IVA a 23%, a partir de, para 10 m²; sobe com a área; confirmado na visita gratuita)
'''+''.join(f'- {n}: a partir de {p} €/mês + IVA ({round(p*1.23)} € com IVA). {"; ".join(b)}.\n' for n,p,b in PLANS)+'''
## Zonas
'''+''.join(f'- [{z["name"]}]({DOMAIN}/zonas/{z["slug"]}.html): {", ".join(z["places"])}\n' for z in ZONES)+f'''
## Mais informação
- [Perguntas frequentes]({DOMAIN}/perguntas-frequentes.html)
- [Página inicial]({DOMAIN}/)
'''
open(OUT+'/llms.txt','w').write(llms)

shutil.copy(os.path.join(HERE,'estilo.css'),OUT+'/estilo.css'); shutil.copy(os.path.join(HERE,'site.js'),OUT+'/site.js'); shutil.copy(os.path.join(HERE,'orcamento.js'),OUT+'/orcamento.js'); shutil.copy(os.path.join(HERE,'logo-pdf-v.png'),OUT+'/img/logo-pdf-v.png')
if not PREVIEW: shutil.copy(os.path.join(HERE,'LEIA-ME-INSTALACAO.md'),OUT+'/LEIA-ME-INSTALACAO.md')
z=os.path.join(ROOT,'remodela-pro-site.zip')
if not PREVIEW:
  with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as zf:
      for d,_,fs in os.walk(OUT):
        for f in fs: zf.write(os.path.join(d,f),os.path.relpath(os.path.join(d,f),OUT))
  with zipfile.ZipFile(os.path.join(ROOT,'remodela-pro-codigo-fonte.zip'),'w',zipfile.ZIP_DEFLATED) as zf:
      for d,_,fs in os.walk(HERE):
        if '__pycache__' in d: continue
        for f in fs: zf.write(os.path.join(d,f),os.path.join('_gerador',os.path.relpath(os.path.join(d,f),HERE)))
print('ok',len(urls),'páginas')
