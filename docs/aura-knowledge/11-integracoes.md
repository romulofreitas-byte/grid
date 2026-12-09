# Integrações

O hub está em `/integracoes`. Três blocos: Captação, Automações, Telefonia.

Automações no GRID = **lead entra no CRM**. Não é “se o estágio mudar, então envia e-mail”.

Até **10** origens no total (formulário + avançado + Meta).

Precisa de **Piloto Pro** (ou Escuderia, quando existir venda) para formulário, Meta e webhook. Importar planilha já entra no **Piloto**.

## Captação — live

**Meta Lead Ads** (`/integracoes/meta`)

1. Autorize o Facebook.
2. Marque as Páginas.
3. Defina o destino: Página + Formulário Instantâneo.
4. O lead cai no quadro.

**Formulário no site** (`/automacoes`)

- Crie o formulário de captação (empresa ou pessoa).
- Copie o link (`/f/...`) ou o embed.
- O envio vira negócio no CRM.

**Planilha** (`/importacoes`) — ver o tópico de CRM. Plano Piloto.

## Automações avançadas — live no Pro

Zapier, Make, n8n ou outro webhook: `/automacoes/avancado`.

- POST no endereço da origem
- Header Authorization com o token (Bearer)
- JSON no body
- O lead entra no quadro; duplicata aparece como “já no quadro”

## Telefonia — live

**VoIP** (o GRID disca ao clicar em Ligar, no Painel, lista e ficha):

- API4COM
- Zenvia
- Twilio
- Telnyx

O piloto cola token e ramal em Integrações → Telefonia → VoIP.

**O preço do plano não inclui discador nem conta VoIP.** A conta é do piloto: 3C Plus, API4COM, Zenvia, Twilio ou Telnyx.

**Sem conexão VoIP:** o botão Ligar abre o telefone do aparelho. Isso não é falha.

**Discador live:** 3C Plus — manda lista e discagem manual / tabulação. Precisa de domínio, token do gestor, campanha e token do agente.

**Discador em breve:** Mega Dialer, Olos, CallFlex, CloudTalk, Aircall.

**VoIP em breve:** Asterisk, 3CX, Issabel.

Ligar é grátis. Enviar a lista ranqueada para fora (`push`) custa 50 créditos por CNPJ qualificado, como o export.

## CRM externo — em breve

Agendor, Pipedrive, HubSpot, RD Station, Kommo, Ploomes, Salesforce, Zoho, NectarCRM, Moskit.

Hoje o quadro é o CRM nativo do GRID. Não diga que a sincronização já existe.

## WhatsApp

- Ação **WhatsApp** no CRM / Box: agenda e abre o WhatsApp do piloto.
- Qualificação pode achar WhatsApp público no site da empresa.
- **Não** há WhatsApp Business API no GRID.

## O que o GRID não faz nas integrações

- Não implementa WhatsApp Business API.
- Não é Zapier de workflow interno (mudou estágio → disparou sequência).
- Não trata discador “em breve” como se já discasse.
- Não liga VoIP sem o piloto colar o token da conta dele.
