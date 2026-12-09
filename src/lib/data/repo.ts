import type { MetaInput, MetaApplyResult, PilotMeta } from "@/lib/calculadora/meta";
import type {
  CatchUpCandidate,
  CatchUpLockResult,
  CatchUpRunResult,
} from "@/lib/catchup/types";
import type {
  IntegrationConnectionRecord,
  IntegrationEventRecord,
  IntegrationJobRecord,
  SavedLeadRef,
} from "@/lib/integrations/records";
import type { CompanySearchOpts } from "@/lib/data/company-search";
import type { NamePreview } from "@/lib/data/name-query";
import type { CrmBriefingLookup } from "@/lib/crm/briefing";
import type { CrmDealTransferResult } from "@/lib/crm/transfer";
import type {
  CrmActivityBriefing,
  CrmActivityKind,
  CrmBoard,
  CrmDealCard,
  CrmDealCreateInput,
  CrmDealPatch,
  CrmDealSearchHit,
  CrmEvent,
  CrmEventCreateInput,
  CrmInboundEndpoint,
  CrmInboundEndpointCreateInput,
  CrmInboundEndpointPatchInput,
  CrmInboundEvent,
  CrmInboundEventCreateInput,
  CrmImportRun,
  CrmImportRunCreateInput,
  CrmLeadKind,
  CrmMetaConnection,
  CrmMetaConnectionRecord,
  CrmNextAction,
  CrmOutcome,
  CrmPipeline,
  CrmPipelineSummary,
  CrmStage,
} from "@/lib/crm/types";
import type { SearchJob, SearchJobStatus } from "@/lib/search-jobs";
import type { CompanyGridPlacement } from "@/lib/empresas/context";
import type { GridRecorte, ListPerformance } from "@/lib/listas/performance";
import type {
  CallEventSource,
  CallOutcome,
  CompanyBrief,
  CompanySearchHit,
  CountMode,
  CountResult,
  EnrichmentJob,
  EnrichmentJobPayload,
  GridRow,
  LeadDossier,
  LeadEnrichment,
  LeadStatus,
  NextCallLead,
  NichePreset,
  NichePresetCnae,
  PilotStats,
  Profile,
  RefCnae,
  RefMunicipio,
  Search,
  SearchFilters,
} from "@/lib/types";

