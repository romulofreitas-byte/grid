# Conta, equipe e privacidade

## Conta

`/conta` — resumo: perfil, plano, créditos.

- **Perfil** — nome, empresa, mercado, promessa, foto, documento de cobrança (CPF ou CNPJ válido). O documento é da conta, não aparece na lista de leads.
- **Acesso** — troca de senha. O e-mail de entrada não muda por aqui. Para trocar e-mail, fale com o atendimento.
- **Plano** — plano atual, extrato, upgrade.
- **Conexões** — contas VoIP / discador desta conta.
- **Ajuda** — FAQ, tour de novo, WhatsApp do Aura (24 horas).
- **Equipe** — waitlist. “Quero equipe no GRID”. Seats extras em desenvolvimento. Uma conta = um piloto.

O mural da semana (quem ligou, qualificou e fechou) vive em Operações, para gestores Mundo Pódium — não é tela do piloto.

## Privacidade e dados

Fonte cadastral: **Dados Abertos do CNPJ da Receita Federal**. Prospecção B2B.

A busca no site da empresa só confirma telefone, WhatsApp, redes e o que está público.

**CPF nunca.** Não entra no banco, na tela, no export nem no payload de integração. Sócio aparece pelo nome no quadro da Receita.

## Empresa quer sair da base

Formulário de oposição: `/opt-out`.

- Processamos em até 15 dias
- Blocklist permanente
- Esse CNPJ não entra na fila de qualificação

## GridBot

O crawler do GRID. Visita páginas públicas (home e contato), respeita robots.txt e se identifica como **GridBot/1.0**. Não entra em área logada.

Política: `/bot`. Aviso de privacidade: `/privacidade`. Termos: `/termos`.

## Export e uso da base

Export é para uso operacional do assinante. Revenda da base bruta é proibida.

## O que o GRID não faz

- Não vende CPF.
- Não oferece time compartilhado na mesma conta hoje.
- Não troca e-mail pelo app.
- GridBot não é chatbot. O chatbot de suporte é o Aura, neste WhatsApp.
