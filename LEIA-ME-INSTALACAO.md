# Site Remodela Pro: como instalar

Este site é estático: só tem ficheiros HTML, CSS, JavaScript e imagens, e não precisa de base de dados nem de PHP. Para o instalar, copie o conteúdo desta pasta, tal como está, para a raiz do alojamento.

## 1. Alojamento e domínio
- Domínio: **www.remodelapro.pt**. O site antigo está neste domínio; quem gere o DNS tem de o apontar para o novo alojamento.
- Funciona em qualquer alojamento estático (Netlify, Vercel, Cloudflare Pages) ou num servidor com Apache ou Nginx. Os links usam `.html`, por isso não é preciso configurar "URLs limpos".
- Use HTTPS, com redirecionamento de `remodelapro.pt` para `www.remodelapro.pt`.
- Se o domínio mudar, altere `DOMAIN` no topo de `_gerador/build.py` e corra `python3 build.py`. Isso atualiza as URLs canónicas, o sitemap, o robots.txt, o llms.txt e os dados schema.org.

## 2. Formulários e emails (já funcionam)
- **Pedidos de contacto e do simulador:** são enviados por EmailJS (plano grátis, 200 emails por mês, conta geral.remodelapro@gmail.com) para geral.remodelapro@gmail.com. O cliente que faz uma simulação recebe o orçamento por email, com cópia oculta para a empresa.
  - A chave pública, o serviço e o modelo estão em `window.RP_CFG`, dentro de cada página, e vêm de `EMAILJS` no build.py.
  - Se no painel do EmailJS ativar "Allowed origins", acrescente www.remodelapro.pt.
- **Netlify Forms (extra):** os formulários têm `data-netlify="true"`. No Netlify, os pedidos também ficam guardados no painel e o ficheiro que o cliente anexa no simulador chega lá. Noutro alojamento esse ficheiro não chega: o email avisa a empresa para o pedir por WhatsApp.

## 3. Bibliotecas externas
- O PDF do orçamento usa jsPDF 2.5.1 e jspdf-autotable 3.8.2, carregados de cdnjs.cloudflare.com.
- O email usa o SDK do EmailJS, carregado de cdn.jsdelivr.net, e a API api.emailjs.com.
- Se acrescentar uma Content-Security-Policy, permita estes três domínios.

## 4. Preços dos simuladores
- **Remodelação:** os preços estão em `orcamento.js` (`BATH`, `KIT`, `CASA`, `DESCONTO=0.05`). São valores sem IVA. No orçamento, o IVA é de 6% sobre 60% (mão de obra) e de 23% sobre 40% (material).
- **Comercial, condomínios e fachada/telhado de moradia:** os preços estão em `orcamento.js` (`EXT`; o interior de lojas e escritórios usa `CP`). Lojas, escritórios e prédios com lojas têm IVA a 23% em tudo; a lavagem e a limpeza têm sempre 23%.
- **Manutenção:** os preços estão em `site.js`. A fórmula é `BASE=77`, mais `PERM2=1,19 €/m²`, com multiplicadores 1 / 2,1 / 3. Acima de 200 m², o cliente pede uma proposta.
- **Aviso "por validar":** `PRECOS_VALIDADOS=True` no build.py (preços confirmados pelo Alex a 29/12/2026). Se mudar os preços, pode voltar a `False` para mostrar o aviso amarelo.

## 5. Antes de abrir
- Confirmar os preços (ponto 4).
- Fazer um pedido de teste no formulário de contacto e outro no simulador, com um email real, e confirmar que chegam a geral.remodelapro@gmail.com.
- Enviar o sitemap (`/sitemap.xml`) no Google Search Console.
- Se instalar o Meta Pixel ou o Google Analytics, acrescente um aviso de cookies com consentimento (RGPD) e atualize a política de privacidade.

## Contactos usados no site
- Telefone e WhatsApp: 920 720 675.
- Email: geral.remodelapro@gmail.com.
- Morada: Alameda Capitães de Abril, 2600-126 Vila Franca de Xira.
- Empresa: All2Expand Unipessoal Lda, NIF 518725596. Remodela Pro é o nome comercial.
