# Site Remodela Pro

Site estático da Remodela Pro (remodelapro.pt). Os ficheiros na raiz deste repositório são o site pronto: basta publicá-los tal como estão, por exemplo no Netlify, Vercel, Cloudflare Pages ou GitHub Pages.

- Instruções de instalação: [LEIA-ME-INSTALACAO.md](LEIA-ME-INSTALACAO.md)
- Código que gera o site (textos, preços, páginas): pasta [`_gerador`](_gerador). Para gerar de novo, corra `python3 _gerador/build.py` (precisa de Python 3 e Pillow). O resultado sai na pasta `remodela-pro-site/`: copie-o para a raiz.
