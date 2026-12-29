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
| 7 | `chore/deploy` | Configuração da Netlify, robots.txt e sitemap para o Google, guia de publicação |
| 8 | `feat/checkout` | Página "Finalizar pedido": envio ou retirada, endereço do Uruguai e do Brasil (CEP automático), pagamento com transferência, Mercado Pago, Pix ou efectivo |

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

## Publicar na Netlify (parte 7)

O arquivo `netlify.toml` já diz como construir o site. A Netlify instala sozinha o adaptador de Next.js.

1. app.netlify.com → **Add new project → Import an existing project → GitHub** → escolha `tu-hogar-con-estilo`.
2. Antes de publicar, em **Environment variables**, adicione:

   | Variável | Valor |
   |---|---|
   | `NEXT_PUBLIC_SITE_URL` | o endereço do site, ex.: `https://tuhogarconestilo.netlify.app` |
   | `NEXT_PUBLIC_WHATSAPP` | WhatsApp da loja, só números com 598 |
   | `NEXT_PUBLIC_SANITY_PROJECT_ID` | o Project ID do Sanity |
   | `NEXT_PUBLIC_SANITY_DATASET` | `production` |
   | `SANITY_REVALIDATE_SECRET` | uma senha longa (a mesma do webhook) |
   | `ANTHROPIC_API_KEY` | opcional, só se for usar a IA |

   O `SANITY_WRITE_TOKEN` **não** vai para a Netlify: ele só serve para o `npm run sembrar`.
3. Clique em **Deploy**. Depois, em **Site configuration → Change site name**, dá para escolher o nome do endereço.
4. No Sanity (sanity.io/manage → **API → CORS origins**), adicione o endereço do site com **Allow credentials**.
5. Crie o webhook do Sanity (ver acima) com o endereço do site.

**Quanto gasta:** cada publicação (deploy) usa créditos da Netlify. Mudanças de produtos no painel
**não** fazem deploy: o site busca os dados no Sanity. Só gasta deploy quando muda o código.

**Depois de publicado, confira:**
- A página inicial, um produto, o carrinho e o pedido pelo WhatsApp.
- `/studio` abre e deixa entrar.
- Mudar um preço no painel e ver no site (na hora, com webhook; em alguns minutos, sem).
- `/robots.txt` e `/sitemap.xml` com o endereço certo.

## Finalizar pedido (parte 8)

O carrinho leva para `/pedido`, onde a cliente preenche:

- **Datos:** nome, WhatsApp (Uruguai +598 ou Brasil +55) e e-mail opcional.
- **Entrega:** envio a domicílio ou retirada.
  - **Uruguai:** departamento (Rivera primeiro), cidade, rua, número, apto, bairro e código postal.
  - **Brasil:** ao digitar o CEP, a rua, o bairro, a cidade e o estado se preenchem sozinhos (ViaCEP).
- **Pago:** transferência, Mercado Pago, Pix ou efectivo (só para retirada).

No fim, o pedido vai para o WhatsApp da loja com um código (ex.: `TH-7K2QF`), os produtos com link, o endereço e o pagamento.

**No painel** (Ajustes de la tienda), a loja escolhe as **formas de pagamento** e os **países com envio**.

**Demonstração:** com `NEXT_PUBLIC_PAGO_DEMO=1`, o Mercado Pago mostra um pagamento simulado ("no se cobra nada").
No site de verdade, deixe vazio. O pagamento real com Mercado Pago (Checkout Pro) precisa da conta da loja.
