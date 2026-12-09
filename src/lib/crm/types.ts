import type { CrmStageKey, FichaMoveKey } from "@/lib/crm/cadence";
import type { CallOutcome } from "@/lib/types";

export const CRM_ACTIVITY_KINDS = [
  "ligar",
  "whatsapp",
  "email",
  "reuniao",
  "followup",
  "proposta",
  "nota",
] as const;

export type CrmActivityKind = (typeof CRM_ACTIVITY_KINDS)[number];

export const CRM_EVENT_KINDS = [...CRM_ACTIVITY_KINDS, "outcome"] as const;

export type CrmPerson = {
  name: string;
  phone: string;
  email: string;
};

export type CrmEventKind = (typeof CRM_EVENT_KINDS)[number];

export const CRM_OUTCOMES = ["open", "won", "lost"] as const;

export type CrmOutcome = (typeof CRM_OUTCOMES)[number];

export const CRM_ACTIVITY_STATUSES = ["open", "done"] as const;

export type CrmActivityStatus = (typeof CRM_ACTIVITY_STATUSES)[number];

export type ActivitySignal = "none" | "scheduled" | "today" | "overdue";

export type CrmPipeline = {
  id: string;
  user_id: string;
  nome: string;
  position: number;
  created_at: string;
};

export type CrmPipelineSummary = CrmPipeline & {
  deal_count: number;
};

export type CrmStage = {
  id: string;
  pipeline_id: string;
  nome: string;
  position: number;
  /** Stable role; null on custom faixas added by the piloto. */
  canonical_key: CrmStageKey | null;
  created_at: string;
};

export const CRM_DEAL_SOURCES = [
  "qualify_bridge",
  "catchup_bridge",
  "crm_add",
  "import",
  "inbound",
] as const;

export type CrmDealSource = (typeof CRM_DEAL_SOURCES)[number];

export const CRM_LEAD_KINDS = ["company", "person"] as const;
export type CrmLeadKind = (typeof CRM_LEAD_KINDS)[number];

export const CRM_FORM_CHANNELS = ["ads", "site", "meta", "webhook"] as const;
export type CrmFormChannel = (typeof CRM_FORM_CHANNELS)[number];

export const AUTOMATION_LIMIT = 10;

export type CrmFormQuestion = {
  id: string;
  label: string;
};

export type CrmFormFields = {
  company?: boolean;
  cnpj?: boolean;
  questions?: CrmFormQuestion[];
};

export type CrmMetaConnection = {
  id: string;
  user_id: string;
  page_id: string;
  page_name: string;
  status: "pending" | "active" | "error" | "revoked";
  created_at: string;
  updated_at: string;
};

export type CrmMetaConnectionRecord = CrmMetaConnection & {
  credentials_ciphertext: string;
  credentials_nonce: string;
};

export function normalizeFormChannel(raw: string | null | undefined): CrmFormChannel {
  if (raw === "meta" || raw === "webhook" || raw === "ads" || raw === "site") {
    return raw;
  }
  return "site";
}

export type AutomacoesCategory = "captar" | "avancado" | "meta";

export function channelForCategory(
  category: AutomacoesCategory,
): CrmFormChannel {
  if (category === "captar") return "site";
  if (category === "avancado") return "webhook";
  return "meta";
}

export function matchesAutomacoesCategory(
  channel: CrmFormChannel,
  category: AutomacoesCategory,
): boolean {
  if (category === "captar") return channel === "site";
  if (category === "avancado") return channel === "webhook" || channel === "ads";
  return channel === "meta";
}

export function formChannelLabel(channel: CrmFormChannel): string {
  if (channel === "meta") return "anúncio Meta";
  if (channel === "webhook" || channel === "ads") return "webhook";
  return "link no site";
}

export type CrmDealMeta = {
  searchId?: string;
  ufs?: string[];
  municipioIds?: number[];
  source?: CrmDealSource;
  lead_kind?: CrmLeadKind;
  form_answers?: Record<string, string>;
  form_channel?: CrmFormChannel;
};

export type CrmInboundEndpoint = {
  id: string;
  user_id: string;
  pipeline_id: string;
  stage_id: string | null;
  nome: string;
  lead_kind: CrmLeadKind;
  channel: CrmFormChannel;
  token_hash: string;
  public_token_hash: string | null;
  form_fields: CrmFormFields;
  meta_connection_id: string | null;
  meta_form_id: string | null;
  created_at: string;
  updated_at: string;
};

export type CrmInboundEndpointCreateInput = {
  nome: string;
  pipelineId: string;
  stage_id?: string | null;
  lead_kind: CrmLeadKind;
  channel: CrmFormChannel;
  token_hash: string;
  public_token_hash?: string | null;
  form_fields?: CrmFormFields;
  meta_connection_id?: string | null;
  meta_form_id?: string | null;
};

export type CrmInboundEndpointPatchInput = {
  nome?: string;
  pipelineId?: string;
  stage_id?: string | null;
  lead_kind?: CrmLeadKind;
  channel?: CrmFormChannel;
  token_hash?: string;
  public_token_hash?: string | null;
  form_fields?: CrmFormFields;
  meta_connection_id?: string | null;
  meta_form_id?: string | null;
};

export const CRM_INBOUND_EVENT_STATUSES = [
  "created",
  "skipped",
  "error",
] as const;
export type CrmInboundEventStatus = (typeof CRM_INBOUND_EVENT_STATUSES)[number];

export type CrmInboundEventSnapshot = {
  company: string;
  name: string;
  phone: string;
  email: string;
  cnpj: string;
};