export type GridRepo = {
  getProfile(userId: string): Promise<Profile>;
  listPresets(): Promise<NichePreset[]>;
  listNiches(): Promise<NichePreset[]>;
  listSegments(nicheId?: string): Promise<NichePreset[]>;
  getPreset(id: string): Promise<NichePreset | undefined>;
  listPresetCnaes(presetId: string): Promise<NichePresetCnae[]>;
  resolveCnaesForPreset(presetId: string): Promise<string[]>;
  previewCnaes(filters: {
    segmentIds: string[];
    intentQuery: string | null;
    cnaes: string[];
    ufs: string[];
  }): Promise<Array<RefCnae & { count: number; selected: boolean }>>;
  searchCnaes(
    query: string,
    limit?: number,
  ): Promise<Array<RefCnae & { count: number }>>;
  previewNames(query: string, ufs?: string[]): Promise<NamePreview>;
  searchCompanies(
    query: string,
    opts?: CompanySearchOpts,
  ): Promise<CompanySearchHit[]>;
  listMunicipios(ufs: string[], query?: string): Promise<RefMunicipio[]>;
  listCapitals(ufs: string[]): Promise<RefMunicipio[]>;
  countByPresetInRegion(presetId: string, ufs: string[]): Promise<number>;
  countPresetsInRegion(
    presetIds: string[],
    ufs: string[],
  ): Promise<Record<string, number>>;
  count(filters: SearchFilters, mode?: CountMode): Promise<CountResult>;
  hasCachedSearchCandidates(filters: SearchFilters): Promise<boolean>;
  recordDoneSearchJob(
    userId: string,
    nome: string,
    filters: SearchFilters,
    searchId: string,
  ): Promise<SearchJob>;
  runSearch(
    userId: string,
    nome: string,
    filters: SearchFilters,
  ): Promise<Search>;
  enqueueSearchJob(
    userId: string,
    nome: string,
    filters: SearchFilters,
  ): Promise<SearchJob>;
  findReusableSearchJob(
    userId: string,
    filters: SearchFilters,
  ): Promise<SearchJob | null>;
  getSearchJob(id: string, userId: string): Promise<SearchJob | null>;
  countSearchJobsAhead(job: SearchJob): Promise<number>;
  claimSearchJob(): Promise<SearchJob | null>;
  claimOwnedSearchJob(id: string, userId: string): Promise<SearchJob | null>;
  finishSearchJob(
    id: string,
    patch: {
      status: Extract<SearchJobStatus, "done" | "failed">;
      search_id?: string | null;
      error?: string | null;
    },
  ): Promise<void>;
  getSearch(searchId: string): Promise<Search | undefined>;
  listSearches(userId: string, opts?: { limit?: number }): Promise<Search[]>;
  listRecentSearches(
    userId: string,
    opts?: { limit?: number; saved?: boolean },
  ): Promise<Search[]>;
  saveSearch(
    searchId: string,
    patch: { nome?: string; saved?: boolean },
  ): Promise<Search | undefined>;
  pruneUnsavedSearches(
    userId: string,
    opts?: { keepId?: string; incoming?: number },
  ): Promise<string[]>;
  deleteSearch(searchId: string): Promise<boolean>;
  deleteSavedLead(searchId: string, cnpj: string): Promise<boolean>;
  createSavedCnpjSearch(
    userId: string,
    cnpj: string,
    nome?: string,
  ): Promise<Search | null>;
  createSavedCnpjList(
    userId: string,
    nome: string,
    cnpjs: string[],
  ): Promise<Search | null>;
  listCompanyGridContext(
    userId: string,
    cnpjs: string[],
  ): Promise<CompanyGridPlacement[]>;
  listSearchPerformance(
    userId: string,
    searchIds: string[],
  ): Promise<ListPerformance[]>;
  listGridRows(
    searchId: string,
    cursor?: number,
    limit?: number,
    recorte?: GridRecorte | null,
  ): Promise<{
    rows: GridRow[];
    nextCursor: number | null;
    total: number;
    listTotal: number;
    unaudited: number;
    discoveryRetryCnpjs?: string[];
  }>;
  listUnauditedCnpjs(
    searchId: string,
    opts?: { limit?: number },
  ): Promise<string[]>;
  getDossier(cnpj: string, searchId?: string): Promise<LeadDossier | null>;
  updateLead(
    savedLeadId: string,
    patch: { status?: LeadStatus; notas?: string },
  ): Promise<void>;
  updateProfile(userId: string, patch: Partial<Profile>): Promise<Profile>;
  listMetas(userId: string): Promise<PilotMeta[]>;
  createMeta(userId: string, input: MetaInput): Promise<PilotMeta>;
  updateMeta(
    userId: string,
    metaId: string,
    patch: Partial<MetaInput>,
  ): Promise<PilotMeta | null>;
  deleteMeta(userId: string, metaId: string): Promise<boolean>;
  applyMeta(userId: string, metaId: string): Promise<MetaApplyResult>;
  recordCallEvent(
    userId: string,
    input: {
      cnpj: string;
      savedLeadId?: string | null;
      source: CallEventSource;
      outcome?: CallOutcome;
    },
  ): Promise<string | null>;
  /** Changes the outcome of one attempt. Does not insert another dial. */
  updateCallEventOutcome(
    userId: string,
    callEventId: string,
    outcome: CallOutcome,
  ): Promise<boolean>;
  listCallEventsToday(
    userId: string,
    cnpjs: string[],
  ): Promise<Array<{ cnpj: string; created_at: string }>>;
  getPilotStats(
    userId: string,
    opts?: { includeNext?: boolean },
  ): Promise<PilotStats>;
  findNextCallLead(
    userId: string,
    searchId?: string | null,
  ): Promise<NextCallLead | null>;
  listCompanyBriefs(cnpjs: string[]): Promise<CompanyBrief[]>;
  saveNicheCuradoria(
    presetId: string,
    rows: Array<{ cnae: string; incluido: boolean }>,
  ): Promise<void>;
  listRefCnaes(): Promise<RefCnae[]>;
  listExportCnpjs(searchId: string): Promise<string[]>;
  getAllLeadsForExport(searchId: string): Promise<LeadDossier[]>;
  addOptOut(documento: string, motivo: string | null): Promise<void>;
  isOptedOut(cnpj: string): Promise<boolean>;
  enqueueEnrichment(input: {
    cnpjs: string[];
    userId: string;
    searchId: string | null;
    priority?: boolean;
    force?: boolean;
    payload?: EnrichmentJobPayload | null;
  }): Promise<{ queued: number; skippedOptOut: number }>;
  listEnrichmentJobs(searchId: string): Promise<EnrichmentJob[]>;
  getEnrichment(cnpj: string): Promise<LeadEnrichment | null>;
  upsertEnrichment(row: LeadEnrichment): Promise<void>;
  updateJob(
    id: number,
    patch: Partial<
      Pick<EnrichmentJob, "status" | "attempts" | "last_error" | "locked_at" | "finished_at">
    >,
  ): Promise<void>;
  claimEnrichmentJob(opts?: {
    searchId?: string | null;
    requestedBy?: string | null;
  }): Promise<EnrichmentJob | null>;
  findFreshEnrichment(cnpj: string): Promise<LeadEnrichment | null>;
  hasActiveEnrichmentJob(cnpj: string): Promise<boolean>;
  classifyEnrichmentCnpjs(
    cnpjs: string[],
    userId?: string,
  ): Promise<{
    chargeable: string[];
    skippedOptOut: number;
  }>;
  getLatestEnrichmentJob(cnpj: string): Promise<EnrichmentJob | null>;
  skipActiveEnrichmentJobs(cnpj: string): Promise<number>;
  getDomainCache(
    cnpjBasico: string,
  ): Promise<{ domain: string | null; status: string } | null>;
  setDomainCache(
    cnpjBasico: string,
    domain: string | null,
    status: string,
  ): Promise<void>;
  listIntegrationConnections(userId: string): Promise<IntegrationConnectionRecord[]>;
  getIntegrationConnection(id: string): Promise<IntegrationConnectionRecord | null>;
  createIntegrationConnection(
    row: IntegrationConnectionRecord,
  ): Promise<IntegrationConnectionRecord>;
  updateIntegrationConnection(
    id: string,
    userId: string,
    patch: Partial<
      Pick<
        IntegrationConnectionRecord,
        | "display_name"
        | "status"
        | "caller_id"
        | "config"
        | "credentials_ciphertext"
        | "credentials_nonce"
      >
    >,
  ): Promise<IntegrationConnectionRecord | null>;
  deleteIntegrationConnection(id: string, userId: string): Promise<boolean>;
  createIntegrationJob(
    row: Omit<IntegrationJobRecord, "id" | "created_at" | "finished_at" | "locked_at" | "attempts" | "last_error" | "result" | "status"> & {
      status?: IntegrationJobRecord["status"];
    },
  ): Promise<IntegrationJobRecord>;
  listIntegrationJobs(
    userId: string,
    searchId?: string | null,
  ): Promise<IntegrationJobRecord[]>;
  claimIntegrationJob(): Promise<IntegrationJobRecord | null>;
  updateIntegrationJob(
    id: number,
    patch: Partial<
      Pick<
        IntegrationJobRecord,
        "status" | "attempts" | "last_error" | "locked_at" | "finished_at" | "result"
      >
    >,
  ): Promise<void>;
  insertIntegrationEvent(
    row: Omit<IntegrationEventRecord, "id" | "created_at">,
  ): Promise<void>;
  /** True when the hangup landed for this dial id or our metadata call_ref. */
  hasInboundCallOutcome(
    userId: string,
    connectionId: string,
    externalId: string,
    callRef?: string | null,
  ): Promise<boolean>;
  findSavedLeadForOutcome(
    userId: string,
    input: { cnpj?: string; e164?: string; searchId?: string | null },
  ): Promise<SavedLeadRef | null>;
  listCrmPipelines(userId: string): Promise<CrmPipelineSummary[]>;
  getCrmBoard(userId: string, pipelineId: string): Promise<CrmBoard | null>;
  listCrmStages(userId: string, pipelineId: string): Promise<CrmStage[] | null>;
  createCrmPipeline(userId: string, nome: string): Promise<CrmPipeline>;
  isCrmPipelineNameBlocked(userId: string, nome: string): Promise<boolean>;
  updateCrmPipeline(
    userId: string,
    pipelineId: string,
    patch: { nome?: string; position?: number },
  ): Promise<CrmPipeline | null>;
  deleteCrmPipeline(userId: string, pipelineId: string): Promise<boolean>;
  reorderCrmPipelines(userId: string, pipelineIds: string[]): Promise<boolean>;
  createCrmStage(
    userId: string,
    pipelineId: string,
    nome: string,
  ): Promise<CrmStage | null>;
  updateCrmStage(
    userId: string,
    stageId: string,
    patch: { nome?: string; position?: number },
  ): Promise<CrmStage | null>;
  deleteCrmStage(
    userId: string,
    stageId: string,
    moveToStageId?: string | null,
  ): Promise<boolean>;
  reorderCrmStages(
    userId: string,
    pipelineId: string,
    stageIds: string[],
  ): Promise<boolean>;
  applyCrmCadenceToOthers(
    userId: string,
    sourcePipelineId: string,
  ): Promise<{ applied: number } | null>;
  createCrmDeal(
    userId: string,
    input: CrmDealCreateInput,
  ): Promise<CrmDealCard | null>;
  createCrmDeals(
    userId: string,
    inputs: CrmDealCreateInput[],
  ): Promise<(CrmDealCard | null)[]>;
  findCrmDealByCnpj(
    userId: string,
    pipelineId: string,
    cnpj: string,
  ): Promise<CrmDealCard | null>;
  findCrmDealByCnpjForUser(
    userId: string,
    cnpj: string,
    preferredPipelineId?: string | null,
  ): Promise<CrmDealCard | null>;
  hasCrmPipeline(userId: string): Promise<boolean>;
  listCrmDealCnpjs(userId: string, cnpjs: string[]): Promise<string[]>;
  searchCrmDeals(
    userId: string,
    q: string,
    opts?: { preferredPipelineId?: string | null; limit?: number },
  ): Promise<CrmDealSearchHit[]>;
  getCrmDeal(userId: string, dealId: string): Promise<CrmDealCard | null>;
  getCrmBriefingLookup(cnpj: string): Promise<CrmBriefingLookup | null>;
  updateCrmDeal(
    userId: string,
    dealId: string,
    patch: CrmDealPatch,
  ): Promise<CrmDealCard | null>;
  moveCrmDeal(
    userId: string,
    dealId: string,
    stageId: string,
    position: number,
  ): Promise<CrmDealCard | null>;
  transferCrmDeal(
    userId: string,
    dealId: string,
    toPipelineId: string,
  ): Promise<CrmDealTransferResult | null>;
  countCrmEntradaDealsForSearch(
    userId: string,
    searchId: string,
  ): Promise<number>;
  deleteCrmEntradaDealsForSearch(
    userId: string,
    searchId: string,
  ): Promise<number>;
  deleteCrmDeal(userId: string, dealId: string): Promise<boolean>;
  scheduleCrmActivity(
    userId: string,
    dealId: string,
    kind: CrmActivityKind,
    dueAt: string,
    briefing?: CrmActivityBriefing,
  ): Promise<CrmDealCard | null>;
  rescheduleCrmActivity(
    userId: string,
    dealId: string,
    activityId: string,
    kind: CrmActivityKind,
    dueAt: string,
  ): Promise<CrmDealCard | null>;
  completeCrmActivity(
    userId: string,
    dealId: string,
    activityId: string,
    callId?: string,
    phone?: string,
  ): Promise<{ deal: CrmDealCard; event: CrmEvent | null } | null>;
  /** Drops an open action. Does not write history or count a call. */
  deleteCrmActivity(
    userId: string,
    dealId: string,
    activityId: string,
  ): Promise<CrmDealCard | null>;
  /** Drops one history row. Does not change the open actions. */
  deleteCrmEvent(
    userId: string,
    dealId: string,
    eventId: string,
  ): Promise<{ deal: CrmDealCard; event: CrmEvent } | null>;
  logCrmCall(
    userId: string,
    dealId: string,
    notes: string,
    next?: CrmNextAction | null,
    phone?: string,
    callId?: string,
  ): Promise<{ deal: CrmDealCard; event: CrmEvent } | null>;
  listCrmEvents(userId: string, dealId: string): Promise<CrmEvent[] | null>;
  createCrmEvent(
    userId: string,
    dealId: string,
    input: CrmEventCreateInput,
  ): Promise<{ deal: CrmDealCard; event: CrmEvent } | null>;
  updateCrmEvent(
    userId: string,
    dealId: string,
    eventId: string,
    body: string,
    meta?: CrmEvent["meta"],
    syncDealNotes?: boolean,
  ): Promise<{ deal: CrmDealCard; event: CrmEvent } | null>;
  setCrmDealOutcome(
    userId: string,
    dealId: string,
    outcome: CrmOutcome,
  ): Promise<{ deal: CrmDealCard; event: CrmEvent } | null>;
  listCrmInboundEndpoints(userId: string): Promise<CrmInboundEndpoint[]>;
  getCrmInboundEndpointById(
    userId: string,
    endpointId: string,
  ): Promise<CrmInboundEndpoint | null>;
  getCrmInboundEndpointByTokenHash(
    tokenHash: string,
  ): Promise<CrmInboundEndpoint | null>;
  getCrmInboundEndpointByPublicTokenHash(
    tokenHash: string,
  ): Promise<CrmInboundEndpoint | null>;
  findCrmInboundEndpoint(endpointId: string): Promise<CrmInboundEndpoint | null>;
  findCrmInboundEndpointsForMetaLead(
    pageId: string,
    formId: string | null,
  ): Promise<CrmInboundEndpoint[]>;
  createCrmInboundEndpoint(
    userId: string,
    input: CrmInboundEndpointCreateInput,
  ): Promise<CrmInboundEndpoint | null>;
  updateCrmInboundEndpoint(
    userId: string,
    endpointId: string,
    input: CrmInboundEndpointPatchInput,
  ): Promise<CrmInboundEndpoint | null>;
  deleteCrmInboundEndpoint(userId: string, endpointId: string): Promise<boolean>;
  createCrmInboundEvent(
    userId: string,
    input: CrmInboundEventCreateInput,
  ): Promise<CrmInboundEvent | null>;
  findCrmInboundEventByExternalId(
    endpointId: string,
    externalId: string,
  ): Promise<CrmInboundEvent | null>;
  listCrmInboundEvents(
    userId: string,
    endpointId: string,
    limit?: number,
  ): Promise<CrmInboundEvent[]>;
  listCrmInboundLastEvents(userId: string): Promise<CrmInboundEvent[]>;
  listCrmMetaConnections(userId: string): Promise<CrmMetaConnection[]>;
  listCrmMetaPendingConnections(userId: string): Promise<CrmMetaConnection[]>;
  listCrmMetaSelectableRecords(
    userId: string,
  ): Promise<CrmMetaConnectionRecord[]>;
  getCrmMetaConnection(
    userId: string,
    connectionId: string,
  ): Promise<CrmMetaConnectionRecord | null>;
  getCrmMetaConnectionByPageId(
    pageId: string,
  ): Promise<CrmMetaConnectionRecord | null>;
  upsertCrmMetaConnection(
    userId: string,
    input: {
      pageId: string;
      pageName: string;
      credentialsCiphertext: string;
      credentialsNonce: string;
      status?: "pending" | "active";
    },
  ): Promise<CrmMetaConnectionRecord | null>;
  updateCrmMetaConnectionStatus(
    userId: string,
    pageId: string,
    status: "pending" | "active" | "error" | "revoked",
  ): Promise<CrmMetaConnectionRecord | null>;
  createCrmImportRun(
    userId: string,
    input: CrmImportRunCreateInput,
  ): Promise<CrmImportRun | null>;
  listCrmImportRuns(userId: string, limit?: number): Promise<CrmImportRun[]>;
  getCrmImportRun(userId: string, runId: string): Promise<CrmImportRun | null>;
  ignoreCrmImportRunErrors(
    userId: string,
    runId: string,
  ): Promise<CrmImportRun | null>;
  listCatchUpQualifiedCnpjs(
    userId: string,
    opts?: { searchId?: string; limit?: number },
  ): Promise<CatchUpCandidate[]>;
  tryBeginCatchUp(
    userId: string,
    taskId: string,
  ): Promise<CatchUpLockResult>;
  finishCatchUp(
    userId: string,
    taskId: string,
    result: CatchUpRunResult,
  ): Promise<void>;
  listHiddenPhones(
    userId: string,
    cnpjs: string[],
  ): Promise<Map<string, string[]>>;
  hideCompanyPhone(
    userId: string,
    input: { phone: string; cnpj?: string | null; dealId?: string | null },
  ): Promise<{ deals: CrmDealCard[] }>;
  revealCompanyPhones(
    userId: string,
    cnpj: string | null | undefined,
    phones: readonly string[],
  ): Promise<void>;
  getGoogleCalendarConnection(
    userId: string,
  ): Promise<import("@/lib/integrations/google-calendar").GoogleCalendarConnection | null>;
  upsertGoogleCalendarConnection(
    userId: string,
    input: {
      email: string;
      credentialsCiphertext: string;
      credentialsNonce: string;
    },
  ): Promise<import("@/lib/integrations/google-calendar").GoogleCalendarConnection | null>;
  updateGoogleCalendarKinds(
    userId: string,
    kinds: CrmActivityKind[],
  ): Promise<import("@/lib/integrations/google-calendar").GoogleCalendarConnection | null>;
  setGoogleCalendarStatus(
    userId: string,
    status: "active" | "error",
  ): Promise<void>;
  deleteGoogleCalendarConnection(userId: string): Promise<boolean>;
  setCrmActivityGoogleEventId(
    userId: string,
    dealId: string,
    activityId: string,
    eventId: string | null,
  ): Promise<boolean>;
};
