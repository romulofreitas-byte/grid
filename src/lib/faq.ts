import { integracoesHref, largadaNovaHref } from "@/lib/back";
import { EXPORT_CREDIT_COST } from "@/lib/billing/catalog";
import { COPY } from "@/lib/copy";

export const FAQ_CATEGORIES = [
  "Começar",
  "Lista e contato",
  "Ligar e Box",
  "CRM e meta",
  "Créditos",
  "Export e integrações",
  "Privacidade",
] as const;

export type FaqCategory = (typeof FAQ_CATEGORIES)[number];

export type FaqLink = {
  href: string;
  label: string;
};

export type FaqItem = {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  links?: FaqLink[];
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "box-largada-grid",
    category: "Começar",
    question: "O que é o Painel, a Nova lista e os resultados?",
    answer:
      "O Painel é a home do dia: meta, pipeline e o que fazer agora. Ligar agora abre o Box, a lista de ligar e WhatsApp na ordem de urgência. Nova lista é onde você escolhe nicho e região. Os resultados saem na ordem de quem ligar primeiro. Na lista, marque as empresas e clique em Qualificar.",
    links: [
      { href: "/painel", label: "Abrir o Painel" },
      { href: largadaNovaHref, label: "Nova lista" },
      { href: "/tour", label: "Ver o tour" },
    ],
  },
  {
    id: "rever-tour",
    category: "Começar",
    question: "Como vejo o tour de novo?",
    answer:
      "Ele aparece uma vez no primeiro acesso. Se quiser repetir, está em Conta → Ajuda.",
    links: [{ href: "/conta/ajuda", label: "Abrir ajuda" }],
  },
  {
    id: "acesso",
    category: "Começar",
    question: "Como entro no GRID?",
    answer:
      "Crie a conta com e-mail e senha. Confirme o e-mail para acessar o GRID. Se já tem conta, entre. Se entrou pelo link antigo, use Esqueci a senha.",
    links: [{ href: "/entrar", label: "Entrar" }],
  },
  {
    id: "capacete",
    category: "Começar",
    question: "O que o GRID pede no começo?",
    answer:
      "No primeiro acesso o GRID pergunta como te chama na ligação, o mercado e o cargo. No último passo você fecha a identidade do piloto — a foto é opcional. Depois você cai na nova lista e gera na hora. Empresa, cidade e o documento ficam na Conta.",
    links: [{ href: "/setup", label: "Começar" }],
  },
  {
    id: "minuto-de-ouro",
    category: "Começar",
    question: "Qual a diferença entre o briefing e a qualificação?",
    answer:
      "O briefing da ligação, na ficha, traz a dor do ramo, os meses de pico e o melhor horário para ligar. Qualificar é outro espaço — mostra site, redes e Google, e o que falta. Isso muda a abordagem; não monta um roteiro.",
  },
  {
    id: "anatomia-da-ligacao",
    category: "Começar",
    question: "O que é o briefing da ligação?",
    answer:
      "Na ficha, um briefing do nicho: quem atender, a dor do ramo, o calendário e uma pergunta para ter na cabeça. Não é um texto para ler na ligação.",
  },
  {
    id: "mei-fora",
    category: "Lista e contato",
    question: "Por que o MEI fica de fora da busca?",
    answer:
      "MEI fica de fora da busca padrão: o faturamento ainda não entra no filtro, e em geral há menos espaço para investir. A lista vem da Receita, não do Maps.",
    links: [{ href: largadaNovaHref, label: "Nova lista" }],
  },
  {
    id: "listas-salvas",
    category: "Lista e contato",
    question: "Qual a diferença entre Minhas listas e Não salvas?",
    answer:
      "Minhas listas são as que você guardou para ligar de novo. Qualifique e agende ligar ou WhatsApp no CRM — o Box puxa essa fila. Não salvas são rascunhos: no máximo 3, você só abre de novo. Para guardar de verdade ou excluir, salve a lista. Fazer outra tira a mais antiga. Tirar da tela não exclui a lista salva.",
    links: [{ href: "/listas", label: "Abrir listas" }],
  },
  {
    id: "qualificar",
    category: "Lista e contato",
    question: "O que é qualificar?",
    answer:
      `Qualificar busca site, redes e Google e confere com o cadastro da Receita (1 crédito). No Treino livre você tem 25 por mês. Telefone e nome saem mais confiáveis, e os cards mostram o que a empresa tem — ou falta — online. Isso muda a abordagem; não é o briefing da ligação. O resultado é da sua conta: outra conta não herda. Em lista salva, a partir do Plano Piloto, cada CNPJ que você qualificar entra sozinho no CRM do nicho — a lista inteira, não só os 10 ou 20 primeiros, e sem abrir a ficha. Na busca de uma empresa, o GRID mostra se ela já está numa lista ou no CRM. Se ainda não está, você coloca no CRM do nicho — sem criar uma lista de um lead. Qualificar também está na ficha da empresa.`,
    links: [{ href: "/listas", label: "Abrir listas" }],
  },
  {
    id: "crm-nativo",
    category: "Lista e contato",
    question: "Como o CRM entra no GRID?",
    answer:
      "O CRM do GRID é o quadro do nicho. Ele entra a partir do Plano Piloto. Os leads qualificados entram no CRM só depois que você salva a lista. Na busca de uma empresa, o GRID mostra se ela já está numa lista ou no CRM. Se ainda não está, você coloca no CRM do nicho — sem criar uma lista de um lead. Qualifique e os leads entram em Entrada de Lista, no lote inteiro, sem abrir cada ficha. Se o nicho ainda não tem quadro, o GRID cria. Quem você já tinha qualificado nesta conta entra ao abrir o app, sem gastar crédito de novo. Excluir uma lista não apaga o CRM nem a qualificação; dá para tirar só quem ainda está em Entrada. Apagar o nicho apaga o quadro inteiro, inclusive quem já avançou, import e formulário. As listas salvas ficam, e esse nome não volta sozinho. Na ficha você move o card até Reunião Agendada e pode mandar para outro nicho; o restante — R1, proposta, fechamento — fica no quadro. Descartado também sai da ficha.",
    links: [
      { href: "/crm", label: "Abrir CRM" },
      { href: "/listas", label: "Abrir listas" },
    ],
  },
  {
    id: "score",
    category: "Lista e contato",
    question: "O que é o score?",
    answer: "Ordem de quem ligar primeiro. Quanto maior, mais cedo na lista.",
  },
  {
    id: "selos",
    category: "Lista e contato",
    question: "O que significam os selos de telefone?",
    answer:
      "Confirmado confere com o site. Do site veio do site oficial e é mais novo que o da Receita. Contabilidade é número de escritório compartilhado. Grupo é o mesmo telefone em empresas do mesmo sócio — não em dezenas ou centenas de CNPJs. Não verificado ainda não foi checado no site.",
  },
  {
    id: "contador",
    category: "Lista e contato",
    question: "Por que o telefone de contador não serve?",
    answer:
      "É o escritório, não quem decide. O selo Contabilidade marca quando o mesmo número aparece em várias empresas sem serem do mesmo grupo.",
  },
  {
    id: "maps",
    category: "Lista e contato",
    question: "O GRID usa Google Maps?",
    answer:
      "A fonte cadastral é a Receita Federal. Na qualificação o GRID busca o card público no Maps pelo nome e pela cidade — o endereço fiscal da Receita muitas vezes é o do escritório, não o da operação. Cruza telefone ou nome+cidade/endereço com o cadastro e lê se o card está completo (telefone, site, horário, foto, nota) e se o pin está fechado no Maps. Se achar a marca na cidade mas não cruzar com este CNPJ (rede/franquia), mostra o card como candidato — não como ficha da empresa. “Não possui” só aparece quando a busca não acha card. Não usa a API do Google Places e não grava telefone, texto de avaliação nem coordenadas.",
  },
  {
    id: "quando-credito",
    category: "Créditos",
    question: "Quando gasta crédito?",
    answer:
      `Buscar e ver a lista é grátis. Qualificar custa 1 crédito — o Treino livre inclui 25 por mês. Se a lista estiver salva e você tiver o Piloto, o lead entra sozinho no CRM. Exportar CSV/Excel ou enviar para CRM externo custa ${EXPORT_CREDIT_COST}, só de quem já foi qualificado. Atualizar a qualificação cobra de novo.`,
    links: [{ href: "/planos", label: "Ver planos" }],
  },
  {
    id: "recarga",
    category: "Créditos",
    question: "Recarga substitui o plano?",
    answer:
      "Não. Pacotes não expiram e não substituem a assinatura — nem reabrem o CRM, nem a qualificação depois dos 25 do Treino livre. Servem para o meio do mês ou para exportar, com custo por crédito pior que o plano.",
    links: [{ href: "/planos", label: "Recarregar" }],
  },
  {
    id: "plano-zera",
    category: "Créditos",
    question: "O crédito que eu não usei passa para o mês seguinte?",
    answer:
      "O crédito do plano zera na renovação. Recarga não expira e fica na conta. Sem mensalidade, o CRM fecha e a qualificação do Treino livre para nos 25 do mês — recarga só soma crédito, não reabre o acesso.",
    links: [{ href: "/planos", label: "Ver planos" }],
  },
  {
    id: "membro-plataforma",
    category: "Créditos",
    question: "Já assino o Mundo Pódium — preciso pagar o GRID?",
    answer:
      "Quem já assina a plataforma entra no Piloto por 30 dias, sem pagar de novo. Cupom PILOTO — vale só para assinantes ativos da Plataforma, com o mesmo e-mail do cadastro. Recarga só soma crédito.",
    links: [{ href: "/pagar?sku=membro_plataforma", label: "Ativar com cupom" }],
  },
  {
    id: "piloto-pro",
    category: "Créditos",
    question: "O que é o Piloto Pro e as Automações?",
    answer:
      "No Piloto Pro você capta pelo formulário no site, conecta a Página do Meta para o Formulário Instantâneo cair no quadro, ou usa origem avançada (Make, Zapier, desenvolvedor). No Piloto você importa a planilha e liga pelo CRM.",
    links: [
      { href: "/integracoes", label: "Integrações" },
      { href: "/integracoes/meta", label: "Conectar conta" },
      { href: "/automacoes", label: "Captar leads" },
      { href: "/automacoes/avancado", label: "Avançado" },
      { href: "/pagar?sku=piloto_pro", label: "Assinar o Piloto Pro" },
    ],
  },
  {
    id: "marcar-ganho",
    category: "CRM e meta",
    question: "O que acontece quando marco um lead como ganho?",
    answer:
      "O negócio sai da fila em andamento e entra no faturado do Painel, se você informar o valor. A comemoração usa o nome da empresa — é o seu novo cliente: faça o onboarding, entregue o melhor projeto, retenha e tenha lucro.",
    links: [{ href: "/crm", label: "Abrir CRM" }],
  },
  {
    id: "box-followup",
    category: "Ligar e Box",
    question: "Por que o Box está vazio se eu tenho negócios no CRM?",
    answer:
      "O Box só executa Ligar e WhatsApp que você agendou no CRM, na ordem de urgência. Follow-up genérico não entra na fila. Abra o quadro ou a ficha, defina a próxima ação Ligar ou WhatsApp com data — aí cai no Box.",
    links: [
      { href: "/box", label: "Abrir o Box" },
      { href: "/crm", label: "Abrir CRM" },
    ],
  },
  {
    id: "whatsapp-acao",
    category: "Ligar e Box",
    question: "O GRID manda WhatsApp sozinho?",
    answer:
      "Não. WhatsApp no GRID é ação agendada no CRM: o Box abre o WhatsApp do aparelho. Não há WhatsApp Business API. Qualificar pode achar um WhatsApp público no site da empresa.",
    links: [{ href: "/box", label: "Abrir o Box" }],
  },
  {
    id: "meta-calculadora",
    category: "CRM e meta",
    question: "Como a meta do dia é calculada?",
    answer:
      "Na Calculadora do Método Pódium: faturamento desejado e ticket médio viram contratos; o funil volta até o contato com o decisor; vezes 3 vira discagens; o volume do dia reparte em 3 dias de prospecção por semana. R1 e R2 só contam reunião realizada — agendar ou no-show não entra. Salve a meta e use no Box.",
    links: [
      { href: "/calculadora", label: "Abrir calculadora" },
      { href: "/metas", label: "Abrir metas" },
    ],
  },
  {
    id: "importar",
    category: "CRM e meta",
    question: "Como importo uma planilha para o CRM?",
    answer:
      "A partir do Plano Piloto, em Importações. CSV ou Excel — cabeçalho bagunçado serve: você casa as colunas. Anotações viram notas do cartão. Sem empresa, nome, telefone, e-mail ou CNPJ a linha não cria cartão. Duplicata aparece como já no quadro. CNPJ inválido pode entrar sem CNPJ; você qualifica depois.",
    links: [{ href: "/importacoes", label: "Abrir importações" }],
  },
  {
    id: "trial-acabou",
    category: "Créditos",
    question: "Acabaram os 30 dias do Piloto. E agora?",
    answer:
      "O CRM e a qualificação fecham. Recarga só soma crédito — não reabre o acesso. Assine o Piloto para voltar a ligar pelo quadro.",
    links: [{ href: "/planos", label: "Ver planos" }],
  },
  {
    id: "exportar",
    category: "Export e integrações",
    question: "Como exporto a lista?",
    answer:
      `Na lista, baixe XLSX ou CSV — só CNPJs já qualificados. Cada um custa ${EXPORT_CREDIT_COST} créditos na primeira exportação. Destina-se ao uso operacional do assinante — a revenda da base bruta é proibida. No CRM nativo isso já está incluído.`,
    links: [{ href: "/listas", label: "Abrir listas" }],
  },
  {
    id: "discador-incluso",
    category: "Ligar e Box",
    question: "O plano inclui discador ou VoIP?",
    answer: COPY.planosTelefoniaNote,
    links: [{ href: integracoesHref("voip"), label: "Abrir Telefonia" }],
  },
  {
    id: "conexoes",
    category: "Export e integrações",
    question: "Onde ligo o VoIP?",
    answer:
      "A conta não entra no preço do plano. Em Integrações → Telefonia você cola o token e o ramal. O GRID disca ao clicar em Ligar no Painel, na lista e na ficha. Hoje: API4COM, Zenvia, Twilio e Telnyx. Sem conexão, o botão Ligar abre o telefone do aparelho. Discador live: 3C Plus. Asterisk, 3CX e outros discadores ainda estão em breve.",
    links: [{ href: integracoesHref("voip"), label: "Abrir Telefonia" }],
  },
  {
    id: "crm-externo",
    category: "Export e integrações",
    question: "O GRID sincroniza com HubSpot, Pipedrive ou Agendor?",
    answer:
      "Ainda não. Esses CRMs estão no catálogo como em breve. Hoje o quadro nativo do nicho é o CRM. No Piloto Pro, origem avançada (Make, Zapier ou webhook) joga o lead no quadro do GRID — não sincroniza o funil de fora.",
    links: [
      { href: "/crm", label: "Abrir CRM" },
      { href: "/automacoes/avancado", label: "Avançado" },
    ],
  },
  {
    id: "equipe",
    category: "Começar",
    question: "Posso colocar a equipe na mesma conta?",
    answer:
      "Ainda não. Uma conta é um piloto. Seats extras estão em desenvolvimento. Deixe a foto pronta e entre na lista em Conta → Equipe. Escuderia não está à venda neste momento.",
    links: [{ href: "/conta/equipe", label: "Abrir equipe" }],
  },
  {
    id: "cpf",
    category: "Export e integrações",
    question: "O GRID mostra CPF?",
    answer:
      "Nunca. CPF não entra no banco, na tela nem no export. Sócio aparece pelo nome no quadro da Receita.",
  },
  {
    id: "fonte-dados",
    category: "Privacidade",
    question: "De onde vêm os dados?",
    answer:
      "Dados Abertos do CNPJ da Receita Federal. Prospecção B2B. A busca no site da empresa só confirma telefone, WhatsApp, redes e o que está público.",
    links: [{ href: "/privacidade", label: "Aviso de privacidade" }],
  },
  {
    id: "opt-out",
    category: "Privacidade",
    question: "Como pedir para uma empresa sair da base?",
    answer:
      "Pelo formulário de oposição. Processamos em até 15 dias, com blocklist permanente. Esse CNPJ não entra na fila de qualificação.",
    links: [{ href: "/opt-out", label: "Formulário de oposição" }],
  },
  {
    id: "gridbot",
    category: "Privacidade",
    question: "O que é o GridBot?",
    answer:
      "O crawler do GRID. Visita páginas públicas (home e contato), respeita robots.txt e se identifica como GridBot/1.0. Não entra em área logada.",
    links: [{ href: "/bot", label: "Política do GridBot" }],
  },
];

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function filterFaq(items: readonly FaqItem[], query: string): FaqItem[] {
  const needle = normalize(query.trim());
  if (!needle) return [...items];
  return items.filter((item) => {
    const hay = [item.question, item.answer, item.category]
      .map(normalize)
      .join(" ");
    return hay.includes(needle);
  });
}

export function faqGrouped(
  items: readonly FaqItem[],
): { category: FaqCategory; items: FaqItem[] }[] {
  return FAQ_CATEGORIES.flatMap((category) => {
    const grouped = items.filter((item) => item.category === category);
    return grouped.length ? [{ category, items: grouped }] : [];
  });
}
