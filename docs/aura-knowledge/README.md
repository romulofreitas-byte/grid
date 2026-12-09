# Knowledge do GRID para o Aura

Fonte autorizada do que o GRID oferece **hoje**, escrita para o piloto — não para engenharia.

Dois consumidores:

| Destino | Arquivo | Uso |
|---|---|---|
| Aura CRM conversacional | esta pasta + `GRID-conhecimento-aura.txt` | Base de Conhecimento do agente de WhatsApp |
| FAQ do app (`/duvidas`) | `src/lib/faq.ts` | Recorte curto das mesmas respostas |
| Cloud Code | `docs/status-cloud.md` | Handoff de código; aponta para cá quando o produto muda |

Não misture este pack com `docs/status-cloud.md`. Lá é estado do repositório. Aqui é o que o Aura pode afirmar ao usuário.

## Como autorizar no Aura

1. No painel do Aura (Code Centauri), abra a Base de Conhecimento do agente de suporte do GRID.
2. Prefira **um documento por arquivo** desta pasta (melhor para busca semântica):
   - `00-agente.md` até `13-intents.md`
   - Formatos aceitos no Aura: TXT, PDF, DOCX. Se o painel não aceitar `.md`, copie o conteúdo para `.txt` com o mesmo nome.
3. Alternativa: suba só `GRID-conhecimento-aura.txt` (tudo concatenado).
4. Marque esses documentos no agente do WhatsApp do GRID (`aura.codecentauri.com`).
5. Depois de cada merge que mudar plano, crédito, tela, integração ou copy: **reenvie** os arquivos (ou recrawlee, se usarem fonte Website).

Não há API no GRID para empurrar docs ao Aura. O upload continua no painel.

## Como o Cloud Code atualiza

Se mudou plano, crédito, tela, integração ou copy:

1. Atualize o arquivo correspondente nesta pasta.
2. Regenere `GRID-conhecimento-aura.txt` com `node docs/aura-knowledge/compile.mjs`.
3. Atualize `src/lib/faq.ts` e os testes se a pergunta pública mudou.
4. Não trate “em breve” como se já estivesse no ar.

Prompt curto para a sessão Cloud:

> Se mudou plano, crédito, tela, integração ou copy, atualize `docs/aura-knowledge/` e `src/lib/faq.ts`. Não invente feature “em breve” como se fosse live. Não copie `status-cloud.md` para o Aura.

## O que não entra neste pack

- Secrets, env, migrations, ops console, admin de nichos
- Instruções de deploy
- Promessas de roadmap como se já existissem
