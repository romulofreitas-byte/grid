# GRID — Reestruturar UI/UX de Integrações/Automações

**Data:** 08/09/2026
**Origem:** confusão real reportada pelo founder ao revisar a tela em produção (prints anexos da sessão de 08/09). Não é motor novo, não é feature nova — é reorganização visual de capacidade que já existe.

**Escopo: UI/UX apenas. Não criar novo mecanismo de automação, não tocar no modelo de créditos, não tocar em Largada/Grid/Ficha, não implementar WhatsApp nem Google (fora de escopo por decisão do founder nesta rodada).**

---

## Diagnóstico (o que está confuso hoje)

A tela de Automações lista os itens ("Landing teste", "teste site", "Teste Rômulo", "Teste", "Campanha") como cards visualmente idênticos. Ao investigar, existem só **dois mecanismos reais** por trás:

1. **Link/formulário hospedado pelo Grid** — o Piloto copia um link ou embed e cola no próprio site. Não exige token, header ou JSON. Hoje aparece duplicado como "Landing teste" (`empresa · link no site`) e "teste site" (`pessoa · link no site`) — são o mesmo mecanismo, variando só o tipo de lead capturado (empresa vs. pessoa).
2. **Webhook genérico** — POST + Bearer token + JSON no body (ex.: "Teste Rômulo"). Uso real: só quem já tem Make, Zapier, ou desenvolvedor próprio integrando. É "avançado" por natureza, não por acidente.

Esses dois tipos são apresentados sem diferenciação visual na lista — só abrindo cada item é que se descobre qual é qual. O passo a passo numerado (Copie o link → Cole no site → aparece em Últimos envios) aparece sempre, mesmo para quem nunca vai implementar nada, competindo com a ação real.

A aba **Integrações → Meta API** (Cadeia → Página → Formulário Instantâneo → Quadro, terminando em "O lead cai no CRM sozinho") já está bem resolvida como fluxo nativo de conexão — não mexer nela, só garantir separação clara das outras duas categorias.

---

## O que fazer

### 1. Fundir "Landing teste" e "teste site" em um único fluxo

Um só ponto de criação: "Criar formulário de captação". Primeira pergunta ao criar: tipo de lead — **Empresa** ou **Pessoa**. Elimina a duplicação de mecanismo idêntico aparecendo como dois itens distintos na lista.

### 2. Separar visualmente em três categorias na navegação de Integrações

- **Conectar conta** — Meta API (já existe, não mexer na lógica, só garantir que apareça como categoria própria e clara).
- **Captar leads** — o fluxo unificado de link/embed do item 1. Ícone de link/formulário. Sem menção a token, header ou JSON em nenhum momento desta categoria.
- **Avançado** — o webhook Bearer+JSON. Ícone de engrenagem/API. Texto de contexto explícito: "Para quem já usa Make, Zapier ou tem um desenvolvedor". Não remover da navegação, só deixar claro que é para outro perfil de usuário.

### 3. Badge visual na lista lateral de cada categoria

Cada item na lista (dentro de "Captar leads" ou "Avançado") ganha um ícone pequeno indicando o tipo (🔗 link vs. ⚙️ webhook), visível sem precisar clicar — hoje essa diferença só existe no texto pequeno secundário do card.

### 4. Inverter a hierarquia de ação vs. explicação

Hoje o passo a passo numerado aparece sempre, no mesmo peso visual que a ação. Trocar para: botão de ação em destaque no topo (ex.: "Copiar link", "Copiar embed") e o passo a passo numerado escondido atrás de um accordion "Como funciona" — só abre se o Piloto quiser.

---

## Não fazer

- Não criar motor de automação condicional (gatilho → ação genérica). Automações continua sendo, estruturalmente, "entrada de lead → deal no CRM".
- Não implementar WhatsApp Business API nem Google Ads/Forms nesta rodada — fora de escopo por decisão do founder.
- Não alterar a lógica ou o wizard de Meta API (Cadeia/Página/Formulário/Quadro) — só a categorização visual ao redor dela.
- Não reabrir Largada/Grid/Ficha/créditos/VoIP.
- Não usar shadcn, Prisma, Clerk, ou mudar a paleta navy/amarelo vigente.

## Critério de pronto

Um Piloto sem conhecimento técnico consegue, a partir da tela de Integrações: (1) identificar em menos de 3 segundos se um item exige código/token ou não, (2) criar um formulário de captação (empresa ou pessoa) e copiar o link sem ver JSON ou header em nenhum momento, e (3) o webhook avançado continua funcional e acessível, mas claramente rotulado como público técnico.
