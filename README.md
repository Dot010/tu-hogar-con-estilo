# Tu Hogar con Estilo

Site da loja de decoração **Tu Hogar con Estilo** (Yennifer Silva, Uruguai).

Feito com Next.js, TypeScript e Tailwind CSS. O projeto é construído em partes, uma branch por parte:

| Parte | Branch | O que entra |
|---|---|---|
| 1 | `main` | Projeto base: fontes, logo, topo e rodapé |
| 2 | `feat/catalogo` | Catálogo com filtro animado (GSAP Flip) e página do produto |
| 3 | `feat/carrinho-whatsapp` | Carrinho (salvo no navegador) e pedido pronto pelo WhatsApp |
| 4 | `feat/sanity` | Painel Sanity em /studio para a loja cadastrar produtos, categorias e ajustes |
| 5 | `feat/efeitos` | Entrada animada, antes e depois, ambientes, trilho "Los más vendidos" e botão de luz (GSAP) |
| 6 | `feat/asistente-ia` | Assistente no canto do site (IA com chave; respostas prontas sem chave) e WhatsApp no rodapé |
| 7 | `chore/deploy` | Publicação na Netlify e documentação final |

## Rodar no computador

Precisa do Node.js 20.9 ou mais novo.

```bash
npm install
cp .env.example .env.local   # no Windows: copy .env.example .env.local
npm run dev
```

Depois abra http://localhost:3000.

## Painel da loja (Sanity)

Sem configurar nada, o site mostra os **produtos de exemplo** (`src/lib/ejemplos.ts`).
Com o Sanity configurado, os produtos vêm do painel em **/studio**.

1. No `.env.local`, preencha `NEXT_PUBLIC_SANITY_PROJECT_ID` (o Project ID do sanity.io/manage).
2. Em sanity.io/manage → **API → CORS origins**, adicione `http://localhost:3000` com **Allow credentials**
   (e, depois de publicado, o endereço do site).
3. Para começar com os produtos de exemplo no painel: crie um token **Editor** em
   sanity.io/manage → **API → Tokens**, coloque em `SANITY_WRITE_TOKEN` no `.env.local` e rode:

   ```bash
   npm run sembrar
   ```

   (Precisa do Node 22.18 ou mais novo.) Depois disso o token pode ser apagado do `.env.local`.
4. Abra http://localhost:3000/studio e entre com a conta do Sanity.

**Para a Yennifer usar o painel:** sanity.io/manage → **Members → Invite members**, com o e-mail dela,
papel **Editor**. Ela entra em `/studio` com a conta dela.

**Mudanças aparecendo na hora (webhook):** sem webhook, o site atualiza os produtos em alguns minutos.
Para atualizar na hora, em sanity.io/manage → **API → Webhooks → Create webhook**:
- URL: `https://ENDERECO-DO-SITE/api/revalidar`
- Dataset: `production`, Trigger on: Create, Update, Delete
- Secret: uma senha longa qualquer, igual à de `SANITY_REVALIDATE_SECRET`

## Assistente (parte 6)

O chat "¿Te ayudo?" responde com os produtos, preços, estoque e ajustes do painel.

- **Sem chave:** responde envíos, pagos, retiro, horario e produtos citados; o resto vai para o WhatsApp.
- **Com IA:** crie uma chave em console.anthropic.com → API Keys e coloque em `ANTHROPIC_API_KEY` no `.env.local` (e nas variáveis da Netlify). É paga por uso.
- Limite de 10 perguntas por minuto por pessoa, para ninguém gastar a conta.
- O número do WhatsApp vai em `NEXT_PUBLIC_WHATSAPP` (só números, com 598).
