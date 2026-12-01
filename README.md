# iLuc · Site vitrine

Site estático multipágina (HTML5 + CSS + JavaScript vanilla), sem back-end.
Toda a jornada leva à lista de espera pelo WhatsApp.

## Estrutura

```
/index.html                         Home
/camisa-social-masculina.html       Produto: Camisa Social
/camiseta-masculina-premium.html    Produto: Camiseta
/lista-de-espera.html               Formulário → WhatsApp
/contato.html
/trocas-e-devolucoes.html
/politica-de-privacidade.html
/assets/css/style.css               Design system (variáveis no topo)
/assets/js/main.js                  Header, menu, galeria, formulário
/assets/img/                        Imagens provisórias e ícones
/sitemap.xml  /robots.txt  /manifest.webmanifest  /favicon.ico
```

## 1. Placeholders (buscar e substituir em TODOS os arquivos)

| Placeholder | Onde | Formato |
|---|---|---|
| [NÚMERO_WHATSAPP] | HTMLs e `assets/js/main.js` (constante WHATSAPP) | Só dígitos com 55: `5511999999999` |
| [DOMÍNIO] | HTMLs, sitemap.xml, robots.txt | `www.iluc.com.br` (sem https://) |
| [E-MAIL] | HTMLs | `contato@...` |
| [@INSTAGRAM] | HTMLs | No texto use `@perfil`; nos links `instagram.com/perfil/` (sem @) |
| [CNPJ] | Rodapé e dados estruturados | `00.000.000/0001-00` |
| [PREÇO] | Páginas de produto | No texto: `R$ 890`. No JSON-LD (`"price"`): só o número, `890.00` |
| [QUANTIDADE DO LOTE] | Home, produtos, lista | Número real de peças do lote |
| [Nº] | Selo do lote, SKU, Home | Número do lote atual |
| [PRAZO DE ENTREGA] | FAQ, produtos, contato | `5 a 10 dias úteis` |
| [PRAZO DE TROCA] | Garantias, produtos, trocas | No texto: `30 dias`. No JSON-LD (`merchantReturnDays`): só o número, `30` |

Placeholders adicionais (informações que só a marca tem):
[TITULAÇÃO DO FIO], [GRAMATURA], [TIPO DE COLARINHO], [TIPO DE GOLA], [MATERIAL DOS BOTÕES],
[CORES DO LOTE], [CONFIRMAR MEDIDAS DA MODELAGEM DO LOTE], [HORÁRIO DE ATENDIMENTO],
[PRAZO DE REEMBOLSO], [RAZÃO SOCIAL], [ENDEREÇO], [NOME DO ENCARREGADO],
[DATA DA ÚLTIMA ATUALIZAÇÃO] e a nota de cookies na Política de Privacidade.

Dica: os placeholders que aparecem na tela têm a classe `ph` (destaque dourado).
Depois de preencher, remova o `<span class="ph">` em volta do texto.

## 2. Fotos reais

Substitua os arquivos em `/assets/img/` mantendo **os mesmos nomes**:

- Produtos e cards: WebP, 1200 × 1500 px (proporção 4:5)
- Hero: `hero-arquitetura-classica-iluc.webp` 1920 × 1080 px e a versão `-mobile` 900 × 1500 px
- Detalhe do tecido: 1200 × 900 px
- Qualidade WebP entre 75 e 82; mire em menos de 250 KB por foto
- Se mudar as dimensões, atualize `width` e `height` nas tags `<img>`
- Confirme a licença de uso comercial de fotos de banco de imagens

## 3. Checklist de SEO para publicação

- [ ] Todos os placeholders preenchidos (busque por `[` nos arquivos)
- [ ] Medidas das tabelas confirmadas com a modelagem real
- [ ] Publicar com HTTPS e compressão gzip/brotli (Netlify, Vercel ou Cloudflare Pages)
- [ ] Testar Home e produtos em https://search.google.com/test/rich-results
- [ ] Cadastrar o domínio no Google Search Console e enviar `sitemap.xml`
- [ ] Rodar https://pagespeed.web.dev no celular (meta: tudo verde)
- [ ] Compartilhar o link no WhatsApp e conferir a prévia com a imagem OG
- [ ] Testar o formulário no celular com o número real e enviar uma mensagem de teste
- [ ] Revisão por advogado de Trocas e Devoluções e Política de Privacidade
- [ ] Criar o Perfil da Empresa no Google (atende online, sem endereço público)
- [ ] Atualizar `lastmod` no sitemap sempre que mudar o conteúdo

Opcional para ganhar performance: hospedar as fontes localmente (em vez do Google Fonts)
e, se instalar Google Analytics ou pixels, atualizar a seção de cookies da Política de Privacidade.

## 4. Como mexer no visual

Cores, fontes e espaçamentos ficam nas variáveis do início de `assets/css/style.css`
(seção 01. TOKENS). Regra da marca: 70% preto e grafite, 25% branco e prata, 5% dourado.
O tom `--ouro-escuro` é só decorativo; para texto dourado use `--ouro`.
