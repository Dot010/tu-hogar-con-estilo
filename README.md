# Tu Hogar con Estilo

Site da loja de decoração **Tu Hogar con Estilo** (Yennifer Silva, Uruguai).

Feito com Next.js, TypeScript e Tailwind CSS. O projeto é construído em partes, uma branch por parte:

| Parte | Branch | O que entra |
|---|---|---|
| 1 | `main` | Projeto base: fontes, logo, topo e rodapé |
| 2 | `feat/catalogo` | Catálogo com filtro animado (GSAP Flip) e página do produto |
| 3 | `feat/carrinho-whatsapp` | Carrinho (salvo no navegador) e pedido pronto pelo WhatsApp |
| 4 | `feat/sanity` | Painel Sanity para a loja cadastrar produtos |
| 5 | `feat/efeitos` | Animações com GSAP |
| 6 | `feat/asistente-ia` | Assistente que responde as clientes |
| 7 | `chore/deploy` | Publicação na Netlify e documentação final |

## Rodar no computador

Precisa do Node.js 20.9 ou mais novo.

```bash
npm install
cp .env.example .env.local   # no Windows: copy .env.example .env.local
npm run dev
```

Depois abra http://localhost:3000.