export type CrmInboundEvent = {
  id: string;
  endpoint_id: string;
  user_id: string;
  status: CrmInboundEventStatus;
  http_status: number;
  message: string;
  deal_id: string | null;
  snapshot: CrmInboundEventSnapshot;
  payload: Record<string, string> | null;
  external_id: string | null;
  created_at: string;
};

export type CrmInboundEventCreateInput = {
  endpointId: string;
  status: CrmInboundEventStatus;
  httpStatus: number;
  message: string;
  dealId?: string | null;
  snapshot: CrmInboundEventSnapshot;
  payload?: Record<string, string> | null;
  externalId?: string | null;
};

export const CRM_IMPORT_ISSUE_STATUSES = ["error", "skipped", "ignored"] as const;
export type CrmImportRunIssueStatus = (typeof CRM_IMPORT_ISSUE_STATUSES)[number];

export type CrmImportRunIssue = {
  row: number;
  status: CrmImportRunIssueStatus;
  message: string;
  company: string;
  name: string;
  phone: string;
  email: string;
  cnpj: string;
};

export type CrmImportRun = {
  id: string;
  user_id: string;
  pipeline_id: string | null;
  pipeline_nome: string;
  file_name: string | null;
  created: number;
  skipped: number;
  error_count: number;
  matched_cnpjs: number;
  list_id: string | null;
  qualified: number;
  issues: CrmImportRunIssue[];
  created_at: string;
};

export type CrmImportRunCreateInput = {
  pipelineId: string | null;
  pipelineNome: string;
  fileName?: string | null;
  created: number;
  skipped: number;
  errorCount: number;
  matchedCnpjs: number;
  listId?: string | null;
  qualified: number;
  issues: CrmImportRunIssue[];
};

export type CrmDeal = {
  id: string;
  pipeline_id: string;
  stage_id: string;
  company_name: string;
  contact_name: string;
  secretaries: CrmPerson[];
  people: CrmPerson[];
  phones: string[];
  notes: string;
  /** Digits-only CNPJ when linked from search or a list; null for manual deals. */
  cnpj: string | null;
  meta: CrmDealMeta;
  outcome: CrmOutcome;
  /** Null until the piloto fills the deal value. */
  amount_cents: number | null;
  position: number;
  created_at: string;
  updated_at: string;
};

export const CRM_NOTE_IMAGE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type CrmNoteImageMime = (typeof CRM_NOTE_IMAGE_MIMES)[number];

export type CrmEventImage = {
  path: string;
  mime: CrmNoteImageMime;
};

export type CrmEventMeta = {
  phone?: string;
  outcome?: CrmOutcome;
  record_url?: string;
  /** API4COM call id, so the hangup recording lands on this row. */
  call_id?: string;
  /** UUID sent as metadata.call_ref. The recorded call uses another id. */
  call_ref?: string;
  /** Last time we asked API4COM for this row's file. */
  recording_checked_at?: string;
  /** Discagem or decisor. Absent on rows written before the history mark. */
  call_outcome?: CallOutcome;
  /** call_events.id, so the history mark updates this same attempt. */
  call_event_id?: string;
  images?: CrmEventImage[];
};

export type CrmEvent = {
  id: string;
  deal_id: string;
  kind: CrmEventKind;
  body: string;
  meta: CrmEventMeta;
  created_at: string;
  updated_at: string;
};

export type CrmNextAction = {
  kind: CrmActivityKind;
  dueAt: string;
};

export type CrmEventCreateInput = {
  kind: CrmEventKind;
  body?: string;
  meta?: CrmEventMeta;
  next?: CrmNextAction | null;
};

export type CrmActivityMeta = {
  images?: CrmEventImage[];
  /** Google Calendar event id. Absent until the activity is mirrored. */
  google_event_id?: string;
};

export type CrmActivityBriefing = {
  body?: string;
  images?: CrmEventImage[];
};

export type CrmActivity = {
  id: string;
  deal_id: string;
  kind: CrmActivityKind;
  due_at: string;
  status: CrmActivityStatus;
  body: string;
  meta: CrmActivityMeta;
  created_at: string;
};

export type CrmDealCard = CrmDeal & {
  next_activity: CrmActivity | null;
  open_activities: CrmActivity[];
};

export type CrmDealSearchHit = {
  dealId: string;
  pipelineId: string;
  pipelineNome: string;
  stageNome: string;
  company_name: string;
  contact_name: string;
  outcome: CrmOutcome;
};

export type CrmBoard = {
  pipeline: CrmPipeline;
  stages: CrmStage[];
  deals: CrmDealCard[];
};

export type CrmDealCreateInput = {
  pipelineId: string;
  stage_id?: string;
  company_name: string;
  contact_name?: string;
  secretaries?: Array<string | CrmPerson>;
  people?: CrmPerson[];
  phones?: string[];
  notes?: string;
  cnpj?: string | null;
  meta?: CrmDealMeta;
};

export type CrmDealPatch = {
  company_name?: string;
  contact_name?: string;
  secretaries?: Array<string | CrmPerson>;
  people?: CrmPerson[];
  phones?: string[];
  notes?: string;
  outcome?: CrmOutcome;
  amount_cents?: number | null;
  cnpj?: string | null;
  meta?: CrmDealMeta;
};

export type LeadCrmFirstMileStage = {
  key: FichaMoveKey;
  id: string;
  nome: string;
};

export type LeadCrmState = {
  dealId: string;
  pipelineId: string;
  pipelineNome: string;
  stageKey: CrmStageKey | null;
  stageNome: string;
  notes: string;
  firstMile: LeadCrmFirstMileStage[];
  pastFirstMile: boolean;
};
