# Intents — perguntas reais do piloto

Resposta canônica + caminho no app. Se a pergunta for outra, use o tópico certo e não invente.

## Começar

**O que é o Painel, a Nova lista e os resultados?**
O Painel é a home do dia. Ligar agora abre o Box. Nova lista escolhe nicho e região. Os resultados saem na ordem de quem ligar. Marque e Qualifique.
→ `/painel` · `/largada?nova=1` · `/tour`

**Como entro no GRID?**
E-mail e senha, ou Google. Confirme o e-mail. Link antigo: Esqueci a senha. Sem cartão no Treino livre.
→ `/entrar`

**O que o GRID pede no começo?**
Nome na ligação, mercado, cargo. Foto opcional. Depois cai na Nova lista. Documento fica na Conta.
→ `/setup`

**Como vejo o tour de novo?**
Uma vez no primeiro acesso. Depois: Conta → Ajuda.
→ `/conta/ajuda`

**Já assino o Mundo Pódium — preciso pagar?**
Cupom PILOTO: 30 dias de Piloto, mesmo e-mail, assinante ativo. Recarga não estende.
→ `/pagar?sku=membro_plataforma`

**Acabaram os 30 dias. E agora?**
CRM e qualificação extra fecham. Recarga não reabre. Assine o Piloto.
→ `/planos`

## Lista e contato

**Por que MEI fica de fora?**
Busca padrão exclui MEI. Faturamento ainda não filtra; em geral há menos espaço para investir.
→ `/largada?nova=1`

**O que é o score?**
Ordem de quem ligar primeiro. Quanto maior, mais cedo.

**Qual a diferença entre Minhas listas e Não salvas?**
Salvas: para ligar de novo. Não salvas: até 3 rascunhos; outra lista nova tira a mais antiga. Tirar da tela não exclui a salva.
→ `/listas`

**Posso achar uma empresa sem montar lista?**
Sim. Empresas: nome, fantasia ou CNPJ. Se não está no CRM, coloca no quadro do nicho.
→ `/empresas`

**Como exporto?**
Só qualificados. 50 créditos por CNPJ na primeira vez. XLSX, CSV ou PDF. Revenda da base é proibida. No CRM nativo já está incluído.
→ `/listas`

## Qualificar e briefing

**O que é qualificar?**
Site, redes e Google × Receita. 1 crédito. 25 no Treino livre. Muda a abordagem. Outra conta não herda. Lista salva + Piloto: entra no CRM em lote.
→ `/listas`

**Qual a diferença entre briefing e qualificação?**
Briefing: dor do ramo, pico, horário — para ter em mente. Qualificação: o que a empresa tem ou falta online. Não é roteiro.

**O GRID usa Google Maps?**
Não para montar a lista. Fonte: Receita. Na qualificação lê o card público por nome e cidade. Sem Places API. Sem gravar avaliação nem coordenada.

**Quando gasta crédito?**
Ver lista: grátis. Qualificar: 1. Atualizar qualificação: 1. Exportar ou enviar lista: 50 por CNPJ qualificado, primeira vez. Ligar: grátis.
→ `/planos`

## Telefone

**O que significam os selos?**
Confirmado = confere com o site. Do site = veio do site e é mais novo que a Receita. Contabilidade = escritório compartilhado. Grupo = mesmo sócio. Não verificado = ainda não checamos.

**Por que o telefone de contador não serve?**
É o escritório, não quem decide.

## Ligar e Box

**Por que o Box está vazio se eu tenho CRM?**
O Box só executa Ligar e WhatsApp agendados. Follow-up genérico não entra. Agende a ação no CRM.
→ `/box` · `/crm`

**Ligar gasta crédito?**
Não. Conta na meta do dia.

**O plano inclui discador ou VoIP?**
Não. A conta é do piloto: 3C Plus, API4COM, Zenvia, Twilio ou Telnyx. Sem conexão, Ligar abre o telefone do aparelho.
→ `/integracoes/telefonia` · `/planos`

**Onde ligo o VoIP?**
Integrações → Telefonia. A conta não entra no preço do plano. Live: API4COM, Zenvia, Twilio, Telnyx. Sem token, Ligar abre o telefone do aparelho.
→ `/integracoes/telefonia`

**O GRID manda WhatsApp sozinho?**
Não. Agenda a ação e abre o WhatsApp do piloto. Não há API de WhatsApp Business.

## CRM e meta

**Como o CRM entra no GRID?**
A partir do Piloto. Salve a lista, qualifique, o lote cai em Entrada de Lista. Na ficha você vai até Reunião Agendada; R1 e proposta só no quadro.
→ `/crm`

**O que acontece quando marco ganho?**
Sai da fila. Se informou valor, entra no faturado do Painel. É o novo cliente.
→ `/crm`

**Como importo planilha?**
Piloto. CSV/Excel em Importações. Casa as colunas. Duplicata = já no quadro.
→ `/importacoes`

**Como a meta do dia é calculada?**
Calculadora Método Pódium: faturamento → contratos → funil → contatos × 3 discagens → 3 dias de prospecção na semana. Salve e use no Box.
→ `/calculadora` · `/metas`

**O que é R1 e R2?**
R1 = diagnóstico realizado. R2 = proposta realizada. Agendar ou no-show não conta.

## Planos

**Recarga substitui o plano?**
Não. Não expira. Não reabre CRM. Não passa dos 25 do Treino livre.
→ `/planos`

**O crédito que eu não usei passa de mês?**
Crédito do plano zera. Recarga fica.

**O que é o Piloto Pro?**
4.000 créditos. Formulário no site, Meta, webhook. Munição de mercado. No Piloto você já importa e liga pelo CRM.
→ `/pagar?sku=piloto_pro`

**Quero Escuderia / time na mesma conta.**
Seats extras em desenvolvimento. Escuderia não está à venda agora. Caminho: Piloto ou Pro. Lista de espera em Conta → Equipe.
→ `/conta/equipe`

## Integrações

**Como cai lead do Instagram / Meta?**
Piloto Pro. Conectar conta → Páginas → destino do Formulário Instantâneo.
→ `/integracoes/meta`

**Como coloco um form no site?**
Piloto Pro. Captar leads: link ou embed.
→ `/automacoes`

**Tem HubSpot / Pipedrive?**
Em breve. Hoje use o CRM nativo. Webhook avançado no Pro se um desenvolvedor empurrar o lead.

## Privacidade

**O GRID mostra CPF?**
Nunca.

**De onde vêm os dados?**
Receita Federal (CNPJ aberto). Site da empresa só confirma o que é público.
→ `/privacidade`

**Como uma empresa sai da base?**
`/opt-out`. Até 15 dias. Blocklist permanente.

**O que é o GridBot?**
Crawler. Páginas públicas. robots.txt. GridBot/1.0. Não é o chatbot.
→ `/bot`

## Escalada

**Cobrança, nota, conta travada, apagar dados, bug com débito**
Não resolva no automático. Passe para humano. WhatsApp 24h no mesmo Aura, com o pedido claro.
