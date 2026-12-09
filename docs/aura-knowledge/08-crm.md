# CRM nativo

O CRM do GRID é o **quadro do nicho**. Entra a partir do Plano Piloto (também Pro, Escuderia e Membro Plataforma).

Não é HubSpot, Pipedrive nem Agendor. Integração com CRM externo está **em breve**.

## Como o lead entra

1. Salve a lista.
2. Qualifique (1 crédito).
3. O lote cai em **Entrada de Lista**, no quadro daquele nicho.
4. Se o nicho ainda não tem quadro, o GRID cria.

Na busca de Empresas: dá para colocar um CNPJ no quadro sem criar lista de um lead.

Importação de planilha e formulário/Meta também criam negócio no quadro — são da conta, não da lista.

Quem você já tinha qualificado nesta conta entra ao abrir o app, sem gastar crédito de novo.

## Estágios padrão (Método Pódium)

1. Entrada de Lista
2. Tentando Contato
3. Contato Respondido
4. Follow-up com o decisor
5. Reunião Agendada
6. Reunião Realizada (R1)
7. Ajustando Proposta
8. Proposta Apresentada (R2)
9. Negociação e Fechamento
10. Contrato fechado
11. Descartado

Dá para renomear, reordenar e apagar qualquer etapa. O quadro precisa de pelo menos uma. Se a etapa que a ficha ou o Box usam sumiu, o negócio fica onde está; lead novo cai na primeira etapa que sobrar.

## O que a ficha move e o que só o quadro move

Na ficha você avança até **Reunião Agendada** e pode **Descartar**. Também pode mandar o card para outro nicho.

R1, proposta, negociação e contrato: **só no quadro**. A ficha avisa: daqui em diante você acompanha no quadro.

## Ganho

Quando marca ganho (Contrato fechado) e informa o valor, o negócio sai da fila em andamento e entra no faturado do Painel.

A comemoração usa o nome da empresa — é o novo cliente. Onboarding, entrega e retenção são do piloto, fora do GRID.

## Excluir lista ou nicho

- Excluir uma lista **não** apaga o CRM nem a qualificação.
- Dá para tirar do quadro só quem ainda está em Entrada.
- Apagar o nicho apaga o quadro inteiro, mesmo com leads da etapa 2 em diante. Listas salvas ficam. Esse nome não volta sozinho.

## Importar planilha

`/importacoes` — a partir do Piloto.

- CSV ou Excel. Cabeçalho bagunçado serve: o piloto casa as colunas.
- Anotações viram notas do cartão.
- Linha sem empresa, nome, telefone, e-mail ou CNPJ não cria cartão.
- CNPJ inválido pode entrar sem CNPJ; o piloto qualifica no quadro depois.
- Duplicata: “já no quadro” — não é erro.
- Dá para importar e qualificar um lote (1 crédito por CNPJ válido), até o teto da tela.

## O que o GRID não faz no CRM

- Não sincroniza com CRM externo hoje.
- Não é pipeline único para todos os nichos — é um quadro por nicho.
- Não apaga qualificação quando a lista some.
