# Painel e Box (Ligar)

## Painel — o dia começa aqui

O Painel (`/painel`) é a home do dia:

- Meta de ligações (faltam N / batidas)
- Follow-ups atrasados
- Fichas sem próxima ação
- Ganhos recentes e faturado (se o piloto informou o valor)
- Ritmo das listas

**Ligar agora** abre o Box. **Nova lista** abre a Largada.

Se não há negócio no CRM: gere uma lista, salve, qualifique e avance as fichas.

## Box — a fila de execução

O Box (`/box`) executa só o que está agendado no CRM como **Ligar** ou **WhatsApp**.

Ordem de urgência:

1. Atrasados
2. Hoje
3. Amanhã
4. Esta semana
5. Depois

Abas vazias dizem “nada nesta fila” — não é bug.

No card do Box o piloto liga, manda WhatsApp, anota, conclui, reagenda, registra reunião ou ganho/perda.

## Por que o follow-up não aparece no Box

Follow-up genérico no CRM **não** entra no Box.

Há negócios no quadro, mas a fila fica vazia se ninguém agendou Ligar ou WhatsApp.

Caminho: abra o CRM (ou a ficha), defina a próxima ação **Ligar** ou **WhatsApp** com data. Aí cai na fila.

## Meta do dia

As ligações do dia saem da **meta ativa** em `/metas`. Sem meta, o Box ainda executa a fila, mas o número-alvo fica sem a conta regressiva do funil.

Ligar e WhatsApp registrados no CRM hoje entram no ritmo do dia. Sequência (streak) conta dias seguidos fazendo ligações.

## Plano trancado

Sem Piloto, o Box avisa que a fila vem do CRM e pede o plano. Recarga não abre o Box.

## O que o GRID não faz no Box

- Não transforma a lista fria inteira em fila automática.
- Não dispara WhatsApp pelo WhatsApp Business. Abre o WhatsApp do piloto.
- Não mistura “follow-up” com “ligar”. São ações diferentes.
