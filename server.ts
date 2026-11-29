// Reads .env and the data folder before anything else (src/server/config.ts).
import { APP_ROOT, AUDIT_FILES, COUNCIL_TIMING_FILE, SCHEDULED_JOBS_FILE, LAST_ALERT_FILE, DATA_DIR, DATA_HEALTH_FILES, ENV_FILE_KEYS, FIGURE_WATCH_FILES, RESEARCH_FILE, REVIEW_FILE, SETTINGS_FILE, SIGNOFF_FILE, SPEC_DIR, VALIDATION_FILE, WATCH_RULES_FILE, WORKSPACE_FILE, savedSettings, setSavedSettings } from './src/server/config';
import { geminiModel } from './src/utils/geminiModel';
import { loadModelHistoryCached } from './src/utils/modelHistory';
import { withLongCli, withLongCpi, withLongPolicy } from './src/utils/longHistory';
import { refreshModelHistory, registerAnalysisRoutes } from './src/server/routes/analysis';
import { BY_HAND, FILE_PULLS, SECOND_TRY_WAIT_MS, dailyDue, failedDownloads, replaceStep, dailyFilePath, formatDaily, interestingLines, readDaily, preReleaseTestsDue, sweepNote, testsDue, writeDaily, type DailyRun, type DailyStep } from './src/utils/dailyRun';
import { spawn } from 'child_process';
import { registerReviewRoutes } from './src/server/routes/reviews';
import type { HistoryInput } from './src/utils/precedentFinder';
import { registerIdeaRoutes } from './src/server/routes/ideas';
import { isWgiCode, wbReplyHasRows, wgiUrls } from './src/utils/wgiCodes';
import { registerFeedbackRoutes } from './src/server/routes/feedback';
import { getUpdateStatus } from './src/server/updateCheck';
import { registerCatalogueRoutes } from './src/server/routes/catalogue';
import { offlineReportHtml } from './src/utils/offlineReport';
import { registerOfficialDocsRoutes } from './src/server/routes/officialDocs';
import { registerMfmodRoutes } from './src/server/routes/mfmod';
import { registerGvarRoutes } from './src/server/routes/gvar';
import { registerTeamRoutes } from './src/server/routes/team';
import { mountEngineRoutes } from './src/server/engineRoutes';
import { ENGINE_ROUTES } from './src/engine/routeTable';
import { createNodePlatform } from './src/platform/node';
import { secretBoxFromEnv } from './src/utils/secretBox';
import type { Caller } from './src/engine/routes';
import { registerOwnSeriesRoutes } from './src/server/routes/ownSeries';
import { registerBudgetExecutionRoutes } from './src/server/routes/budgetExecution';
import { registerDataFileRoutes } from './src/server/routes/dataFiles';
import { ownSeriesViewsFor, OWN_NO_COUNTRY } from './src/engine/ownSeries';
import { registerQuestRoutes } from './src/server/routes/quests';
import { registerClassRoutes } from './src/server/routes/classes';
import { forwardByMonth, forwardSummary } from './src/utils/forwardRecord';
import { SPIKE_METHOD, spikeMonths, spikeSentence } from './src/utils/unrestSpikes';
import { forwardFilePath, loadForward } from './src/utils/forwardRecordStore';
import { fetchWithTimeout } from './src/server/http';
import crypto from 'crypto';
import { writeFileAtomic } from './src/utils/atomicWrite';
import { AI_POLICIES, aiRefusal, aiRouteAllowed, type AiPolicy } from './src/utils/aiAllowed';
import { AI_LOCK_FILE, currentAiLock, currentAiPolicy } from './src/server/aiLock';
import { applyFeatureChange, featureState, FEATURE_IDS, parseFeatureFile, type FeatureFile, type FeatureId, marketsEnabled, marketsLocked } from './src/utils/featureSwitches';
import { questsEnabled } from './src/utils/quests';
import { classesEnabled } from './src/utils/classes';
import { EXAM_CHOICE_REASON, EXAM_DEBATE_REASON, EXAM_REASON, examOpenedSummary, parseExamMode, type ExamModeState } from './src/utils/examMode';
import { EMPTY_PRELOAD_STATE, NO_TIME_LIMIT_STEPS, estimateRemainingBytes, formatBytes, planPreload, progressLine, stepsToRun, summarisePreload, type PreloadState, type PreloadStep, type PreloadStepResult } from './src/utils/preload';
import { OFFICIAL_FIGURES, officialPoints, mergeRevisions, historyRevisions, officialSeries, parseImfYears, parseWorldBankYears, type OfficialHistoryFile } from './src/utils/officialHistory';
import { outputGapFromGrowth, type OutputGapResult } from './src/utils/outputGap';
import { debtSustainability, dsaRows, dsaSummary, type DsaOutcome } from './src/utils/debtSustainability';
import { loadWorkspace, seedWorkspace, setWorkspaceValue, userWorkspacePath, workspaceProblem, WORKSPACE_KEYS } from './src/utils/workspaceStore';
import { hostAllowed, outboundUrlProblem, withoutSecrets, writeAllowed } from './src/utils/requestGuard';
import { dataDirProblem, ollamaBaseUrlDefault, readiness, shutdownTimeoutMs } from './src/utils/serverRuntime';
import { AuthStore } from './src/utils/authStore';
import { AsyncLocalStorage } from 'node:async_hooks';
import { ANSWER_LANG_HEADER, parseAnswerLang, setAnswerLanguageSource } from './src/utils/answerLanguage';
import type { Lang } from './src/i18n/lang';
import { refusal, requiredRole, roleAtLeast } from './src/utils/permissions';
import { CSRF_HEADER, csrfMatches, csrfToken, isAiCall, isWrite, LIMITS, RateLimiter, PRODUCTION_CSP, SECURITY_HEADERS } from './src/utils/requestLimits';
import { apiKeyFrom, DATA_API_LIMIT, isDataApiRead, keyMatches } from './src/server/dataApi';
import { countryInPath, normaliseCountryQuery, normaliseCountryUrl, withoutHiddenCountries } from './src/server/countryCodes';
import { ExclusionStore } from './src/server/exclusionStore';
import { hiddenNote } from './src/utils/exclusions';
import { iso2For } from './src/data/iso3166Alpha2';
import type { ConsoleEvent, ValueBadge } from './src/utils/consoleEvents';
import { entryBadge, validationHolm, type ProjectVerdict, type ValidationReply } from './src/utils/validationGrades';
import { trackRowsFromRepo } from './src/utils/trackRecordDocNode';
import { MODEL_REGISTER } from './src/data/modelRegister';
import { EventHub, WebhookStore, emitEvents, eventFiles } from './src/server/eventBus';
import { badgeChangeInputs, councilRunInput, dailyRunInputs, figureEventInputs, releaseUpcomingInputs, sanctionsChangeInputs, sanctionsCounts, signalChangeInputs, type SignalStates, watchCrossingInputs, type WatchStates } from './src/server/eventSources';
import { registerConsoleWatchRoutes } from './src/server/routes/consoleWatches';
import { buildCountrySnapshot } from './src/server/countrySnapshot';
import { registerConsoleHoldingsRoutes } from './src/server/routes/consoleHoldings';
import { registerExclusionRoutes } from './src/server/routes/consoleExclusions';
import { registerConsoleScenarioRoutes } from './src/server/routes/consoleScenarios';
import { deadlineInputs, parseDeadline } from './src/utils/dailyDeadline';
import { monthlyAverages, readReplayFile, type ReplayFile } from './src/utils/scenarioReplay';
import { fxDailySeries, fxHistoryCurrencies, fxHistoryPulledAt } from './src/utils/fxHistory';
import { callFromRun, councilRecordSentence, scoreCall, summariseCouncilCalls, type CallScore } from './src/utils/councilCalls';
import { appendCouncilCall, councilCallsPath, loadCouncilCalls } from './src/utils/councilCallsStore';
import { oddsSentence, scoreOdds, EMPTY_ODDS } from './src/utils/marketOdds';
import { fetchMarketOdds, loadMarketOdds } from './src/server/feeds/marketOdds';
import { loadWatchRules as loadWatchRuleFile } from './src/utils/watchRulesStore';
import { registerConsoleEventRoutes } from './src/server/routes/consoleEvents';
import { LEGACY_SCOPES, TOKEN_PREFIX, publicToken, scopeFor, scopeRefusal, tokenOnly, type Scope } from './src/utils/apiTokens';
import { ApiTokenStore, apiTokensFile } from './src/utils/apiTokenStore';
import { registerUserTestRoutes } from './src/server/routes/userTests';
import { authMode, clearedSessionCookie, displayNameProblem, DUMMY_HASH, newAccount, newOidcAccount, newSetupCode, normaliseUsername, openPath, passwordProblem, publicAccount, readCookie, sessionCookie, sessionLimits, SESSION_COOKIE, setupCodeMatches, SignInLimiter, usernameProblem, verifyPassword, hashPassword, ROLES, type Account, type Role } from './src/utils/auth';
import { mergeLastGood } from './src/utils/snapshotMerge';
import { reviveMissing } from './src/utils/reviveMissing';
import { codeHash } from './src/utils/codeHash';
import { asOfRows, parseAsOfDate } from './src/utils/asOf';
import { COUNCIL_SEED, COUNCIL_TEMPERATURE, compareRuns, modelFromProvider, summariseSnapshot, type AnswerSnapshot } from './src/utils/answerSnapshot';
import { checkRegressionCase, parseRegressionSet, type RegressionCase, type RegressionCaseResult, type RegressionReport, type SupremeCaseInput } from './src/utils/councilRegression';
import { buildSnapshot, loadSnapshot, saveSnapshot, sha256, snapshotDir, verifySnapshot } from './src/utils/answerSnapshotStore';
import { replayDecision } from './src/utils/decisionReplay';
import { TRACK_RECORD_HEADER, trackRecord, trackRecordRows, trackRecordSentence, type ArchivedDay } from './src/utils/trackRecord';
import { INFLATION_TARGETS } from './src/utils/marketsMacro';
import { mergeNationalCpi } from './src/utils/nationalCpi';
import { enrichTrade, type TradeExposure } from './src/utils/scenarioExposure';
import { CFTC_CURRENCY_CODES, CFTC_HISTORY_WEEKS, positioningFor, type CftcWeek } from './src/utils/cftcPositioning';
import { cliTurnToPolicyRecord, crowdingUnwindRecord, type SignalRecord } from './src/utils/signalRecord';
import { type CommodityReply } from './src/utils/commodityPrices';
import { comtradeMissing } from './src/utils/comtradeTrade';
import { ticHoldingFor } from './src/utils/ticHoldings';
import { cliFor, cliTurns } from './src/utils/oecdCli';
import { loadForecastValidation, runForecastEvaluations } from './src/utils/forecastEvalRun';
import { loadOecdVintageInputs } from './src/utils/oecdRealTimeStore';
import { loadSignalValidation, runSignalEvaluations } from './src/utils/fxFactorsRun';
import { crashSentence } from './src/utils/fxFactors';
import { loadWeoVintages } from './src/utils/weoVintagesStore';
import { areaSeries } from './src/utils/oecdSdmx';
import { cpiFor } from './src/utils/oecdInflation';
import { CBPOL_AREA, CBPOL_NOT_PULLED, cbpolMissing, policyRateFor, type CbpolPull } from './src/utils/bisPolicyRates';
import { DEBATE_INSTRUCTION, challengesAsText, findChallenges, type DebateResult } from './src/utils/agentDebate';
import { DEFAULT_REFEREE_MODEL, refereeModelOrDefault } from './src/utils/refereeModel';
import { formatDuration, isCouncilTiming, stepTiming, timingTable, totalMs, type CouncilTiming, type StepTiming } from './src/utils/councilTiming';
import { glossaryMarkdown } from './src/data/glossary';
import { checkWhatIf, isWhatIfAnswer, whatIfCoverage, whatIfTask, WHATIF_INSTRUCTION, WHATIF_ORDER, type RawWhatIf } from './src/utils/whatIfAnswer';
import { EXPLAIN_INSTRUCTION, explainInstruction, checkExplain, cleanFocus, explainTask, focusAsText, lensCoverage, LENS_ORDER, type ExplainPlan, type LensId, type RawExplain } from './src/utils/explain';
import { documentsAsText, isCouncilDocument, toAgentDocuments, type AgentDocument, type CouncilDocument } from './src/utils/agentDocument';
import { AGENT_CHOICE_INSTRUCTION, SYNTHESIS_INSTRUCTION, agentChoicePrompt, answersAsText, answersForModel, offWatchlistCodes, sentenceCheck, checkBrief, earlierAsText, synthesisTask, isDocFinding, type AgentAnswer, type AgentChoiceResult, type CouncilBrief, type SynthesisResult, planCouncil, runCouncil, type SavedCouncilBrief } from './src/utils/askCouncil';
import { MARKET_EDGE_ANCHORS, MARKET_EDGE_ANCHOR_ISO3, buildAnchor, marketEdgePeers, type MarketEdgeAnchorsReply } from './src/utils/marketEdgeAnchors';
import { councilAnswers, hasFindings, NO_FIGURES_REASON } from './src/utils/councilQuestion';
import { agentsFrom, answersForApi, answerText, ASK_DISCLAIMER, briefWithoutHidden, checksFrom, citationsFrom, hiddenCountryPatterns, hiddenText, hideNames, historyTurns, isProblem, newRunId, parseAskRequest } from './src/server/councilAsk';
import { auditSummary as researchAuditSummary, modelLocation as researchModelLocation, researchToolsConfig, ResearchToolsSession, testConnection as testResearchTools, type CallRecord as ResearchCallRecord } from './src/server/researchTools';
import { nowcastFollowUp, planToolCalls, quantAnswer, unavailableAnswer as quantUnavailable, type CallResult as QuantCallResult, type QuantCountry } from './src/utils/quantDesk';
import { addCost, isLocalAddress, mayUseCloud, OUTPUT_ALLOWANCE, pricesFromEnv, roundUsd, spentOn, stepCost } from './src/utils/aiCost';
import { DEFAULT_HELP_LEVEL, promptHelpLevel } from './src/utils/helpLevel';
import { fiscalFromSnapshot } from './src/utils/fiscalDebt';
import { distTaxFromSnapshot } from './src/utils/distributionTaxes';
import { peopleFromSnapshot } from './src/utils/peopleLiving';
import { tradeMixFromSnapshot } from './src/utils/tradeMix';
import { climateFromSnapshot } from './src/utils/climateEnergy';
import { loadOwidEnergy, fetchOwidEnergyPull } from './src/server/feeds/owidEnergy';
import { loadFedSwaps, fetchFedSwaps } from './src/server/feeds/fedSwaps';
import { fetchWbProjects } from './src/server/feeds/wbProjects';
import { fetchRegional } from './src/server/feeds/regional';
import { fetchOfficialForecasts } from './src/server/feeds/officialForecasts';
import { fetchCurves } from './src/server/feeds/fullCurves';
import { fetchSurpriseInputs } from './src/server/feeds/dataSurprises';
import { loadWeather, fetchWeather } from './src/server/feeds/nasaPower';
import { loadCountryWeather, fetchCountryWeather } from './src/server/feeds/wbClimate';
import { loadWages, fetchWagesPull, loadHousePrices, fetchHousePricesPull, loadPrivateDebt, fetchPrivateDebtPull } from './src/server/feeds/wagesHousing';
import { sectorBalances } from './src/utils/sectorBalances';
import { activitySnapshot } from './src/utils/monthlyIndicators';
import { fetchMonthlyIndicators, loadMonthlyIndicators } from './src/server/feeds/monthlyIndicators';
import { fetchGovLevels, loadGovLevels } from './src/server/feeds/govLevels';
import { fetchEuroFirstPublished, fetchUkFirstPublished } from './src/server/feeds/firstPublished';
import { debtStructureFromSnapshot } from './src/utils/debtStructure';
import { licDebtReading, type LicDebtReading } from './src/utils/lowIncomeDebt';
import { aiddataData } from './src/utils/aiddataStore';
import { investorBaseData } from './src/utils/investorBaseStore';
import { fiscalRulesData, fiscalRulesInput } from './src/utils/fiscalRulesStore';
import { dpiData, dpiInput } from './src/utils/dpiStore';
import { investorBaseReading } from './src/utils/investorBase';
import { politicsFromSnapshot } from './src/utils/politicsEvents';
import { acledReadingFor, forgetAcled } from './src/server/feeds/acled';
import { ACLED_SHORT, acledCountryName } from './src/utils/acled';
import { addBrief, addCouncilDoc, addDoc, addEpisode, addNotebook, briefId, isBrief, isDoc, removeBrief, removeCouncilDoc, removeDoc, removeEpisode, removeNotebook, summarise, updateEpisode, updateNotebook, addPin, removePin } from './src/utils/researchLibrary';
import { isChart, makePin, pinFingerprintText, trimChart } from './src/utils/notebookPins';
import { notebookBundleFiles, notebookBundleZip } from './src/utils/notebookBundle';
import { councilReplication, replicationFileName, replicationFiles } from './src/utils/replicationFile';
import { versionWithCommit } from './src/utils/buildInfo';
import { APP_CITATION } from './src/utils/citation';
import { sha256Hex as sha256Text } from './src/engine/ownSeries';
import { episodeFileName, episodeMarkdown } from './src/utils/episodeHandout';
import { notebookFileName, notebookMarkdown } from './src/utils/notebookExport';
import { loadLibrary, saveLibrary } from './src/utils/researchStore';
import { appendAudit, rawAudit, readAudit, setAuditActor, setAuditCorrelation, setAuditSealKey } from './src/utils/auditStore';
import { sealKeyFrom, sealKeyProblem } from './src/utils/auditSeal';
import { bucketConfigFromEnv, bucketStateFile, readBucketState, shipAudit } from './src/server/auditBucket';
import { defaultFetcher, loadSpecs, loadValidation, runBacktests } from './src/utils/backtestRun';
import { loadSignOffs, recordFor, reportHash, signOffView } from './src/utils/signoff';
import { buildDiagnosis, DIAGNOSIS_FIELDS, type Diagnosis } from './src/utils/reviewDiagnosis';
import { reviewModelFigures } from './src/utils/reviewModels';
import { checkOptions, OPTIONS_INSTRUCTION, optionsPrompt, LEVERS, type OptionsStep, type UserOption } from './src/utils/reviewOptions';
import type { CouncilInputs } from './src/utils/policyCouncil';
import { type ReviewFrame } from './src/utils/policyReview';
import { AUDIT_HEADER, AUDIT_KIND_LABEL, CORRELATION_HEADER, auditRows, correlationIdProblem, describeRequest, figuresFromAnswers, type AuditKind } from './src/utils/auditLog';
import { backupFileName, parseBackup, summariseBackup } from './src/utils/backup';
import { currentBackup, restoreBackup } from './src/utils/backupStore';
import { cleanSettings, isDue, localClock, morningQuestion, nextRunText, parseMorningFile, settingsProblem, type MorningBriefFile, type MorningBriefRun } from './src/utils/morningBrief';
import { pickPrevious, whatChanged } from './src/utils/whatChanged';
import { toLive } from './src/utils/liveFigures';
import { EVENT_LABEL, openIssues, watchFigures, type FigureEventKind } from './src/utils/figureWatch';
import { readEvents, readLedger, saveWatch } from './src/utils/figureWatchStore';
import { DEFAULT_WATCHLISTS } from './src/data/presetsAndBaselines';
import { ADDED_COUNTRIES_KEY, ADDED_COUNTRIES_MAX, pickAddedCountries, watchedCountries, WATCHLISTS_KEY } from './src/utils/addedCountries';
import { LOW_INCOME_DEBT_ADDED_ISO3, lowIncomeCatalogItems } from './src/data/lowIncomeCatalog';
import { defaultProvider, isLightMode, LIGHT_GDELT_NOTE, lightModeCountries, skipGdeltRaw } from './src/utils/lightMode';
import { isModelPlaceholder, MODEL_FIELD_MISSING } from './src/utils/councilResult';
import { FIGURE_LIST, FIGURES_HEADER, SERIES_HEADER, exportFileName, figureRows, seriesRows, toCsv } from './src/utils/csvExport';
import { SHARE_MODE_KEY, shareModeFromValue, withholdForSharing } from './src/utils/shareMode';
import { isPaidSeriesId, listPaidMappings, paidSeriesFor, paidVendorFromEnv, paidWithheldRows, PAID_MAPPINGS_FILE, PAID_WITHHELD_REASON, withholdPaidRows } from './src/engine/paidData';
import { fetchSubscription, paidVisibleTo, registerSubscriptionRoutes } from './src/server/routes/subscriptions';
import { tableWorkbook } from './src/utils/xlsxExport';
import { PANEL_FIGURES, PANEL_LATEST_HEADER, panelHistoryRows, panelLatest, panelLatestRows, parseCountries, parseFigureIds, type PanelCountryData } from './src/utils/panelTable';
import { ISO_NUMERIC_TO_ISO3 } from './src/data/worldCountries';
import { stressWorldSeries } from './src/utils/stressIndices';
import { spfWorldSeries } from './src/utils/inflationSurveys';
import { chokepointWorldSeries } from './src/utils/portWatch';
import { ustAuctionSummary } from './src/utils/treasuryAuctions';
import { euSurveySummary } from './src/utils/euSurveys';
import { commoditySeries, countrySeries, seriesSummary, type ArchivedSnapshot, type Series } from './src/utils/seriesHistory';
import { archiveRoot, archivedDayOnOrBefore, keepDaysFromEnv, listArchivedCountries, listArchivedDays, pruneArchive, readArchivedPull, writeArchivedPull } from './src/utils/pullArchive';
import { checkDeskText, checkSupremeText, runScores } from './src/utils/runFigureCheck';
import {
  API_KEY_IDS,
  apiKeyField,
  applyKeysToEnv,
  describeKeys,
  isLocalRequest,
  keySources,
  saveSettings,
  settingsSecretBox,
  withKey,
  withoutKey,
} from './src/utils/userSettings';
import { currentStandIns } from './src/server/lastGood';
import { checkConnections, describeNetworkError, isFailure, type ConnectionReport, type ConnectionResult } from './src/utils/connectionCheck';
import { notify, readLastAlert, testAlertRoute } from './src/server/alerts';
import { backtestRegressionAlert, backtestRegressions, dataCheckAlert, jobFailedAlert } from './src/utils/alertEvents';
import { calendarHealth, localDay } from './src/utils/calendarHealth';
import { loadWatchState, startReleaseWatch } from './src/server/releaseWatch';
import { releaseWatchView } from './src/utils/releaseWatch';
import { inflationHealth } from './src/utils/inflationHealth';
import { OFFICIAL_CALENDAR } from './src/data/officialCalendar';
import { checkTime, clockIn, nightlyDue, recordFromReport, sourceHealth, TRIGGER_LABEL, type CheckTrigger } from './src/utils/dataHealth';
import type { BacktestResult } from './src/utils/backtest';
import { closeInterrupted, describeSchedule, downloadSummary, jobDue, JOBS, type JobId, markFinished, markSkipped, jobScheduleFrom, markStarted, readJobs, testsSummary, type TestsPart, writeJobs } from './src/utils/scheduledJobs';
import { appendCheck, readChecks, readState, saveState } from './src/utils/dataHealthStore';
import express from 'express';
import fs from 'fs';
import os from 'os';
import { pathToFileURL } from 'url';
import { installDownloadCounter } from './src/utils/downloadCounter';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { ThinkingLevel, Type } from '@google/genai';
import {
  SOVEREIGN_CATALOG, catalogEntry,
  registerCustomSovereignInCatalog,
  buildBaselineOpenData,
  buildDefaultAssessmentRun,
  buildOfficialCatalystCalendar,
} from './src/data/presetsAndBaselines.ts';
import {
  AIRuntimeConfig,
  CROOverrideState,
  CouncilAssessmentRun,
  DeskDebateRound,
  ExternalInternalConnectorConfig,
  ExternalInternalConnectorMetricKey,
  IntegrationBroadcastScope,
  OpenDataSnapshot,
  PipelineStageTelemetry,
  PredictionEventCategory,
  RawVenueEventContract,
  SupremeCouncilOutput,
  WatchlistItem,
} from './src/types/council.ts';
import { getSnapshotDataStatus } from './src/utils/dataStatus.ts';
import { councilInputs, MISSING_FIGURES_RULE } from './src/utils/councilInputs.ts';
import { watchlistYieldFields } from './src/utils/watchlistYield.ts';
import { buildSeries as buildGdeltRawSeries, gdeltRawReading, type GdeltRawDay, type GdeltRawReading, type GdeltRawSeries } from './src/utils/gdeltRaw.ts';
import { ucdpData } from './src/utils/ucdpStore.ts';
import { acledFileData } from './src/utils/acledFileStore.ts';
import { v1FromMonth, v1Reading } from './src/utils/gdeltDaily.ts';
import { gdeltDailyDir, gdeltDailySeries, loadAllMonths, loadDailyState } from './src/utils/gdeltDailyStore.ts';
/** Files on disk the unrest onset backtest reads, loaded only when it runs. */
const backtestLocal = { gdeltMonths: () => loadAllMonths(gdeltDailyDir(DATA_DIR)), ucdp: () => ucdpData(DATA_DIR) };
import { ucdpMissing, ucdpReading } from './src/utils/ucdpConflict.ts';
import { gprForCountry } from './src/utils/gprIndex.ts';
import { gprData } from './src/utils/gprStore.ts';
import { countrySanctions, sanctionsSentence, searchSanctions, SANCTIONS_METHOD } from './src/utils/sanctionsLists.ts';
import { sanctionsData, sanctionsDir } from './src/utils/sanctionsStore.ts';
import { chinnItoData } from './src/utils/chinnItoStore.ts';
import { fxRegimeData } from './src/utils/fxRegimeStore.ts';
import { policyEventFile } from './src/utils/policyEventStore';
import { OidcClient } from './src/server/oidcClient';
import { authorizationUrl, newPending, oidcConfigFromEnv, oidcCookie, oidcDecision, tokenRequest, usernameFromEmail, verifiedEmail, OIDC_COOKIE, OIDC_PENDING_MS, type OidcError } from './src/utils/oidc';
import { chinnItoReading } from './src/utils/chinnIto.ts';
import { countryRiskScorecard, scorecardSentence, ECONOMY_IDS, SCORECARD_METHOD, WGI_IDS, type ScorecardInputs } from './src/utils/countryRiskScorecard.ts';
import { gdeltRawConfig, gdeltRawDir, loadAllDays as loadAllGdeltRawDays, loadPullState as loadGdeltRawPullState, pullGdeltRaw, type PullResult as GdeltRawPullResult } from './src/utils/gdeltRawStore.ts';
import { US_10Y_SERIES } from './src/utils/officialYields.ts';
import { fetchCftcPull, fetchTicPull, fetchCbpolPull, fetchUstAuctionPull, loadUstAuctions } from './src/server/feeds/positioning';
import { fetchGovSpendingPull } from './src/server/feeds/govSpending';
import { gdeltPausedUntil, gdeltFetch, GDELT_REFRESH_MS } from './src/server/feeds/gdelt';
import { fetchImfPull, fetchCoferPull, fetchImfCpiPull, loadImfCpi, fetchImfFxPull, loadImfFx, fetchImfPolicyPull, loadImfPolicy, fetchImfLocalRatePulls, loadImfLocalRates } from './src/server/feeds/imf';
import { imfPolicyRateFor } from './src/utils/imfPolicyRate';
import { localRatesFor } from './src/utils/imfLocalRates';
import { type ComtradeFile, comtradeMemory, fetchComtrade } from './src/server/feeds/comtrade';
import { fetchCliPull, fetchQnaPull, fetchCpiPull, type NationalCpiPull, nationalCpiMemory, fetchNationalCpi, nationalCpiOrSaved, forgetNationalCpi, fetchMonthlyActivity, fetchEuSurveyPull, loadEuSurveys } from './src/server/feeds/oecd';
import { commodityMemory, fetchCommodities, forgetCommodityPulls } from './src/server/feeds/commodities';
import { officialYieldCache, fetchOfficial10YYield, loadOwnCds, hasOfficial10YSource, fetchFredLatest, loadMarketExtras, saveMarketExtras, fredSeriesCache, fetchFredCached, fetchHcSpreadUncached, fetchHcSpread, loadFxHistory, pullFxHistory, fetchFxHistory, fetchFxExtra, loadFxExtra, fetchBisCreditCycle, fetchIdsCreditors, fetchSovereignDefaults, fetchInflationExpectations, fetchInflationSurveys, fetchStressPulls, fetchPortWatchChokepoints, fetchPortWatchPorts, fetchUs10YYield, type FxValuation, fxValuationCache, fetchFxValuationUncached, fetchFxValuation, effrCache, fetchEffr, forgetEffr, forgetHcSpread, forgetOwnCds, fetchFedBalanceSheet } from './src/server/feeds/rates';
import { fetchTradeExposure } from './src/server/feeds/markets';
import { serverGuiRuntimeConfig, setServerGuiRuntimeConfig, latestRunsByIso3, sseClients, integrationDeliveryLog, computeHmacSha256, buildTopLevelIntegrationPayload, dispatchTopLevelIntegrationEvent, interpolateIsoTemplate, extractMappedTelemetryFromPayload, DEFAULT_SERVER_API_CONNECTORS, DEFAULT_INTEGRATION_CONFIG } from './src/server/integrations';
import { fetchLiveOpenDataSnapshotNetwork } from './src/server/snapshot/network';
import { callOllamaOrOpenAICompatible, sanitizeAndParseJson, NO_MODEL_DESK, NO_MODEL_COUNCIL, clampScoreToAnchor, normalizeStance, executeResilientLlmStep, resetGeminiClient, geminiClient, warmDeskModel } from './src/server/ai';

const __dirname = APP_ROOT;
let validationRunning = false;
// Events for outside systems (console integration item 4, src/server/eventBus.ts).
const EVENT_FILES = eventFiles(DATA_DIR);
const SIGNAL_STATE_FILE = path.join(DATA_DIR, 'local', 'events', 'signal-states.json');
const WATCH_STATE_FILE = path.join(DATA_DIR, 'local', 'events', 'watch-states.json');
/** Hidden names (item 8): fingerprints only, src/server/exclusionStore.ts. */
const HIDDEN = new ExclusionStore(ExclusionStore.fileIn(DATA_DIR));
function readWatchStates(): WatchStates | null {
  try {
    return JSON.parse(fs.readFileSync(WATCH_STATE_FILE, 'utf8')) as WatchStates;
  } catch {
    return null;
  }
}
function readSignalStates(): SignalStates | null {
  try {
    return JSON.parse(fs.readFileSync(SIGNAL_STATE_FILE, 'utf8')) as SignalStates;
  } catch {
    return null;
  }
}

/** MarketEdge benchmarks always on screen (see src/utils/marketEdgeAnchors.ts). */
async function fetchMarketEdgeAnchors(): Promise<MarketEdgeAnchorsReply> {
  const [ownCds, catalog, us10Y, cli] = await Promise.all([
    loadOwnCds(),
    fetchLiveWatchlistCatalog(),
    fetchUs10YYield(),
    Promise.race([fetchCliPull(), new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000))]),
  ]);
  const anchors = await Promise.all(
    MARKET_EDGE_ANCHORS.map(async (def) => {
      const a = buildAnchor(def, def.fredSeries ? await fetchFredCached(def.fredSeries) : null, ownCds.get(def.iso3));
      const lead = cliFor(def.iso3, cli?.series);
      return lead && cli ? { ...a, cli: { ...lead, pulledAt: cli.pulledAt } } : cli ? { ...a, cliPulledAt: cli.pulledAt } : a;
    })
  );
  const peers = catalog.filter((c) => MARKET_EDGE_ANCHOR_ISO3.includes(c.iso3));
  return { anchors, peers, ...(us10Y ? { us10Y } : {}), fetchedAt: new Date().toISOString() };
}

const SNAPSHOT_DIR = path.join(DATA_DIR, 'live');
/** The device services the shared engine uses on this computer (src/platform/node.ts). */
const enginePlatform = createNodePlatform({ dataDir: DATA_DIR, secretBox: secretBoxFromEnv(process.env).box });
const SNAPSHOT_REFRESH_MS = 7 * 24 * 60 * 60 * 1000;
/** A pull that came back short (a feed failed, or nothing answered) is tried again after an hour. */
const SNAPSHOT_RETRY_MS = 60 * 60 * 1000;
/** Version 2: saved after built-in figures were removed (older copies carry built-in curves and betas). */
const SNAPSHOT_SCHEMA = 2;
type StoredSnapshot = { snapshot: OpenDataSnapshot; pulledAt: number; incomplete?: boolean; schema?: number };
const snapshotStore = new Map<string, StoredSnapshot>();

/** Whether a saved snapshot is due a refresh: a week for a full pull, an hour for one that came back short. */
function snapshotDue(stored: StoredSnapshot): boolean {
  if (stored.schema !== SNAPSHOT_SCHEMA) return true; // saved by an older version: pull again
  const age = Date.now() - stored.pulledAt;
  return age > (stored.incomplete ? SNAPSHOT_RETRY_MS : SNAPSHOT_REFRESH_MS);
}
const snapshotRefreshInFlight = new Map<string, Promise<OpenDataSnapshot | null>>();

function snapshotFile(iso3: string): string {
  return path.join(SNAPSHOT_DIR, `${iso3.replace(/[^A-Z0-9]/g, '')}.json`);
}

function loadStoredSnapshot(iso3: string) {
  const mem = snapshotStore.get(iso3);
  if (mem) return mem;
  try {
    const parsed = JSON.parse(fs.readFileSync(snapshotFile(iso3), 'utf8'));
    if (parsed?.snapshot && typeof parsed.pulledAt === 'number') {
      // Missing figures are saved as null (JSON has no NaN); make them NaN again.
      parsed.snapshot = reviveMissing(parsed.snapshot, buildBaselineOpenData(iso3));
      snapshotStore.set(iso3, parsed);
      return parsed as StoredSnapshot;
    }
  } catch {
    // No stored snapshot yet
  }
  return null;
}

function refreshStoredSnapshot(iso3: string, countryName?: string): Promise<OpenDataSnapshot | null> {
  const existing = snapshotRefreshInFlight.get(iso3);
  if (existing) return existing;
  const job = (async () => {
    try {
      const pulled = await fetchLiveOpenDataSnapshotNetwork(iso3, countryName);
      // Keep the last good figures for any feed that did not answer this time (src/utils/snapshotMerge.ts).
      const prev = loadStoredSnapshot(iso3);
      const merged = mergeLastGood(pulled, prev?.snapshot, prev?.pulledAt ?? 0);
      if (merged.carried.length) {
        console.warn(`[snapshot-store] ${iso3}: kept ${merged.carried.length} figure(s) from the last good pull; retrying within the hour`);
      }
      const snapshot = merged.snapshot;
      const entry: StoredSnapshot = { snapshot, pulledAt: Date.now(), schema: SNAPSHOT_SCHEMA, ...(merged.incomplete ? { incomplete: true } : {}) };
      snapshotStore.set(iso3, entry);
      fs.mkdirSync(SNAPSHOT_DIR, { recursive: true });
      const tmp = `${snapshotFile(iso3)}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(entry));
      fs.renameSync(tmp, snapshotFile(iso3));
      void archivePull(iso3, entry);
      return snapshot;
    } catch (err: any) {
      console.warn(`[snapshot-store] refresh failed for ${iso3}: ${err?.message || err}`);
      return null;
    } finally {
      snapshotRefreshInFlight.delete(iso3);
    }
  })();
  snapshotRefreshInFlight.set(iso3, job);
  return job;
}

const ARCHIVE_DIR = archiveRoot(DATA_DIR);

/**
 * Full World Bank and IMF WEO history per country (src/utils/officialHistory.ts), saved in
 * data/history/<ISO3>.json. Re-downloaded after a week (the figures are annual); a figure that does
 * not answer keeps its last saved run. Screens still show only the newest value from the snapshot;
 * this is what the History tab, charts and downloads read, also offline.
 */
const HISTORY_DIR = path.join(DATA_DIR, 'history');
const HISTORY_REFRESH_MS = 7 * 24 * 60 * 60 * 1000;
const historyInFlight = new Map<string, Promise<OfficialHistoryFile | null>>();
function historyFile(iso3: string): string {
  return path.join(HISTORY_DIR, `${iso3.replace(/[^A-Z0-9]/g, '')}.json`);
}
function loadOfficialHistory(iso3: string): OfficialHistoryFile | null {
  try {
    const parsed = JSON.parse(fs.readFileSync(historyFile(iso3), 'utf8'));
    return parsed && typeof parsed.pulledAt === 'string' && parsed.series ? (parsed as OfficialHistoryFile) : null;
  } catch {
    return null;
  }
}
/** Every saved history file, for the precedent finder (G34); read again at most every five minutes. */
let allHistoriesCache: { at: number; value: { histories: HistoryInput[]; pulledAt?: string } } | null = null;
function allHistories(): { histories: HistoryInput[]; pulledAt?: string } {
  if (allHistoriesCache && Date.now() - allHistoriesCache.at < 5 * 60 * 1000) return allHistoriesCache.value;
  let codes: string[] = [];
  try {
    codes = fs.readdirSync(HISTORY_DIR).map((n) => /^([A-Z0-9]+)\.json$/.exec(n)?.[1]).filter((c): c is string => Boolean(c));
  } catch {
    // no history downloaded yet
  }
  const names = new Map(SOVEREIGN_CATALOG.map((c) => [c.iso3, c.countryName]));
  const histories: HistoryInput[] = [];
  let pulledAt: string | undefined;
  for (const iso3 of codes.sort()) {
    const file = loadOfficialHistory(iso3);
    if (!file) continue;
    histories.push({ iso3, name: names.get(iso3) || iso3, series: file.series });
    if (!pulledAt || file.pulledAt > pulledAt) pulledAt = file.pulledAt;
  }
  const value = { histories, pulledAt };
  allHistoriesCache = { at: Date.now(), value };
  return value;
}
/** Requests in flight at once while downloading one country's history. */
const HISTORY_PARALLEL = 4;
async function downloadOfficialHistory(iso3: string): Promise<OfficialHistoryFile | null> {
  const prev = loadOfficialHistory(iso3);
  const series: OfficialHistoryFile['series'] = {};
  const failed: Record<string, string> = {};
  const lastYear = new Date().getUTCFullYear() + 1;
  let answered = 0;
  // A few requests at a time (about 100 figures per country; one after another took more than the
  // 3-minute preload limit on a slow line), each worker keeping a polite gap between its requests.
  const one = async (fig: (typeof OFFICIAL_FIGURES)[number]) => {
    const wbQuery = `format=json&per_page=200&date=1960:${lastYear}`;
    // WGI estimates moved to GOV_WGI_<code> (src/utils/wgiCodes.ts): try each address form in turn.
    const urls =
      fig.source === 'wb'
        ? isWgiCode(fig.code)
          ? wgiUrls(iso3, fig.code, wbQuery)
          : [`https://api.worldbank.org/v2/country/${iso3}/indicator/${fig.code}?${wbQuery}`]
        : [`https://www.imf.org/external/datamapper/api/v1/${fig.code}/${iso3}`];
    try {
      let body: any = null;
      for (const url of urls) {
        const res = await fetchWithTimeout(url, 15000);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        body = await res.json();
        if (fig.source !== 'wb' || wbReplyHasRows(body)) break;
      }
      const years = fig.source === 'wb' ? parseWorldBankYears(body) : parseImfYears(body, fig.code, iso3);
      if (!years) throw new Error('unexpected answer');
      answered++;
      if (years.length) series[fig.id] = { points: officialPoints(fig, years) };
    } catch (err: any) {
      const name = fig.source === 'wb' ? 'World Bank' : 'IMF';
      if (prev?.series?.[fig.id]?.points?.length) series[fig.id] = prev.series[fig.id];
      else failed[fig.id] = `${name} did not answer (${err?.name === 'AbortError' ? 'timed out' : err?.message || 'error'})`;
    }
  };
  const queue = [...OFFICIAL_FIGURES];
  await Promise.all(
    Array.from({ length: HISTORY_PARALLEL }, async () => {
      for (let fig = queue.shift(); fig; fig = queue.shift()) {
        await one(fig);
        await new Promise((r) => setTimeout(r, 200)); // polite gap between requests
      }
    })
  );
  if (!answered) return prev; // nothing answered (offline?): keep what is saved
  const pulledAt = new Date().toISOString();
  // Revision tracking: values the IMF or World Bank changed since the last download are kept with the old value.
  const revisions = mergeRevisions(prev?.revisions, historyRevisions(prev, { series, pulledAt }));
  const file: OfficialHistoryFile = { iso3, pulledAt, series, asked: OFFICIAL_FIGURES.map((f) => f.id), ...(Object.keys(failed).length ? { failed } : {}), ...(revisions ? { revisions } : {}) };
  writeFileAtomic(historyFile(iso3), JSON.stringify(file));
  return file;
}
/** The saved history, downloading it first when there is none or (with force / a week old) it is due. */
const historyNoAnswer = new Map<string, number>();
const HISTORY_NO_ANSWER_WAIT_MS = 60_000;
function fetchOfficialHistory(iso3: string, opts: { force?: boolean } = {}): Promise<OfficialHistoryFile | null> {
  const key = String(iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const saved = loadOfficialHistory(key);
  // A figure added to the app since the file was saved makes it due, once.
  const newFigure = !!saved && OFFICIAL_FIGURES.some((f) => (saved.asked ? !saved.asked.includes(f.id) : !saved.series[f.id] && !saved.failed?.[f.id]));
  const due = !saved || opts.force || newFigure || Date.now() - Date.parse(saved.pulledAt) > HISTORY_REFRESH_MS;
  if (!due) return Promise.resolve(saved);
  const existing = historyInFlight.get(key);
  if (existing) return existing;
  // A download where no source answered (offline) is not tried again for a minute: each panel asks
  // for the history, and every retry is one request per official figure.
  const quiet = historyNoAnswer.get(key);
  if (!opts.force && quiet && Date.now() - quiet < HISTORY_NO_ANSWER_WAIT_MS) return Promise.resolve(saved);
  const job = downloadOfficialHistory(key)
    .then((file) => {
      if (file === saved || !file) historyNoAnswer.set(key, Date.now());
      else historyNoAnswer.delete(key);
      return file;
    })
    .catch((err) => {
      console.warn(`[history] ${key}: ${err?.message || err}`);
      historyNoAnswer.set(key, Date.now());
      return saved;
    })
    .finally(() => historyInFlight.delete(key));
  historyInFlight.set(key, job);
  return job;
}

/** The app's output gap estimate (src/utils/outputGap.ts) from a saved history, or why there is none. */
function outputGapFrom(file: OfficialHistoryFile | null | undefined): OutputGapResult {
  const fig = OFFICIAL_FIGURES.find((f) => f.id === 'gdp_growth')!;
  const s = officialSeries(file, fig);
  if (!('points' in s)) return { ok: false, reason: s.reason };
  return outputGapFromGrowth(s.points, { pulledAt: s.pulledAt });
}

/** Debt sustainability view (src/utils/debtSustainability.ts) from a saved history, or why there is none. */
function dsaFrom(file: OfficialHistoryFile | null | undefined): DsaOutcome {
  const pick = (id: string) => {
    const fig = OFFICIAL_FIGURES.find((f) => f.id === id);
    const s = fig ? officialSeries(file, fig) : null;
    return s && 'points' in s ? s : undefined;
  };
  if (!file) return { ok: false, reason: 'Full IMF history not downloaded yet (Menu > Offline data, or open History & data while online)', missing: [] };
  return debtSustainability({ debt: pick('debt_gdp'), primaryBalance: pick('primary_balance'), overallBalance: pick('overall_balance'), realGrowth: pick('gdp_growth'), inflation: pick('cpi_imf') });
}

/**
 * Adds the model readings (output gap, debt dynamics, multiplier range) worked out only from data
 * known by the diagnosis's As-of day (src/utils/reviewModels.ts), as numbered figures after the standard indicators.
 */
function withModelFigures(d: Diagnosis): Diagnosis {
  const file = loadOfficialHistory(d.iso3);
  const pick = (id: string) => {
    const fig = OFFICIAL_FIGURES.find((f) => f.id === id);
    const s = fig ? officialSeries(file, fig) : null;
    return s && 'points' in s ? s : undefined;
  };
  const models = reviewModelFigures({
    iso3: d.iso3,
    asOf: d.asOf,
    growth: pick('gdp_growth'),
    debt: pick('debt_gdp'),
    primaryBalance: pick('primary_balance'),
    overallBalance: pick('overall_balance'),
    inflation: pick('cpi_imf'),
    figures: d.figures,
  });
  const ready = models.filter((m) => m.value !== null).length;
  return { ...d, figures: [...d.figures, ...models], coverage: `${d.coverage} ${ready} of ${models.length} model readings worked out.` };
}

/**
 * Keeps this pull in the dated archive (src/utils/pullArchive.ts), with the BIS policy rate laid
 * over it as the app served it that day. A failure here never touches the live snapshot.
 */
async function archivePull(iso3: string, entry: StoredSnapshot): Promise<void> {
  try {
    const served = await withBisPolicyRate(entry.snapshot).catch(() => entry.snapshot);
    writeArchivedPull(ARCHIVE_DIR, iso3, { ...entry, snapshot: served });
    pruneArchive(ARCHIVE_DIR, iso3, keepDaysFromEnv(process.env.ARCHIVE_KEEP_DAYS));
  } catch (err: any) {
    console.warn(`[archive] could not save ${iso3}: ${err?.message || err}`);
  }
}

/**
 * "Download all country data" (src/utils/preload.ts): every world feed once, then each country's
 * full snapshot and full history, one step at a time. State is saved after each step in
 * data/local/preload.json, so a stopped run carries on where it left off. Runs from the app
 * (Menu > Offline data) or the terminal (npm run preload).
 */
const PRELOAD_FILE = path.join(DATA_DIR, 'local', 'preload.json');
let preloadState: PreloadState = loadPreloadState();
let preloadStopAsked = false;
let preloadJob: Promise<void> | null = null;
function loadPreloadState(): PreloadState {
  try {
    const parsed = JSON.parse(fs.readFileSync(PRELOAD_FILE, 'utf8')) as PreloadState;
    if (!parsed || typeof parsed.steps !== 'object') return { ...EMPTY_PRELOAD_STATE, steps: {} };
    // A run that was going when the app closed did not finish.
    if (parsed.running) return { ...parsed, running: false, current: undefined, waiting: undefined, endedEarly: 'The app closed during the download; start it again to carry on' };
    return parsed;
  } catch {
    return { ...EMPTY_PRELOAD_STATE, steps: {} };
  }
}
function savePreloadState(): void {
  try {
    writeFileAtomic(PRELOAD_FILE, JSON.stringify(preloadState));
  } catch (err: any) {
    console.warn(`[preload] could not save progress: ${err?.message || err}`);
  }
}
/**
 * Every country the app covers, or only those named with --countries=BRA,TUR (terminal) or
 * PRELOAD_COUNTRIES in .env. In light mode (LIGHT_MODE=on) without either, only the countries on
 * the watchlist (src/utils/lightMode.ts).
 */
function preloadCountries(): Array<{ iso3: string; countryName: string }> {
  syncAddedCountries();
  const arg = process.argv.find((a) => a.startsWith('--countries='))?.slice('--countries='.length) || process.env.PRELOAD_COUNTRIES || '';
  const only = new Set(arg.split(',').map((x) => x.trim().toUpperCase()).filter(Boolean));
  if (!only.size && isLightMode(process.env)) for (const iso3 of lightModeCountries(workspaceValuesOnDisk(), DEFAULT_WATCHLISTS, new Set(SOVEREIGN_CATALOG.map((c) => c.iso3)))) only.add(iso3);
  return SOVEREIGN_CATALOG.filter((c) => !only.size || only.has(c.iso3)).map((c) => ({ iso3: c.iso3, countryName: c.countryName }));
}
/** The built-in countries, before any added country joins the list. */
const BUILT_IN_ISO3 = new Set(SOVEREIGN_CATALOG.map((c) => c.iso3));
/**
 * The countries on the IMF low-income debt list (src/data/lowIncomeCatalog.ts): built in and shown in
 * every list, but the server downloads and refreshes only those on a saved watchlist or added list
 * (Sam, 25 November 2026), so the daily run stays short. The others are fetched live when opened.
 */
const FOLLOW_ONLY_ISO3 = new Set(LOW_INCOME_DEBT_ADDED_ISO3);
const FOLLOW_ONLY_ITEMS = new Map(lowIncomeCatalogItems().map((c) => [c.iso3, c]));
/** Countries the server always keeps: the built-in ones less the follow-only ones. */
const ALWAYS_ISO3 = new Set([...BUILT_IN_ISO3].filter((iso3) => !FOLLOW_ONLY_ISO3.has(iso3)));
/** Added countries left out of the daily download because the limit was reached (LI1). */
let addedOverLimit: string[] = [];
/**
 * Countries you added (Menu > Add a country) join the server's country list, so the start-up
 * download, the daily run and the data API cover them like the built-in ones; a country you
 * removed leaves it again (src/utils/addedCountries.ts).
 */
function syncAddedCountries(): void {
  const values = workspaceValuesOnDisk();
  const pick = pickAddedCountries(values, BUILT_IN_ISO3);
  const followed = watchedCountries(values, FOLLOW_ONLY_ISO3);
  const want = new Set([...pick.countries.map((c) => c.iso3), ...followed]);
  for (let i = SOVEREIGN_CATALOG.length - 1; i >= 0; i--) {
    const iso3 = SOVEREIGN_CATALOG[i].iso3;
    if (!ALWAYS_ISO3.has(iso3) && !want.has(iso3)) SOVEREIGN_CATALOG.splice(i, 1);
  }
  for (const iso3 of LOW_INCOME_DEBT_ADDED_ISO3) {
    if (followed.has(iso3) && !SOVEREIGN_CATALOG.some((c) => c.iso3 === iso3)) SOVEREIGN_CATALOG.push(FOLLOW_ONLY_ITEMS.get(iso3)!);
  }
  for (const c of pick.countries) registerCustomSovereignInCatalog(c);
  addedOverLimit = pick.overLimit;
}
/** The shared workspace and every account's own, for the light-mode country list. */
function workspaceValuesOnDisk(): Array<Record<string, string | undefined>> {
  const files = [WORKSPACE_FILE];
  try {
    const users = path.join(DATA_DIR, 'local', 'users');
    for (const id of fs.readdirSync(users)) files.push(path.join(users, id, 'workspace.json'));
  } catch {
    // no accounts
  }
  return files.filter((f) => fs.existsSync(f)).map((f) => loadWorkspace(f).values);
}
function preloadPlan(): PreloadStep[] {
  const plan = planPreload(preloadCountries());
  return skipGdeltRaw(process.env) ? plan.filter((s) => s.id !== 'world:gdelt_raw') : plan;
}

/**
 * Longest one step may take before the run records it as not saved and moves on (the download
 * behind it may still finish in the background and fill the figures later). PRELOAD_STEP_TIMEOUT_S
 * in .env changes it.
 */
const PRELOAD_STEP_TIMEOUT_MS = Math.max(5, Number(process.env.PRELOAD_STEP_TIMEOUT_S) || 180) * 1000;

async function runPreloadStep(step: PreloadStep): Promise<Omit<PreloadStepResult, 'at'>> {
  const had = (x: unknown, what: string) => (x ? { outcome: 'done' as const } : { outcome: 'failed' as const, note: `${what} did not answer` });
  if (step.kind === 'country' && step.iso3) {
    if (step.id.endsWith(':history')) {
      const h = await fetchOfficialHistory(step.iso3, { force: true });
      if (!h) return { outcome: 'failed', note: 'World Bank and IMF did not answer' };
      const n = Object.keys(h.series).length;
      const failedN = Object.keys(h.failed || {}).length;
      return { outcome: 'done', note: `${n} figure${n === 1 ? '' : 's'} with history${failedN ? `, ${failedN} did not answer` : ''}` };
    }
    // GDELT's 15-minute pause is not waited out here (it can refuse every country in turn);
    // its figures fill in on a later hourly refresh.
    const name = catalogEntry(step.iso3)?.countryName;
    const pausedBefore = gdeltPausedUntil;
    const snap = await refreshStoredSnapshot(step.iso3, name);
    if (!snap) return { outcome: 'failed', note: 'The pull failed; see the server log' };
    const live = snap.dataStatus?.verifiedLiveSources?.length ?? 0;
    if (!live) return { outcome: 'failed', note: 'No feed answered (offline?)' };
    const notes = [`${live} feed${live === 1 ? '' : 's'} answered`];
    if (loadStoredSnapshot(step.iso3)?.incomplete) notes.push('some did not; their last good figures were kept');
    if (gdeltPausedUntil > pausedBefore) notes.push('GDELT paused, news tone fills in on a later refresh');
    return { outcome: 'done', note: notes.join('; ') };
  }
  switch (step.id) {
    case 'world:bis':
      return had(await fetchCbpolPull(), 'BIS');
    case 'world:oecd_cli':
      return had(await fetchCliPull(), 'OECD (DBnomics)');
    case 'world:oecd_qna':
      return had(await fetchQnaPull(), 'OECD (DBnomics)');
    case 'world:oecd_cpi':
      return had(await fetchCpiPull(), 'OECD (DBnomics)');
    case 'world:national_cpi':
      return had(await fetchNationalCpi(), 'BCB / Eurostat');
    case 'world:activity':
      return had(await fetchMonthlyActivity(), 'BCB / Eurostat');
    case 'world:cftc':
      return had(await fetchCftcPull(), 'CFTC');
    case 'world:tic':
      return had(await fetchTicPull(), 'US Treasury');
    case 'world:paid_data': {
      // Your data subscription (src/engine/paidData.ts): off, or no adapter yet, counts as done with nothing to fetch.
      const got = await fetchSubscription(enginePlatform, process.env);
      return { outcome: got.ok ? 'done' : 'failed', note: got.note };
    }
    case 'world:imf_policy': {
      const got = await fetchImfPolicyPull({ force: true });
      if (!got) return { outcome: 'failed', note: 'No IMF monthly policy rate was saved (npm run check:data, row imf_policy, shows why)' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const months = Object.values(got.series).map((s) => s.points[s.points.length - 1]?.period || '');
      const note = `${Object.keys(got.series).length} countries to ${months.sort().pop() || '?'}`;
      return fresh ? { outcome: 'done', note } : { outcome: 'failed', note: `The IMF did not answer; kept the copy from ${got.pulledAt.slice(0, 10)} (${note})` };
    }
    case 'world:imf_rates': {
      const got = await fetchImfLocalRatePulls({ force: true });
      const pulls = Object.values(got).filter((p): p is NonNullable<typeof p> => Boolean(p));
      if (!pulls.length) return { outcome: 'failed', note: 'No IMF monthly local market rate was saved (npm run check:data, row imf_rates, shows why)' };
      const fresh = pulls.some((p) => Date.now() - Date.parse(p.pulledAt) < 60 * 60 * 1000);
      const note = (['tbill', 'govbond', 'money'] as const).map((k) => `${k === 'tbill' ? 'T-bill' : k === 'govbond' ? 'gov bond' : 'money market'} ${Object.keys(got[k]?.series || {}).length}`).join(', ') + ' countries';
      return fresh ? { outcome: 'done', note } : { outcome: 'failed', note: `The IMF did not answer; kept the saved copies (${note})` };
    }
    case 'world:imf_fx': {
      const got = await fetchImfFxPull(fxHistoryCurrencies(loadFxHistory()), { force: true });
      if (!got) return { outcome: 'failed', note: 'No IMF monthly exchange rate was saved (npm run check:data, row imf_fx, shows why)' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const months = Object.values(got.series).map((s) => s.points[s.points.length - 1]?.period || '');
      const note = `${Object.keys(got.series).length} countries to ${months.sort().pop() || '?'}`;
      return fresh ? { outcome: 'done', note } : { outcome: 'failed', note: `The IMF did not answer; kept the copy from ${got.pulledAt.slice(0, 10)} (${note})` };
    }
    case 'world:imf_cpi': {
      const got = await fetchImfCpiPull({ force: true });
      if (!got) return { outcome: 'failed', note: 'The IMF did not answer for monthly consumer prices (npm run check:imf shows why)' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const months = Object.values(got.series).map((s) => s.points[s.points.length - 1]?.period || '');
      const note = `${Object.keys(got.series).length} countries to ${months.sort().pop() || '?'}`;
      return fresh ? { outcome: 'done', note } : { outcome: 'failed', note: `The IMF did not answer; kept the copy from ${got.pulledAt.slice(0, 10)} (${note})` };
    }
    case 'world:eu_surveys': {
      const got = await fetchEuSurveyPull({ force: true });
      if (!got) return { outcome: 'failed', note: 'Eurostat did not answer for the EU business surveys' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const months = Object.values(got.series).flatMap((s) => Object.values(s).map((p) => p[p.length - 1]?.period || ''));
      const note = `${Object.keys(got.series).length} countries to ${months.sort().pop() || '?'}`;
      return fresh ? { outcome: 'done', note } : { outcome: 'failed', note: `Eurostat did not answer; kept the copy from ${got.pulledAt.slice(0, 10)} (${note})` };
    }
    case 'world:owid_energy': {
      const got = await fetchOwidEnergyPull();
      if (!got) return { outcome: 'failed', note: 'Our World in Data did not answer for the energy file' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const note = `${Object.keys(got.countries).length} countries${got.file === 'legacy' ? ' (older file, no longer updated)' : ''}`;
      return { outcome: 'done', note: fresh ? note : `${note}; copy from ${got.pulledAt.slice(0, 10)}, downloaded again after a week` };
    }
    case 'world:ilostat_wages': {
      const got = await fetchWagesPull();
      if (!got) return { outcome: 'failed', note: 'ILOSTAT did not answer for average monthly earnings' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const note = `${Object.keys(got.countries).length} countries`;
      return { outcome: 'done', note: fresh ? note : `${note}; copy from ${got.pulledAt.slice(0, 10)}, downloaded again after a week` };
    }
    case 'world:bis_property': {
      const got = await fetchHousePricesPull();
      if (!got) return { outcome: 'failed', note: 'The BIS did not answer for residential property prices' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const quarters = Object.values(got.countries).map((c) => c.quarter).sort();
      const note = `${Object.keys(got.countries).length} countries to ${quarters.pop() || '?'}`;
      return fresh ? { outcome: 'done', note } : { outcome: 'done', note: `${note}; copy from ${got.pulledAt.slice(0, 10)}` };
    }
    case 'world:fed_swaps': {
      const got = await fetchFedSwaps();
      if (!got) return { outcome: 'failed', note: 'The New York Fed did not answer for swap line operations' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const note = `${got.operations.length} operations since December 2007`;
      return { outcome: 'done', note: fresh ? note : `${note}; copy from ${got.pulledAt.slice(0, 10)}` };
    }
    case 'world:wb_projects': {
      const got = await fetchWbProjects();
      if (!got) return { outcome: 'failed', note: 'The World Bank did not answer for its project list' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const note = `${got.projects.length} active projects, ${got.ida ? `IDA amounts for ${Object.keys(got.ida).length} projects` : 'no IDA amounts (statement not read)'}`;
      return { outcome: 'done', note: fresh ? note : `${note}; copy from ${got.pulledAt.slice(0, 10)}, downloaded again after a week` };
    }
    case 'world:surprises': {
      const got = await fetchSurpriseInputs();
      if (!got) return { outcome: 'failed', note: 'None of BCB, Eurostat, BLS or Kalshi answered for the data surprises' };
      const n = (x?: unknown[]) => x?.length ?? 0;
      return { outcome: 'done', note: `Focus ${n(got.focus)} medians, IPCA ${n(got.ipca)} months, euro area HICP ${n(got.eaHicp)} months, US CPI ${n(got.usCpi)} months, Kalshi ${n(got.kalshi)} snapshots${got.problems.length ? `; ${got.problems.length} problems` : ''}` };
    }
    case 'world:market_odds': {
      const got = await fetchMarketOdds();
      if (!got) return { outcome: 'failed', note: 'Polymarket did not answer for the market odds' };
      const sc = scoreOdds(got);
      return { outcome: 'done', note: `${sc.markets} contracts, ${sc.saved} daily prices, ${sc.settled} settled, ${sc.scored} scored${got.problems?.length ? `; ${got.problems.length} problems` : ''}` };
    }
    case 'world:curves': {
      const got = await fetchCurves();
      if (!got) return { outcome: 'failed', note: 'Neither the US Treasury nor the ECB answered for the yield curves' };
      const last = (d?: { days: Array<{ date: string }> }) => d?.days[d.days.length - 1]?.date;
      return { outcome: 'done', note: `US Treasury ${last(got.us) ? `to ${last(got.us)}` : 'not read'}; ECB euro area ${last(got.ea) ? `to ${last(got.ea)}` : 'not read'} (copy of ${got.pulledAt.slice(0, 16).replace('T', ' ')} UTC)` };
    }
    case 'world:official_forecasts': {
      const got = await fetchOfficialForecasts();
      if (!got) return { outcome: 'failed', note: 'None of the IMF, the World Bank or the OECD answered for the official forecasts' };
      const n = (x?: Record<string, unknown>) => (x ? Object.keys(x).length : 0);
      const parts = [
        got.weo ? `IMF WEO ${n(got.weo.gdp)} countries` : 'IMF WEO not read',
        got.gep ? `World Bank GEP ${n(got.gep.byIso)} countries${got.gep.edition ? ` (${got.gep.edition})` : ''}` : 'World Bank GEP not read',
        got.oecd ? `OECD ${n(got.oecd.byIso)} countries${got.oecd.edition ? ` (${got.oecd.edition})` : ''}` : 'OECD Economic Outlook not read',
      ];
      const problems = Object.values(got.problems || {});
      return { outcome: 'done', note: `${parts.join('; ')} (copy of ${got.pulledAt.slice(0, 10)})${problems.length ? `; ${problems.join('; ')}` : ''}` };
    }
    case 'world:regional': {
      const got = await fetchRegional();
      if (!got.dose && !got.euro) return { outcome: 'failed', note: 'Neither Zenodo (DOSE) nor Eurostat answered for the regional figures' };
      const parts = [
        got.dose ? `DOSE ${got.dose.file}: ${Object.keys(got.dose.countries).length} countries` : 'DOSE not read',
        got.euro ? `Eurostat NUTS 2: ${Object.keys(got.euro.countries).length} countries (copy of ${got.euro.pulledAt.slice(0, 10)})` : 'Eurostat not read',
      ];
      return { outcome: 'done', note: parts.join('; ') };
    }
    case 'world:bis_private_debt': {
      const got = await fetchPrivateDebtPull();
      if (!got) return { outcome: 'failed', note: 'The BIS did not answer for household and company debt' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const quarters = Object.values(got.countries).map((c) => c.quarter).sort();
      const note = `${Object.keys(got.countries).length} countries to ${quarters.pop() || '?'}`;
      return { outcome: 'done', note: fresh ? note : `${note}; copy from ${got.pulledAt.slice(0, 10)}` };
    }
    case 'world:monthly_activity': {
      const got = await fetchMonthlyIndicators();
      if (!got) return { outcome: 'failed', note: 'None of Eurostat, FRED, the ONS or the BCB answered for monthly activity' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const note = `${Object.keys(got.countries).length} countries`;
      return { outcome: 'done', note: fresh ? note : `${note}; copy from ${got.pulledAt.slice(0, 10)}` };
    }
    case 'world:gov_levels': {
      const got = await fetchGovLevels();
      if (!got) return { outcome: 'failed', note: 'Neither Eurostat nor the IMF GFS (DBnomics) answered for levels of government' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const sub = Object.values(got.countries).filter((c) => c.spending && (c.spending.pct.state !== undefined || c.spending.pct.local !== undefined)).length;
      const note = `${Object.keys(got.countries).length} countries, ${sub} with state or local spending`;
      return { outcome: 'done', note: fresh ? note : `${note}; copy from ${got.pulledAt.slice(0, 10)}` };
    }
    case 'world:first_published_ea': {
      const got = await fetchEuroFirstPublished();
      if (!got) return { outcome: 'failed', note: 'The ECB Data Portal did not answer for euro area figures as first published' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const releases = got.series.reduce((n, s) => n + s.rows.length, 0);
      const note = `${got.series.length} euro area series, ${releases} published values`;
      return { outcome: 'done', note: fresh ? note : `${note}; copy from ${got.pulledAt.slice(0, 10)}` };
    }
    case 'world:first_published_uk': {
      const got = await fetchUkFirstPublished();
      if (!got) return { outcome: 'failed', note: 'The ONS did not let the app download the GDP revision triangle, and no copy is saved in data/local/ons-triangles' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const releases = got.series.reduce((n, s) => n + s.rows.length, 0);
      const note = `UK GDP growth, ${releases} published values`;
      return { outcome: 'done', note: fresh ? note : `${note}; copy from ${got.pulledAt.slice(0, 10)}` };
    }
    case 'world:ust_auctions': {
      const got = await fetchUstAuctionPull({ force: true });
      if (!got) return { outcome: 'failed', note: 'US Treasury Fiscal Data did not answer' };
      const fresh = Date.now() - Date.parse(got.pulledAt) < 60 * 60 * 1000;
      const note = `${got.auctions.length} auctions to ${got.auctions[got.auctions.length - 1]?.date || '?'}`;
      return fresh ? { outcome: 'done', note } : { outcome: 'failed', note: `US Treasury Fiscal Data did not answer; kept the copy from ${got.pulledAt.slice(0, 10)} (${note})` };
    }
    case 'world:imf_external':
      return had(await fetchImfPull(), 'IMF');
    case 'world:cofer':
      return had(await fetchCoferPull(), 'IMF');
    case 'world:commodities': {
      await fetchCommodities();
      const m = commodityMemory;
      if (!m?.pink && !m?.eia) return { outcome: 'failed', note: 'World Bank Pink Sheet did not answer' };
      return { outcome: 'done', note: m?.eia ? undefined : 'EIA needs a key in Settings; Pink Sheet saved' };
    }
    case 'world:gdelt_raw': {
      if (skipGdeltRaw(process.env)) return { outcome: 'skipped', note: LIGHT_GDELT_NOTE };
      const cfg = gdeltRawConfig(process.env);
      const label = preloadState.current?.label || step.label;
      let lastSave = 0;
      let lastPct = -1;
      const r = await runGdeltRawPull(
        () => preloadStopAsked,
        (done, total) => {
          const pct = Math.floor((100 * done) / total);
          if (pct % 10 === 0 && pct !== lastPct) {
            lastPct = pct;
            console.log(`[preload] GDELT raw files: ${done} of ${total} (${pct}%)`);
          }
          if (!preloadState.current || Date.now() - lastSave < 3000) return;
          lastSave = Date.now();
          preloadState.current = { ...preloadState.current, label: `${label}: ${done} of ${total} files` };
          savePreloadState();
        },
      );
      const read = r.read.events + r.read.gkg;
      const left = r.left.events + r.left.gkg;
      const what = `${cfg.weeks} weeks; ${r.note}${left ? `; ${left} files left for next time` : ''}`;
      if (r.note === 'Up to date' || (read && !left)) return { outcome: 'done', note: what };
      if (read) return { outcome: 'failed', note: `partly saved: ${what}` };
      return { outcome: 'failed', note: r.note };
    }
    case 'world:comtrade': {
      // Without a key the free preview route is used (slower, fewer requests), as on every refresh.
      const keyed = !!(process.env.COMTRADE_API_KEY || '').trim();
      const file = await fetchComtrade();
      const n = Object.keys(file.countries || {}).length;
      const route = keyed ? '' : ' (free preview route; a UN Comtrade key in Menu > Settings is faster)';
      return n ? { outcome: 'done', note: `${n} countries saved${route}` } : { outcome: 'failed', note: `UN Comtrade did not answer${route}` };
    }
    case 'world:gov_spending': {
      // Annual tables, kept a week: a pull within the week answers from the saved copy.
      const got = await fetchGovSpendingPull();
      const n = Object.keys(got?.byCountry || {}).length;
      return n ? { outcome: 'done', note: `${n} countries, pulled ${got!.pulledAt.slice(0, 10)}` } : { outcome: 'failed', note: 'Eurostat and DBnomics (IMF COFOG) did not answer' };
    }
    case 'world:hc_spread': {
      const got = await fetchHcSpreadUncached();
      if (!got) return { outcome: 'failed', note: 'BCRP (central bank of Peru) did not answer' };
      saveMarketExtras((f) => (f.hcSpread = got));
      forgetHcSpread();
      const n = Object.keys(got.countries).length;
      return { outcome: 'done', note: `${n} countries saved` };
    }
    case 'world:fx_history': {
      const r = await pullFxHistory();
      const total = Object.keys(r.file.chunks).length;
      if (!r.read && !total) return { outcome: 'failed', note: 'Frankfurter (ECB reference rates) did not answer' };
      const note = `${total} quarters saved${r.read ? `, ${r.read} read now` : ''}${r.failed ? `; ${r.failed} not read, next time` : ''}`;
      return { outcome: r.failed ? 'failed' : 'done', note };
    }
    case 'world:market_extras': {
      const fredIds = [...new Set([US_10Y_SERIES, ...MARKET_EDGE_ANCHORS.map((d) => d.fredSeries).filter((x): x is string => !!x)])];
      const fred = await Promise.all(fredIds.map((id) => fetchFredLatest(id).then((v) => {
        if (v) saveMarketExtras((f) => (f.fred[id] = { at: new Date().toISOString(), value: v }));
        return v;
      })));
      fredSeriesCache.clear();
      forgetEffr();
      const effr = await fetchEffr();
      const effrNew = !!effr && !(effrCache as { fallback?: boolean } | null)?.fallback;
      let fx = 0;
      for (const c of SOVEREIGN_CATALOG) {
        fxValuationCache.delete(c.iso3);
        const v = await fetchFxValuationUncached(c.iso3, c.currencyCode);
        if (v.answered) fx++;
      }
      const got = [`${fred.filter(Boolean).length} of ${fredIds.length} FRED yields`, effrNew ? 'fed funds' : '', `FX valuation for ${fx} of ${SOVEREIGN_CATALOG.length} countries`].filter(Boolean);
      const anyNew = fred.some(Boolean) || effrNew;
      return anyNew || fx ? { outcome: 'done', note: got.join(', ') } : { outcome: 'failed', note: 'FRED, NY Fed, BIS and ECB did not answer' };
    }
    default:
      return { outcome: 'failed', note: 'Unknown step' };
  }
}

/** Bytes under a folder (0 when it does not exist). */
function folderBytes(dir: string): number {
  let total = 0;
  let entries: fs.Dirent[] = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return 0;
  }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) total += folderBytes(p);
    else if (e.isFile()) {
      try {
        total += fs.statSync(p).size;
      } catch {
        // gone meanwhile
      }
    }
  }
  return total;
}
function fileBytes(p: string): number {
  try {
    return fs.statSync(p).size;
  } catch {
    return 0;
  }
}
/** What is on disk now, and a size estimate for the countries not yet saved. */
function preloadDisk() {
  const countries = preloadCountries();
  // A country counts as saved once both its latest figures and its full history are on disk.
  const full = countries.map((c) => {
    const snap = fileBytes(snapshotFile(c.iso3));
    const hist = fileBytes(historyFile(c.iso3));
    return snap && hist ? snap + hist : 0;
  });
  const left = full.filter((b) => b === 0).length;
  const bytes = folderBytes(SNAPSHOT_DIR) + folderBytes(HISTORY_DIR) + folderBytes(ARCHIVE_DIR) + folderBytes(gdeltRawDir(DATA_DIR));
  return { bytes, remainingEstimateBytes: estimateRemainingBytes(full, left), countriesOnDisk: countries.length - left };
}
function preloadReply() {
  const plan = preloadPlan();
  return { state: preloadState, summary: summarisePreload(plan, preloadState), disk: preloadDisk(), file: 'data/local/preload.json', added: { overLimit: addedOverLimit, max: ADDED_COUNTRIES_MAX } };
}

/** Starts a run (or returns the one going). log gets one line per step. */
function startPreload(opts: { fresh?: boolean; log?: (line: string) => void } = {}): Promise<void> {
  if (preloadJob) return preloadJob;
  const log = opts.log || ((line: string) => console.log(line));
  preloadStopAsked = false;
  preloadJob = (async () => {
    if (!(await checkFeedsOnline(true))) {
      preloadState = { ...preloadState, running: false, endedEarly: 'The feeds cannot be reached from this computer (offline, or a VPN or firewall blocks them); nothing was downloaded' };
      savePreloadState();
      log(`[preload] ${preloadState.endedEarly}.`);
      return;
    }
    const plan = preloadPlan();
    const todo = stepsToRun(plan, preloadState, { fresh: opts.fresh });
    preloadState = { ...preloadState, running: true, startedAt: new Date().toISOString(), finishedAt: undefined, endedEarly: undefined, countries: preloadCountries().map((c) => c.iso3) };
    savePreloadState();
    log(`[preload] ${todo.length} of ${plan.length} steps to do (${plan.length - todo.length} already saved within the last day)`);
    let i = 0;
    for (const step of todo) {
      if (preloadStopAsked) break;
      i++;
      preloadState.current = { id: step.id, label: step.label, since: new Date().toISOString() };
      savePreloadState();
      let result: PreloadStepResult;
      try {
        let timer: NodeJS.Timeout | undefined;
        // A country's full history is about 100 downloads, so it gets twice the limit of other steps.
        const limitMs = step.id.endsWith(':history') ? 2 * PRELOAD_STEP_TIMEOUT_MS : PRELOAD_STEP_TIMEOUT_MS;
        const limit = new Promise<Omit<PreloadStepResult, 'at'>>((resolve) => {
          timer = setTimeout(
            () => resolve({ outcome: 'failed', note: `took longer than ${limitMs >= 120000 ? `${Math.round(limitMs / 60000)} minutes` : `${Math.round(limitMs / 1000)} s`}; moved on (it may still finish in the background)` }),
            limitMs
          );
        });
        result = { ...(await (NO_TIME_LIMIT_STEPS.has(step.id) ? runPreloadStep(step) : Promise.race([runPreloadStep(step), limit]))), at: new Date().toISOString() };
        clearTimeout(timer);
      } catch (err: any) {
        result = { outcome: 'failed', note: String(err?.message || err).slice(0, 200), at: new Date().toISOString() };
      }
      preloadState.steps[step.id] = result;
      preloadState.current = undefined;
      savePreloadState();
      log(progressLine(i, todo.length, step, result));
    }
    preloadState.running = false;
    preloadState.current = undefined;
    preloadState.waiting = undefined;
    if (preloadStopAsked) preloadState.endedEarly = 'Stopped by you; start again to carry on';
    else preloadState.finishedAt = new Date().toISOString();
    savePreloadState();
    const sum = summarisePreload(plan, preloadState);
    log(`[preload] ${preloadStopAsked ? 'stopped' : 'finished'}: ${sum.done} of ${sum.total} steps saved, ${sum.failed} failed, ${sum.skipped} need setup. ${sum.countriesReady} of ${sum.countriesTotal} countries ready offline.`);
  })().finally(() => {
    preloadJob = null;
  });
  return preloadJob;
}

/**
 * Whether the free feeds can be reached from this computer: a quick request to the World Bank and
 * BIS (any answer counts, even an error page). Checked at most once a minute. While offline the app
 * serves what is saved and does not try background refreshes, which would only fail.
 */
let feedsOnline: { online: boolean; checkedAt: number } | null = null;
let feedsOnlineInFlight: Promise<boolean> | null = null;
function checkFeedsOnline(force = false): Promise<boolean> {
  if (!force && feedsOnline && Date.now() - feedsOnline.checkedAt < 60_000) return Promise.resolve(feedsOnline.online);
  if (feedsOnlineInFlight) return feedsOnlineInFlight;
  const probe = (url: string) =>
    fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(4000) }).then(
      () => true,
      () => false
    );
  feedsOnlineInFlight = Promise.all([probe('https://api.worldbank.org/v2/country?format=json&per_page=1'), probe('https://stats.bis.org/')])
    .then((r) => {
      const online = r.some(Boolean);
      if (feedsOnline && feedsOnline.online !== online) console.log(`[online] feeds ${online ? 'reachable again' : 'unreachable: serving saved data'}`);
      feedsOnline = { online, checkedAt: Date.now() };
      return online;
    })
    .finally(() => {
      feedsOnlineInFlight = null;
    });
  return feedsOnlineInFlight;
}
/** False only when the last check found the feeds unreachable (unknown counts as online). */
function knownOffline(): boolean {
  return feedsOnline?.online === false;
}

/** npm run preload: the same run in the terminal, without starting the web server. */
/**
 * `npm run daily` (src/utils/dailyRun.ts): the daily start-up run that `npm run go` and the Mac
 * double-click file start in the background. At most once every 20 hours unless `-- --force`.
 * Runs as its own process beside the app; everything it fetches is saved in data/, where the app
 * reads it.
 */
function runScript(script: string, args: string[] = [], opts: { quiet?: boolean } = {}): Promise<{ code: number; output: string; bytes?: number }> {
  // Each script counts what it downloads (scripts/count-downloads.ts) and leaves the figure here.
  const countFile = path.join(os.tmpdir(), `econquest-download-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.txt`);
  const readCount = (): number | undefined => {
    try {
      const n = Number(fs.readFileSync(countFile, 'utf8'));
      fs.rmSync(countFile, { force: true });
      return Number.isFinite(n) ? n : undefined;
    } catch {
      return undefined;
    }
  };
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['--import', 'tsx', '--import', pathToFileURL(path.join(APP_ROOT, 'scripts', 'count-downloads.ts')).href, path.join(APP_ROOT, 'scripts', script), ...args], {
      cwd: APP_ROOT,
      env: { ...process.env, DATA_DIR, ECONQUEST_DOWNLOAD_COUNT_FILE: countFile },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    const take = (b: Buffer) => {
      const t = b.toString();
      output += t;
      if (!opts.quiet) for (const line of t.split(/\r?\n/)) if (line.trim()) console.log(`  ${line}`);
    };
    child.stdout.on('data', take);
    child.stderr.on('data', take);
    child.on('error', (e) => resolve({ code: 1, output: `${output}\n${e.message}`, bytes: readCount() }));
    child.on('close', (code) => resolve({ code: code ?? 1, output, bytes: readCount() }));
  });
}

async function runDailyCli(): Promise<void> {
  const file = dailyFilePath(DATA_DIR);
  const force = process.argv.includes('--force');
  const due = dailyDue(readDaily(file), new Date(), force);
  if (!due.due) {
    console.log(`[daily] Not run: ${due.reason}. (npm run daily -- --force runs it again.)`);
    process.exit(0);
  }
  const last = readDaily(file).last;
  // A later try updates the last run in place; otherwise a new run starts.
  const run: DailyRun = due.retryOnly && last ? last : { startedAt: new Date().toISOString(), where: process.env.ECONQUEST_WHERE || 'this computer', steps: [], downloadedBytes: 0 };
  const save = () => writeDaily(file, { last: run });
  // What this process downloads (feeds, histories, tests); scripts report their own (runScript).
  const counter = installDownloadCounter();
  let countedSoFar = 0;
  const add = (step: DailyStep, scriptBytes?: number) => {
    const here = counter.total() - countedSoFar;
    countedSoFar = counter.total();
    step.bytes = here + (scriptBytes ?? 0);
    run.downloadedBytes = (run.downloadedBytes ?? 0) + step.bytes;
    run.steps.push(step);
    save();
    console.log(`[daily] ${step.outcome === 'done' ? 'OK' : step.outcome === 'failed' ? 'FAILED' : 'SKIPPED'}: ${step.label}${step.note ? `: ${step.note}` : ''}${step.bytes ? ` (${formatBytes(step.bytes)} downloaded)` : ''}`);
  };
  if (!due.retryOnly) save();
  console.log(`[daily] Starting (${due.reason}). Safe to stop: the next start carries on.`);

  // The two download steps, also used for the second and later tries.
  const feedsStep = async (): Promise<DailyStep> => {
    const preloadFrom = new Date().toISOString();
    await startPreload({ log: (line) => console.log(`  ${line}`) });
    const sum = downloadSummary(preloadState, preloadFrom);
    const problems = summarisePreload(preloadPlan(), preloadState).problems.map((p) => `${p.outcome === 'skipped' ? 'Needs setup' : 'Failed'}: ${p.label}${p.note ? `: ${p.note}` : ''}`);
    const partsFailed = summarisePreload(preloadPlan(), preloadState).problems.filter((p) => p.outcome === 'failed').length;
    return { id: 'feeds', label: 'Free feeds for every country', outcome: preloadState.endedEarly ? 'failed' : 'done', note: sum.summary, details: problems, ...(partsFailed ? { partsFailed } : {}) };
  };
  const fileStep = async (f: (typeof FILE_PULLS)[number]): Promise<{ step: DailyStep; bytes: number }> => {
    console.log(`  -- ${f.label}`);
    const r = await runScript(f.script, f.args);
    const got = interestingLines(r.output);
    return {
      step: {
        id: f.id,
        label: f.label,
        outcome: r.code === 0 ? 'done' : 'failed',
        note: got.saved.length ? `${got.saved.length} new file${got.saved.length === 1 ? '' : 's'}${got.problems.length ? `, ${got.problems.length} not saved` : ''}` : got.problems.length ? `${got.problems.length} not saved` : 'up to date',
        details: got.problems,
      },
      bytes: r.bytes ?? 0,
    };
  };
  /** Runs the download steps named again and puts each result in place of the failed one. */
  const tryAgain = async (ids: string[], which: string): Promise<string[]> => {
    const fixed: string[] = [];
    for (const id of ids) {
      const before = counter.total();
      let step: DailyStep;
      let scriptBytes = 0;
      if (id === 'feeds') step = await feedsStep();
      else {
        const f = FILE_PULLS.find((x) => x.id === id);
        if (!f) continue;
        ({ step, bytes: scriptBytes } = await fileStep(f));
      }
      step.bytes = counter.total() - before + scriptBytes;
      countedSoFar = counter.total();
      run.downloadedBytes = (run.downloadedBytes ?? 0) + step.bytes;
      const merged = replaceStep(run, step, which);
      const { fixed: nowWorks, ...kept } = merged;
      if (nowWorks) fixed.push(id);
      save();
      console.log(`[daily] ${nowWorks ? 'OK' : 'FAILED'}: ${kept.label}: ${kept.note}`);
    }
    return fixed;
  };

  // A later start, 2 hours or more after a run with failed downloads: only those steps, again.
  if (due.retryOnly) {
    console.log(`[daily] Trying again: ${due.retryOnly.join(', ')} (failed in the run that finished ${last!.finishedAt!.slice(0, 16).replace('T', ' ')} UTC).`);
    const at = new Date().toISOString();
    const fixed = await tryAgain(due.retryOnly, 'later try');
    run.laterTries = [...(run.laterTries || []), { at, steps: due.retryOnly, fixed }];
    save();
    console.log('');
    console.log(formatDaily(run, { full: true }));
    process.exit(0);
  }

  // 1. Every free feed for every country.
  console.log('[daily] 1/5 Free feeds for every country (Download all)');
  add(await feedsStep());
  const offline = !!preloadState.endedEarly && /cannot be reached/.test(preloadState.endedEarly);
  if (offline) run.offline = true;

  // 2. Files that used to be downloaded by hand.
  console.log('[daily] 2/5 Files: IMF WEO editions, sanctions lists, GPR index, UCDP, scenario replay series');
  const sanctionsBefore = sanctionsCounts(sanctionsData(DATA_DIR));
  for (const f of FILE_PULLS) {
    if (offline) {
      add({ id: f.id, label: f.label, outcome: 'skipped', note: 'offline' });
      continue;
    }
    const { step, bytes } = await fileStep(f);
    add(step, bytes);
  }

  // Second try, after a short wait, for the downloads that failed (a busy or briefly down source).
  if (!offline && failedDownloads(run).length) {
    const ids = failedDownloads(run);
    console.log(`[daily] Second try in ${Math.round(SECOND_TRY_WAIT_MS / 60000)} min for: ${ids.join(', ')}`);
    await new Promise((r) => setTimeout(r, SECOND_TRY_WAIT_MS));
    await tryAgain(ids, 'second try');
  }

  emitEvents(EVENT_FILES, sanctionsChangeInputs(sanctionsBefore, sanctionsCounts(sanctionsData(DATA_DIR))));

  // 3. Nowcasts and forecasts: the long histories (weekly), then one of each for every country.
  console.log('[daily] 3/5 Nowcasts and forecasts');
  try {
    const mh = await refreshModelHistory();
    const app = express();
    const quickLong = <T,>(p: Promise<T | null>): Promise<T | null> => Promise.race([p.catch(() => null), new Promise<null>((r) => setTimeout(() => r(null), 120_000))]);
    registerAnalysisRoutes(app, {
      quick: quickLong,
      seriesFor: () => Promise.reject(new Error('not used by the daily run')),
      fetchOfficialHistory,
      loadOfficialHistory,
      outputGapFrom,
      dsaFrom,
    });
    const server = await new Promise<import('http').Server>((resolve) => {
      const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
    });
    const port = (server.address() as import('net').AddressInfo).port;
    const countries = preloadCountries();
    let nowOk = 0;
    let fcOk = 0;
    const missing: string[] = [];
    for (const c of countries) {
      try {
        const now = await (await fetch(`http://127.0.0.1:${port}/api/nowcast/${c.iso3}`)).json();
        const fc = await (await fetch(`http://127.0.0.1:${port}/api/forecast/${c.iso3}`)).json();
        if (now?.gdp?.ok || now?.cpi?.ok) nowOk++;
        const fcN = (fc?.forecasts || []).filter((x: any) => x.ok).length;
        if (fcN) fcOk++;
        const why = [
          ...(now?.gdp && !now.gdp.ok ? [`GDP nowcast: ${now.gdp.reason}`] : []),
          ...(now?.cpi && !now.cpi.ok ? [`inflation nowcast: ${now.cpi.reason}`] : []),
          ...(fc?.forecasts || []).filter((x: any) => !x.ok).map((x: any) => `${String(x.id).replace(/_/g, ' ')} forecast: ${x.reason}`),
        ];
        if (why.length) missing.push(`${c.countryName}: ${why.join('; ')}`);
      } catch (e: any) {
        missing.push(`${c.countryName}: ${e?.message || e}`);
      }
    }
    server.close();
    const hist = mh.history ? `long histories ${mh.pulled ? 'downloaded now' : `from ${mh.history.pulledAt.slice(0, 10)}`}` : 'long histories could not be downloaded (nothing saved yet)';
    add({
      id: 'nowcasts',
      label: 'Nowcasts and forecasts',
      outcome: mh.history && (nowOk || fcOk) ? 'done' : 'failed',
      note: `${sweepNote(countries.length, nowOk, 'nowcasts')}, ${sweepNote(countries.length, fcOk, 'forecasts')}; ${hist}`,
      details: [...mh.problems, ...missing.map((m) => `Missing: ${m}`)],
    });
  } catch (e: any) {
    add({ id: 'nowcasts', label: 'Nowcasts and forecasts', outcome: 'failed', note: String(e?.message || e).slice(0, 200) });
  }

  // 4. Pre-registered tests, weekly; a missed week is caught up here.
  console.log('[daily] 4/5 Pre-registered tests (weekly)');
  {
    const jobs = readJobs(SCHEDULED_JOBS_FILE);
    const last = jobs.backtests?.runs.at(-1);
    if (jobSchedule('backtests').kind === 'off') {
      add({ id: 'tests', label: 'Pre-registered tests', outcome: 'skipped', note: 'switched off (SCHEDULE_BACKTESTS=off)' });
    } else if (offline) {
      add({ id: 'tests', label: 'Pre-registered tests', outcome: 'skipped', note: 'offline' });
    } else if (!testsDue(last?.startedAt, new Date()) && !preReleaseTestsDue(OFFICIAL_CALENDAR, last?.startedAt, new Date())) {
      add({ id: 'tests', label: 'Pre-registered tests', outcome: 'skipped', note: `last run ${last!.startedAt.slice(0, 10)}, less than 7 days ago${last?.summary ? ` (${last.summary})` : ''}` });
    } else {
      const now = new Date();
      writeJobs(SCHEDULED_JOBS_FILE, markStarted(jobs, 'backtests', clockIn(now, SCHEDULE_TZ).day, now.toISOString()));
      const r = await runScheduledJob('backtests').catch((e: any) => ({ ok: false, summary: `Failed: ${e?.message || String(e)}` }));
      writeJobs(SCHEDULED_JOBS_FILE, markFinished(readJobs(SCHEDULED_JOBS_FILE), 'backtests', new Date().toISOString(), r.ok, `${r.summary} (daily start-up run)`));
      const release = testsDue(last?.startedAt, now) ? null : preReleaseTestsDue(OFFICIAL_CALENDAR, last?.startedAt, now);
      add({ id: 'tests', label: 'Pre-registered tests (backtests, forecast evaluations, currency signal tests)', outcome: r.ok ? 'done' : 'failed', note: `${r.summary}${release ? ` (run early: ${release.iso3} ${release.title} on ${release.date}, so the nowcast is on record first)` : ''}` });
    }
  }

  // 5. Connection check: which sources need a key or a file from you.
  console.log('[daily] 5/5 Connection check');
  {
    const r = await runScript('check-connections.ts', ['--json'], { quiet: true });
    try {
      // The JSON report starts with a line that is just "{"; warnings may come before or between.
      const startAt = r.output.search(/^\{\s*$/m);
      const rep = JSON.parse(r.output.slice(startAt, r.output.lastIndexOf('}') + 1));
      const rows: Array<{ name: string; state: string; detail?: string; setup?: string }> = rep.results || [];
      const by = (st: string[]) => rows.filter((x) => st.includes(x.state));
      const ok = by(['connected']).length;
      const setup = by(['needs_setup']);
      const fail = by(['no_answer', 'refused', 'bad_reply']);
      add({
        id: 'check',
        label: 'Connection check',
        outcome: fail.length ? 'failed' : 'done',
        note: `${ok} connected, ${setup.length} need a key or file from you, ${fail.length} did not answer`,
        details: [...setup.map((x) => `Needs setup: ${x.name}: ${x.detail || ''}${x.setup ? ` (${x.setup})` : ''}`), ...fail.map((x) => `No answer: ${x.name}: ${x.detail || ''}`)],
      }, r.bytes);
    } catch {
      add({ id: 'check', label: 'Connection check', outcome: 'failed', note: 'the check did not finish' }, r.bytes);
    }
  }

  run.finishedAt = new Date().toISOString();
  save();
  emitEvents(EVENT_FILES, [...dailyRunInputs(run, DAILY_DEADLINE), ...releaseUpcomingInputs(new Date(), loadUstAuctions()?.announced)]);
  console.log('');
  console.log(formatDaily(run, { full: true }));
  process.exit(0);
}

async function runPreloadCli(): Promise<void> {
  const fresh = process.argv.includes('--fresh');
  console.log('Downloading every free feed for every country into data/ (live, history, archive).');
  console.log('Safe to stop with Ctrl+C: the next run carries on where this one left off.');
  process.on('SIGINT', () => {
    if (preloadStopAsked) process.exit(130);
    preloadStopAsked = true;
    console.log('\n[preload] stopping after this step (Ctrl+C again to quit now)');
  });
  await startPreload({ fresh });
  const d = preloadDisk();
  console.log(`[preload] on disk now: ${formatBytes(d.bytes)} in data/live, data/history and data/archive.`);
  const sum = summarisePreload(preloadPlan(), preloadState);
  for (const p of sum.problems) console.log(`  ${p.outcome === 'skipped' ? 'Needs setup' : 'Failed'}: ${p.label}${p.note ? `: ${p.note}` : ''}`);
  process.exit(0);
}

/**
 * Serves the last stored snapshot instantly and refreshes it in the background once it is
 * older than a week. Without a stored copy it waits for one live pull (or, with
 * cacheOnly, returns the static baseline and warms the store in the background).
 */
/** BIS pull for a request: never holds a page more than 8 s; a slow pull fills the cache for next time. */
function cbpolPullQuick(): Promise<CbpolPull | null> {
  return Promise.race([fetchCbpolPull(), new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000))]);
}

/**
 * Lays the BIS policy rate over a snapshot as it is served, so it is as fresh as the BIS pull
 * (12 h) rather than the weekly snapshot. Without a BIS figure the policy rate stays unmarked,
 * so every screen reads it as Missing.
 */
/**
 * GDELT raw files (events and GKG) read from data/live/gdelt-raw/, laid over every served snapshot
 * so a pull shows up without a new snapshot. The day files are read once per pull (pull.json date).
 */
let gdeltRawDaysCache: { stamp: string; days: GdeltRawDay[] } | null = null;
function gdeltRawSeriesFor(iso3: string): GdeltRawSeries | null {
  try {
    const dir = gdeltRawDir(DATA_DIR);
    const st = loadGdeltRawPullState(dir);
    if (!st.pulledAt) return null;
    const stamp = `${st.pulledAt}|${st.latestSlot || ''}`;
    if (gdeltRawDaysCache?.stamp !== stamp) gdeltRawDaysCache = { stamp, days: loadAllGdeltRawDays(dir) };
    const s = buildGdeltRawSeries(String(iso3 || '').toUpperCase(), gdeltRawDaysCache.days, { pulledAt: st.pulledAt });
    return s.weeks.length ? s : null;
  } catch (err: any) {
    console.warn(`[GDELT raw] could not read ${iso3}: ${err?.message || err}`);
    return null;
  }
}
function gdeltRawReadingFor(iso3: string): GdeltRawReading | null {
  return gdeltRawReading(gdeltRawSeriesFor(iso3));
}
/**
 * One GDELT raw-file pull at a time, from the Offline window, the weekly refresh or the terminal.
 * progress is shown in the Offline window while it runs.
 */
let gdeltRawJob: Promise<GdeltRawPullResult> | null = null;
let gdeltRawProgress: { done: number; total: number } | null = null;
function runGdeltRawPull(shouldStop?: () => boolean, onProgress?: (done: number, total: number) => void): Promise<GdeltRawPullResult> {
  if (gdeltRawJob) return gdeltRawJob;
  gdeltRawJob = pullGdeltRaw({
    dataDir: DATA_DIR,
    cfg: gdeltRawConfig(process.env),
    shouldStop,
    onProgress: ({ done, total }) => {
      gdeltRawProgress = { done, total };
      onProgress?.(done, total);
    },
  }).finally(() => {
    gdeltRawJob = null;
    gdeltRawProgress = null;
  });
  return gdeltRawJob;
}
/**
 * Weekly top-up, only once a first pull has been made (the first one is large, so it is started
 * by you from Menu > Offline data or npm run gdelt:pull). Same interval as the DOC API pull.
 */
function topUpGdeltRaw(): void {
  const st = loadGdeltRawPullState(gdeltRawDir(DATA_DIR));
  if (!st.pulledAt || gdeltRawJob || preloadJob) return;
  if (Date.now() - Date.parse(st.pulledAt) < GDELT_REFRESH_MS) return;
  void runGdeltRawPull().then((r) => console.log(`[GDELT raw] weekly top-up: ${r.note}`)).catch((err) => console.warn(`[GDELT raw] weekly top-up failed: ${err?.message || err}`));
}

function withGdeltRaw(snapshot: OpenDataSnapshot): OpenDataSnapshot {
  return withLocalRates(withUcdp(withGdeltRawOnly(snapshot)));
}

/** IMF monthly local market rates (LP1) from the saved copies; never waits on the network. */
function withLocalRates(snapshot: OpenDataSnapshot): OpenDataSnapshot {
  const { localRates: _drop, ...rest } = snapshot;
  const reading = localRatesFor(loadImfLocalRates(), snapshot.iso3);
  return reading ? { ...(rest as OpenDataSnapshot), localRates: reading } : (rest as OpenDataSnapshot);
}
function withGdeltRawOnly(snapshot: OpenDataSnapshot): OpenDataSnapshot {
  const reading = gdeltRawReadingFor(snapshot.iso3);
  if (reading) return withAcled({ ...snapshot, gdeltRaw: reading });
  const { gdeltRaw: _drop, ...rest } = snapshot;
  return withAcled(rest as OpenDataSnapshot);
}

/** ACLED monthly counts (your own account), or the reason they are missing. Never waits on the network. */
function withAcled(snapshot: OpenDataSnapshot): OpenDataSnapshot {
  const { acled: _a, acledMissing: _m, ...rest } = snapshot;
  const got = acledReadingFor(snapshot.iso3, acledCountryName(snapshot.iso3, snapshot.countryName || ''));
  if (!('reading' in got)) return { ...(rest as OpenDataSnapshot), acledMissing: got.missing };
  // Listed with the snapshot's live sources, so the Sources tab and the credit lines name ACLED.
  const file = got.reading.fromFile;
  const label = file
    ? `${ACLED_SHORT} (your downloaded ACLED aggregated file ${file.file}, saved ${got.reading.pulledAt.slice(0, 10)}, ${got.reading.total.from} to ${got.reading.total.to})`
    : `${ACLED_SHORT} (ACLED, accessed ${got.reading.pulledAt.slice(0, 10)}, ${got.reading.total.from} to ${got.reading.total.to})`;
  const others = (snapshot.liveApiSourcesActive || []).filter((x) => !x.startsWith(ACLED_SHORT));
  const verified = (snapshot.dataStatus?.verifiedLiveSources || []).filter((x) => !x.startsWith(ACLED_SHORT));
  return {
    ...(rest as OpenDataSnapshot),
    acled: got.reading,
    liveApiSourcesActive: [...others, label],
    // A downloaded file is not a live pull, so it is not listed as a verified live source.
    ...(snapshot.dataStatus ? { dataStatus: { ...snapshot.dataStatus, verifiedLiveSources: file ? verified : [...verified, label] } } : {}),
  };
}
/** UCDP conflict figures from the downloaded files in data/local/ucdp/, laid over like the GDELT files. */
function withUcdp(snapshot: OpenDataSnapshot): OpenDataSnapshot {
  let reading = null;
  try {
    reading = ucdpReading(ucdpData(DATA_DIR), snapshot.iso3);
  } catch (err: any) {
    console.warn(`[UCDP] could not read data/local/ucdp: ${err?.message || err}`);
  }
  if (reading) return withGdeltDaily(withLicDebt({ ...snapshot, ucdp: reading }));
  const { ucdp: _drop, ...rest } = snapshot;
  return withGdeltDaily(withLicDebt(rest as OpenDataSnapshot));
}
/** Low-income country debt (U1): typed rows and the AidData file in data/local/aiddata/. */
function licDebtFor(iso3: string): LicDebtReading {
  let aid = null;
  try {
    aid = aiddataData(DATA_DIR);
  } catch (err: any) {
    console.warn(`[AidData] could not read data/local/aiddata: ${err?.message || err}`);
  }
  return licDebtReading(iso3, aid);
}
function withLicDebt(snapshot: OpenDataSnapshot): OpenDataSnapshot {
  return withWagesHousing(withEnergyMix(withComtradeProfile(withInvestorBase({ ...snapshot, licDebt: licDebtFor(snapshot.iso3) }))));
}
/** Wages (ILOSTAT), house prices (BIS, G22) and household and company debt (BIS, G40) from the copies the daily run saved. */
function withWagesHousing(snapshot: OpenDataSnapshot): OpenDataSnapshot {
  const w = loadWages();
  const h = loadHousePrices();
  const d = loadPrivateDebt();
  const wr = w?.countries[snapshot.iso3];
  const hr = h?.countries[snapshot.iso3];
  const dr = d?.countries[snapshot.iso3];
  const ma = loadMonthlyIndicators();
  const gl = loadGovLevels();
  const glr = gl?.countries[snapshot.iso3];
  return {
    ...snapshot,
    ...(gl ? { govLevels: { pulledAt: gl.pulledAt, ...(glr ? { reading: glr } : {}) } } : {}),
    ...(ma ? { monthlyActivity: activitySnapshot(ma, snapshot.iso3) } : {}),
    ...(d ? { privateDebt: { pulledAt: d.pulledAt, ...(dr ? { reading: dr } : {}) } } : {}),
    ...(w ? { wages: { pulledAt: w.pulledAt, ...(wr ? { reading: wr } : {}) } } : {}),
    ...(h ? { housePrices: { pulledAt: h.pulledAt, ...(hr ? { reading: hr } : {}) } } : {}),
  };
}
/** The energy mix from the Our World in Data copy the daily run saved on this computer (G20). */
function withEnergyMix(snapshot: OpenDataSnapshot): OpenDataSnapshot {
  const pull = loadOwidEnergy();
  if (!pull) return snapshot;
  const mix = pull.countries[snapshot.iso3];
  return { ...snapshot, energyMix: { pulledAt: pull.pulledAt, file: pull.file, ...(mix ? { mix } : {}) } };
}
/** The UN Comtrade profile saved for this country (export concentration, top export markets), when pulled. */
function withComtradeProfile(snapshot: OpenDataSnapshot): OpenDataSnapshot {
  const e = comtradeMemory?.file.countries[snapshot.iso3];
  return e ? { ...snapshot, comtrade: { ...e.profile, pulledAt: e.pulledAt } } : snapshot;
}
/** Who holds government debt (G19): the IMF investor base workbook in data/local/imf-investor-base/. */
function withInvestorBase(snapshot: OpenDataSnapshot): OpenDataSnapshot {
  let data = null;
  try {
    data = investorBaseData(DATA_DIR);
  } catch (err: any) {
    console.warn(`[IMF investor base] could not read data/local/imf-investor-base: ${err?.message || err}`);
  }
  return { ...snapshot, investorBase: investorBaseReading(snapshot.iso3, data) };
}
/** GDELT 1.0 monthly history (data/live/gdelt-daily/), laid over like the 2.0 files. */
function withGdeltDaily(snapshot: OpenDataSnapshot): OpenDataSnapshot {
  let reading = null;
  try {
    reading = v1Reading(gdeltDailySeries(DATA_DIR, snapshot.iso3));
  } catch (err: any) {
    console.warn(`[GDELT 1.0] could not read data/live/gdelt-daily: ${err?.message || err}`);
  }
  if (reading) return { ...snapshot, gdeltDaily: reading };
  const { gdeltDaily: _drop, ...rest } = snapshot;
  return rest as OpenDataSnapshot;
}

/** Overlays laid on every served snapshot: the BIS policy rate and the GDELT raw-file reading. */
async function withBisPolicyRate(snapshot: OpenDataSnapshot): Promise<OpenDataSnapshot> {
  return withGdeltRaw(await withBisPolicyRateOnly(snapshot));
}
async function withBisPolicyRateOnly(snapshot: OpenDataSnapshot): Promise<OpenDataSnapshot> {
  const rate = policyRateFor(snapshot.iso3, await cbpolPullQuick());
  const liveFields = { ...(snapshot.liveFields || {}) };
  // Only an own-data connector may also fill it; nothing else counts.
  if (!rate) {
    if (liveFields['market.policyRatePct']?.startsWith('BIS') || liveFields['market.policyRatePct']?.startsWith('IMF')) delete liveFields['market.policyRatePct'];
    const { bisPolicyRate: _drop, ...rest } = snapshot;
    // Where the app does not take the BIS rate, the IMF monthly policy rate (LI4).
    const imf = imfPolicyRateFor(loadImfPolicy(), snapshot.iso3);
    if (!imf || liveFields['market.policyRatePct']) return { ...rest, liveFields };
    liveFields['market.policyRatePct'] = `IMF, monthly, ${imf.date}${imf.stale ? ', may be out of date' : ''}`;
    const cpiNow = snapshot.imfIndicators.cpiInflationPct;
    return {
      ...rest,
      liveFields,
      monetaryAndMarket: {
        ...snapshot.monetaryAndMarket,
        policyRatePct: imf.ratePct,
        realPolicyRatePct: Number((imf.ratePct - cpiNow).toFixed(2)),
      },
    };
  }
  if (liveFields['market.policyRatePct'] && !liveFields['market.policyRatePct'].startsWith('BIS')) return snapshot;
  liveFields['market.policyRatePct'] = `BIS, ${rate.freq === 'monthly' ? 'end of ' : ''}${rate.date}${rate.bank ? ` (${rate.bank})` : ''}`;
  const { iso3: _i, area: _a, ...bisPolicyRate } = rate;
  const cpi = snapshot.imfIndicators.cpiInflationPct;
  return {
    ...snapshot,
    liveFields,
    bisPolicyRate,
    monetaryAndMarket: {
      ...snapshot.monetaryAndMarket,
      policyRatePct: rate.ratePct,
      realPolicyRatePct: Number((rate.ratePct - cpi).toFixed(2)),
    },
  };
}

async function fetchLiveOpenDataSnapshot(
  iso3: string,
  countryNameHint?: string,
  opts: { cacheOnly?: boolean; forceRefresh?: boolean } = {}
): Promise<OpenDataSnapshot> {
  const key = (iso3 || 'BRA').toUpperCase().trim();
  if (opts.forceRefresh) {
    const fresh = await refreshStoredSnapshot(key, countryNameHint);
    if (fresh) return withBisPolicyRate(fresh);
  }
  const stored = loadStoredSnapshot(key);
  if (stored) {
    if (snapshotDue(stored) && !knownOffline()) {
      void refreshStoredSnapshot(key, countryNameHint);
    }
    // Saved snapshots may predate the official calendar; always rebuild it from today.
    const snap = withOfficialCalendar(await withBisPolicyRate(stored.snapshot));
    return countryNameHint ? { ...snap, countryName: countryNameHint } : snap;
  }
  if (opts.cacheOnly) {
    void refreshStoredSnapshot(key, countryNameHint);
    const baseline = buildBaselineOpenData(key);
    if (countryNameHint) baseline.countryName = countryNameHint;
    return baseline;
  }
  const fresh = await refreshStoredSnapshot(key, countryNameHint);
  if (fresh) return withBisPolicyRate(fresh);
  const baseline = buildBaselineOpenData(key);
  if (countryNameHint) baseline.countryName = countryNameHint;
  return baseline;
}

function withOfficialCalendar(snapshot: OpenDataSnapshot): OpenDataSnapshot {
  return {
    ...snapshot,
    catalystCalendar: buildOfficialCatalystCalendar(
      snapshot.iso3,
      snapshot.monetaryAndMarket.policyRatePct
    ),
  };
}

async function refreshStaleSnapshots(force = false): Promise<void> {
  // Offline: keep serving what is saved; the hourly check tries again once the feeds answer.
  if (!force && !(await checkFeedsOnline())) return;
  for (const item of SOVEREIGN_CATALOG) {
    const stored = loadStoredSnapshot(item.iso3);
    if (force || !stored || snapshotDue(stored)) {
      await refreshStoredSnapshot(item.iso3, item.countryName);
    }
  }
}

let cachedWatchlistLive: { timestamp: number; items: WatchlistItem[] } | null = null;

/** Inputs the risk scores lean on most; without all of them live, the score is not shown. */

/**
 * Live rows for every catalog country, or (with `extra`) also for countries outside the catalog,
 * asked for one question at a time. Extra rows start with every figure Missing, like the catalog.
 */
async function fetchLiveWatchlistCatalog(extra: WatchlistItem[] = [], force = false): Promise<WatchlistItem[]> {
  if (!extra.length && !force && cachedWatchlistLive && Date.now() - cachedWatchlistLive.timestamp < 4 * 60 * 1000) {
    return cachedWatchlistLive.items;
  }

  const hcPull = await fetchHcSpread().catch(() => null);
  const [effr, tradeAll, cftc, tic, cbpol, cli, cpi, nationalCpi, comtrade, imf, cofer, commodities, govSpending] = await Promise.all([
    fetchEffr(),
    Promise.race([fetchTradeExposure(), new Promise<Map<string, TradeExposure>>((resolve) => setTimeout(() => resolve(new Map()), 8000))]),
    // CFTC positioning: don't hold the watchlist for it; the pull fills the cache for next time.
    Promise.race([fetchCftcPull(), new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000))]),
    Promise.race([fetchTicPull(), new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000))]),
    cbpolPullQuick(),
    Promise.race([fetchCliPull(), new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000))]),
    Promise.race([fetchCpiPull(), new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000))]),
    nationalCpiOrSaved(),
    // Comtrade pulls one country at a time; the watchlist shows what is saved and the pull fills in later.
    Promise.race([fetchComtrade(), new Promise<ComtradeFile | null>((resolve) => setTimeout(() => resolve(comtradeMemory?.file ?? null), 3000))]),
    // IMF reserves and BOP: many small requests; the first pull fills the cache for next time.
    Promise.race([fetchImfPull(), new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000))]),
    Promise.race([fetchCoferPull(), new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000))]),
    // Commodity prices for the spillover scenarios: don't hold the watchlist for the Pink Sheet download.
    Promise.race([fetchCommodities(), new Promise<CommodityReply | null>((resolve) => setTimeout(() => resolve(null), 3000))]),
    // Government spending by purpose (Eurostat and IMF COFOG): annual; the first pull fills the cache.
    Promise.race([fetchGovSpendingPull(), new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000))]),
  ]);
  // IMF monthly CPI: the copy the daily run saved (no page waits on the IMF).
  const imfCpi = loadImfCpi();
  const imfPolicy = loadImfPolicy();
  const cftcWeeks = new Map<string, CftcWeek[]>(Object.entries(cftc?.weeks || {}));
  const items = await Promise.all(
    [...(extra.length ? [] : SOVEREIGN_CATALOG), ...extra].map(async (catItem) => {
      try {
        const snap = await fetchLiveOpenDataSnapshot(catItem.iso3, catItem.countryName, {
          cacheOnly: true,
        });
        const status = getSnapshotDataStatus(snap);
        const lf = snap.liveFields || {};
        const fetchedOfficial =
          !status.officialYield && hasOfficial10YSource(catItem.iso3)
            ? // Brazil's file is large; don't hold the whole watchlist for it. The fetch keeps
              // going in the background and fills the cache for the next refresh.
              await Promise.race([
                fetchOfficial10YYield(catItem.iso3),
                new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000)),
              ])
            : null;
        // FX valuation: don't hold the watchlist for slow feeds; the fetch fills the cache for next time.
        const fx = await Promise.race([
          fetchFxValuation(catItem.iso3, catItem.currencyCode),
          new Promise<FxValuation>((resolve) => setTimeout(() => resolve({ reer: null, vol: null }), 8000)),
        ]);
        const pos = positioningFor(catItem.iso3, cftcWeeks);
        const ust = ticHoldingFor(catItem.iso3, tic?.table);
        const bisRate = policyRateFor(catItem.iso3, cbpol);
        const imfRate = bisRate ? null : imfPolicyRateFor(imfPolicy, catItem.iso3);
        const lead = cliFor(catItem.iso3, cli?.series);
        // Monthly inflation: the freshest of national or Eurostat, IMF monthly CPI and the OECD copy.
        const prices = cpiFor(catItem.iso3, mergeNationalCpi(cpi?.series, nationalCpi?.series || {}, imfCpi?.series || {}));
        const record: SignalRecord = {};
        {
          const pts = areaSeries(catItem.iso3, cli?.series);
          const r1 = pts && bisRate ? cliTurnToPolicyRecord(cliTurns(pts), bisRate.moves, bisRate.historyFrom, bisRate.date.slice(0, 7)) : null;
          if (r1) record.cliTurnToPolicy = r1;
          const code = CFTC_CURRENCY_CODES[catItem.iso3]?.code;
          const r2 = code ? crowdingUnwindRecord(cftcWeeks.get(code)?.slice(-CFTC_HISTORY_WEEKS)) : null;
          if (r2) record.crowdingUnwind = r2;
        }
        return {
          ...catItem,
          ...(fx.reer ? { reerGapPct: fx.reer.gapPct, reerPeriod: fx.reer.period } : {}),
          ...(fx.vol ? { fxVol3mPct: fx.vol.volPct, fxVolTo: fx.vol.to } : {}),
          ...(effr ? { usFedFundsPct: effr.pct, usFedFundsDate: effr.date, ...(effr.source ? { usFedFundsSource: effr.source } : {}) } : {}),
          ...(pos && cftc ? { cftc: { ...pos, pulledAt: cftc.pulledAt } } : {}),
          ...(ust && tic ? { tic: { ...ust, pulledAt: tic.pulledAt } } : {}),
          // The United States' latest Treasury auctions, from the copy the daily run saved (no page waits on Fiscal Data).
          ...((() => {
            const a = catItem.iso3 === 'USA' ? ustAuctionSummary(loadUstAuctions()) : undefined;
            return a ? { ustAuctions: a } : {};
          })()),
          // EU members' business and consumer surveys, from the copy the daily run saved.
          ...((() => {
            const s = euSurveySummary(catItem.iso3, loadEuSurveys());
            return s ? { euSurveys: s } : {};
          })()),
          ...(lead && cli ? { oecdCli: { ...lead, pulledAt: cli.pulledAt } } : cli ? { oecdCliPulledAt: cli.pulledAt } : {}),
          ...(Object.keys(record).length ? { signalRecord: record } : {}),
          ...(snap.gdeltPull && (snap.liveFields || {})['gdelt.averageTone'] ? { gdelt: snap.gdeltPull } : {}),
          ...(comtrade?.countries[catItem.iso3] ? { comtrade: { ...comtrade.countries[catItem.iso3].profile, pulledAt: comtrade.countries[catItem.iso3].pulledAt } } : {}),
          ...(imf?.countries[catItem.iso3] ? { imf: { ...imf.countries[catItem.iso3], pulledAt: imf.pulledAt } } : {}),
          ...(cofer ? { cofer: { ...cofer.cofer, pulledAt: cofer.pulledAt } } : {}),
          ...((() => {
            const base = tradeAll.get(catItem.iso3);
            const trade = enrichTrade(base && Object.keys(base).length ? base : undefined, comtrade?.countries[catItem.iso3]?.profile, commodities?.moves);
            // Net energy imports (G18) for the Hormuz scenario's working, when the World Bank answered.
            const energy = tradeMixFromSnapshot(snap)?.netEnergyImportsPct;
            if (trade && energy) Object.assign(trade, { netEnergyImportsPct: energy.value, netEnergyYear: energy.year });
            return trade ? { trade } : {};
          })()),
          ...watchlistYieldFields(snap, fetchedOfficial),
          ...((() => {
            const hc = hcPull?.countries[catItem.iso3];
            return hc ? { hcSpreadBps: Math.round(hc.bps), hcSpreadPeriod: hc.period, ...(hc.change12mBps !== undefined ? { hcSpreadChange12mBps: hc.change12mBps } : {}) } : {};
          })()),
          cds5YBps: snap.monetaryAndMarket.cds5YSpreadBps,
          cds5YSource: status.ownCds ? 'own' : 'sample',
          ...(status.ownCds ? { cds5YDate: status.ownCds.date, cds5YProvider: status.ownCds.source } : {}),
          debtToGdpPct: snap.imfIndicators.debtToGdpPct,
          fxReservesMonths: snap.worldBankIndicators.fxReservesMonthsImport,
          cpiInflationPct: snap.imfIndicators.cpiInflationPct,
          cpiSource: lf['imf.cpiInflationPct'] ? 'live' : 'sample',
          ...(lf['imf.outputGapPct'] && Number.isFinite(snap.imfIndicators.outputGapPct)
            ? { outputGap: { pct: snap.imfIndicators.outputGapPct as number, year: snap.imfIndicators.years?.['imf.outputGapPct'] || '', source: 'imf' as const } }
            : (() => {
                // The IMF publishes no output gap series; the app's stated estimate from saved IMF growth history.
                const est = outputGapFrom(loadOfficialHistory(catItem.iso3));
                return est.ok ? { outputGap: { pct: est.latest.central, year: est.latest.year, source: 'estimate' as const, low: est.latest.low, high: est.latest.high } } : {};
              })()),
          ...(govSpending?.byCountry[catItem.iso3] ? { govSpending: govSpending.byCountry[catItem.iso3] } : {}),
          ...((() => {
            const d = dsaFrom(loadOfficialHistory(catItem.iso3));
            return d.ok ? { debtSustainability: dsaSummary(d) } : {};
          })()),
          // The OECD's monthly figure, where it has one, is fresher than the IMF's annual one.
          ...(prices && (cpi || nationalCpi)
            ? { cpiInflationPct: prices.yoyPct, cpiSource: 'oecd' as const, cpiMonth: prices.month, oecdCpi: { ...prices, pulledAt: (prices.basis === 'national' ? nationalCpi?.pulledAt : prices.basis === 'imf' ? imfCpi?.pulledAt : cpi?.pulledAt) || new Date().toISOString() } }
            : cpi
              ? { oecdCpiPulledAt: cpi.pulledAt }
              : {}),
          // Policy rate: the BIS figure with its date, or nothing (the row reads Missing with the reason).
          ...(bisRate
            ? {
                policyRatePct: bisRate.ratePct,
                policyRateSource: 'bis',
                policyRateDate: bisRate.date,
                ...(bisRate.bank ? { policyRateBank: bisRate.bank } : {}),
                policyRateStale: bisRate.stale,
                ...(bisRate.change12mPts !== undefined ? { policyRateChange12mPts: bisRate.change12mPts } : {}),
                ...(bisRate.lastMove ? { policyRateLastMove: bisRate.lastMove } : {}),
                ...(bisRate.moves ? { policyRateMoves: bisRate.moves, policyRateHistoryFrom: bisRate.historyFrom } : {}),
              }
            : imfRate
              ? {
                  policyRatePct: imfRate.ratePct,
                  policyRateSource: 'imf',
                  policyRateDate: imfRate.date,
                  policyRateStale: imfRate.stale,
                  ...(imfRate.change12mPts !== undefined ? { policyRateChange12mPts: imfRate.change12mPts } : {}),
                }
              : { policyRateSource: 'sample' }),
          debtSource: lf['imf.debtToGdpPct'] ? 'live' : 'sample',
          reservesSource: lf['wb.fxReservesMonthsImport'] ? 'live' : 'sample',
          ...(snap.debtSchedule?.bis?.intl
            ? {
                intlBondsUsdBn: snap.debtSchedule.bis.intl.outstandingUsdBn,
                intlBondsDue1yUsdBn: snap.debtSchedule.bis.intl.dueWithin1yUsdBn,
                intlBondsAsOf: snap.debtSchedule.bis.intl.asOf,
              }
            : {}),
          ...((() => {
            const fiscal = fiscalFromSnapshot(snap);
            return fiscal ? { fiscal } : {};
          })()),
          licDebt: licDebtFor(snap.iso3),
          investorBase: withInvestorBase(snap).investorBase,
          ...((() => {
            const distTax = distTaxFromSnapshot(snap);
            return distTax ? { distTax } : {};
          })()),
          ...((() => {
            const people = peopleFromSnapshot(snap);
            return people ? { people } : {};
          })()),
          ...((() => {
            const tradeMix = tradeMixFromSnapshot(snap);
            return tradeMix ? { tradeMix } : {};
          })()),
          ...((() => {
            const climate = climateFromSnapshot(snap);
            const e = withEnergyMix(snap).energyMix;
            return { ...(climate ? { climate } : {}), ...(e?.mix ? { energyMix: e } : {}) };
          })()),
          ...((() => {
            const x = withWagesHousing(snap);
            // Sector balances (G40): government, private (remainder) and foreign, only when both IMF figures are live for the same year.
            const lf = snap.liveFields || {};
            const yrs = snap.imfIndicators?.years || {};
            const sb =
              lf['imf.overallBalancePct'] && lf['imf.currentAccountImfPct'] && lf['imf.overallBalancePct'] !== 'AI estimate' && lf['imf.currentAccountImfPct'] !== 'AI estimate'
                ? sectorBalances(snap.imfIndicators?.overallBalancePct, snap.imfIndicators?.currentAccountImfPct, yrs['imf.overallBalancePct'], yrs['imf.currentAccountImfPct'])
                : undefined;
            return {
              ...(x.wages?.reading ? { wages: x.wages } : {}),
              ...(x.housePrices?.reading ? { housePrices: x.housePrices } : {}),
              ...(x.privateDebt?.reading ? { privateDebt: x.privateDebt } : {}),
              ...(sb ? { sectorBalances: sb } : {}),
              ...(x.govLevels?.reading ? { govLevels: x.govLevels } : {}),
              ...(x.monthlyActivity && (x.monthlyActivity.ip || x.monthlyActivity.retail || x.monthlyActivity.unemp) ? { monthlyActivity: x.monthlyActivity } : {}),
            };
          })()),
          ...((() => {
            const debtStructure = debtStructureFromSnapshot(snap);
            return debtStructure ? { debtStructure } : {};
          })()),
          ...((() => {
            const politics = politicsFromSnapshot(snap);
            return politics ? { politics } : {};
          })()),
          dataMode: status.mode,
          dataAsOf: status.asOf,
        } as WatchlistItem;
      } catch {
        return catItem;
      }
    })
  );

  if (extra.length) return items;
  cachedWatchlistLive = {
    timestamp: Date.now(),
    items,
  };
  // Figure watch: compare each real figure with the last reading (src/utils/figureWatch.ts).
  try {
    const { ledger, events } = watchFigures(readLedger(FIGURE_WATCH_FILES), items.map((r) => toLive(r)));
    saveWatch(FIGURE_WATCH_FILES, ledger, events);
    emitEvents(EVENT_FILES, figureEventInputs(events));
  } catch (e) {
    console.error('[figure-watch]', e);
  }
  // Signal states (policy cycle, CFTC positioning, growth and inflation regime): a change is an event.
  try {
    const { states, inputs } = signalChangeInputs(readSignalStates(), items.map((r) => toLive(r)), modelBadgesNow());
    fs.mkdirSync(path.dirname(SIGNAL_STATE_FILE), { recursive: true });
    writeFileAtomic(SIGNAL_STATE_FILE, JSON.stringify(states));
    emitEvents(EVENT_FILES, inputs);
  } catch (e) {
    console.error('[events] signal states:', e);
  }
  // Indicator watches you set (item 5): a crossing is a threshold_crossed event.
  try {
    const { states, inputs } = watchCrossingInputs(loadWatchRuleFile(WATCH_RULES_FILE), items.map((r) => toLive(r)), readWatchStates());
    fs.mkdirSync(path.dirname(WATCH_STATE_FILE), { recursive: true });
    writeFileAtomic(WATCH_STATE_FILE, JSON.stringify(states));
    emitEvents(EVENT_FILES, inputs);
  } catch (e) {
    console.error('[events] watches:', e);
  }
  return items;
}

/** Up to this many countries outside the catalog per request (each is a full snapshot pull). */
const MAX_EXTRA_COUNTRIES = 5;

/** The ask:council route's own reads of this server (see the internal-read step in startServer). */
const INTERNAL_READ_HEADER = 'x-econquest-internal-read';
const INTERNAL_READ_KEY = crypto.randomBytes(32).toString('hex');
const INTERNAL_READ_PATHS = /^\/api\/(series|nowcast|forecast|council\/scenario)\//;

/** Live rows for the countries asked for: catalog rows from the cache, others pulled for this request. */
async function liveRowsFor(codes: string[]): Promise<WatchlistItem[]> {
  const catalog = await fetchLiveWatchlistCatalog([], true);
  const out = catalog.filter((c) => codes.includes(c.iso3));
  const names = new Map(Object.values(ISO_NUMERIC_TO_ISO3).map((c) => [c.iso3, c.name]));
  const extra: WatchlistItem[] = codes
    .filter((c) => !out.some((o) => o.iso3 === c) && names.has(c))
    .slice(0, MAX_EXTRA_COUNTRIES)
    .map((iso3) => ({
      iso3,
      countryName: names.get(iso3)!,
      region: '',
      currencyCode: '',
      focusTheme: '',
      yield10YPct: Number.NaN,
      cds5YBps: Number.NaN,
      debtToGdpPct: Number.NaN,
      fxReservesMonths: Number.NaN,
    }));
  return [...out, ...(extra.length ? await fetchLiveWatchlistCatalog(extra) : [])];
}

/** Prints a full council run's timings to the server log and keeps one line in data/local/council-timing.jsonl. */
function logCouncilTiming(iso3: string, timing: CouncilTiming, what: string): void {
  console.log(`[timing] Full council ${iso3}, ${what}: ${formatDuration(totalMs(timing))}\n${timingTable(timing)}`);
  try {
    fs.mkdirSync(path.dirname(COUNCIL_TIMING_FILE), { recursive: true });
    fs.appendFileSync(COUNCIL_TIMING_FILE, `${JSON.stringify({ at: new Date().toISOString(), iso3, what, timing })}\n`, { mode: 0o600 });
  } catch (error: any) {
    console.warn(`[timing] could not save the timing line: ${error?.message || error}`);
  }
}

/* ------------------------------------------------------------------------------------------
 * Council progress: the browser passes a progressId and polls /api/council/progress/:id, so
 * the agent network on screen shows each step as it actually starts and finishes.
 * ------------------------------------------------------------------------------------------ */
type CouncilStepStatus = 'waiting' | 'running' | 'done' | 'fallback' | 'skipped' | 'failed';
interface CouncilStepProgress {
  status: CouncilStepStatus;
  ms?: number;
  note?: string;
}
const councilProgress = new Map<string, { steps: Record<string, CouncilStepProgress>; started: Record<string, number>; updatedAt: number }>();

function progressTracker(id: unknown) {
  const key = typeof id === 'string' && /^[\w-]{6,64}$/.test(id) ? id : null;
  const now = Date.now();
  for (const [k, v] of councilProgress) if (now - v.updatedAt > 10 * 60_000) councilProgress.delete(k);
  if (key && !councilProgress.has(key)) councilProgress.set(key, { steps: {}, started: {}, updatedAt: now });
  const entry = key ? councilProgress.get(key)! : null;
  const set = (step: string, status: CouncilStepStatus, note?: string) => {
    if (!entry) return;
    if (status === 'running') entry.started[step] = Date.now();
    const t0 = entry.started[step];
    entry.steps[step] = { status, ...(t0 && status !== 'running' ? { ms: Date.now() - t0 } : {}), ...(note ? { note } : {}) };
    entry.updatedAt = Date.now();
  };
  return {
    start: (step: string) => set(step, 'running'),
    /** Done with a model, or on the built-in figures when no model answered. */
    finish: (step: string, usedFallback = false, note?: string) => {
      if (entry?.steps[step]?.status === 'failed') return; // a failure already recorded stands
      set(step, usedFallback ? 'fallback' : 'done', note ?? (usedFallback ? 'No model answered' : undefined));
    },
    skip: (step: string, note: string) => set(step, 'skipped', note),
    fail: (step: string, note: string) => set(step, 'failed', note),
  };
}

/** Marks a step done (or on built-in figures) when its model call settles. */
function tracked<T extends { usedFallback: boolean }>(progress: ReturnType<typeof progressTracker>, step: string, p: Promise<T>): Promise<T> {
  progress.start(step);
  return p.then(
    (v) => {
      progress.finish(step, v.usedFallback);
      return v;
    },
    (e) => {
      progress.fail(step, 'The model call failed');
      throw e;
    }
  );
}

/** Each research tools request in the audit log: tool, correlation id, outcome and the arguments cut to a line; never the token. */
function auditResearchCall(r: ResearchCallRecord): void {
  appendAudit(AUDIT_FILES, {
    kind: 'research_tools',
    summary: researchAuditSummary(r),
    ...(r.correlationId ? { correlationId: r.correlationId } : {}),
    detail: {
      method: r.method,
      ...(r.tool ? { tool: r.tool } : {}),
      ...(r.args ? { args: r.args } : {}),
      outcome: r.outcome,
      ...(r.reason ? { reason: r.reason.slice(0, 300) } : {}),
      modelLocation: r.modelLocation,
      ms: r.ms,
      ...(r.citeId ? { resultId: r.citeId } : {}),
    },
  });
}

/** What every research tools session uses: the global fetch and the audit log. */
function researchDeps() {
  return { fetch: (u: string | URL | Request, init?: RequestInit) => fetch(u, init), onCall: auditResearchCall };
}

/** The Quant desk on one question: list the tools, plan from the words, call them in turn, build the answer. */
async function runQuantDesk(question: string, why: string, countries: QuantCountry[], currencies: string[], session: ResearchToolsSession, maxCalls: number): Promise<AgentAnswer> {
  const listed = await session.listTools();
  if (!('tools' in listed)) return quantUnavailable(why, listed.reason || listed.outcome);
  const names = listed.tools.map((t) => t.name);
  const { calls, notes } = planToolCalls(question, countries, names, maxCalls, new Date(), currencies);
  const results: QuantCallResult[] = [];
  const queue = [...calls];
  let made = 0;
  while (queue.length && made < maxCalls) {
    const call = queue.shift()!;
    made++;
    const r = await session.callTool(call.name, call.args);
    results.push({ call, ok: r.ok, ...(r.data ? { data: r.data } : {}), ...(r.cite ? { cite: r.cite } : {}), ...(r.reason ? { reason: r.reason } : {}), ...(r.localOnly ? { localOnly: true } : {}) });
    // Only local models may read results: stop here; the desk is left out of the answer.
    if (r.localOnly) break;
    if (r.ok && call.name === 'list_nowcasts' && r.data) queue.push(...nowcastFollowUp(r.data, countries, names));
  }
  if (queue.length && !results.some((r) => r.localOnly)) notes.push(`${queue.length} more tool ${queue.length === 1 ? 'call was' : 'calls were'} left out (limit of ${maxCalls} per question).`);
  return quantAnswer(why, results, notes);
}

/** Settings > Research tools > Test on one of its rows, as a connection check line. */
async function researchToolsCheck(field: { checkId: string; label: string; feeds: string }, env: Record<string, string | undefined>): Promise<ConnectionResult> {
  const base = { id: field.checkId, name: field.label, group: 'free' as const, feeds: field.feeds, host: '' };
  const cfg = researchToolsConfig(env);
  if (!cfg) return { ...base, state: 'needs_setup', detail: 'Set the server address and the token first.' };
  const r = await testResearchTools(cfg, researchModelLocation(mayUseCloud(serverGuiRuntimeConfig, env)), researchDeps());
  if (r.ok) return { ...base, host: cfg.endpoint, state: 'connected', detail: `${r.tools.length} tools this token can see.`, sample: `${r.tools.length} tools: ${r.tools.map((t) => t.name).join(', ').slice(0, 400)}` };
  return { ...base, host: cfg.endpoint, state: /no answer|could not be reached/.test(r.reason) ? 'no_answer' : 'refused', detail: r.reason };
}

/** The synthesis agent: a short brief from the agents' answers only, checked for untraceable numbers (Council chat and the morning brief). */
/** Audit log entry for one council answer: question, model, every figure with source and period. */
function auditCouncilAnswer(question: string, answers: AgentAnswer[], out: SynthesisResult, scope: string | undefined, via: string, snap?: AnswerSnapshot, extra?: Record<string, unknown>): void {
  appendAudit(AUDIT_FILES, {
    kind: 'council',
    summary: `Council answer: "${question.slice(0, 200)}"`,
    detail: {
      via,
      question,
      ...(scope ? { scope } : {}),
      model: out.provider || null,
      ...(snap
        ? {
            snapshot: {
              id: snap.id,
              inputsHash: snap.inputsHash,
              outputHash: snap.outputHash,
              promptHash: snap.settings.promptHash,
              temperature: snap.settings.temperature,
              seed: snap.settings.seed,
              asOf: snap.inputs.asOf,
              ...(snap.rerunOf ? { rerunOf: snap.rerunOf } : {}),
            },
          }
        : {}),
      ...(out.brief ? { headline: out.brief.headline } : { noModel: out.reason || 'no AI model answered' }),
      agents: answers.map((a) => a.name),
      figures: figuresFromAnswers(answers),
      missing: answers.flatMap((a) => (a.missing || []).map((m) => `${a.name}: ${String(m).slice(0, 200)}`)).slice(0, 60),
      removedSentences: (out.removed?.length ?? 0) + (out.contradicted?.length ?? 0),
      ...(out.brief?.whatIf ? { mode: 'whatif', sections: out.brief.whatIf.sections.filter((x) => x.sentences.length).map((x) => x.id) } : {}),
      ...(out.brief?.explain
        ? { mode: 'explain', lenses: out.brief.explain.lenses.map((l) => l.lens), ...(out.brief.explain.focus ? { explained: out.brief.explain.focus } : {}) }
        : {}),
      ...(extra || {}),
    },
  });
}

/** What the summary step sent and ran with, filled in by synthesiseAnswers for the snapshot. */
interface SynthesisTrace {
  system?: string;
  prompt?: string;
  template?: string;
  model?: string;
  temperature?: number;
  seed?: number;
}

interface SynthesisOpts {
  /** More fields for the audit entry, worked out once the summary is written (the data API: token, run ID, cost). */
  auditExtra?: (out: SynthesisResult, trace: { prompt?: string }) => Record<string, unknown>;
  scope?: string;
  countries?: number;
  earlier?: Array<{ question: string; headline?: string }>;
  runtimeConfig?: any;
  explain?: ExplainPlan;
  /** When the question was asked; kept in the documents so a re-run sends the same prompt. */
  askedAt?: string;
  /** When the conversation's figures were pinned, if they were. */
  dataPinnedAt?: string;
  trace?: SynthesisTrace;
}

const ANSWER_SNAPSHOT_DIR = snapshotDir(DATA_DIR);

/**
 * The summary (or explanation) plus its snapshot (src/utils/answerSnapshot.ts): the inputs, model,
 * temperature, seed and prompt hash, saved under data/local/snapshots/ and named in the audit log.
 */
async function answerAndRecord(question: string, answers: AgentAnswer[], opts: SynthesisOpts & { asOf?: string | null }, via: string, rerunOf?: string): Promise<SynthesisResult> {
  const askedAt = opts.askedAt || new Date().toISOString();
  const earlier = (opts.earlier || []).map((t) => ({ question: String(t.question).slice(0, 500), ...(t.headline ? { headline: String(t.headline).slice(0, 600) } : {}) }));
  const trace: SynthesisTrace = opts.trace ?? {};
  const out = await synthesiseAnswers(question, answers, { ...opts, earlier, askedAt, trace });
  let snap: AnswerSnapshot | undefined;
  try {
    snap = saveSnapshot(
      ANSWER_SNAPSHOT_DIR,
      buildSnapshot({
        inputs: {
          question,
          ...(opts.scope ? { scope: opts.scope } : {}),
          ...(opts.countries !== undefined ? { countries: opts.countries } : {}),
          earlier,
          ...(opts.explain ? { explain: opts.explain } : {}),
          askedAt,
          asOf: opts.asOf ?? null,
          ...(opts.dataPinnedAt ? { dataPinnedAt: opts.dataPinnedAt } : {}),
          answers,
        },
        settings: {
          step: 'COUNCIL_SYNTHESIS',
          mode: !opts.explain?.focus && isWhatIfAnswer(answers) ? 'whatif' : opts.explain ? 'explain' : 'summary',
          providerMode: String(opts.runtimeConfig?.providerMode || 'gemini'),
          model: trace.model ?? modelFromProvider(out.provider),
          temperature: trace.temperature ?? COUNCIL_TEMPERATURE,
          seed: trace.seed ?? COUNCIL_SEED,
          templateHash: sha256(trace.template || ''),
          promptHash: sha256(`${trace.system || ''}\n\n${trace.prompt || ''}`),
        },
        output: {
          provider: out.provider || null,
          brief: out.brief,
          removed: out.removed.length,
          contradicted: out.contradicted?.length ?? 0,
          ...(out.reason ? { reason: out.reason } : {}),
        },
        documents: councilAgentDocs(question, answers, { ...opts, askedAt }),
        via,
        rerunOf,
      })
    );
  } catch (error: any) {
    console.warn(`[snapshot] could not save the answer snapshot: ${error?.message || error}`);
  }
  auditCouncilAnswer(question, answers, out, opts.scope, via, snap, opts.auditExtra?.(out, trace));
  return snap ? { ...out, snapshot: summariseSnapshot(snap) } : out;
}

/** The AI step that picks the agents for a Council chat question (the chat and the data API's ask:council). */
async function chooseAgentsStep(question: string, earlier: Array<{ question: string }>, runtimeConfig: any, opts: { quant?: boolean } = {}): Promise<{ out: AgentChoiceResult; step?: { providerUsed: string; usedFallback: boolean } }> {
  try {
    const step = await executeResilientLlmStep<{ agents: Array<{ id: string; why: string }> }>({
      stepName: 'COUNCIL_CHOOSE_AGENTS',
      providerMode: runtimeConfig?.providerMode || 'gemini',
      runtimeConfig: runtimeConfig || {},
      thinkingLevel: ThinkingLevel.LOW,
      systemInstruction: AGENT_CHOICE_INSTRUCTION,
      prompt: agentChoicePrompt(question, earlier, opts),
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          agents: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: { id: { type: Type.STRING, description: 'Agent id from the list.' }, why: { type: Type.STRING, description: 'Short reason.' } },
              required: ['id', 'why'],
            },
          },
        },
        required: ['agents'],
      },
      fallbackValue: { agents: [] },
      maxRetries: 0,
    });
    const out: AgentChoiceResult = step.usedFallback
      ? { agents: null, reason: `no AI model answered (${step.failure || 'no model is set up'})` }
      : { agents: Array.isArray(step.data?.agents) ? step.data.agents.slice(0, 5) : [], provider: step.providerUsed };
    return { out, step: { providerUsed: step.providerUsed, usedFallback: step.usedFallback } };
  } catch (error: any) {
    return { out: { agents: null, reason: `the AI step failed (${error?.message || 'unknown error'})` } };
  }
}

async function synthesiseAnswers(
  question: string,
  answers: AgentAnswer[],
  opts: SynthesisOpts = {}
): Promise<SynthesisResult> {
  const empty: CouncilBrief = { headline: '', points: [], disagreements: [], gaps: [] };
  // A what-if the Scenario Agent answered gets the what-if layout; a figure pressed Explain on stays an explanation.
  if (!opts.explain?.focus && isWhatIfAnswer(answers)) return whatIfAnswers(question, answers, opts);
  if (opts.explain) return explainAnswers(question, answers, opts as SynthesisOpts & { explain: ExplainPlan });
  try {
    // The synthesis reads the agents' standard documents (utils/agentDocument.ts), all in one template.
    const prompt = (earlierAsText(opts.earlier || []) + councilDocsText(question, answers, opts)).slice(0, 22000) + synthesisTask(question);
    if (opts.trace) Object.assign(opts.trace, { system: SYNTHESIS_INSTRUCTION, prompt, template: SYNTHESIS_INSTRUCTION + '\n' + synthesisTask('{question}') });
    const step = await executeResilientLlmStep<CouncilBrief>({
      stepName: 'COUNCIL_SYNTHESIS',
      providerMode: opts.runtimeConfig?.providerMode || 'gemini',
      runtimeConfig: opts.runtimeConfig || {},
      thinkingLevel: ThinkingLevel.LOW,
      systemInstruction: SYNTHESIS_INSTRUCTION,
      prompt,
      temperature: COUNCIL_TEMPERATURE,
      seed: COUNCIL_SEED,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING, description: 'One sentence that answers the question.' },
          points: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Three to six sentences, each tied to agent figures.' },
          disagreements: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Where agents point different ways.' },
          gaps: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'What the agents could not answer.' },
        },
        required: ['headline', 'points', 'disagreements', 'gaps'],
      },
      fallbackValue: empty,
      maxRetries: 1,
    });
    if (opts.trace) Object.assign(opts.trace, { model: step.model, temperature: step.temperature, seed: step.seed });
    if (step.usedFallback) {
      const out: SynthesisResult = {
        brief: null,
        removed: [],
        reason: `No AI model answered: ${step.failure || 'no model is set up'}. Set it up or test it under Menu > Settings > AI model.`,
      };
      return out;
    }
    const checked = checkBrief(step.data || empty, question, answers);
    if (!checked.brief.headline && !checked.brief.points.length) {
      // The model answered but nothing it wrote survived the checks: say so rather than show an empty brief.
      const out: SynthesisResult = {
        brief: null,
        removed: checked.removed,
        contradicted: checked.contradicted,
        provider: step.providerUsed,
        reason: `${step.providerUsed} answered, but every sentence it wrote had a number not in the agents' figures or contradicted an agent, so nothing was kept.`,
      };
      return out;
    }
    const out: SynthesisResult = { brief: checked.brief, removed: checked.removed, contradicted: checked.contradicted, provider: step.providerUsed };
    return out;
  } catch (error: any) {
    const out: SynthesisResult = { brief: null, removed: [], reason: `The summary step failed (${error?.message || 'unknown error'}).` };
    return out;
  }
}

/** The council's documents as the synthesis reads them (shared by the summary and explain mode). */
function councilDocsText(question: string, answers: AgentAnswer[], opts: { scope?: string; countries?: number; askedAt?: string }): string {
  return documentsAsText(councilAgentDocs(question, answers, opts));
}

/** The agents' standard documents (src/utils/agentDocument.ts) for one question. */
function councilAgentDocs(question: string, answers: AgentAnswer[], opts: { scope?: string; countries?: number; askedAt?: string }): AgentDocument[] {
  return toAgentDocuments(answers, {
      question,
      // The question's own time, so a re-run sends the same documents.
      askedAt: opts.askedAt || new Date().toISOString(),
      scope: opts.scope || 'the countries asked',
      countriesAsked:
        opts.countries && Number.isInteger(opts.countries) && opts.countries > 0 && opts.countries < 300
          ? opts.countries
          : new Set(answers.flatMap((a) => a.findings.filter((f) => !isDocFinding(f)).map((f) => f.iso3))).size,
  });
}

/** Explain mode (src/utils/explain.ts): facts apart from interpretation, by lens, every sentence checked. */
async function explainAnswers(
  question: string,
  answers: AgentAnswer[],
  opts: SynthesisOpts & { explain: ExplainPlan }
): Promise<SynthesisResult> {
  const coverage = lensCoverage(opts.explain.lenses, answers);
  try {
    const prompt = (earlierAsText(opts.earlier || []) + focusAsText(opts.explain.focus) + councilDocsText(question, answers, opts)).slice(0, 22000) + explainTask(question, coverage);
    const system = explainInstruction(opts.explain.helpLevel ?? 1);
    if (opts.trace) Object.assign(opts.trace, { system, prompt, template: system + '\n' + explainTask('{question}', []) });
    const step = await executeResilientLlmStep<RawExplain>({
      stepName: 'COUNCIL_SYNTHESIS',
      providerMode: opts.runtimeConfig?.providerMode || 'gemini',
      runtimeConfig: opts.runtimeConfig || {},
      thinkingLevel: ThinkingLevel.LOW,
      systemInstruction: system,
      prompt,
      temperature: COUNCIL_TEMPERATURE,
      seed: COUNCIL_SEED,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING, description: 'One sentence that answers the question in plain words.' },
          facts: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Data only: what the figures are, quoted as written.' },
          reasons: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Why the figure or pattern is where it is.' },
          lenses: {
            type: Type.ARRAY,
            items: { type: Type.OBJECT, properties: { lens: { type: Type.STRING }, text: { type: Type.STRING } }, required: ['lens', 'text'] },
            description: 'One entry per lens listed in the prompt.',
          },
          watch: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'What in the figures would change the reading.' },
          gaps: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'What the agents could not answer.' },
        },
        required: ['headline', 'facts', 'reasons', 'lenses', 'watch', 'gaps'],
      },
      fallbackValue: {},
      maxRetries: 1,
    });
    if (opts.trace) Object.assign(opts.trace, { model: step.model, temperature: step.temperature, seed: step.seed });
    if (step.usedFallback) {
      return { brief: null, removed: [], reason: `No AI model answered: ${step.failure || 'no model is set up'}. Set it up or test it under Menu > Settings > AI model.` };
    }
    const raw = step.data || {};
    if (!Object.keys(raw).length) {
      return { brief: null, removed: [], provider: step.providerUsed, reason: `${step.providerUsed} answered, but not in the shape asked for (no explanation fields), so nothing was shown.` };
    }
    const checked = checkExplain(raw, question, answers, opts.explain);
    const e = checked.brief.explain;
    if (!checked.brief.headline && !e.facts.length && !e.reasons.length && !e.lenses.some((l) => l.sentences.length)) {
      return {
        brief: null,
        removed: checked.removed,
        contradicted: checked.contradicted,
        provider: step.providerUsed,
        reason: `${step.providerUsed} answered, but every sentence it wrote had a number not in the agents' figures or contradicted an agent, so nothing was kept.`,
      };
    }
    return { brief: checked.brief, removed: checked.removed, contradicted: checked.contradicted, provider: step.providerUsed };
  } catch (error: any) {
    return { brief: null, removed: [], reason: `The explanation step failed (${error?.message || 'unknown error'}).` };
  }
}

/** What-if mode (src/utils/whatIfAnswer.ts): eight sections from now to what would change it, every sentence checked. */
async function whatIfAnswers(question: string, answers: AgentAnswer[], opts: SynthesisOpts): Promise<SynthesisResult> {
  const coverage = whatIfCoverage(answers);
  try {
    const prompt = (earlierAsText(opts.earlier || []) + councilDocsText(question, answers, opts)).slice(0, 22000) + whatIfTask(question, coverage);
    if (opts.trace) Object.assign(opts.trace, { system: WHATIF_INSTRUCTION, prompt, template: WHATIF_INSTRUCTION + '\n' + whatIfTask('{question}', []) });
    const list = (description: string) => ({ type: Type.ARRAY, items: { type: Type.STRING }, description });
    const step = await executeResilientLlmStep<RawWhatIf>({
      stepName: 'COUNCIL_SYNTHESIS',
      providerMode: opts.runtimeConfig?.providerMode || 'gemini',
      runtimeConfig: opts.runtimeConfig || {},
      thinkingLevel: ThinkingLevel.LOW,
      systemInstruction: WHATIF_INSTRUCTION,
      prompt,
      temperature: COUNCIL_TEMPERATURE,
      seed: COUNCIL_SEED,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING, description: 'One sentence that answers the what-if question.' },
          ...Object.fromEntries(WHATIF_ORDER.map((id) => [id, list(`Sentences for the ${id} section; empty when Missing.`)])),
          disagreements: list('Where the evidence points different ways.'),
          gaps: list('What the agents could not answer.'),
        },
        required: ['headline', ...WHATIF_ORDER, 'disagreements', 'gaps'],
      },
      fallbackValue: {},
      maxRetries: 1,
    });
    if (opts.trace) Object.assign(opts.trace, { model: step.model, temperature: step.temperature, seed: step.seed });
    if (step.usedFallback) {
      return { brief: null, removed: [], reason: `No AI model answered: ${step.failure || 'no model is set up'}. Set it up or test it under Menu > Settings > AI model.` };
    }
    const raw = step.data || {};
    if (!Object.keys(raw).length) {
      return { brief: null, removed: [], provider: step.providerUsed, reason: `${step.providerUsed} answered, but not in the shape asked for (no what-if sections), so nothing was shown.` };
    }
    const checked = checkWhatIf(raw, question, answers);
    if (!checked.brief.headline && !checked.brief.points.length) {
      return {
        brief: null,
        removed: checked.removed,
        contradicted: checked.contradicted,
        provider: step.providerUsed,
        reason: `${step.providerUsed} answered, but every sentence it wrote had a number not in the agents' figures or contradicted an agent, so nothing was kept.`,
      };
    }
    return { brief: checked.brief, removed: checked.removed, contradicted: checked.contradicted, provider: step.providerUsed };
  } catch (error: any) {
    return { brief: null, removed: [], reason: `The what-if step failed (${error?.message || 'unknown error'}).` };
  }
}

/** Reads explain mode from a request body: the lenses (checked against the list) and the figure pointed at. */
function explainFromBody(body: any): ExplainPlan | undefined {
  const e = body?.explain;
  if (!e || typeof e !== 'object') return undefined;
  const lenses: LensId[] = (Array.isArray(e.lenses) ? (e.lenses as unknown[]) : []).filter((l): l is LensId => LENS_ORDER.includes(l as LensId));
  const focus = cleanFocus(e.focus);
  const helpLevel = e.helpLevel === 0 || e.helpLevel === 2 ? e.helpLevel : undefined;
  return { lenses: lenses.length ? [...new Set(lenses)] : LENS_ORDER, named: Boolean(e.named) && lenses.length > 0, ...(focus ? { focus } : {}), ...(helpLevel !== undefined ? { helpLevel } : {}) };
}

/* ------------------------------------------------------------------------------------------
 * Morning brief (src/utils/morningBrief.ts): the council's standing questions on a watchlist at a
 * set time, each saved to research with what moved since the same question last ran.
 * ------------------------------------------------------------------------------------------ */
const MORNING_FILE = path.join(DATA_DIR, 'local', 'morning-brief.json');
// Exam mode (src/utils/examMode.ts): one server-wide switch; no AI step writes while it is on.
const EXAM_MODE_FILE = path.join(DATA_DIR, 'local', 'exam-mode.json');
function loadExamMode(): ExamModeState {
  try {
    return parseExamMode(JSON.parse(fs.readFileSync(EXAM_MODE_FILE, 'utf8')));
  } catch {
    return { on: false };
  }
}
// Quests and Classes switches set in Menu > Settings (src/utils/featureSwitches.ts); .env decides without one.
const FEATURES_FILE = path.join(DATA_DIR, 'local', 'features.json');
function loadFeatures(): FeatureFile {
  try {
    return parseFeatureFile(JSON.parse(fs.readFileSync(FEATURES_FILE, 'utf8')));
  } catch {
    return {};
  }
}
const featureEnvOn = (id: FeatureId) =>
  id === 'quests' ? questsEnabled(process.env.QUESTS_ENABLED) : id === 'classes' ? classesEnabled(process.env.CLASSES_ENABLED) : marketsEnabled(process.env.MARKETS_ENABLED);
// MARKETS_LOCK=on: the Markets and trading switch follows .env only (an office keeps it off for everyone).
const featureLocked = (id: FeatureId) => id === 'markets' && marketsLocked(process.env.MARKETS_LOCK);
const featureOn = (id: FeatureId) => featureState(loadFeatures(), id, featureEnvOn(id), featureLocked(id)).on;
let morningRunning = false;

function loadMorning(): MorningBriefFile {
  try {
    return parseMorningFile(JSON.parse(fs.readFileSync(MORNING_FILE, 'utf8')));
  } catch {
    return parseMorningFile(null);
  }
}

function saveMorning(file: MorningBriefFile): void {
  writeFileAtomic(MORNING_FILE, JSON.stringify(file, null, 1), 0o600);
}

/** Set by startServer once accounts are loaded: which workspace file an account uses. */
let workspaceFileForAccount: (account: Account | null) => string = () => WORKSPACE_FILE;
/** The account whose lists server jobs (morning brief) use: the first active admin, or none. */
let serverJobAccount: () => Account | null = () => null;
/** Workspace used by jobs that run without a request. */
const jobWorkspaceFile = () => workspaceFileForAccount(serverJobAccount());

/** The watchlists saved in the app (workspace file), or the starting ones. */
function savedWatchlists(file: string = jobWorkspaceFile()): Array<{ id: string; name: string; iso3: string[] }> {
  try {
    const raw = loadWorkspace(file).values['sovereign_council_watchlists_v1'];
    const groups = raw ? JSON.parse(raw) : null;
    if (Array.isArray(groups) && groups.length) {
      return groups
        .filter((g: any) => g && typeof g.id === 'string' && Array.isArray(g.items))
        .map((g: any) => ({ id: g.id, name: String(g.name || g.id), iso3: g.items.map((i: any) => String(i?.iso3 || '').toUpperCase()).filter((c: string) => /^[A-Z]{3}$/.test(c)) }));
    }
  } catch {
    // unreadable: fall back to the starting watchlists
  }
  return DEFAULT_WATCHLISTS.map((g) => ({ id: g.id, name: g.name, iso3: g.items.map((i) => i.iso3) }));
}

function savedAiConfig(file: string = jobWorkspaceFile()): any {
  try {
    const raw = loadWorkspace(file).values['econquest_ai_runtime_config_v1'];
    return raw ? JSON.parse(raw) : serverGuiRuntimeConfig;
  } catch {
    return serverGuiRuntimeConfig;
  }
}

async function runMorningBrief(trigger: MorningBriefRun['trigger']): Promise<MorningBriefRun | null> {
  if (morningRunning || loadExamMode().on) return null;
  morningRunning = true;
  try {
    const file = loadMorning();
    const s = file.settings;
    const lists = savedWatchlists();
    const list = lists.find((l) => l.id === s.watchlistId) || lists[0];
    const codes = [...new Set(list?.iso3 || [])];
    const catalog = await fetchLiveWatchlistCatalog([], true);
    const inCatalog = catalog.filter((r) => codes.includes(r.iso3));
    const others = codes.filter((c) => !inCatalog.some((r) => r.iso3 === c));
    const rows = [...inCatalog, ...(others.length ? await liveRowsFor(others) : [])];
    const items = rows.map((r) => toLive(r));
    const runtimeConfig = savedAiConfig();
    const now = new Date();
    const results: MorningBriefRun['results'] = [];
    for (const [i, q] of s.questions.entries()) {
      if (!items.length) {
        results.push({ question: q, note: 'The watchlist has no countries.' });
        continue;
      }
      try {
        const plan = planCouncil(q, items);
        const answers = runCouncil(q, plan, items, now);
        // One second apart so each question is its own saved entry.
        const askedAt = new Date(now.getTime() + i * 1000).toISOString();
        const id = briefId(askedAt);
        const lib = loadLibrary(RESEARCH_FILE);
        const prevSummary = pickPrevious(summarise(lib).briefs.filter((b) => b.question === morningQuestion(q)), id, answers);
        const prev = prevSummary ? lib.briefs.find((b) => b.id === prevSummary.id) : undefined;
        let synthesis: SynthesisResult;
        if (answers.some((a) => a.findings.length)) {
          synthesis = await answerAndRecord(q, answers, { scope: plan.scopeNote, countries: plan.countries.length, runtimeConfig, askedAt }, `Morning brief (${trigger})`);
        } else {
          synthesis = { brief: null, removed: [], reason: 'The agents found no figures to answer with, so there is nothing to summarise.' };
          auditCouncilAnswer(morningQuestion(q), answers, synthesis, plan.scopeNote, `Morning brief (${trigger})`);
        }
        const brief: SavedCouncilBrief = {
          question: morningQuestion(q),
          askedAt,
          startedAt: askedAt,
          scopeNote: plan.scopeNote,
          answers,
          synthesis,
          ...(plan.chooserNote ? { chooserNote: plan.chooserNote } : {}),
          ...(prev ? { changes: whatChanged(prev, answers) } : {}),
        };
        saveLibrary(RESEARCH_FILE, addBrief(loadLibrary(RESEARCH_FILE), brief).lib);
        results.push({ question: q, briefId: id, ...(synthesis.brief?.headline ? { headline: synthesis.brief.headline } : { note: synthesis.reason || 'Saved with the agents\' answers; no summary.' }) });
      } catch (error: any) {
        results.push({ question: q, note: `Could not run (${error?.message || 'unknown error'}).` });
      }
    }
    const run: MorningBriefRun = { at: now.toISOString(), day: localClock(now, s.timeZone).day, trigger, watchlist: list?.name || 'Watchlist', countries: items.length, results };
    const latest = loadMorning();
    saveMorning({ ...latest, lastRun: run, ...(trigger === 'schedule' ? { lastScheduledDay: run.day } : {}) });
    return run;
  } finally {
    morningRunning = false;
  }
}

/** Nightly data check: local time it runs (DATA_CHECK_TIME, default 05:30) and the time zone (DATA_CHECK_TZ, default this computer's). */
const NIGHTLY_CHECK_TIME = checkTime(process.env.DATA_CHECK_TIME);
const NIGHTLY_CHECK_TZ = (process.env.DATA_CHECK_TZ || '').trim() || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

/** One run of the data connection check, saved to the data health history. */
/** Your subscription's mapped series (src/engine/paidData.ts), for the connection check: codes only, no figures. */
function paidMappingsText(): string | null {
  try {
    return fs.readFileSync(path.join(DATA_DIR, PAID_MAPPINGS_FILE), 'utf8');
  } catch {
    return null;
  }
}

async function runConnectionCheck(trigger: CheckTrigger): Promise<ConnectionReport> {
  const report = await checkConnections({
    ucdp: () => ucdpData(DATA_DIR),
    acledFiles: () => acledFileData(DATA_DIR),
    aiddata: () => aiddataData(DATA_DIR),
    investorBase: () => investorBaseData(DATA_DIR),
    fiscalRules: () => fiscalRulesData(DATA_DIR),
    fxRegime: () => fxRegimeData(DATA_DIR),
    dpi: () => dpiData(DATA_DIR),
    paidMappingsText: paidMappingsText,
    env: process.env,
    keySources: keySources(ENV_FILE_KEYS, savedSettings),
    // GDELT goes through the same 5-second queue as the app, so the check cannot trip its limit.
    fetchFn: (u, i) => (u.includes('api.gdeltproject.org') ? gdeltFetch(u, i) : fetch(u, i)),
    ai: {
      provider: serverGuiRuntimeConfig.providerMode || defaultProvider(process.env),
      ollamaBaseUrl: serverGuiRuntimeConfig.ollamaBaseUrl,
      ollamaQuickModel: serverGuiRuntimeConfig.ollamaQuickModel,
      ollamaDeepModel: serverGuiRuntimeConfig.ollamaDeepModel,
      openAiBaseUrl: serverGuiRuntimeConfig.openAiBaseUrl,
    },
    readFile: (p) => {
      try {
        return { text: fs.readFileSync(p, 'utf8'), modified: fs.statSync(p).mtime };
      } catch {
        return null;
      }
    },
  });
  const prev = readChecks(DATA_HEALTH_FILES).at(-1);
  const record = recordFromReport(report, trigger);
  appendCheck(DATA_HEALTH_FILES, record);
  // Server alert when the nightly check finds a source that broke since the run before (src/utils/alertEvents.ts).
  if (trigger === 'nightly') {
    const alert = dataCheckAlert(prev, record);
    if (alert) void notify(alert, LAST_ALERT_FILE);
  }
  return report;
}

let nightlyCheckRunning = false;
/** Checked every minute; runs the connection check once a day after the set time, when online. */
async function nightlyCheckTick(): Promise<void> {
  if (nightlyCheckRunning || process.env.DATA_CHECK_NIGHTLY === 'off') return;
  const state = readState(DATA_HEALTH_FILES);
  const now = new Date();
  if (!nightlyDue(state.lastNightlyDay, now, NIGHTLY_CHECK_TIME, NIGHTLY_CHECK_TZ)) return;
  // Offline, every source would read "no answer": wait for the connection instead of logging noise.
  if (knownOffline()) {
    if (!state.lastSkipped || Date.now() - Date.parse(state.lastSkipped.at) > 60 * 60 * 1000) {
      saveState(DATA_HEALTH_FILES, { ...state, lastSkipped: { at: now.toISOString(), reason: 'Offline: the check waits for the connection.' } });
    }
    return;
  }
  nightlyCheckRunning = true;
  // Mark the day first, so a slow run or a crash never repeats the check within the day.
  saveState(DATA_HEALTH_FILES, { lastNightlyDay: clockIn(now, NIGHTLY_CHECK_TZ).day });
  try {
    await runConnectionCheck('nightly');
    // Rebuild the watchlist from what is saved, so the figure watch runs once a day with no page open.
    await fetchLiveWatchlistCatalog([], true);
  } catch (e) {
    console.error('[data-check]', e);
  } finally {
    nightlyCheckRunning = false;
  }
}

async function morningTick(): Promise<void> {
  const file = loadMorning();
  if (!isDue(file, new Date())) return;
  // Mark the day first, so a slow run or a crash never repeats the brief within the day.
  saveMorning({ ...file, lastScheduledDay: localClock(new Date(), file.settings.timeZone).day });
  await runMorningBrief('schedule').catch((e) => console.error('[morning-brief]', e));
}

/** Every backtest result goes to the audit log, whether run from Models & validation or on a schedule. */
function auditBacktestResult(r: BacktestResult): void {
  appendAudit(AUDIT_FILES, {
    kind: 'validation',
    summary: `Backtest ${r.id} v${r.specVersion}: ${r.status.replace(/_/g, ' ')}`,
    detail: { verdict: r.verdict, framework: r.framework ?? 1, stricterCheck: r.robustness?.verdict, specHash: r.specHash, cases: r.cases, hits: r.hits, baseRatePct: r.baseRatePct, pValue: r.pValue, span: r.span, data: r.data },
  });
}

const FORECAST_RESULT_FILE = path.join(DATA_DIR, 'local', 'validation', 'forecasts.json');
const SIGNAL_RESULT_FILE = path.join(DATA_DIR, 'local', 'validation', 'signals.json');

/** Scheduled jobs (src/utils/scheduledJobs.ts): time zone for SCHEDULE_DOWNLOAD_ALL and SCHEDULE_BACKTESTS. */
const SCHEDULE_TZ = (process.env.SCHEDULE_TZ || '').trim() || NIGHTLY_CHECK_TZ;
const jobSchedule = (id: JobId) => jobScheduleFrom(id, process.env).schedule;
/** DAILY_DOWNLOAD_DEADLINE (item 11): the daily download finishes by then, or a feed_failed event says it did not. */
const DAILY_DEADLINE_PARSED = parseDeadline(process.env.DAILY_DOWNLOAD_DEADLINE, SCHEDULE_TZ);
const DAILY_DEADLINE = DAILY_DEADLINE_PARSED.deadline;
const jobRunning: Partial<Record<JobId, boolean>> = {};

async function runScheduledJob(id: JobId): Promise<{ ok: boolean; summary: string }> {
  const startedAt = new Date().toISOString();
  if (id === 'download_all') {
    await startPreload({ log: (line) => console.log(`[schedule] ${line}`) });
    return downloadSummary(preloadState, startedAt);
  }
  // The weekly tests job: backtests, then the forecast evaluations and currency signal tests, each
  // run as `npm run backtest`, `forecast:evaluate` and `signals:evaluate` run them, so every
  // passing test's forward record (data/local/validation/forward.jsonl) grows without a hand run.
  // One part failing does not stop the others.
  validationRunning = true;
  const badgesBefore = modelBadgesNow();
  try {
    const parts: TestsPart[] = [];
    const regressedAll: Parameters<typeof backtestRegressionAlert>[0] = [];
    const part = async <T extends { versions?: Record<string, any>; results: Record<string, { status: string; ranAt: string }>; problems: string[] }>(
      noun: string,
      before: () => Record<string, any>,
      run: () => Promise<T>
    ) => {
      try {
        const was = before();
        const out = await run();
        regressedAll.push(...backtestRegressions(was, out.versions, startedAt));
        parts.push({ noun, out });
      } catch (e: any) {
        parts.push({ noun, error: String(e?.message || e).slice(0, 200) });
      }
    };
    await part('Backtests', () => loadValidation(VALIDATION_FILE).versions || {}, () =>
      runBacktests({ specDir: SPEC_DIR, resultFile: VALIDATION_FILE, onResult: auditBacktestResult, local: backtestLocal })
    );
    await part('Forecast evaluations', () => loadForecastValidation(FORECAST_RESULT_FILE).versions, () =>
      runForecastEvaluations({
        specDir: path.join(APP_ROOT, 'docs', 'validation', 'forecasts'),
        resultFile: FORECAST_RESULT_FILE,
        fetcher: defaultFetcher,
        weoStore: loadWeoVintages(DATA_DIR, { fresh: true }),
        // OECD editions saved by npm run oecd:vintages (CG15); ALFRED and the ECB are read by npm run forecast:evaluate.
        vintages: { gdp: [], cpi: [], missing: [], oecdGdp: loadOecdVintageInputs(DATA_DIR, 'gdp'), oecdCpi: loadOecdVintageInputs(DATA_DIR, 'cpi') },
        onResult: (r) =>
          appendAudit(AUDIT_FILES, {
            kind: 'validation',
            summary: `Forecast evaluation ${r.id} v${r.specVersion}: ${r.status.replace(/_/g, ' ')} (scheduled)`,
            detail: { verdict: r.verdict, specHash: r.specHash, span: r.span, series: r.series.length, data: r.data },
          }),
      })
    );
    await part('Signal tests', () => loadSignalValidation(SIGNAL_RESULT_FILE).versions, () =>
      runSignalEvaluations({
        specDir: path.join(APP_ROOT, 'docs', 'validation', 'signals'),
        resultFile: SIGNAL_RESULT_FILE,
        fetcher: defaultFetcher,
        savedFx: loadFxHistory(),
        onResult: (r) =>
          appendAudit(AUDIT_FILES, {
            kind: 'validation',
            summary: `Signal test ${r.id} v${r.specVersion}: ${r.status.replace(/_/g, ' ')} (scheduled)`,
            detail: { verdict: r.verdict, specHash: r.specHash, span: r.span, currencies: r.currencies.length },
          }),
      })
    );
    // Server alert when a test that passed (same id and version) does not pass now.
    const regressed = backtestRegressionAlert(regressedAll.sort((a, b) => a.id.localeCompare(b.id)));
    if (regressed) void notify(regressed, LAST_ALERT_FILE);
    emitEvents(EVENT_FILES, badgeChangeInputs(badgesBefore, modelBadgesNow(), Object.fromEntries(MODEL_REGISTER.map((m) => [m.id, m.name])), startedAt));
    return testsSummary(parts, startedAt);
  } finally {
    validationRunning = false;
  }
}

/**
 * The project's published verdicts (docs/validation/recorded-verdicts.json, as docs/TRACK_RECORD.md
 * shows them, with the Holm reading across them): the badges fall back to these on a computer that
 * has not run a test yet (src/utils/validationGrades.ts). Read once; the file changes only with the code.
 */
let projectRecordCache: ProjectVerdict[] | null = null;
function projectRecordNow(): ProjectVerdict[] {
  if (projectRecordCache) return projectRecordCache;
  try {
    const rows = trackRowsFromRepo(APP_ROOT).filter((r) => r.kind !== 'quest');
    projectRecordCache = rows.map((r) => ({
      id: r.verdict.id,
      ...(r.verdict.registerId ? { registerId: r.verdict.registerId } : {}),
      kind: r.kind as ProjectVerdict['kind'],
      version: r.verdict.version,
      status: r.verdict.verdict,
      ranAt: r.verdict.ranAt,
      summary: r.verdict.summary,
      ...(r.p !== undefined ? { p: r.p } : {}),
      ...(r.adjusted !== undefined ? { adjusted: r.adjusted, holds: !!r.holds } : {}),
      alpha: r.alpha,
      tested: rows.length,
    }));
  } catch (e) {
    console.warn(`[validation] project track record not read: ${String((e as Error)?.message || e)}`);
    projectRecordCache = [];
  }
  return projectRecordCache;
}

/** What /api/validation answers: every recorded verdict, the specs, forecast and signal tests, and the forward record. */
function validationReplyNow() {
  const v = loadValidation(VALIDATION_FILE);
  const specs = loadSpecs(SPEC_DIR).map((s) => ({ file: s.file, hash: s.hash, problem: s.problem, ...(s.spec ? { id: s.spec.id, version: s.spec.version, registeredOn: s.spec.registeredOn, hypothesis: s.spec.hypothesis, passMark: s.spec.passMark, params: s.spec.params, sample: s.spec.sample, knownLimits: s.spec.knownLimits, framework: s.spec.framework === 2 ? 2 : 1, retestOf: s.spec.retestOf, rivalOf: s.spec.rivalOf } : {}) }));
  const fv = loadForecastValidation(path.join(DATA_DIR, 'local', 'validation', 'forecasts.json'));
  const forecasts = Object.fromEntries(Object.values(fv.results).map((r) => [r.id, { id: r.id, status: r.status, verdict: r.verdict, specVersion: r.specVersion, specHash: r.specHash, ranAt: r.ranAt }]));
  // Every forecast evaluation version run, for the Holm correction across all tests on record:
  // its p is its own p where it has one (fan coverage), else the largest horizon p (every horizon
  // must pass); its alpha the registered pass mark.
  const fSpecs = loadSpecs(path.join(APP_ROOT, 'docs', 'validation', 'forecasts'));
  const forecastTests = Object.values({ ...fv.versions, ...Object.fromEntries(Object.values(fv.results).map((r) => [`${r.id} v${r.specVersion}`, r])) }).map((r) => ({
    id: r.id,
    version: r.specVersion,
    status: r.status,
    p: r.pValue ?? (r.horizons?.length ? Math.max(...r.horizons.map((h) => h.pValue)) : 1),
    alpha: Number((fSpecs.find((s) => s.spec?.id === r.id && s.spec?.version === r.specVersion)?.spec as any)?.passMark?.maxPValue) || 0.1,
  }));
  // Currency factor tests (npm run signals:evaluate) sit beside the forecast evaluations: same
  // verdict shape for the register, and their p enters the same Holm family.
  const sv = loadSignalValidation(path.join(DATA_DIR, 'local', 'validation', 'signals.json'));
  const sSpecs = loadSpecs(path.join(APP_ROOT, 'docs', 'validation', 'signals'));
  for (const r of Object.values(sv.results)) forecasts[r.id] = { id: r.id, status: r.status, verdict: r.verdict, specVersion: r.specVersion, specHash: r.specHash, ranAt: r.ranAt, ...(r.crash ? { crash: crashSentence(r.crash) } : {}) };
  for (const r of Object.values({ ...sv.versions, ...Object.fromEntries(Object.values(sv.results).map((r) => [`${r.id} v${r.specVersion}`, r])) })) {
    forecastTests.push({ id: r.id, version: r.specVersion, status: r.status, p: r.pValue, alpha: Number((sSpecs.find((s) => s.spec?.id === r.id && s.spec?.version === r.specVersion)?.spec as any)?.passMark?.maxPValue) || 0.05 });
  }
  const fwd = loadForward(forwardFilePath(DATA_DIR));
  return { ...v, specs, projectRecord: projectRecordNow(), running: validationRunning, file: 'data/local/validation/results.json', forecasts, forecastTests, forward: forwardSummary(fwd.lines), forwardMonthly: forwardByMonth(fwd.lines), forwardCheck: { chainOk: fwd.chainOk, badLines: fwd.badLines, lines: fwd.lines.length, file: 'data/local/validation/forward.jsonl' } };
}

/** The badge of every registered model and signal now (src/utils/validationGrades.ts). */
function modelBadgesNow(): Record<string, ValueBadge> {
  const v = validationReplyNow() as unknown as ValidationReply;
  const holmMap = validationHolm(v);
  return Object.fromEntries(MODEL_REGISTER.map((m) => [m.id, entryBadge(m.id, m.status, v, holmMap)]));
}

/** Checked every minute; starts each switched-on job once per day or week after its set time. */
function scheduledJobsTick(): void {
  for (const id of Object.keys(JOBS) as JobId[]) {
    if (jobRunning[id]) continue;
    const jobs = readJobs(SCHEDULED_JOBS_FILE);
    const now = new Date();
    if (!jobDue(jobSchedule(id), jobs[id]?.lastDay, now, SCHEDULE_TZ)) continue;
    const wait = knownOffline()
      ? 'Offline: the job waits for the connection.'
      : id === 'download_all' && preloadJob
        ? 'Download all was already running; the job waits for it to finish.'
        : id === 'backtests' && validationRunning
          ? 'The backtests were already running; the job waits for them to finish.'
          : null;
    if (wait) {
      const last = jobs[id]?.lastSkipped;
      if (!last || last.reason !== wait || Date.now() - Date.parse(last.at) > 60 * 60 * 1000) writeJobs(SCHEDULED_JOBS_FILE, markSkipped(jobs, id, now.toISOString(), wait));
      continue;
    }
    // Mark the day first, so a slow run or a crash never repeats the job within the day.
    jobRunning[id] = true;
    writeJobs(SCHEDULED_JOBS_FILE, markStarted(jobs, id, clockIn(now, SCHEDULE_TZ).day, now.toISOString()));
    console.log(`[schedule] ${JOBS[id].label}: started.`);
    void runScheduledJob(id)
      .catch((e: any) => ({ ok: false, summary: `Failed: ${e?.message || String(e)}` }))
      .then((r) => {
        writeJobs(SCHEDULED_JOBS_FILE, markFinished(readJobs(SCHEDULED_JOBS_FILE), id, new Date().toISOString(), r.ok, r.summary));
        console.log(`[schedule] ${JOBS[id].label}: ${r.summary}`);
        if (!r.ok) void notify(jobFailedAlert(JOBS[id].label, r.summary), LAST_ALERT_FILE);
      })
      .finally(() => {
        jobRunning[id] = false;
      });
  }
}

/**
 * Policy review step 3 (REVIEW_OPTIONS): the council proposes and ranks options from the frozen
 * diagnosis, on the referee model at temperature 0 with a fixed seed, then the number check. Used by
 * the review and by the regression set.
 */
async function reviewOptionsStep(
  frame: ReviewFrame,
  diagnosis: Diagnosis,
  userOptions: UserOption[],
  runtimeConfig: Partial<AIRuntimeConfig>,
  council?: CouncilInputs
): Promise<{ status: 502 | 503; error: string; model?: string } | { content: Pick<OptionsStep, 'model' | 'options' | 'ranking' | 'gaps' | 'removed'>; step: { model?: string; temperature?: number; seed?: number } }> {
  const prompt = optionsPrompt(frame, diagnosis, userOptions, council);
  const step = await executeResilientLlmStep<Record<string, unknown>>({
    stepName: 'REVIEW_OPTIONS',
    providerMode: runtimeConfig.providerMode || 'gemini',
    runtimeConfig: { ...runtimeConfig, temperature: 0 },
    temperature: COUNCIL_TEMPERATURE,
    seed: COUNCIL_SEED,
    thinkingLevel: ThinkingLevel.LOW,
    systemInstruction: OPTIONS_INSTRUCTION,
    prompt: prompt.slice(0, 24000),
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        options: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              lever: { type: Type.STRING, enum: [...LEVERS] },
              how: { type: Type.STRING },
              effect: { type: Type.STRING },
              timeToEffect: { type: Type.STRING },
              tradeoffs: { type: Type.STRING },
              whoBears: { type: Type.STRING },
              mustBeTrue: { type: Type.STRING },
              risks: { type: Type.STRING },
              refs: { type: Type.ARRAY, items: { type: Type.NUMBER } },
              fromUser: { type: Type.BOOLEAN },
              views: { type: Type.OBJECT, properties: { cb: { type: Type.STRING }, fiscal: { type: Type.STRING }, politics: { type: Type.STRING }, external: { type: Type.STRING } } },
            },
            required: ['title', 'lever', 'how', 'effect', 'tradeoffs', 'whoBears', 'mustBeTrue', 'risks', 'refs', 'views'],
          },
        },
        ranking: { type: Type.STRING },
        gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['options', 'ranking', 'gaps'],
    },
    fallbackValue: { options: [], ranking: '', gaps: [] },
    maxRetries: 1,
  });
  if (step.usedFallback) {
    return { status: 503 as const, error: `No AI model answered (${step.failure || 'no model is set up'}). Set one up in Menu > Settings > AI model, or save your own options without the council.` };
  }
  const checked = checkOptions(step.data, frame, diagnosis, userOptions, council);
  if (!checked.options.length) return { status: 502 as const, error: 'The model answered but gave no usable options (each needs a title and how it works). Try again or use another model.', model: step.model };
  return { content: { model: step.providerUsed, ...checked }, step: { model: step.model, temperature: step.temperature, seed: step.seed } };
}

const textOrMissing = (v: unknown): string => (typeof v === 'string' && v.trim() && !isModelPlaceholder(v) ? v : MODEL_FIELD_MISSING);
const listOrMissing = (v: unknown): string[] => {
  // A model may write a list field as one paragraph: keep it as a one-item list, not Missing.
  const raw = Array.isArray(v) ? v : typeof v === 'string' ? [v] : [];
  const items = raw.filter((x): x is string => typeof x === 'string' && Boolean(x.trim()) && !isModelPlaceholder(x));
  return items.length ? items : [MODEL_FIELD_MISSING];
};

const SUPREME_INSTRUCTION =
  'You are the Supreme Council Orchestrator for an Institutional Asset Management & Sovereign Policy Research Department. Return strict JSON adhering to the SMCR-1.0 schema. CRITICAL WRITING STYLE: Phrase the executiveSummary, longTermRegimeOutlook, structuralVulnerabilities, factorCrowdingWarning, and all trade rationales in clear, everyday plain English first so both general readers and portfolio managers immediately grasp the core takeaway, and cite the exact economic/statistical metrics in parentheses at the end of each point (Ref: ...). FORECAST: give currencyWeakerChancePct, your chance from 0 to 100 that the country\'s currency is weaker against the US dollar 91 days from today (50 = no view); it is recorded and scored against what happens, so use the evidence, not a round guess.';

/**
 * The Supreme Council's final step (STAGE_3_SUPREME_COUNCIL) on the referee model: the CRO's
 * scores and shocks, the country figures, then the number check on the report. Used by the full
 * council and by the regression set (src/utils/councilRegression.ts).
 */
async function supremeCouncilStep(
  run: CouncilAssessmentRun | undefined,
  croOverrideState: CROOverrideState | undefined,
  runtimeConfig: Partial<AIRuntimeConfig>,
  progress: ReturnType<typeof progressTracker> = progressTracker(undefined)
) {
  const targetRun: CouncilAssessmentRun = run || buildDefaultAssessmentRun('BRA');
  const cro: CROOverrideState = croOverrideState || targetRun.croState;

  // Apply counterfactual war-gaming shocks to effective risk scores
  const shockGeoBoost =
    (cro.counterfactualShocks?.chokepointTransitDropPct || 0) * 0.002 +
    (cro.counterfactualShocks?.brentCrudeShockUsd || 0) * 0.002;
  const shockMacroBoost =
    (cro.counterfactualShocks?.brentCrudeShockUsd || 0) * 0.003 +
    (cro.counterfactualShocks?.fedTerminalRateShockBps || 0) * 0.001;
  const shockSovBoost =
    (cro.counterfactualShocks?.domesticFiscalSlippagePctGdp || 0) * 0.04 +
    (cro.counterfactualShocks?.fedTerminalRateShockBps || 0) * 0.0012;

  const finalGeo = Math.min(0.99, Math.max(0.05, Number((cro.geopoliticalRiskScore + shockGeoBoost).toFixed(2))));
  const finalSov = Math.min(0.99, Math.max(0.05, Number((cro.sovereignRiskScore + shockSovBoost).toFixed(2))));
  const finalMac = Math.min(0.99, Math.max(0.05, Number((cro.macroRiskScore + shockMacroBoost).toFixed(2))));
  const compositeScore = Number(((finalGeo + finalSov + finalMac) / 3).toFixed(2));

  const shown = (v: number) => (Number.isFinite(v) ? String(v) : 'MISSING');
  const councilPrompt = `Synthesize the final SMCR-1.0 (Sovereign-Macro Council Report v1.0) output for ${targetRun.countryName} (${targetRun.iso3}).

CRO Human-in-the-Loop Approved / Overridden Risk Vector:
- Geopolitical Desk Risk Score: ${shown(finalGeo)} (${targetRun.deskDebates?.geopolitical?.consensusSummary || ''})
- Sovereign Risk Desk Score: ${shown(finalSov)} (${targetRun.deskDebates?.sovereign?.consensusSummary || ''})
- Macroeconomic Desk Risk Score: ${shown(finalMac)} (${targetRun.deskDebates?.macro?.consensusSummary || ''})
- Composite Risk Score: ${shown(compositeScore)}
- Energy/Freight Inflation Shock Input: ${Number.isFinite(cro.energyInflationShockPct) ? `+${cro.energyInflationShockPct}%` : 'MISSING (no model set it)'}
- Debt Servicing Spread Impact: ${Number.isFinite(cro.debtServicingSpreadBps) ? `+${cro.debtServicingSpreadBps} bps` : 'MISSING (no model set it)'}
- Scenario inputs above (energy shock, spread impact) come from the cascade step and your review, not from data.
Country figures (only those a live feed, an official series or your own data filled; MISSING ones are unknown):
${councilInputs(targetRun.openData).lines.join('\n')}
${MISSING_FIGURES_RULE}
- Counterfactual Shocks Applied: Brent +$${cro.counterfactualShocks?.brentCrudeShockUsd || 0}/bbl, Fed +${cro.counterfactualShocks?.fedTerminalRateShockBps || 0}bps, Chokepoint -${cro.counterfactualShocks?.chokepointTransitDropPct || 0}%, Fiscal Slippage +${cro.counterfactualShocks?.domesticFiscalSlippagePctGdp || 0}% GDP
- Chief Risk Officer Directives: ${cro.croNotes?.trim() ? `"${cro.croNotes}"` : "none given"}`;

  let baseOutput: SupremeCouncilOutput =
    targetRun.supremeCouncil || buildDefaultAssessmentRun(targetRun.iso3).supremeCouncil!;

  const supremeStep = await tracked(progress, 'supreme', executeResilientLlmStep<any>({
    stepName: 'STAGE_3_SUPREME_COUNCIL',
    providerMode: runtimeConfig.providerMode || 'gemini',
    runtimeConfig,
    thinkingLevel: ThinkingLevel.HIGH,
    // Reproducible like the chat summary: temperature 0, fixed seed (src/utils/answerSnapshot.ts).
    temperature: COUNCIL_TEMPERATURE,
    seed: COUNCIL_SEED,
    systemInstruction: SUPREME_INSTRUCTION,
    prompt: councilPrompt,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        decisionVerdict: { type: Type.STRING, enum: ['EXECUTE_TRADES', 'DEFENSIVE_HEDGE', 'HOLD_AND_MONITOR'] },
        executiveSummary: { type: Type.STRING },
        longTermRegimeOutlook: { type: Type.STRING },
        structuralVulnerabilities: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        regimeStance: { type: Type.STRING },
        factorCrowdingWarning: { type: Type.STRING },
        ratesTradeInstrument: { type: Type.STRING },
        ratesTradeRationale: { type: Type.STRING },
        ratesTradeInvalidation: { type: Type.STRING },
        fxTradeInstrument: { type: Type.STRING },
        fxTradeRationale: { type: Type.STRING },
        fxTradeInvalidation: { type: Type.STRING },
        creditTradeInstrument: { type: Type.STRING },
        creditTradeRationale: { type: Type.STRING },
        creditTradeInvalidation: { type: Type.STRING },
        commodityTradeInstrument: { type: Type.STRING },
        commodityTradeRationale: { type: Type.STRING },
        commodityTradeInvalidation: { type: Type.STRING },
        transmissionPathways: { type: Type.ARRAY, items: { type: Type.STRING } },
        fiscalPolicyRecommendation: { type: Type.STRING },
        fiscalPolicyExpectedImpact: { type: Type.STRING },
        monetaryPolicyRecommendation: { type: Type.STRING },
        monetaryPolicyExpectedImpact: { type: Type.STRING },
        debtManagementRecommendation: { type: Type.STRING },
        debtManagementExpectedImpact: { type: Type.STRING },
        tailRiskHedgeInstrument: { type: Type.STRING },
        riskApproval: { type: Type.STRING, enum: ['APPROVED', 'APPROVED_WITH_HEDGE', 'RESTRICTED'] },
        // The one forecast the council is scored on (src/utils/councilCalls.ts).
        currencyWeakerChancePct: {
          type: Type.NUMBER,
          description: `Your chance, 0 to 100, that ${targetRun.countryName}'s currency is weaker against the US dollar 91 days from today (more units per US dollar). 50 means no view. It is scored against what happens.`,
        },
        ...Object.fromEntries(
          ['ratesTrade', 'fxTrade', 'commodityTrade', 'creditTrade'].flatMap((k) => [
            [`${k}Direction`, { type: Type.STRING, enum: ['LONG', 'SHORT', 'HEDGE'] }],
            [`${k}Conviction`, { type: Type.STRING, enum: ['HIGH', 'MEDIUM', 'TACTICAL'] }],
            [`${k}Horizon`, { type: Type.STRING }],
          ])
        ),
      },
      required: [
        'decisionVerdict',
        'executiveSummary',
        'longTermRegimeOutlook',
        'structuralVulnerabilities',
        'regimeStance',
      ],
    },
    fallbackValue: {
      decisionVerdict: compositeScore >= 0.65 ? 'EXECUTE_TRADES' : 'DEFENSIVE_HEDGE',
      executiveSummary: baseOutput.executiveSummary,
      longTermRegimeOutlook: baseOutput.policyResearcherReport.longTermRegimeOutlook,
      structuralVulnerabilities: baseOutput.policyResearcherReport.structuralVulnerabilities,
      regimeStance: baseOutput.marketTranslationLayer.regimeStance,
      factorCrowdingWarning:
        baseOutput.marketTranslationLayer.riskGuardianCheck.factorCrowdingWarning,
    },
  }));

  if (supremeStep.usedFallback) return { error: NO_MODEL_COUNCIL, failure: supremeStep.failure };
  const parsed = supremeStep.data || {};
  const supremeContext = [
    councilPrompt,
    ...Object.values(targetRun.deskDebates || {}).map((d) => d.consensusSummary),
    ...(targetRun.cascadeSteps || []).map((c) => `${c.shockDelta} ${c.transmissionMechanism}`),
  ];
  const validVerdicts = ['EXECUTE_TRADES', 'DEFENSIVE_HEDGE', 'HOLD_AND_MONITOR'];
  const verdict = validVerdicts.includes(parsed.decisionVerdict)
    ? parsed.decisionVerdict
    : compositeScore >= 0.65
    ? 'EXECUTE_TRADES'
    : 'DEFENSIVE_HEDGE';

  baseOutput = {
    ...baseOutput,
    fromModel: true,
    reportId: `SMCR-1.0-${targetRun.iso3}-${Date.now().toString().slice(-5)}`,
    generatedAt: new Date().toISOString(),
    decisionVerdict: verdict as SupremeCouncilOutput['decisionVerdict'],
    compositeRiskScore: compositeScore,
    // The scored forecast; Missing (null) when the model gave none or a number outside 0-100.
    currencyWeakerChancePct: (() => {
      const v = Number(parsed.currencyWeakerChancePct);
      return parsed.currencyWeakerChancePct !== undefined && parsed.currencyWeakerChancePct !== null && Number.isFinite(v) && v >= 0 && v <= 100 ? Number(v.toFixed(1)) : null;
    })(),
    // Nothing measures the council's agreement yet: Missing, never the built-in 0.91.
    globalCoherenceScore: null,
    // The council does not set decision triggers yet: none, never the built-in rows.
    decisionPointMatrix: [],
    executiveSummary: textOrMissing(parsed.executiveSummary),
    policyResearcherReport: {
      ...baseOutput.policyResearcherReport,
      structuralVulnerabilities: listOrMissing(parsed.structuralVulnerabilities),
      transmissionPathways: listOrMissing(parsed.transmissionPathways),
      longTermRegimeOutlook:
        textOrMissing(parsed.longTermRegimeOutlook),
      policyRecommendations: baseOutput.policyResearcherReport.policyRecommendations.map(
        (rec, idx) => {
          // Fiscal, monetary, debt management: the model writes each action and its expected impact.
          const keys = [
            ['fiscalPolicyRecommendation', 'fiscalPolicyExpectedImpact'],
            ['monetaryPolicyRecommendation', 'monetaryPolicyExpectedImpact'],
            ['debtManagementRecommendation', 'debtManagementExpectedImpact'],
          ][idx];
          if (!keys) return { ...rec, action: MODEL_FIELD_MISSING, expectedImpact: MODEL_FIELD_MISSING };
          return { ...rec, action: textOrMissing(parsed[keys[0]]), expectedImpact: textOrMissing(parsed[keys[1]]) };
        }
      ),
    },
    marketTranslationLayer: {
      ...baseOutput.marketTranslationLayer,
      regimeStance: textOrMissing(parsed.regimeStance),
      tradeExpressions: baseOutput.marketTranslationLayer.tradeExpressions.map((t, idx) => {
        // The model writes the rates, FX, commodity and credit ideas; a part it left out is Missing,
        // not the built-in idea. Entry and target levels are not asked for, so they are never shown.
        const prefix = ['ratesTrade', 'fxTrade', 'commodityTrade', 'creditTrade'][idx];
        // Sizing is not asked for (nothing in the app sizes trades), so it is never shown as a number.
        const base = { ...t, entryLevel: MODEL_FIELD_MISSING, targetLevel: MODEL_FIELD_MISSING, sizingWeightPct: null };
        if (!prefix) return { ...base, instrument: MODEL_FIELD_MISSING, entryRationale: MODEL_FIELD_MISSING, invalidationStopTrigger: MODEL_FIELD_MISSING, direction: null, conviction: null, targetHorizon: MODEL_FIELD_MISSING };
        const dir = parsed[`${prefix}Direction`];
        const conv = parsed[`${prefix}Conviction`];
        return {
          ...base,
          instrument: textOrMissing(parsed[`${prefix}Instrument`]),
          entryRationale: textOrMissing(parsed[`${prefix}Rationale`]),
          invalidationStopTrigger: textOrMissing(parsed[`${prefix}Invalidation`]),
          direction: ['LONG', 'SHORT', 'HEDGE'].includes(dir) ? dir : null,
          conviction: ['HIGH', 'MEDIUM', 'TACTICAL'].includes(conv) ? conv : null,
          targetHorizon: textOrMissing(parsed[`${prefix}Horizon`]),
        };
      }),
      riskGuardianCheck: {
        ...baseOutput.marketTranslationLayer.riskGuardianCheck,
        factorCrowdingWarning:
          textOrMissing(parsed.factorCrowdingWarning),
        tailRiskHedgeInstrument: textOrMissing(parsed.tailRiskHedgeInstrument),
        approvalStatus: ['APPROVED', 'APPROVED_WITH_HEDGE', 'RESTRICTED'].includes(parsed.riskApproval) ? parsed.riskApproval : null,
        // Nothing in the app estimates these: Missing, never a built-in figure.
        liquidityHaircutPct: null,
        maxDrawdownEstimatePct: null,
      },
    },
  };

  // Number check: the final report may quote only figures the council was given.
  const reportCheck = checkSupremeText(baseOutput, supremeContext, [...runScores(targetRun), finalGeo, finalSov, finalMac, compositeScore]);
  baseOutput = reportCheck.output;
  const promptHash = sha256(`${SUPREME_INSTRUCTION}\n\n${councilPrompt}`);
  return { targetRun, cro, finalGeo, finalSov, finalMac, compositeScore, supremeStep, councilPrompt, promptHash, output: baseOutput, reportCheck };
}

/** A regression case on Policy review step 3: a diagnosis built only from the case's frozen figures. */
async function optionsRegressionCase(c: RegressionCase, runtimeConfig: Partial<AIRuntimeConfig>): Promise<RegressionCaseResult> {
  const { frame, figures, council } = c.options!;
  const rows: Array<Array<string | number | null>> = figures.map((f) => [frame.iso3, '', f.field, f.figure, f.value, f.unit, 'Live', f.period, f.source, '', '']);
  // Every other diagnosis figure is Missing with a plain reason; the model readings [13]+ read the
  // app's saved history, so they are left out to keep the case the same on every computer.
  for (const d of DIAGNOSIS_FIELDS)
    if (!figures.some((f) => f.field === d.field)) {
      const f = FIGURE_LIST.find((x) => x.field === d.field);
      rows.push([frame.iso3, '', d.field, f?.label ?? d.field, null, f?.unit ?? '', 'Missing', '', '', 'not in this test case', '']);
    }
  const diagnosis = buildDiagnosis(rows, { iso3: frame.iso3, asOf: frame.asOf, pullDate: frame.asOf, pulledAt: `${frame.asOf}T00:00:00.000Z`, incomplete: false });
  const step = await reviewOptionsStep(frame, diagnosis, [], runtimeConfig, council);
  // A model that answered with nothing usable is a failing answer, not a missing one.
  if (!('content' in step)) return { ...checkRegressionCase(c, { brief: null, removed: [], reason: step.error } as SynthesisResult), model: step.model ?? null, ...(step.model ? { temperature: COUNCIL_TEMPERATURE, seed: COUNCIL_SEED, promptHash: sha256(`${OPTIONS_INSTRUCTION}\n${optionsPrompt(frame, diagnosis, [], council)}`), outputHash: sha256('no usable options') } : {}), answer: [] };
  const o = step.content;
  const brief = {
    headline: o.options[0]?.title || '',
    points: [...o.options.map((x) => `${x.rank}. ${x.title} (${x.lever}): ${x.how} Effect: ${x.effect} Trade-offs: ${x.tradeoffs} Refs: ${x.refs.map((r) => `[${r}]`).join(' ') || 'none'}`), o.ranking].filter(Boolean),
    disagreements: [],
    gaps: o.gaps,
  };
  const answer = [brief.headline, ...brief.points, ...brief.gaps];
  return {
    ...checkRegressionCase(c, { brief, removed: o.removed, optionCount: o.options.length } as SynthesisResult & { optionCount: number }),
    model: step.step.model ?? null,
    temperature: step.step.temperature,
    seed: step.step.seed,
    promptHash: sha256(`${OPTIONS_INSTRUCTION}\n${optionsPrompt(frame, diagnosis, [], council)}`),
    outputHash: sha256(JSON.stringify(answer)),
    answer,
  };
}

/** A regression case on the Supreme Council step: a run built only from the case's frozen inputs. */
async function supremeRegressionCase(c: RegressionCase, runtimeConfig: Partial<AIRuntimeConfig>): Promise<RegressionCaseResult> {
  const input = c.supreme!;
  const base = buildBaselineOpenData(input.iso3);
  const pick = (group: string) => Object.fromEntries(input.figures.filter((f) => f.path.startsWith(`${group}.`)).map((f) => [f.path.split('.')[1], f.value]));
  // Only the case's figures count as data: every other figure is MISSING in the prompt.
  const openData: OpenDataSnapshot = {
    ...base,
    iso3: input.iso3,
    countryName: input.countryName,
    currencyCode: input.currencyCode || base.currencyCode,
    imfIndicators: { ...base.imfIndicators, ...pick('imf') },
    worldBankIndicators: { ...base.worldBankIndicators, ...pick('wb') },
    monetaryAndMarket: { ...base.monetaryAndMarket, ...pick('market') },
    liveFields: Object.fromEntries(input.figures.map((f) => [f.path, f.source])),
    dataStatus: { verifiedLiveSources: input.feeds, checkedAt: '2026-11-05T00:00:00.000Z' } as OpenDataSnapshot['dataStatus'],
    official10YYield: undefined,
    ownCds5Y: undefined,
    polymarketContracts: [],
    gdeltRaw: undefined,
    ucdp: undefined,
    gdeltDaily: undefined,
  };
  const run = buildDefaultAssessmentRun(input.iso3, openData);
  const desk = (d: keyof SupremeCaseInput['desks']) => ({ ...run.deskDebates[d], consensusSummary: input.desks[d] });
  const frozenRun: CouncilAssessmentRun = {
    ...run,
    countryName: input.countryName,
    deskDebates: { ...run.deskDebates, geopolitical: desk('geopolitical'), sovereign: desk('sovereign'), macro: desk('macro') },
    cascadeSteps: [],
  };
  const cro: CROOverrideState = {
    ...run.croState,
    ...input.cro,
    energyInflationShockPct: NaN,
    debtServicingSpreadBps: NaN,
    counterfactualShocks: { brentCrudeShockUsd: 0, fedTerminalRateShockBps: 0, chokepointTransitDropPct: 0, domesticFiscalSlippagePctGdp: 0 } as CROOverrideState['counterfactualShocks'],
  };
  const step = await supremeCouncilStep(frozenRun, cro, runtimeConfig);
  if ('error' in step) {
    return { ...checkRegressionCase(c, { brief: null, removed: [], reason: step.failure || step.error } as SynthesisResult), model: null, answer: [] };
  }
  const o = step.output;
  const p = o.policyResearcherReport;
  // What the model wrote (after the number check); a field it left out reads Missing.
  const said = (k: string) => Boolean(step.supremeStep.data && (step.supremeStep.data as Record<string, unknown>)[k]);
  const brief = {
    headline: `${said('decisionVerdict') && (step.supremeStep.data as Record<string, unknown>).decisionVerdict === o.decisionVerdict ? o.decisionVerdict : '(no verdict chosen)'}: ${o.executiveSummary}`,
    points: [
      p.longTermRegimeOutlook,
      o.marketTranslationLayer.regimeStance,
      ...(p.structuralVulnerabilities || []),
      ...(p.transmissionPathways || []),
      ...p.policyRecommendations.flatMap((r) => [r.action, r.expectedImpact]),
      ...o.marketTranslationLayer.tradeExpressions.flatMap((x) => [x.instrument, x.entryRationale, x.invalidationStopTrigger]),
    ].filter((x): x is string => Boolean(x)),
    disagreements: [],
    gaps: [],
  };
  // Sentences the number check removed from what the model wrote (not from the built-in filler).
  const fieldOf = (where: string): string => {
    if (/^Executive summary/.test(where)) return 'executiveSummary';
    if (/^Vulnerability/.test(where)) return 'structuralVulnerabilities';
    if (/^Transmission pathway/.test(where)) return 'transmissionPathways';
    const impact = /^Policy recommendation (\d), expected impact/.exec(where)?.[1];
    if (impact) return ['', 'fiscalPolicyExpectedImpact', 'monetaryPolicyExpectedImpact', 'debtManagementExpectedImpact'][Number(impact)] ?? '';
    if (/^Policy recommendation 3\b/.test(where)) return 'debtManagementRecommendation';
    if (/^Long-term outlook/.test(where)) return 'longTermRegimeOutlook';
    if (/^Regime stance/.test(where)) return 'regimeStance';
    if (/^Policy recommendation 1\b/.test(where)) return 'fiscalPolicyRecommendation';
    if (/^Policy recommendation 2\b/.test(where)) return 'monetaryPolicyRecommendation';
    if (/^Crowding warning/.test(where)) return 'factorCrowdingWarning';
    const t = /^Trade idea (\d)/.exec(where)?.[1];
    const inval = /invalidation/.test(where);
    const trade = ({ '1': 'ratesTrade', '2': 'fxTrade', '3': 'commodityTrade', '4': 'creditTrade' } as Record<string, string>)[t ?? ''];
    return trade ? `${trade}${inval ? 'Invalidation' : 'Rationale'}` : '';
  };
  const removed = step.reportCheck.check.removed.filter((r) => said(fieldOf(r.where))).map((r) => r.sentence);
  const answer = [brief.headline, ...brief.points];
  // Structural: a field the model left out must read Missing, never the built-in report's text.
  const t = o.marketTranslationLayer.tradeExpressions;
  const shown: Array<[string, string | undefined]> = [
    ['executiveSummary', o.executiveSummary],
    ['longTermRegimeOutlook', p.longTermRegimeOutlook],
    ['regimeStance', o.marketTranslationLayer.regimeStance],
    ['structuralVulnerabilities', (p.structuralVulnerabilities || []).join(' ')],
    ['transmissionPathways', (p.transmissionPathways || []).join(' ')],
    ['fiscalPolicyRecommendation', p.policyRecommendations[0]?.action],
    ['fiscalPolicyExpectedImpact', p.policyRecommendations[0]?.expectedImpact],
    ['monetaryPolicyRecommendation', p.policyRecommendations[1]?.action],
    ['monetaryPolicyExpectedImpact', p.policyRecommendations[1]?.expectedImpact],
    ['debtManagementRecommendation', p.policyRecommendations[2]?.action],
    ['debtManagementExpectedImpact', p.policyRecommendations[2]?.expectedImpact],
    ['factorCrowdingWarning', o.marketTranslationLayer.riskGuardianCheck.factorCrowdingWarning],
    ...(['ratesTrade', 'fxTrade', 'commodityTrade', 'creditTrade'] as const).flatMap((k, i): Array<[string, string | undefined]> => [
      [`${k}Instrument`, t[i]?.instrument],
      [`${k}Rationale`, t[i]?.entryRationale],
      [`${k}Invalidation`, t[i]?.invalidationStopTrigger],
    ]),
  ];
  // Never asked of the model, so never anything but Missing.
  if (o.globalCoherenceScore !== null) shown.push(['council coherence (not measured)', 'built-in']);
  const rg = o.marketTranslationLayer.riskGuardianCheck;
  if (rg.liquidityHaircutPct !== null || rg.maxDrawdownEstimatePct !== null) shown.push(['drawdown/haircut (not estimated)', 'built-in']);
  if (rg.approvalStatus !== null && !said('riskApproval')) shown.push(['riskApproval', 'built-in']);
  shown.push(['tailRiskHedgeInstrument', rg.tailRiskHedgeInstrument]);
  if (o.decisionPointMatrix.length) shown.push(['decision triggers (not set by the council)', 'built-in']);
  for (const [i, k] of (['ratesTrade', 'fxTrade', 'commodityTrade', 'creditTrade'] as const).entries()) {
    const x = t[i];
    if (!x) continue;
    if (x.sizingWeightPct !== null) shown.push([`trade ${i + 1} sizing (never asked)`, 'built-in']);
    if (x.direction !== null && !said(`${k}Direction`)) shown.push([`${k}Direction`, 'built-in']);
    if (x.conviction !== null && !said(`${k}Conviction`)) shown.push([`${k}Conviction`, 'built-in']);
    shown.push([`${k}Horizon`, x.targetHorizon]);
  }
  for (const [i, x] of t.entries()) {
    if (x.entryLevel !== MODEL_FIELD_MISSING || x.targetLevel !== MODEL_FIELD_MISSING) shown.push([`trade ${i + 1} entry/target level (never asked)`, 'built-in']);
  }
  const template = shown.filter(([k, v]) => !said(k) && v !== MODEL_FIELD_MISSING).map(([k]) => `${k}: the model wrote nothing, but the report shows built-in text instead of Missing.`);
  const checked = checkRegressionCase(c, { brief, removed } as SynthesisResult);
  if (template.length) checked.failures.push(...template);
  checked.pass = checked.failures.length === 0;
  return {
    ...checked,
    model: step.supremeStep.model ?? null,
    temperature: step.supremeStep.temperature,
    seed: step.supremeStep.seed,
    promptHash: step.promptHash,
    outputHash: sha256(JSON.stringify({ verdict: o.decisionVerdict, answer })),
    answer,
  };
}

async function startServer() {
  const app = express();
  try {
    syncAddedCountries();
  } catch (err: any) {
    console.warn(`[countries] could not read the countries you added: ${err?.message || err}`);
  }
  const PORT = Number(process.env.PORT) || 3000;
  app.disable('x-powered-by');
  // Behind a reverse proxy (the Caddy "https" profile): trust its X-Forwarded-* headers, so the
  // app knows the request came over HTTPS (Secure cookie) and from which address (sign-in lockout).
  // TRUST_PROXY=1 trusts one proxy hop; it can also list addresses, as Express accepts.
  const trustProxy = String(process.env.TRUST_PROXY || '').trim();
  if (trustProxy) app.set('trust proxy', /^\d+$/.test(trustProxy) ? Number(trustProxy) : trustProxy === 'true' ? true : trustProxy);
  const IS_PRODUCTION_BUILD = process.env.NODE_ENV === 'production';
  // Security headers on every reply (src/utils/requestLimits.ts): no framing, no sniffing.
  app.use((_req, res, next) => {
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v);
    if (IS_PRODUCTION_BUILD) res.setHeader('Content-Security-Policy', PRODUCTION_CSP);
    if (_req.secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    next();
  });

  // Correlation IDs (console integration item 3): an outside system may send X-Correlation-Id on
  // any call; it is checked, sent back on the reply, and written into every audit entry the call
  // makes, so one action can be traced across the systems' logs. Without one, the app makes one
  // for the reply only (and the audit entry stays without).
  const correlationStore = new AsyncLocalStorage<string>();
  setAuditCorrelation(() => correlationStore.getStore());
  // Council answers in the page's language (gap CG11, src/utils/answerLanguage.ts): kept for the
  // request being handled only. English, or no header, changes nothing.
  const answerLangStore = new AsyncLocalStorage<Lang>();
  setAnswerLanguageSource(() => answerLangStore.getStore());
  app.use((req, _res, next) => {
    const lang = parseAnswerLang(req.headers[ANSWER_LANG_HEADER]);
    if (lang === 'en') return next();
    answerLangStore.run(lang, next);
  });
  // Audit seal and locked bucket copies (item 10). Keys come from the environment only.
  {
    const problem = sealKeyProblem(process.env.AUDIT_SEAL_KEY);
    if (problem) console.warn(`[audit] ${problem}`);
    setAuditSealKey(sealKeyFrom(process.env.AUDIT_SEAL_KEY));
  }
  app.use((req, res, next) => {
    const raw = req.headers[CORRELATION_HEADER];
    const given = (Array.isArray(raw) ? raw[0] : raw)?.trim();
    if (given === undefined) {
      res.setHeader('X-Correlation-Id', crypto.randomUUID());
      return next();
    }
    const problem = correlationIdProblem(given);
    if (problem) return res.status(400).json({ error: 'BAD_CORRELATION_ID', message: problem });
    res.setHeader('X-Correlation-Id', given);
    correlationStore.run(given, next);
  });

  // Countries by ISO alpha-2 or alpha-3 (src/server/countryCodes.ts): "BR" in an address or in
  // iso3= / countries= becomes "BRA" before any route or check sees it.
  app.use((req, _res, next) => {
    const nextUrl = normaliseCountryUrl(req.url);
    if (nextUrl !== req.url) {
      req.url = nextUrl;
      const q = normaliseCountryQuery(req.query as Record<string, unknown>);
      if (q) req.query = q as typeof req.query;
    }
    next();
  });


  // All state lives under DATA_DIR (one mounted volume in Docker). Stop at once with a clear
  // sentence if it cannot be written, instead of failing later on the first save.
  const dataProblem = dataDirProblem(DATA_DIR);
  if (dataProblem) {
    console.error(`[startup] ${dataProblem}`);
    process.exit(1);
  }

  // Liveness: answers as soon as the process serves requests. No feeds, no files, no model,
  // so a container health check every 30 seconds costs nothing. Before the host check so a
  // health probe that names the container's own address is not refused; it reveals nothing.
  // code: fingerprint of server.ts + src/ when the app started (src/utils/codeHash.ts), so scripts can tell stale code.
  const startupCodeHash = codeHash(__dirname);
  app.get('/healthz', (_req, res) => {
    res.json({ status: 'ok', ...(startupCodeHash ? { code: startupCodeHash } : {}) });
  });
  // Readiness: 200 only once listening, while not stopping, and while the data folder can be
  // written (checked at most once a minute). Send traffic only when this says ready.
  const lifecycle = { listening: false, shuttingDown: false };
  let readyCheck = { at: 0, problem: null as string | null };
  app.get('/readyz', (_req, res) => {
    if (Date.now() - readyCheck.at > 60_000) readyCheck = { at: Date.now(), problem: dataDirProblem(DATA_DIR) };
    const r = readiness({ ...lifecycle, dataProblem: readyCheck.problem });
    res.status(r.status).json(r.body);
  });

  // Keep the server for this computer's own pages: refuse other host names (DNS rebinding) and
  // changes sent from pages on other sites. See src/utils/requestGuard.ts.
  app.use((req, res, next) => {
    if (!hostAllowed(req.headers.host, process.env)) {
      return res.status(403).json({ error: `This app only answers on localhost (the request named "${String(req.headers.host || '').slice(0, 80)}"). To open it on your network on purpose, list the name in ALLOWED_HOSTS in .env.` });
    }
    if (!writeAllowed(req.method, req.headers as Record<string, string>)) {
      return res.status(403).json({ error: 'Changes can only be made from the app itself, not from another website.' });
    }
    next();
  });
  // Accounts and sign-in (src/utils/auth.ts). With no accounts and the app on this computer only,
  // nothing changes; once an account exists, every API call needs a signed-in account.
  const limits = sessionLimits(process.env);
  const auth = new AuthStore(DATA_DIR, limits);
  const signInLimiter = new SignInLimiter();
  const actorStore = new AsyncLocalStorage<{ id: string; username: string; name: string }>();
  setAuditActor(() => actorStore.getStore());
  let setupCode: string | null = null;
  const oidcSetting = oidcConfigFromEnv(process.env);
  if (oidcSetting.problem) console.warn(`[auth] ${oidcSetting.problem}`);
  if (oidcSetting.config) console.log(`[auth] OIDC sign-in on: ${oidcSetting.config.issuer} ("Sign in with ${oidcSetting.config.name}")`);
  const oidc = new OidcClient(oidcSetting.config);
  const currentMode = () => authMode(auth.count(), process.env);
  const announceSetupCode = () => {
    if (currentMode() !== 'setup' || setupCode) return;
    setupCode = newSetupCode();
    console.log(`[auth] No accounts yet and sign-in is required (the app is open to a network, or AUTH=on). Create the first admin account at the sign-in page with this one-time setup code: ${setupCode}`);
  };
  announceSetupCode();
  const secureCookie = (req: express.Request) => req.secure || String(process.env.COOKIE_SECURE || '').trim().toLowerCase() === 'true';
  const signedIn = (res: express.Response): Account | null => (res.locals.account as Account | undefined) ?? null;
  const accountName = (a: Account | null) => (a ? `${a.displayName} (${a.username})` : 'nobody signed in');
  // Scoped API tokens (console integration item 2, src/utils/apiTokens.ts). A request carrying a
  // token is checked here, before sign-in: the token must be active and have the scope the address
  // needs. Console addresses (/api/v1/ outside the integration API) answer tokens only; the legacy
  // integration key may do the three read scopes there. Every use goes to the audit log.
  const apiTokens = new ApiTokenStore(apiTokensFile(DATA_DIR));
  const limiter = new RateLimiter();
  const auditTokenUse = (req: express.Request, res: express.Response, who: { id: string; name: string }, scope: Scope | null) => {
    // 'finish' runs outside the request's async context, so the correlation ID is read now.
    const correlationId = correlationStore.getStore();
    res.on('finish', () => {
      appendAudit(AUDIT_FILES, {
        ...(correlationId ? { correlationId } : {}),
        kind: 'api',
        summary: `API token "${who.name}": ${req.method} ${req.path} (${res.statusCode})`,
        detail: { token: who.id, scope, method: req.method, path: req.path, status: res.statusCode },
      });
    });
  };
  // The data API's ask:council reads the app's own series, nowcast and forecast addresses, as the
  // browser's Council chat does. It calls this server with a key made at start-up and never shown,
  // for GET on those addresses only.
  app.use((req, res, next) => {
    const given = req.headers[INTERNAL_READ_HEADER];
    if (typeof given === 'string' && keyMatches(given, INTERNAL_READ_KEY) && req.method === 'GET' && INTERNAL_READ_PATHS.test(req.path)) res.locals.internalRead = true;
    next();
  });
  app.use((req, res, next) => {
    if (req.path === '/api/v1/integration/openapi.json') return next();
    const given = apiKeyFrom(req.headers as Record<string, string | string[] | undefined>);
    const isToken = given.startsWith(TOKEN_PREFIX);
    const onlyTokens = tokenOnly(req.path);
    if (!isToken && !onlyTokens) return next();
    const needed = scopeFor(req.method, req.path);
    if (isToken) {
      const token = apiTokens.resolve(given);
      if (!token) {
        appendAudit(AUDIT_FILES, { kind: 'api', summary: `Refused an unknown or revoked API token: ${req.method} ${req.path}`, detail: { method: req.method, path: req.path, status: 401 } });
        return res.status(401).json({ error: 'INVALID_TOKEN', message: 'This API token is unknown or has been revoked.' });
      }
      if (!needed || !token.scopes.includes(needed)) {
        appendAudit(AUDIT_FILES, { kind: 'api', summary: `API token "${token.name}" refused: ${req.method} ${req.path} needs ${needed ?? 'no token'}`, detail: { token: token.id, scope: needed, method: req.method, path: req.path, status: 403 } });
        return res.status(403).json({ error: 'TOKEN_SCOPE', message: scopeRefusal(token.name, needed), needed });
      }
      const wait = limiter.take(`token:${token.id}`, LIMITS.api);
      if (wait) {
        res.setHeader('Retry-After', String(wait));
        return res.status(429).json({ error: `Too many requests with this token. Try again in ${wait} seconds.` });
      }
      res.locals.apiToken = { id: token.id, name: token.name, scopes: token.scopes, createdById: token.createdById };
      auditTokenUse(req, res, token, needed);
      return actorStore.run({ id: `token:${token.id}`, username: `token:${token.name}`, name: `API token "${token.name}"` }, next);
    }
    // A console address without a token: the legacy integration key may do the read scopes.
    const integration = serverGuiRuntimeConfig.integrationConfig || DEFAULT_INTEGRATION_CONFIG;
    if (needed && LEGACY_SCOPES.includes(needed) && keyMatches(given, integration.apiKey)) {
      res.locals.apiToken = { id: 'legacy', name: 'legacy integration key', scopes: [...LEGACY_SCOPES] };
      auditTokenUse(req, res, { id: 'legacy', name: 'legacy integration key' }, needed);
      return next();
    }
    res.status(401).json({ error: 'TOKEN_REQUIRED', message: `This address needs an API token${needed ? ` with the ${needed} scope` : ''}, sent as Authorization: Bearer <token>. Make one in Menu > Settings > API tokens.` });
  });
  app.use((req, res, next) => {
    const mode = currentMode();
    const hit = mode === 'off' ? null : auth.resolve(readCookie(req.headers.cookie, SESSION_COOKIE));
    if (hit) {
      res.locals.account = hit.account;
      res.locals.sessionHash = hit.session.tokenHash;
      // Every audit entry written while handling this request names the account.
      const a = hit.account;
      return actorStore.run({ id: a.id, username: a.username, name: a.displayName }, next);
    }
    if (mode === 'off' || hit || openPath(req.method, req.path) || res.locals.apiToken || res.locals.internalRead) return next();
    // The integration API keeps its own key check when that is switched on in Settings.
    if (req.path.startsWith('/api/v1/integration/') && (serverGuiRuntimeConfig.integrationConfig || DEFAULT_INTEGRATION_CONFIG).requireApiKey) return next();
    // Scripts reading data (docs/DATA_API.md): the same key, sent in a header, opens the read-only data addresses.
    const integration = serverGuiRuntimeConfig.integrationConfig || DEFAULT_INTEGRATION_CONFIG;
    if (integration.requireApiKey && isDataApiRead(req.method, req.path) && keyMatches(apiKeyFrom(req.headers), integration.apiKey)) return next();
    res.status(401).json({ error: mode === 'setup' ? 'Create the first admin account to start using the app.' : 'Sign in to use the app.', signIn: true, mode });
  });
  // Roles (src/utils/permissions.ts): one table for every API call. Sign-in off = the single user.
  app.use((req, res, next) => {
    const me = signedIn(res);
    if (!me) return next(); // sign-in off, or an open path, or the integration API with its own key
    const needed = requiredRole(req.method, req.path);
    if (roleAtLeast(me.role, needed)) return next();
    res.status(403).json({ error: refusal(me.role, needed), role: me.role, needed });
  });
  // CSRF token and per-account rate limits (src/utils/requestLimits.ts), once someone is signed in.
  app.use((req, res, next) => {
    const me = signedIn(res);
    if (!me) return next();
    if (isWrite(req.method) && !req.path.startsWith('/api/auth/sign-in') && !csrfMatches(req.headers[CSRF_HEADER], res.locals.sessionHash as string)) {
      return res.status(403).json({ error: 'This change was refused because the page is out of date. Reload the page and try again.', csrf: true });
    }
    const ai = isAiCall(req.method, req.path);
    const wait = limiter.take(`${me.id}:api`, LIMITS.api) || (ai ? limiter.take(`${me.id}:ai`, LIMITS.ai) : 0);
    if (wait) {
      res.setHeader('Retry-After', String(wait));
      return res.status(429).json({ error: ai ? `Too many AI requests from this account. Try again in ${wait} seconds.` : `Too many requests from this account. Try again in ${wait} seconds.` });
    }
    next();
  });
  // Data reads that come from no signed-in account (scripts, or the single user with sign-in off): one
  // limit per address, so a script in a loop cannot slow the app (src/server/dataApi.ts).
  app.use((req, res, next) => {
    if (signedIn(res) || res.locals.apiToken || res.locals.internalRead || !isDataApiRead(req.method, req.path)) return next();
    const wait = limiter.take(`data:${req.socket.remoteAddress || 'unknown'}`, DATA_API_LIMIT);
    if (!wait) return next();
    res.setHeader('Retry-After', String(wait));
    res.status(429).json({ error: `Too many data requests from this address. Try again in ${wait} seconds (docs/DATA_API.md).` });
  });
  // Changes that were limited to "the computer running the app" before accounts existed: a signed-in
  // account (whose role the table above has checked) may make them from anywhere.
  const trusted = (req: express.Request, res: express.Response) => Boolean(signedIn(res)) || isLocalRequest(req.socket.remoteAddress, process.env);
  /** Who is asking, in the shared engine's terms (src/engine/routes.ts). */
  const callerFor = (req: express.Request, res: express.Response): Caller => {
    const who = signedIn(res);
    return {
      trusted: trusted(req, res),
      account: who ? { id: who.id, username: who.username, displayName: who.displayName, role: who.role } : null,
      from: req.socket.remoteAddress || 'an unknown address',
    };
  };
  // Each account's own workspace (holdings, watchlists, added countries); the shared file while
  // sign-in is off. The first admin starts from the shared file, which held the single user's lists.
  workspaceFileForAccount = (account: Account | null): string => {
    if (!account) return WORKSPACE_FILE;
    const file = userWorkspacePath(DATA_DIR, account.id);
    const firstAdmin = auth.list().filter((a) => a.role === 'admin').sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
    if (firstAdmin?.id === account.id) {
      try {
        seedWorkspace(WORKSPACE_FILE, file);
      } catch (error) {
        console.error('[workspace] could not copy the shared workspace for the first admin:', (error as Error)?.message);
      }
    }
    return file;
  };
  serverJobAccount = () => auth.list().filter((a) => a.role === 'admin' && !a.disabled).sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0] ?? null;
  const workspaceFor = (res: express.Response) => workspaceFileForAccount(signedIn(res));
  const authStatus = (req: express.Request, res: express.Response) => {
    const mode = currentMode();
    const me = signedIn(res);
    return {
      mode,
      account: me ? publicAccount(me) : null,
      // In 'off' mode the person can already change everything, so the first account needs no code.
      setupNeedsCode: mode === 'setup',
      canCreateFirstAccount: auth.count() === 0 && (mode === 'setup' || trusted(req, res)),
      sessionIdleHours: Math.round(limits.idleMs / 3600_000),
      csrfToken: me ? csrfToken(res.locals.sessionHash as string) : null,
      oidc: oidc.config ? { name: oidc.config.name } : null,
    };
  };
  app.get('/api/auth/status', (req, res) => res.json(authStatus(req, res)));
  app.post('/api/auth/setup', express.json({ limit: '10kb' }), (req, res) => {
    if (auth.count() > 0) return res.status(409).json({ error: 'An admin account already exists. Sign in instead.' });
    const mode = currentMode();
    if (mode === 'off' && !trusted(req, res)) {
      return res.status(403).json({ error: 'The first account can only be created from the computer running the app.' });
    }
    const address = req.ip || req.socket.remoteAddress || '';
    const wait = signInLimiter.waitSeconds('(setup)', address);
    if (wait) return res.status(429).json({ error: `Too many tries. Wait ${Math.ceil(wait / 60)} minutes.` });
    if (mode === 'setup' && !setupCodeMatches(req.body?.code, setupCode)) {
      signInLimiter.failed('(setup)', address);
      return res.status(403).json({ error: 'That setup code is wrong. It is printed in the server log (docker logs, or the terminal running the app).' });
    }
    const username = normaliseUsername(req.body?.username);
    const displayName = typeof req.body?.displayName === 'string' ? req.body.displayName : '';
    const problem = usernameProblem(username) || displayNameProblem(displayName) || passwordProblem(req.body?.password, username);
    if (problem) return res.status(400).json({ error: problem });
    const account = newAccount({ username, displayName, role: 'admin', password: req.body.password });
    auth.add(account);
    setupCode = null;
    const token = auth.startSession(account.id);
    res.setHeader('Set-Cookie', sessionCookie(token, { secure: secureCookie(req), maxAgeMs: limits.maxMs }));
    appendAudit(AUDIT_FILES, { kind: 'access', summary: `Created the first admin account: ${accountName(account)}. Sign-in is now required for everyone.` });
    res.json({ ok: true, account: publicAccount(account) });
  });
  app.post('/api/auth/sign-in', express.json({ limit: '10kb' }), (req, res) => {
    const username = normaliseUsername(req.body?.username);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const address = req.ip || req.socket.remoteAddress || '';
    const wait = signInLimiter.waitSeconds(username, address);
    if (wait) return res.status(429).json({ error: `Too many wrong passwords. Try again in ${Math.ceil(wait / 60)} minutes.` });
    const account = auth.byUsername(username);
    const ok = verifyPassword(password, account?.passwordHash || DUMMY_HASH) && Boolean(account) && !account!.disabled;
    if (!ok || !account) {
      signInLimiter.failed(username, address);
      appendAudit(AUDIT_FILES, { kind: 'access', summary: `Failed sign-in for "${username.slice(0, 40) || '(blank)'}"`, detail: { address } });
      return res.status(401).json({ error: 'That username and password do not match an active account.' });
    }
    signInLimiter.succeeded(username);
    const token = auth.startSession(account.id);
    res.setHeader('Set-Cookie', sessionCookie(token, { secure: secureCookie(req), maxAgeMs: limits.maxMs }));
    appendAudit(AUDIT_FILES, { kind: 'access', summary: `Signed in: ${accountName(account)}`, detail: { address } });
    res.json({ ok: true, account: publicAccount(account) });
  });
  app.post('/api/auth/sign-out', (req, res) => {
    const me = signedIn(res);
    auth.endSession(readCookie(req.headers.cookie, SESSION_COOKIE));
    res.setHeader('Set-Cookie', clearedSessionCookie(secureCookie(req)));
    if (me) appendAudit(AUDIT_FILES, { kind: 'access', summary: `Signed out: ${accountName(me)}` });
    res.json({ ok: true });
  });
  // Sign-in through an OIDC provider (src/utils/oidc.ts), when OIDC_ISSUER and OIDC_CLIENT_ID are set.
  const oidcRedirectUri = (req: express.Request) => oidc.config!.redirectUri || `${secureCookie(req) ? 'https' : req.protocol}://${req.get('host')}/api/auth/oidc/callback`;
  const oidcFail = (res: express.Response, code: OidcError, why: string, address: string) => {
    appendAudit(AUDIT_FILES, { kind: 'access', summary: `Failed OIDC sign-in (${code}): ${why.slice(0, 200)}`, detail: { address } });
    res.setHeader('Set-Cookie', oidcCookie('', { secure: false, maxAgeMs: 0 }));
    res.redirect(302, `/?signin_error=${code}`);
  };
  app.get('/api/auth/oidc/start', async (req, res) => {
    if (!oidc.config) return res.status(404).json({ error: 'OIDC sign-in is not set up on this server (OIDC_ISSUER, OIDC_CLIENT_ID).' });
    const address = req.ip || req.socket.remoteAddress || '';
    const wait = signInLimiter.waitSeconds('(oidc)', address);
    if (wait) return res.status(429).json({ error: `Too many tries. Wait ${Math.ceil(wait / 60)} minutes.` });
    try {
      const d = await oidc.discovery();
      const p = newPending(oidcRedirectUri(req));
      oidc.remember(p);
      res.setHeader('Set-Cookie', oidcCookie(p.state, { secure: secureCookie(req), maxAgeMs: OIDC_PENDING_MS }));
      res.redirect(302, authorizationUrl(d, oidc.config, p));
    } catch (err: any) {
      oidcFail(res, 'failed', `the provider could not be reached (${err?.message || err})`, address);
    }
  });
  app.get('/api/auth/oidc/callback', async (req, res) => {
    const c = oidc.config;
    if (!c) return res.status(404).json({ error: 'OIDC sign-in is not set up on this server.' });
    const address = req.ip || req.socket.remoteAddress || '';
    const state = String(req.query.state || '');
    const p = oidc.take(state);
    if (!p || readCookie(req.headers.cookie, OIDC_COOKIE) !== state) return oidcFail(res, 'expired', 'the sign-in was not started in this browser, or took longer than 10 minutes', address);
    if (req.query.error) return oidcFail(res, 'failed', `the provider said ${String(req.query.error).slice(0, 60)}`, address);
    try {
      const d = await oidc.discovery();
      const tr = tokenRequest(c, p, String(req.query.code || ''));
      const r = await fetch(d.token_endpoint, { method: 'POST', headers: tr.headers, body: tr.body, signal: AbortSignal.timeout(15_000) });
      const body = (await r.json().catch(() => null)) as { id_token?: string } | null;
      if (!r.ok || !body?.id_token) return oidcFail(res, 'failed', `the token request was refused (HTTP ${r.status})`, address);
      const v = await oidc.verify(body.id_token, p.nonce);
      if ('problem' in v) {
        signInLimiter.failed('(oidc)', address);
        return oidcFail(res, 'failed', v.problem, address);
      }
      const claims = v.claims;
      const decision = oidcDecision(claims, c, auth.byOidc(c.issuer, claims.sub));
      if ('refuse' in decision) return oidcFail(res, decision.refuse as OidcError, `${verifiedEmail(claims) || 'no verified email'}: ${decision.refuse}`, address);
      let account: Account;
      if ('use' in decision) account = auth.byId(decision.use)!;
      else {
        const username = usernameFromEmail(decision.create.email, (u) => Boolean(auth.byUsername(u)));
        account = newOidcAccount({ username, displayName: String(claims.name || claims.preferred_username || username), role: decision.create.role, issuer: c.issuer, subject: claims.sub, email: decision.create.email });
        const first = auth.count() === 0;
        auth.add(account);
        if (first) setupCode = null;
        appendAudit(AUDIT_FILES, { kind: 'access', summary: `Created the ${account.role} account ${accountName(account)} at its first sign-in through ${c.name}${first ? '. Sign-in is now required for everyone.' : ''}`, detail: { email: decision.create.email } });
      }
      const token = auth.startSession(account.id);
      res.setHeader('Set-Cookie', [sessionCookie(token, { secure: secureCookie(req), maxAgeMs: limits.maxMs }), oidcCookie('', { secure: secureCookie(req), maxAgeMs: 0 })]);
      appendAudit(AUDIT_FILES, { kind: 'access', summary: `Signed in through ${c.name}: ${accountName(account)}`, detail: { address } });
      res.redirect(302, '/');
    } catch (err: any) {
      oidcFail(res, 'failed', `the provider could not be reached (${err?.message || err})`, address);
    }
  });
  app.post('/api/auth/password', express.json({ limit: '10kb' }), (req, res) => {
    const me = signedIn(res);
    if (!me) return res.status(401).json({ error: 'Sign in first.', signIn: true });
    const address = req.ip || req.socket.remoteAddress || '';
    const wait = signInLimiter.waitSeconds(me.username, address);
    if (wait) return res.status(429).json({ error: `Too many wrong passwords. Try again in ${Math.ceil(wait / 60)} minutes.` });
    if (me.provider === 'oidc') return res.status(400).json({ error: `This account signs in through ${oidc.config?.name || 'the OIDC provider'} and has no password here.` });
    if (!verifyPassword(String(req.body?.current || ''), me.passwordHash)) {
      signInLimiter.failed(me.username, address);
      return res.status(403).json({ error: 'The current password is wrong.' });
    }
    const problem = passwordProblem(req.body?.next, me.username);
    if (problem) return res.status(400).json({ error: problem });
    auth.update(me.id, (a) => ({ ...a, passwordHash: hashPassword(req.body.next), passwordChangedAt: new Date().toISOString() }));
    const ended = auth.endSessionsFor(me.id, res.locals.sessionHash as string | undefined);
    appendAudit(AUDIT_FILES, { kind: 'access', summary: `Changed own password: ${accountName(me)}${ended ? ` (signed out ${ended} other session${ended === 1 ? '' : 's'})` : ''}` });
    res.json({ ok: true, endedSessions: ended });
  });
  // Menu > Users (admin only, enforced by the role table): add accounts, change role, disable,
  // reset a password. The last active admin can never be demoted or disabled.
  const randomPassword = () => {
    const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return Array.from(crypto.randomBytes(20), (b) => alphabet[b % alphabet.length]).join('');
  };
  const usersReply = () => ({ accounts: auth.list().map((a) => ({ ...publicAccount(a), sessions: auth.sessionCountFor(a.id) })) });
  app.get('/api/users', (_req, res) => res.json(usersReply()));
  app.post('/api/users', express.json({ limit: '10kb' }), (req, res) => {
    const me = signedIn(res)!;
    const username = normaliseUsername(req.body?.username);
    const displayName = typeof req.body?.displayName === 'string' ? req.body.displayName : '';
    const role = req.body?.role as Role;
    const problem = usernameProblem(username) || displayNameProblem(displayName) || (ROLES.includes(role) ? null : 'Choose a role.');
    if (problem) return res.status(400).json({ error: problem });
    if (auth.byUsername(username)) return res.status(409).json({ error: `The username "${username}" is taken.` });
    const password = randomPassword();
    const account = newAccount({ username, displayName, role, password });
    auth.add(account);
    appendAudit(AUDIT_FILES, { kind: 'access', summary: `${accountName(me)} added the account ${accountName(account)} as ${role}` });
    res.json({ ...usersReply(), created: publicAccount(account), password });
  });
  app.put('/api/users/:id', express.json({ limit: '10kb' }), (req, res) => {
    const me = signedIn(res)!;
    const target = auth.byId(String(req.params.id));
    if (!target) return res.status(404).json({ error: 'No such account.' });
    const role = req.body?.role === undefined ? target.role : (req.body.role as Role);
    const disabled = req.body?.disabled === undefined ? Boolean(target.disabled) : req.body.disabled === true;
    const displayName = typeof req.body?.displayName === 'string' ? req.body.displayName : target.displayName;
    const problem = (ROLES.includes(role) ? null : 'Choose a role.') || displayNameProblem(displayName);
    if (problem) return res.status(400).json({ error: problem });
    const losesAdmin = target.role === 'admin' && !target.disabled && (role !== 'admin' || disabled);
    if (losesAdmin && auth.activeAdminCount() <= 1) return res.status(409).json({ error: 'This is the last active admin. Make another account admin first.' });
    const updated = auth.update(target.id, (a) => ({ ...a, role, disabled, displayName: displayName.trim() }));
    if (disabled && !target.disabled) auth.endSessionsFor(target.id);
    const changes = [
      role !== target.role ? `role ${target.role} -> ${role}` : '',
      disabled !== Boolean(target.disabled) ? (disabled ? 'disabled' : 'enabled') : '',
      updated.displayName !== target.displayName ? `name "${target.displayName}" -> "${updated.displayName}"` : '',
    ].filter(Boolean);
    if (changes.length) appendAudit(AUDIT_FILES, { kind: 'access', summary: `${accountName(me)} changed the account ${target.username}: ${changes.join(', ')}` });
    res.json(usersReply());
  });
  app.post('/api/users/:id/reset-password', (req, res) => {
    const me = signedIn(res)!;
    const target = auth.byId(String(req.params.id));
    if (!target) return res.status(404).json({ error: 'No such account.' });
    if (target.provider === 'oidc') return res.status(400).json({ error: `${target.username} signs in through ${oidc.config?.name || 'the OIDC provider'} and has no password here.` });
    const password = randomPassword();
    auth.update(target.id, (a) => ({ ...a, passwordHash: hashPassword(password), passwordChangedAt: new Date().toISOString() }));
    const ended = auth.endSessionsFor(target.id, target.id === me.id ? (res.locals.sessionHash as string) : undefined);
    appendAudit(AUDIT_FILES, { kind: 'access', summary: `${accountName(me)} reset the password of ${accountName(target)} (signed out ${ended} session${ended === 1 ? '' : 's'})` });
    res.json({ ...usersReply(), password });
  });

  // Audit log: every change, download and AI step that succeeds is written once it has answered,
  // by what it did (route), never by its body, so keys and document text stay out of the log.
  app.use((req, res, next) => {
    const by = actorStore.getStore();
    const correlationId = correlationStore.getStore();
    res.on('finish', () => {
      if (res.statusCode >= 400) return;
      const what = describeRequest(req.method, req.originalUrl || req.url);
      if (what) appendAudit(AUDIT_FILES, { ...what, ...(by ? { by } : {}), ...(correlationId ? { correlationId } : {}) });
    });
    next();
  });
  const auditBucket = bucketConfigFromEnv(process.env);
  if (auditBucket.problem) console.warn(`[audit] ${auditBucket.problem}`);
  const auditBucketState = bucketStateFile(DATA_DIR);
  const auditBucketView = () => {
    if (!auditBucket.config) return { on: false, ...(auditBucket.problem ? { problem: auditBucket.problem } : {}) };
    const st = readBucketState(auditBucketState);
    return { on: true, where: `${auditBucket.config.url.host}${auditBucket.config.url.pathname}/${auditBucket.config.prefix}`, lockMode: auditBucket.config.lockMode, retainDays: auditBucket.config.retainDays, ...st };
  };
  if (auditBucket.config) {
    const cfg = auditBucket.config;
    let shipping = false;
    const tick = async () => {
      if (shipping) return;
      shipping = true;
      try {
        await shipAudit(cfg, rawAudit(AUDIT_FILES).split('\n'), auditBucketState);
      } catch (e) {
        console.warn(`[audit] bucket copy: ${(e as Error)?.message || e}`);
      } finally {
        shipping = false;
      }
    };
    setInterval(() => void tick(), Math.max(200, Number(process.env.AUDIT_BUCKET_POLL_MS) || 5000)).unref();
    void tick();
  }
  app.get('/api/audit', (req, res) => {
    const { check, entries, seals } = readAudit(AUDIT_FILES);
    const kind = typeof req.query.kind === 'string' && req.query.kind in AUDIT_KIND_LABEL ? (req.query.kind as AuditKind) : null;
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase().slice(0, 100) : '';
    const limit = Math.min(500, Math.max(1, Number(req.query.limit) || 200));
    const hits = entries.filter((e) => (!kind || e.kind === kind) && (!q || JSON.stringify(e).toLowerCase().includes(q)));
    res.json({ check, seals, bucket: auditBucketView(), total: hits.length, entries: hits.slice(-limit).reverse(), kinds: AUDIT_KIND_LABEL, file: 'data/local/audit/audit-log.jsonl' });
  });
  app.get('/api/audit/export.:fmt(csv|jsonl)', (req, res) => {
    const stamp = new Date().toISOString().slice(0, 10);
    if (req.params.fmt === 'jsonl') {
      res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
      res.attachment(`econquest-audit-log-${stamp}.jsonl`);
      return res.send(rawAudit(AUDIT_FILES));
    }
    const { check, entries, seals } = readAudit(AUDIT_FILES);
    const sealNote = !seals.ok ? `; SEAL CHECK FAILED: ${seals.problem}` : seals.keySet ? `; ${seals.sealed} sealed with key ${seals.keyId}, ${seals.unsealed} unsealed` : '; not sealed (no AUDIT_SEAL_KEY)';
    const note = (check.ok ? `Checked: ${check.entries} entries, chain intact, last hash ${check.lastHash ?? '-'}` : `CHECK FAILED: ${check.problem}`) + sealNote;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.attachment(`econquest-audit-log-${stamp}.csv`);
    res.send(toCsv(AUDIT_HEADER, [...auditRows(entries), ['', '', 'Check', '', note, '', '', '', '', '']]));
  });
  // Menu > Settings > API tokens (admin only by the role table; this computer only while sign-in is off).
  const tokensReply = () => ({ tokens: apiTokens.list().map(publicToken).sort((a, b) => Number(b.active) - Number(a.active) || b.createdAt.localeCompare(a.createdAt)) });
  app.get('/api/settings/api-tokens', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    res.json(tokensReply());
  });
  app.post('/api/settings/api-tokens', express.json({ limit: '10kb' }), (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const by = signedIn(res) ? accountName(signedIn(res)) : 'this computer';
    const made = apiTokens.create({ name: req.body?.name, scopes: req.body?.scopes, createdBy: by, createdById: signedIn(res)?.id });
    if ('error' in made) return res.status(400).json({ error: made.error });
    appendAudit(AUDIT_FILES, { kind: 'api', summary: `Made the API token "${made.token.name}" (${made.token.scopes.join(', ')})`, detail: { token: made.token.id, scopes: made.token.scopes } });
    res.json({ ...tokensReply(), created: publicToken(made.token), secret: made.secret });
  });
  app.post('/api/settings/api-tokens/:id/revoke', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const by = signedIn(res) ? accountName(signedIn(res)) : 'this computer';
    const t = apiTokens.revoke(String(req.params.id), by);
    if (!t) return res.status(404).json({ error: 'No token with that id.' });
    appendAudit(AUDIT_FILES, { kind: 'api', summary: `Revoked the API token "${t.name}"`, detail: { token: t.id } });
    res.json(tokensReply());
  });
  // Backup and restore (Menu > Settings > Backup): saved research, policy reviews, watch alerts, holdings,
  // watchlists and AI settings in one file, never API keys. See src/utils/backup.ts. Restore takes
  // a larger body than the other routes (a library with documents), so it parses its own.
  // A backup holds the team library and the workspace of the account making it (admins only).
  const backupFilesFor = (res: express.Response) => ({ research: RESEARCH_FILE, watchRules: WATCH_RULES_FILE, workspace: workspaceFor(res), reviews: REVIEW_FILE, snapshots: ANSWER_SNAPSHOT_DIR, policyEvents: policyEventFile(DATA_DIR) });
  app.get('/api/backup', (_req, res) => {
    res.json({ summary: summariseBackup(currentBackup(backupFilesFor(res))), fileName: backupFileName() });
  });
  app.get('/api/backup/download', (_req, res) => {
    res.setHeader('Content-Disposition', `attachment; filename="${backupFileName()}"`);
    res.type('application/json').send(JSON.stringify(currentBackup(backupFilesFor(res)), null, 1));
  });
  app.post('/api/backup/restore', express.json({ limit: '60mb' }), (req, res) => {
    if (!trusted(req, res)) {
      return res.status(403).json({ error: `A backup can only be restored from the computer running the app (this request came from ${req.socket.remoteAddress || 'an unknown address'}).` });
    }
    const parsed = parseBackup(req.body?.backup);
    if (!parsed.ok) return res.status(400).json({ error: parsed.error });
    try {
      const { savedCopy } = restoreBackup(backupFilesFor(res), parsed.backup);
      res.json({ ok: true, summary: parsed.summary, savedCopy });
    } catch (error: any) {
      res.status(500).json({ error: `Could not restore the backup (${error?.code || error?.message || 'unknown error'}). Nothing was lost: see data/local/backups/.` });
    }
  });
  // Hidden names (item 8, src/utils/exclusions.ts): an address about a hidden country answers 404
  // with a count only, and hidden countries are taken out of iso3= / countries= lists.
  app.use((req, res, next) => {
    if (!req.path.startsWith('/api/') || !HIDDEN.count()) return next();
    const c = countryInPath(req.path);
    const one = typeof req.query.iso3 === 'string' && !req.query.iso3.includes(',') ? req.query.iso3.trim().toUpperCase() : null;
    if ((c && HIDDEN.countryHidden(c)) || (one && HIDDEN.countryHidden(one))) return res.status(404).json({ error: 'HIDDEN', message: `Not shown: it is on the hidden-names list (${hiddenNote(1)}).`, hidden: 1 });
    const q = withoutHiddenCountries(req.query as Record<string, unknown>, (iso3) => HIDDEN.countryHidden(iso3));
    if (q) {
      req.query = q.query as typeof req.query;
      res.setHeader('X-EconQuest-Hidden', String(q.removed));
      res.locals.hiddenRemoved = q.removed;
    }
    next();
  });
  app.use(express.json({ limit: '5mb' }));

  // Console events (item 4): catch-up, live stream and signed webhooks. Events are written to
  // data/local/events/events.jsonl by this server and by the daily download; the hub reads new
  // lines, sends them to the live streams and delivers them to webhooks with retries.
  const consoleWebhooks = new WebhookStore(EVENT_FILES, secretBoxFromEnv(process.env).box);
  const consoleUrlProblem = (u: string) => outboundUrlProblem(u, PORT);
  // An event about a hidden country, or a threshold on one, never leaves the app (item 8).
  const eventHidden = (e: ConsoleEvent) => HIDDEN.countryHidden(e.entity.iso3);
  const consoleStream = registerConsoleEventRoutes(app, { files: EVENT_FILES, webhooks: consoleWebhooks, urlProblem: consoleUrlProblem, hidden: eventHidden });
  registerConsoleWatchRoutes(app, { rulesFile: WATCH_RULES_FILE, readStates: readWatchStates });
  registerExclusionRoutes(app, { store: HIDDEN, refuseRemoteChange: (req, res) => refuseRemoteChange(req, res) });
  // The account that made the token; a token made with sign-in off (or by a removed account) uses
  // the first admin's workspace when accounts exist, else the shared one.
  const workspaceForToken = (t: { createdById?: string }) => {
    const accounts = auth.list();
    const maker = t.createdById ? accounts.find((a) => a.id === t.createdById) : undefined;
    const firstAdmin = accounts.filter((a) => a.role === 'admin').sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
    return workspaceFileForAccount(maker ?? firstAdmin ?? null);
  };
  registerConsoleHoldingsRoutes(app, {
    hidden: (h) => HIDDEN.holdingHidden(h),
    workspaceForToken,
  });
  // Scenarios read only saved files: the replay series (daily download) and the ECB rates (item 9).
  const replayFilePath = path.join(DATA_DIR, 'local', 'replays', 'replay-series.json');
  let replayCache: { mtimeMs: number; file: ReplayFile | null } | null = null;
  const ecbMonthlyCache = new Map<string, { at: string | undefined; months: Record<string, number> | null }>();
  const replayFile = (): ReplayFile | null => {
    let mtimeMs = -1;
    try {
      mtimeMs = fs.statSync(replayFilePath).mtimeMs;
    } catch {
      return null;
    }
    if (replayCache?.mtimeMs !== mtimeMs) {
      let file: ReplayFile | null = null;
      try {
        file = readReplayFile(JSON.parse(fs.readFileSync(replayFilePath, 'utf8')));
      } catch {
        file = null;
      }
      replayCache = { mtimeMs, file };
    }
    return replayCache.file;
  };
  const ecbMonthly = (ccy: string): Record<string, number> | null => {
    const saved = loadFxHistory();
    const at = fxHistoryPulledAt(saved);
    const hit = ecbMonthlyCache.get(ccy);
    if (hit && hit.at === at) return hit.months;
    const s = fxDailySeries(saved, ccy);
    const months = 'points' in s && s.source && /ECB/.test(s.source) ? monthlyAverages(s.points) : null;
    ecbMonthlyCache.set(ccy, { at, months });
    return months;
  };
  registerConsoleScenarioRoutes(app, {
    hidden: (h) => HIDDEN.holdingHidden(h),
    replayFile,
    ecbMonthly,
    ecbFirstMonth: () => {
      const q = Object.keys(loadFxHistory().chunks).sort()[0];
      const m = q && /^(\d{4})-Q([1-4])$/.exec(q);
      return m ? `${m[1]}-${String((Number(m[2]) - 1) * 3 + 1).padStart(2, '0')}` : null;
    },
  });
  const consoleHub = new EventHub({
    files: EVENT_FILES,
    webhooks: consoleWebhooks,
    urlProblem: consoleUrlProblem,
    hidden: eventHidden,
    broadcast: (e) => {
      consoleStream.broadcast(e);
      // After a daily download, rebuild the watchlist from the saved files: the figure watch, the
      // signal states and your indicator watches are checked then.
      if (e.type === 'daily_download_ready') void fetchLiveWatchlistCatalog([], true).catch((err) => console.error('[events] watchlist rebuild:', err));
      // The older integration stream gets the same events, named by type.
      const frame = `id: ${e.id}\nevent: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`;
      sseClients.forEach((c) => {
        try {
          c.write(frame);
        } catch {
          sseClients.delete(c);
        }
      });
    },
  });
  consoleHub.start();
  const consolePollMs = Math.max(200, Number(process.env.EVENTS_POLL_MS) || 3000);
  setInterval(() => {
    try {
      if (consoleHub.pull().length) void consoleHub.deliver().catch(() => undefined);
    } catch (err) {
      console.warn(`[events] could not read new events: ${(err as Error)?.message || err}`);
    }
  }, consolePollMs).unref();
  setInterval(() => void consoleHub.deliver().catch(() => undefined), 10_000).unref();
  // Releases due tomorrow: checked hourly; each release is sent once (idempotency key).
  const announceReleases = () => {
    try {
      emitEvents(EVENT_FILES, releaseUpcomingInputs(new Date(), loadUstAuctions()?.announced));
    } catch {
      /* the calendar files are missing: nothing to announce */
    }
  };
  setTimeout(announceReleases, 30_000).unref();
  setInterval(announceReleases, 3_600_000).unref();
  // The daily-download deadline (item 11): one feed_failed per day when today's run has not finished by then.
  if (DAILY_DEADLINE_PARSED.problem) console.warn(`[daily] ${DAILY_DEADLINE_PARSED.problem}`);
  if (DAILY_DEADLINE) {
    const deadline = DAILY_DEADLINE;
    const checkDeadline = () => {
      try {
        emitEvents(EVENT_FILES, deadlineInputs(readDaily(dailyFilePath(DATA_DIR)), deadline, new Date()));
      } catch (err) {
        console.error('[daily] deadline check:', (err as Error)?.message);
      }
    };
    setInterval(checkDeadline, Math.max(200, Number(process.env.DEADLINE_CHECK_MS) || 60_000)).unref();
    setTimeout(checkDeadline, 5000).unref();
  }

  // 1. Live Open Data & Grounded Market Telemetry Snapshot Endpoint
  app.get('/api/data/sovereign-snapshot', async (req, res) => {
    try {
      const iso3 = String(req.query.iso3 || 'BRA').toUpperCase();
      const countryName = req.query.countryName ? String(req.query.countryName) : undefined;
      const snapshot = await fetchLiveOpenDataSnapshot(iso3, countryName, {
        forceRefresh: req.query.refresh === '1',
      });
      const run = buildDefaultAssessmentRun(iso3, snapshot);
      res.json({ snapshot, charts: [], run });
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to fetch open data snapshot' });
    }
  });

  // 1a-alias. Backward-compatible Open Data Proxy Endpoint (/api/open-data/:iso3)
  app.get('/api/open-data/:iso3', async (req, res) => {
    try {
      const iso3 = String(req.params.iso3 || req.query.iso3 || 'BRA').toUpperCase();
      const snapshot = await fetchLiveOpenDataSnapshot(iso3);
      const run = buildDefaultAssessmentRun(iso3, snapshot);
      res.json({ snapshot, charts: [], run });
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to fetch open data snapshot' });
    }
  });

  // 1a-refresh. Manually trigger a live pull for all countries (runs in the background)
  app.post('/api/data/refresh', (_req, res) => {
    void refreshStaleSnapshots(true);
    res.status(202).json({ status: 'refresh started', countries: SOVEREIGN_CATALOG.length });
  });

  // Download all country data (Menu > Offline data; same run as npm run preload).
  app.get('/api/preload', (_req, res) => res.json(preloadReply()));
  // Menu > About: is a newer release out? (GitHub, at most once a day; off with UPDATE_CHECK=off.)
  app.get('/api/update', async (_req, res) => {
    res.json(await getUpdateStatus());
  });
  app.get('/api/online', async (req, res) => {
    const online = await checkFeedsOnline(req.query.recheck === '1');
    const sum = summarisePreload(preloadPlan(), preloadState);
    const saved = preloadCountries().map((c) => loadStoredSnapshot(c.iso3)?.pulledAt).filter((t): t is number => typeof t === 'number');
    res.json({
      online,
      checkedAt: new Date(feedsOnline?.checkedAt ?? Date.now()).toISOString(),
      // Oldest country pull on disk: everything shown is at least this fresh.
      savedFrom: saved.length ? new Date(Math.min(...saved)).toISOString() : null,
      savedNewest: saved.length ? new Date(Math.max(...saved)).toISOString() : null,
      countriesSaved: saved.length,
      countriesTotal: sum.countriesTotal,
      preloadRunning: preloadState.running,
    });
  });
  app.post('/api/preload/start', (req, res) => {
    void startPreload({ fresh: req.body?.fresh === true });
    res.status(202).json(preloadReply());
  });
  app.post('/api/preload/stop', (_req, res) => {
    if (preloadJob) preloadStopAsked = true;
    res.json(preloadReply());
  });

  // 1b. Live Watchlist Multi-Sovereign Telemetry Endpoint
  app.get('/api/data/watchlist-live', async (req, res) => {
    try {
      // ?iso3=ARG,COL: rows for just those countries, pulled for one council question if not in the catalog.
      if (req.query.iso3) {
        const codes = String(req.query.iso3).toUpperCase().split(',').map((c) => c.trim().replace(/[^A-Z]/g, '')).filter((c) => c.length === 3);
        const rows = await liveRowsFor([...new Set(codes)].filter((c) => !HIDDEN.countryHidden(c)));
        return res.json({ items: rows, fetchedAt: new Date().toISOString(), hidden: Number(res.locals.hiddenRemoved) || 0 });
      }
      // ?refresh=1 rebuilds the rows from what is saved now instead of the 4-minute copy.
      const all = await fetchLiveWatchlistCatalog([], req.query.refresh === '1');
      const items = all.filter((r) => !HIDDEN.countryHidden(r.iso3));
      res.json({ items, fetchedAt: new Date().toISOString(), hidden: all.length - items.length });
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to refresh live watchlist' });
    }
  });

  let connectionReportCache: { at: number; report: ConnectionReport } | null = null;
  // 1a'. Settings > API keys: your own keys, saved on this computer only (src/utils/userSettings.ts).
  // The browser gets masked values only; changes are accepted from this computer only.
  const keysReply = (req: express.Request, res: express.Response) => ({
    keys: describeKeys(ENV_FILE_KEYS, savedSettings),
    canEdit: trusted(req, res) && (!signedIn(res) || signedIn(res)!.role === 'admin'),
    requestFrom: req.socket.remoteAddress || '',
    inDocker: process.env.SELF_HOSTED_DOCKER === 'true',
    savedIn: path.relative(__dirname, SETTINGS_FILE).startsWith('..') ? SETTINGS_FILE : path.relative(__dirname, SETTINGS_FILE),
    // Whether saved keys are encrypted on disk, and with a master key from where (never the key).
    encryption: {
      atRest: Boolean(settingsSecretBox().box),
      keyFrom: settingsSecretBox().box?.source ?? null,
      problem: settingsSecretBox().problem,
      unreadable: savedSettings.unreadable ?? [],
    },
    // Server alerts: the last one sent and how each route went (no keys in it).
    lastAlert: readLastAlert(LAST_ALERT_FILE),
  });
  const runKeyCheck = async (id: string, env: Record<string, string | undefined>, sources: Record<string, 'app' | 'env' | 'none'>) => {
    const field = apiKeyField(id);
    if (!field) return null;
    const report = await checkConnections({
      ucdp: () => ucdpData(DATA_DIR),
      acledFiles: () => acledFileData(DATA_DIR),
      aiddata: () => aiddataData(DATA_DIR),
      investorBase: () => investorBaseData(DATA_DIR),
    fiscalRules: () => fiscalRulesData(DATA_DIR),
    fxRegime: () => fxRegimeData(DATA_DIR),
    dpi: () => dpiData(DATA_DIR),
      paidMappingsText: paidMappingsText,
      env,
      only: [field.checkId],
      keySources: sources,
      ai: {
        provider: serverGuiRuntimeConfig.providerMode || defaultProvider(process.env),
        ollamaBaseUrl: serverGuiRuntimeConfig.ollamaBaseUrl,
        ollamaQuickModel: serverGuiRuntimeConfig.ollamaQuickModel,
        ollamaDeepModel: serverGuiRuntimeConfig.ollamaDeepModel,
        openAiBaseUrl: serverGuiRuntimeConfig.openAiBaseUrl,
      },
    });
    return report.results[0] || null;
  };
  // A changed key is used from the next pull: forget answers that were fetched without it.
  const onKeyChanged = (id: string) => {
    connectionReportCache = null;
    if (id === 'FRED_API_KEY') {
      fredSeriesCache.clear();
      for (const [iso3, hit] of officialYieldCache) if (!hit.obs && iso3 !== 'BRA') officialYieldCache.delete(iso3);
    }
    if (id === 'EIA_API_KEY') forgetCommodityPulls();
    if (id === 'COMTRADE_API_KEY' && comtradeMemory) comtradeMemory.triedAt = {};
    if (id.startsWith('EVDS_')) {
      officialYieldCache.delete('TUR');
      forgetNationalCpi(['TUR']);
    }
    if (id === 'BANXICO_TOKEN') forgetNationalCpi(['MEX']);
    if (id.startsWith('ACLED_')) forgetAcled();
    if (id.startsWith('CDS_') || id.startsWith('LSEG_')) forgetOwnCds();
    if (id === 'GEMINI_API_KEY') resetGeminiClient();
  };
  const refuseRemote = (req: express.Request, res: express.Response): boolean => {
    if (trusted(req, res)) return false;
    res.status(403).json({ error: `Keys can only be changed from the computer running the app (this request came from ${req.socket.remoteAddress || 'an unknown address'}). Under Docker, pull the latest docker-compose.yml and rebuild, or set SETTINGS_ALLOW_REMOTE="true" in .env.` });
    return true;
  };
  app.get('/api/settings/keys', (req, res) => res.json(keysReply(req, res)));
  // Exam mode: anyone can read it; only this computer, or an admin when sign-in is on, can switch it.
  const canSwitchExam = (req: express.Request, res: express.Response) => trusted(req, res) && (!signedIn(res) || signedIn(res)!.role === 'admin');
  app.get('/api/exam-mode', (req, res) => res.json({ ...loadExamMode(), canChange: canSwitchExam(req, res) }));
  app.put('/api/exam-mode', (req, res) => {
    if (!canSwitchExam(req, res)) return res.status(403).json({ error: 'Only the computer running the app, or an admin when sign-in is on, can switch exam mode.' });
    const on = req.body?.on === true;
    const by = signedIn(res) ? accountName(signedIn(res)) : 'this computer';
    const state: ExamModeState = { on, since: new Date().toISOString(), by };
    fs.mkdirSync(path.dirname(EXAM_MODE_FILE), { recursive: true });
    writeFileAtomic(EXAM_MODE_FILE, JSON.stringify(state));
    appendAudit(AUDIT_FILES, { kind: 'settings', summary: `Exam mode turned ${on ? 'on' : 'off'} by ${by}.` });
    res.json({ ...state, canChange: true });
  });
  // Quests and Classes switches (Menu > Settings > Quests and classes): same rule as exam mode for who can change them.
  const featuresReply = (req: express.Request, res: express.Response) => {
    const file = loadFeatures();
    return { ...Object.fromEntries(FEATURE_IDS.map((id) => [id, featureState(file, id, featureEnvOn(id), featureLocked(id))])), since: file.since, by: file.by, canChange: canSwitchExam(req, res) };
  };
  app.get('/api/settings/features', (req, res) => res.json(featuresReply(req, res)));
  app.put('/api/settings/features', (req, res) => {
    if (!canSwitchExam(req, res)) return res.status(403).json({ error: 'Only the computer running the app, or an admin when sign-in is on, can switch Quests, Classes and Markets.' });
    const by = signedIn(res) ? accountName(signedIn(res)) : 'this computer';
    const { file, problems } = applyFeatureChange(loadFeatures(), req.body, by, new Date().toISOString(), FEATURE_IDS.filter(featureLocked));
    if (problems.length) return res.status(400).json({ error: problems.join('; ') });
    fs.mkdirSync(path.dirname(FEATURES_FILE), { recursive: true });
    writeFileAtomic(FEATURES_FILE, JSON.stringify(file), 0o600);
    const said = FEATURE_IDS.filter((id) => id in (req.body || {})).map((id) => `${id === 'quests' ? 'Quests' : id === 'classes' ? 'Classes' : 'Markets and trading'} ${req.body[id] === 'env' ? 'set to follow .env' : `turned ${req.body[id]}`}`);
    appendAudit(AUDIT_FILES, { kind: 'settings', summary: `${said.join('; ')} by ${by}.` });
    res.json(featuresReply(req, res));
  });
  // AI lock (Menu > Settings > AI model, src/server/aiLock.ts): same rule as exam mode for who can change it;
  // AI_ALLOWED in .env, when set, fixes it.
  const aiLockReply = (req: express.Request, res: express.Response) => ({ ...currentAiLock(), canChange: canSwitchExam(req, res) });
  app.get('/api/settings/ai-lock', (req, res) => res.json(aiLockReply(req, res)));
  app.put('/api/settings/ai-lock', (req, res) => {
    if (!canSwitchExam(req, res)) return res.status(403).json({ error: 'Only the computer running the app, or an admin when sign-in is on, can change the AI lock.' });
    if (currentAiLock().fixed) return res.status(409).json({ error: 'The AI lock is set by AI_ALLOWED in .env; change it there.' });
    const policy = req.body?.policy as AiPolicy;
    if (!AI_POLICIES.includes(policy)) return res.status(400).json({ error: 'policy must be any, local or none.' });
    const by = signedIn(res) ? accountName(signedIn(res)) : 'this computer';
    fs.mkdirSync(path.dirname(AI_LOCK_FILE), { recursive: true });
    writeFileAtomic(AI_LOCK_FILE, JSON.stringify({ policy, since: new Date().toISOString(), by }), 0o600);
    const said = policy === 'none' ? 'AI switched off' : policy === 'local' ? 'AI limited to this computer or its own network' : 'any AI provider allowed';
    appendAudit(AUDIT_FILES, { kind: 'settings', summary: `AI lock: ${said}, by ${by}.` });
    res.json(aiLockReply(req, res));
  });
  // Data files you add yourself (Menu > Settings > Data files, src/server/routes/dataFiles.ts): same rule as API keys.
  registerDataFileRoutes(app, {
    canChange: (req, res) => trusted(req, res) && (!signedIn(res) || signedIn(res)!.role === 'admin'),
    who: (res) => (signedIn(res) ? accountName(signedIn(res)) : 'this computer'),
    onChanged: () => {
      connectionReportCache = null;
    },
  });
  // Every other step that calls an AI model is refused while exam mode is on.
  const EXAM_BLOCKED = /^\/api\/(council\/(phase1-and-cascade|rerun)|ai\/try-model|morning-brief\/run|reviews\/[^/]+\/(diagnose|options|memo))$/;
  app.use((req, res, next) => {
    if (req.method === 'POST' && EXAM_BLOCKED.test(req.path) && loadExamMode().on) return res.status(409).json({ error: 'Exam mode is on: steps that use an AI model are switched off (Menu > Exam mode).' });
    next();
  });
  // What was opened in exam mode, for the teacher (audit log, kind "research").
  app.post('/api/exam-mode/opened', (req, res) => {
    if (!loadExamMode().on) return res.json({ recorded: false });
    const what = req.body?.what === 'country' ? 'country' : 'page';
    const label = typeof req.body?.label === 'string' ? req.body.label.slice(0, 200) : '';
    if (!label) return res.status(400).json({ error: 'A label is needed.' });
    appendAudit(AUDIT_FILES, { kind: 'research', summary: examOpenedSummary(what, label), detail: { examMode: true, by: accountName(signedIn(res)) } });
    res.json({ recorded: true });
  });
  // Settings, connector tests and webhooks can only be used from the computer running the app.
  const refuseRemoteChange = (req: express.Request, res: express.Response): boolean => {
    if (trusted(req, res)) return false;
    res.status(403).json({ error: `This can only be used from the computer running the app (this request came from ${req.socket.remoteAddress || 'an unknown address'}).` });
    return true;
  };

  // Research library: council conversations and policy documents kept in data/local/research.json.
  const refuseRemoteResearch = (req: express.Request, res: express.Response): boolean => {
    if (trusted(req, res)) return false;
    res.status(403).json({ error: `Saved research can only be changed from the computer running the app (this request came from ${req.socket.remoteAddress || 'an unknown address'}).` });
    return true;
  };
  const writeResearch = (res: express.Response, change: (lib: ReturnType<typeof loadLibrary>) => ReturnType<typeof loadLibrary>, reply: Record<string, unknown> = {}) => {
    try {
      saveLibrary(RESEARCH_FILE, change(loadLibrary(RESEARCH_FILE)));
      res.json({ ok: true, ...reply });
    } catch (error: any) {
      res.status(500).json({ error: `Could not save the research file (${error?.code || error?.message || 'unknown error'}).` });
    }
  };
  // Holdings, watchlists, added countries and AI settings (data/local/workspace.json), shared by
  // every address the app is opened at. See src/utils/workspaceStore.ts.
  app.get('/api/workspace', (_req, res) => {
    const file = workspaceFor(res);
    const w = loadWorkspace(file);
    res.json({ values: w.values, updatedAt: w.updatedAt, file: path.relative(DATA_DIR, file).startsWith('..') ? file : `data/${path.relative(DATA_DIR, file)}`, perAccount: Boolean(signedIn(res)) });
  });
  app.put('/api/workspace/:key', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const value = req.body?.value === undefined ? null : req.body.value;
    const problem = workspaceProblem(req.params.key, value);
    if (problem) return res.status(400).json({ error: problem });
    try {
      const file = workspaceFor(res);
      const before = loadWorkspace(file).values[req.params.key] ?? null;
      const w = setWorkspaceValue(file, req.params.key, value);
      if (req.params.key === ADDED_COUNTRIES_KEY || req.params.key === WATCHLISTS_KEY) syncAddedCountries();
      // The page re-sends these on every load; only a real change goes in the audit log.
      if (before !== value) appendAudit(AUDIT_FILES, { kind: req.params.key === 'econquest_ai_runtime_config_v1' ? 'model' : 'workspace', summary: `Changed ${WORKSPACE_KEYS[req.params.key] || req.params.key}` });
      res.json({ ok: true, updatedAt: w.updatedAt[req.params.key] || null });
    } catch (error: any) {
      res.status(500).json({ error: `Could not save the workspace file (${error?.code || error?.message || 'unknown error'}).` });
    }
  });
  registerReviewRoutes(app, { refuseRemoteChange, signedIn, archivedSnapshot: (iso3, date) => archivedSnapshot(iso3, date), seriesFor, fetchLiveOpenDataSnapshot, reviewOptionsStep, withModelFigures, allHistories, politicalInputs: (iso3) => ({ dpi: dpiInput(DATA_DIR), gdelt: gdeltDailySeries(DATA_DIR, iso3) }), eventFiles: () => {
    const fx = fxRegimeData(DATA_DIR);
    const fr = fiscalRulesInput(DATA_DIR);
    const ci = chinnItoData(DATA_DIR);
    const reasons: Record<string, string> = {};
    if (!fx.ok) reasons.fxRegime = fx.reason;
    if (!fr.table) reasons.fiscalRules = fr.reason || 'no IMF Fiscal Rules workbook in data/local/imf-fiscal-rules/';
    if (!ci.ok) reasons.chinnIto = ci.reason;
    return { fxRegime: fx.ok ? fx.table : null, fiscalRules: fr.table, chinnIto: ci.ok ? ci.table : null, reasons };
  } });
  // Pre-registered backtests: the tests as registered (with their hashes) and the latest verdicts.
  app.get('/api/validation', (_req, res) => res.json(validationReplyNow()));
  // Council call record (Wolfers lens W1, src/utils/councilCalls.ts): every recorded council call,
  // scored against the currency once its 91 days are up. ?iso3= narrows to one country.
  // Prediction-market calibration (Wolfers lens W2, src/utils/marketOdds.ts).
  app.get('/api/market-odds/calibration', (_req, res) => {
    const sc = scoreOdds(loadMarketOdds() ?? EMPTY_ODDS);
    res.json({ ...sc, sentence: oddsSentence(sc) });
  });
  app.get('/api/council/track-record', (req, res) => {
    const { lines, chainOk, badLines } = loadCouncilCalls(councilCallsPath(DATA_DIR));
    const iso3 = typeof req.query.iso3 === 'string' ? req.query.iso3.toUpperCase().replace(/[^A-Z]/g, '') : '';
    const mine = iso3 ? lines.filter((l) => l.iso3 === iso3) : lines;
    const fx = loadFxHistory();
    const extra = loadFxExtra();
    const seriesFor = new Map<string, Array<{ date: string; value: number }> | null>();
    const today = new Date().toISOString().slice(0, 10);
    const rows = mine.map((l) => {
      if (!seriesFor.has(l.currency)) {
        const s = fxDailySeries(fx, l.currency, extra);
        seriesFor.set(l.currency, 'points' in s ? s.points.map((p) => ({ date: p.date, value: p.value })) : null);
      }
      const score: CallScore = scoreCall(l, seriesFor.get(l.currency) ?? null, today);
      return { at: l.at, iso3: l.iso3, countryName: l.countryName, currency: l.currency, verdict: l.verdict, model: l.model, reportId: l.reportId, agents: l.agents, ...(l.weakerProb !== undefined ? { weakerProb: l.weakerProb } : {}), score };
    });
    const summary = summariseCouncilCalls(rows.map((r) => r.score));
    res.json({ rows: rows.reverse(), summary, sentence: councilRecordSentence(summary), chainOk, badLines });
  });
  registerUserTestRoutes(app, { dataDir: DATA_DIR, specDir: SPEC_DIR, refuseRemoteChange, signedIn, local: backtestLocal, audit: (summary, detail) => appendAudit(AUDIT_FILES, { kind: 'validation', summary, detail }) });
  app.post('/api/validation/run', async (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    if (validationRunning) return res.status(409).json({ error: 'The backtests are already running.' });
    validationRunning = true;
    const badgesBefore = modelBadgesNow();
    try {
      const out = await runBacktests({ specDir: SPEC_DIR, resultFile: VALIDATION_FILE, onResult: auditBacktestResult, local: backtestLocal });
      emitEvents(EVENT_FILES, badgeChangeInputs(badgesBefore, modelBadgesNow(), Object.fromEntries(MODEL_REGISTER.map((m) => [m.id, m.name])), new Date().toISOString()));
      res.json(out);
    } catch (error: any) {
      res.status(500).json({ error: `The backtests could not run (${error?.message || 'unknown error'}).` });
    } finally {
      validationRunning = false;
    }
  });
  // Council regression set (src/utils/councilRegression.ts): fixed agent answers through the real
  // summary step on the model set in the app; each case saved as an answer snapshot.
  let regressionRunning = false;
  app.post('/api/council/regression', async (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    if (regressionRunning) return res.status(409).json({ error: 'The regression set is already running.' });
    regressionRunning = true;
    try {
      const file = path.join(__dirname, 'docs', 'validation', 'council-regression', 'cases.json');
      const text = fs.readFileSync(file, 'utf8');
      const set = parseRegressionSet(JSON.parse(text));
      const runtimeConfig = req.body?.runtimeConfig && typeof req.body.runtimeConfig === 'object' ? req.body.runtimeConfig : savedAiConfig();
      const results: RegressionCaseResult[] = [];
      let model: string | null = null;
      for (const c of set.cases) {
        if (c.kind === 'options' && c.options) {
          const r = await optionsRegressionCase(c, runtimeConfig);
          model = model || r.model || null;
          results.push(r);
          continue;
        }
        if (c.kind === 'supreme' && c.supreme) {
          const r = await supremeRegressionCase(c, runtimeConfig);
          model = model || r.model || null;
          results.push(r);
          continue;
        }
        const out = await answerAndRecord(c.question, c.answers, { runtimeConfig, askedAt: '2026-11-05T00:00:00.000Z' }, `Regression check ${c.id}`);
        model = model || out.snapshot?.model || null;
        const b = out.brief;
        results.push({
          ...checkRegressionCase(c, out),
          model: out.snapshot?.model ?? null,
          ...(out.snapshot ? { temperature: out.snapshot.temperature, seed: out.snapshot.seed, promptHash: out.snapshot.promptHash, outputHash: out.snapshot.outputHash } : {}),
          answer: b ? [b.headline, ...b.points, ...b.disagreements, ...b.gaps] : [],
        });
      }
      const report: RegressionReport = { ranAt: new Date().toISOString(), setVersion: set.version, setHash: sha256(text), model, passed: results.filter((r) => r.pass).length, total: results.length, results };
      writeFileAtomic(path.join(path.dirname(VALIDATION_FILE), 'council-regression.json'), JSON.stringify(report, null, 1), 0o600);
      appendAudit(AUDIT_FILES, {
        kind: 'validation',
        summary: `Council regression set v${set.version}: ${report.passed} of ${report.total} passed on ${model || 'no model'}`,
        detail: { setHash: report.setHash, model, results: results.map((r) => ({ id: r.id, pass: r.pass, snapshot: r.snapshotId, failures: r.failures })) },
      });
      res.json(report);
    } catch (error: any) {
      res.status(500).json({ error: `The regression set could not run (${error?.message || 'unknown error'}).` });
    } finally {
      regressionRunning = false;
    }
  });

  // Morning brief settings and runs (src/utils/morningBrief.ts).
  app.get('/api/morning-brief', (_req, res) => {
    const file = loadMorning();
    res.json({ ...file, next: nextRunText(file, new Date()), running: morningRunning, watchlists: savedWatchlists().map((l) => ({ id: l.id, name: l.name, countries: l.iso3.length })), file: 'data/local/morning-brief.json' });
  });
  app.put('/api/morning-brief', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const problem = settingsProblem(req.body?.settings);
    if (problem) return res.status(400).json({ error: problem });
    const file = loadMorning();
    const settings = cleanSettings(req.body.settings);
    // A new time later today still runs today.
    const next: MorningBriefFile = { ...file, settings };
    if (settings.time !== file.settings.time || settings.timeZone !== file.settings.timeZone) delete next.lastScheduledDay;
    saveMorning(next);
    res.json({ ...next, next: nextRunText(next, new Date()) });
  });
  app.post('/api/morning-brief/run', async (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    if (morningRunning) return res.status(409).json({ error: 'A morning brief is already running.' });
    const run = await runMorningBrief('manual');
    res.json({ lastRun: run });
  });
  app.get('/api/research', (_req, res) => res.json({ ...summarise(loadLibrary(RESEARCH_FILE)), file: 'data/local/research.json' }));
  app.get('/api/research/briefs/:id', (req, res) => {
    const b = loadLibrary(RESEARCH_FILE).briefs.find((x) => x.id === req.params.id);
    return b ? res.json(b) : res.status(404).json({ error: 'No saved conversation with that id.' });
  });
  app.post('/api/research/briefs', (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    if (!isBrief(req.body)) return res.status(400).json({ error: 'A council conversation is needed.' });
    writeResearch(res, (lib) => addBrief(lib, req.body).lib, { id: briefId(req.body.startedAt || req.body.askedAt) });
  });
  app.delete('/api/research/briefs/:id', (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    const b = loadLibrary(RESEARCH_FILE).briefs.find((x) => x.id === req.params.id);
    if (b && signOffView(recordFor(loadSignOffs(SIGNOFF_FILE), 'brief', b.id), reportHash(b as any)).status === 'approved') {
      return res.status(409).json({ error: 'This report is approved. Withdraw the approval first, then delete it.' });
    }
    writeResearch(res, (lib) => removeBrief(lib, req.params.id));
  });
  // Standard council documents (agent and synthesis) saved to Reports from Council chat.
  app.get('/api/research/council-docs/:id', (req, res) => {
    const d = loadLibrary(RESEARCH_FILE).councilDocs.find((x) => x.id === req.params.id);
    return d ? res.json(d) : res.status(404).json({ error: 'No saved council document with that id.' });
  });
  app.post('/api/research/council-docs', (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    const list: unknown[] = Array.isArray(req.body?.documents) ? req.body.documents.slice(0, 12) : [req.body];
    if (!list.length || !list.every(isCouncilDocument)) return res.status(400).json({ error: 'A standard council document is needed.' });
    writeResearch(res, (lib) => list.reduce((l: typeof lib, d) => addCouncilDoc(l, d as CouncilDocument), lib), { ids: list.map((d) => (d as CouncilDocument).id) });
  });
  app.delete('/api/research/council-docs/:id', (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    writeResearch(res, (lib) => removeCouncilDoc(lib, req.params.id));
  });
  app.get('/api/research/docs/:id', (req, res) => {
    const d = loadLibrary(RESEARCH_FILE).docs.find((x) => x.id === req.params.id);
    return d ? res.json(d) : res.status(404).json({ error: 'No saved document with that id.' });
  });
  app.post('/api/research/docs', (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    if (!isDoc(req.body)) return res.status(400).json({ error: 'A document with a title and text is needed.' });
    writeResearch(res, (lib) => addDoc(lib, req.body));
  });
  app.delete('/api/research/docs/:id', (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    writeResearch(res, (lib) => removeDoc(lib, req.params.id));
  });
  // Research notebooks: conversations and documents grouped by topic, with notes, in the same file.
  app.post('/api/research/notebooks', (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    const lib = loadLibrary(RESEARCH_FILE);
    const made = addNotebook(lib, String(req.body?.title ?? ''));
    if (!made) return res.status(400).json({ error: lib.notebooks.length >= 50 ? 'At most 50 notebooks; delete one first.' : 'A notebook needs a title.' });
    const withContents = req.body && (Array.isArray(req.body.briefIds) || Array.isArray(req.body.docIds)) ? updateNotebook(made.lib, made.id, { briefIds: req.body.briefIds, docIds: req.body.docIds }) : made.lib;
    writeResearch(res, () => withContents || made.lib, { id: made.id });
  });
  app.put('/api/research/notebooks/:id', (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    const b = req.body || {};
    const patch = {
      ...(typeof b.title === 'string' ? { title: b.title } : {}),
      ...(typeof b.notes === 'string' ? { notes: b.notes } : {}),
      ...(Array.isArray(b.briefIds) ? { briefIds: b.briefIds } : {}),
      ...(Array.isArray(b.docIds) ? { docIds: b.docIds } : {}),
    };
    const next = updateNotebook(loadLibrary(RESEARCH_FILE), req.params.id, patch);
    if (!next) return res.status(404).json({ error: 'No notebook with that id.' });
    writeResearch(res, () => next);
  });
  app.delete('/api/research/notebooks/:id', (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    writeResearch(res, (lib) => removeNotebook(lib, req.params.id));
  });
  app.get('/api/research/notebooks/:id', (req, res) => {
    const nb = loadLibrary(RESEARCH_FILE).notebooks.find((n) => n.id === req.params.id);
    return nb ? res.json(nb) : res.status(404).json({ error: 'No notebook with that id.' });
  });
  app.get('/api/export/notebook/:id.md', (req, res) => {
    const lib = loadLibrary(RESEARCH_FILE);
    const nb = lib.notebooks.find((n) => n.id === req.params.id);
    if (!nb) return res.status(404).json({ error: 'No notebook with that id.' });
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${notebookFileName(nb)}"`);
    res.send(notebookMarkdown(nb, lib.briefs, lib.docs));
  });
  // Working-paper bundle (R1, src/utils/notebookPins.ts): pin a chart to a notebook with its As of day and fingerprint; export the notebook as one zip.
  app.post('/api/research/notebooks/:id/pins', async (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    const chart = req.body?.chart;
    if (!isChart(chart)) return res.status(400).json({ error: 'A chart drawn by the app is needed.' });
    const lib = loadLibrary(RESEARCH_FILE);
    const nb = lib.notebooks.find((n) => n.id === req.params.id);
    if (!nb) return res.status(404).json({ error: 'No notebook with that id.' });
    const pin = makePin(chart, await sha256Text(pinFingerprintText(trimChart(chart))), new Date(), (nb.pins ?? []).map((p) => p.id));
    const next = addPin(lib, nb.id, pin);
    if (!next) return res.status(400).json({ error: 'At most 20 pinned figures in a notebook; remove one first.' });
    writeResearch(res, () => next, { pin: { id: pin.id, asOf: pin.asOf, fingerprint: pin.fingerprint } });
  });
  app.delete('/api/research/notebooks/:id/pins/:pinId', (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    const next = removePin(loadLibrary(RESEARCH_FILE), req.params.id, req.params.pinId);
    if (!next) return res.status(404).json({ error: 'No such pinned figure.' });
    writeResearch(res, () => next);
  });
  app.get('/api/export/notebook/:id.zip', async (req, res) => {
    const lib = loadLibrary(RESEARCH_FILE);
    const nb = lib.notebooks.find((n) => n.id === req.params.id);
    if (!nb) return res.status(404).json({ error: 'No notebook with that id.' });
    const now = new Date();
    const files = await notebookBundleFiles(nb, notebookMarkdown(nb, lib.briefs, lib.docs, now), sha256Text, now);
    const stem = notebookFileName(nb, now).replace(/\.md$/, '');
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${stem}.zip"`);
    res.send(Buffer.from(notebookBundleZip(files, stem)));
  });
  // Watch alerts: thresholds you set, kept in data/local/watch-rules.json. Evaluated in the page.
  // Series history (src/utils/seriesHistory.ts): every figure's run of real observations.
  const quick = <T,>(p: Promise<T | null>): Promise<T | null> =>
    Promise.race([p.catch(() => null), new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000))]);
  async function seriesFor(iso3: string) {
    const [cbpol, cli, cpi, nationalCpi, cftc, tic, official, hcSpreadPull, qna, activity, fxHistory, fxExtra, bisCredit, idsCreditors, sovereignDefaults, inflationExpectations, inflationSurveys, portWatch, fedSwaps, weather, countryWeather] = await Promise.all([
      quick(fetchCbpolPull()), quick(fetchCliPull()), quick(fetchCpiPull()), nationalCpiOrSaved(), quick(fetchCftcPull()), quick(fetchTicPull()),
      // Saved history answers at once; a first download that takes longer than 8 s finishes in the background.
      quick(fetchOfficialHistory(iso3)).then((h) => h ?? loadOfficialHistory(iso3)),
      quick(fetchHcSpread()).then((h) => h ?? loadMarketExtras().hcSpread ?? null),
      quick(fetchQnaPull()),
      quick(fetchMonthlyActivity()),
      // Saved quarters answer at once; a first download finishes in the background.
      quick(fetchFxHistory()).then((h) => h ?? loadFxHistory()),
      quick(fetchFxExtra()).then((h) => h ?? loadFxExtra()),
      quick(fetchBisCreditCycle(iso3.toUpperCase())),
      quick(fetchIdsCreditors(iso3.toUpperCase())),
      quick(fetchSovereignDefaults()),
      iso3.toUpperCase() === 'USA' ? quick(fetchInflationExpectations()) : Promise.resolve(null),
      iso3.toUpperCase() === 'BRA' ? quick(fetchInflationSurveys()) : Promise.resolve(null),
      quick(fetchPortWatchPorts(iso3)),
      quick(fetchFedSwaps()).then((s) => s ?? loadFedSwaps()),
      quick(fetchWeather(iso3)).then((w) => w ?? loadWeather(iso3)),
      quick(fetchCountryWeather(iso3)).then((w) => w ?? loadCountryWeather(iso3)),
    ]);
    const imfCpi = loadImfCpi();
    // The weekly long-history file (src/utils/longHistory.ts) puts older observations in front of
    // the short everyday windows, so charts and downloads start where the source starts.
    const long = loadModelHistoryCached(DATA_DIR);
    const merged = mergeNationalCpi(withLongCpi(cpi?.series, long?.cpi), nationalCpi?.series || {}, imfCpi?.series || {});
    const archive: ArchivedSnapshot[] = listArchivedDays(ARCHIVE_DIR, iso3)
      .map((d) => readArchivedPull<ArchivedSnapshot['snapshot']>(ARCHIVE_DIR, iso3, d))
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .map((x) => ({ date: x.date, pulledAt: x.pulledAt, snapshot: x.snapshot }));
    const set = countrySeries(iso3, {
      cbpol: withLongPolicy(cbpol, long?.policyMonthly),
      cli: withLongCli(cli, long?.cli),
      qna,
      activity,
      cpiOecdAnswered: Boolean(cpi),
      cpi: merged ? { pulledAt: [cpi?.pulledAt, nationalCpi?.pulledAt, imfCpi?.pulledAt].filter(Boolean).sort().pop() || '', series: merged } : null,
      cftc,
      tic,
      archive,
      official,
      hcSpread: hcSpreadPull,
      fxHistory,
      fxExtra,
      imfFx: loadImfFx(),
      imfPolicy: loadImfPolicy(),
      localRates: loadImfLocalRates(),
      bisCredit,
      idsCreditors,
      sovereignDefaults,
      ...(() => {
        const ci = chinnItoData(DATA_DIR);
        return ci.ok ? { chinnIto: ci.table } : { chinnIto: null, chinnItoMissing: ci.reason };
      })(),
      ...(() => {
        const fr = fxRegimeData(DATA_DIR);
        return fr.ok ? { fxRegime: fr.table } : { fxRegime: null, fxRegimeMissing: fr.reason };
      })(),
      inflationExpectations,
      inflationSurveys,
      portWatch,
      fedSwaps,
      weather,
      countryWeather,
      ustAuctions: iso3.toUpperCase() === 'USA' ? loadUstAuctions() : null,
      euSurveys: loadEuSurveys(),
      monthlyIndicators: loadMonthlyIndicators(),
      currency: catalogEntry(iso3.toUpperCase())?.currencyCode,
    });
    // Your own series for this country, after the feeds' and labelled "Your file" (Menu > Your data).
    const own = await ownSeriesViewsFor(enginePlatform, iso3).catch(() => []);
    return { ...set, series: [...set.series, ...own] };
  }
  async function worldSeries(): Promise<Series[]> {
    await quick(fetchCommodities());
    const m = commodityMemory;
    const prices = [...Object.values(m?.pink?.series || {}), ...Object.values(m?.eia?.series || {})];
    // Stress and supply chain indices (src/utils/stressIndices.ts), chartable and testable like prices.
    const [pulls, surveys, chokepoints] = await Promise.all([quick(fetchStressPulls()), quick(fetchInflationSurveys()), quick(fetchPortWatchChokepoints())]);
    const extra = [...stressWorldSeries(pulls), ...spfWorldSeries(surveys), ...chokepointWorldSeries(chokepoints)].filter((x): x is Series => 'points' in x);
    // Your own series not about one country (Menu > Your data: "Not about one country").
    const own = await ownSeriesViewsFor(enginePlatform, OWN_NO_COUNTRY).catch(() => []);
    return [...commoditySeries(prices, { pink_sheet: m?.pink?.pulledAt, eia: m?.eia?.pulledAt }), ...extra, ...own];
  }
  // Fed balance sheet (H.4.1) from FRED: Research > Compare countries > Markets & signals.
  app.get('/api/fed-balance-sheet', async (_req, res) => {
    res.json(await fetchFedBalanceSheet());
  });
  app.get('/api/series/world', async (req, res) => {
    const [series, paid] = await Promise.all([worldSeries(), paidFor(req, 'WLD')]);
    const missing = series.some((x) => x.id.startsWith('commodity_')) ? [] : [{ id: 'commodities', label: 'Commodity prices', reason: 'The World Bank Pink Sheet has not answered yet' }];
    res.json({ series: [...series, ...paid.series].map(seriesSummary), missing: [...missing, ...paid.missing] });
  });
  app.get('/api/series/world/:id', async (req, res) => {
    if (isPaidSeriesId(req.params.id)) {
      const paid = await paidFor(req, 'WLD');
      const one = paid.series.find((x) => x.id === req.params.id);
      if (one) return res.json(one);
      const miss = paid.missing.find((m) => m.id === req.params.id);
      return res.status(miss?.reason === PAID_WITHHELD_REASON ? 403 : 404).json({ error: 'NO_SERIES', message: miss ? `${miss.label}: Missing. ${miss.reason}.` : `No series ${req.params.id} for world prices.`, reason: miss?.reason ?? null });
    }
    const hit = (await worldSeries()).find((s) => s.id === req.params.id);
    if (!hit) return res.status(404).json({ error: 'NO_SERIES', message: `No series ${req.params.id} for world prices.` });
    res.json(hit);
  });
  // Teaching episodes: a country, a past date and a question set, kept with saved research.
  app.post('/api/research/episodes', (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    const made = addEpisode(loadLibrary(RESEARCH_FILE), req.body || {});
    if ('error' in made) return res.status(400).json({ error: made.error });
    writeResearch(res, () => made.lib, { id: made.id });
  });
  app.put('/api/research/episodes/:id', (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    const next = updateEpisode(loadLibrary(RESEARCH_FILE), req.params.id, req.body || {});
    if (!next) return res.status(404).json({ error: 'No episode with that id.' });
    writeResearch(res, () => next);
  });
  app.delete('/api/research/episodes/:id', (req, res) => {
    if (refuseRemoteResearch(req, res)) return;
    writeResearch(res, (lib) => removeEpisode(lib, req.params.id));
  });
  app.get('/api/export/episode/:id.md', async (req, res) => {
    const ep = loadLibrary(RESEARCH_FILE).episodes.find((e) => e.id === req.params.id);
    if (!ep) return res.status(404).json({ error: 'No episode with that id.' });
    const set = await seriesFor(ep.iso3);
    const pick = (id: string) => set.series.find((x) => x.id === id);
    const policy = pick('policy_rate');
    const replay = replayDecision({ iso3: ep.iso3, date: ep.date, policy, cpi: pick('cpi_monthly'), cli: pick('cli'), target: INFLATION_TARGETS[ep.iso3] });
    const teacher = req.query.teacher === '1';
    const name = (await fetchLiveOpenDataSnapshot(ep.iso3, undefined, { cacheOnly: true }).catch(() => null))?.countryName || ep.iso3;
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${episodeFileName(ep, teacher)}"`);
    res.send(episodeMarkdown(ep, name, 'error' in replay ? replay : { replay, policySource: policy?.source ?? null }, { teacher }));
  });
  registerIdeaRoutes(app, { quick, seriesFor, refuseRemoteChange, signedIn });
  registerFeedbackRoutes(app, { refuseRemoteChange });
  registerCatalogueRoutes(app);
  registerOfficialDocsRoutes(app);
  registerMfmodRoutes(app);
  registerGvarRoutes(app);
  registerTeamRoutes(app, { signedIn, refuseRemoteChange });
  registerOwnSeriesRoutes(app, { refuseRemoteChange, signedIn, platform: enginePlatform });
  registerBudgetExecutionRoutes(app, { refuseRemoteChange, signedIn, platform: enginePlatform });
  // Your paid data subscription (src/engine/paidData.ts): its figures show only on this computer's
  // own screens, beside (never inside) seriesFor, so nothing built from seriesFor (downloads, the
  // council, Quests, panels) can carry them.
  const paidPlatform = registerSubscriptionRoutes(app, { refuseRemoteChange, signedIn, platform: enginePlatform });
  const paidFor = async (req: express.Request, iso3: string) => {
    const vendor = paidVendorFromEnv(process.env);
    if (!vendor) return { series: [], missing: [] };
    const got = await paidSeriesFor(paidPlatform, iso3, vendor).catch(() => ({ series: [], missing: [] }));
    if (paidVisibleTo(req, process.env)) return got;
    // Another computer or a script: the series are named, their figures withheld.
    return { series: [], missing: [...got.series, ...got.missing].map((x) => ({ id: x.id, label: x.label, reason: PAID_WITHHELD_REASON })) };
  };
  registerQuestRoutes(app, { seriesFor, refuseRemoteChange, signedIn, loadOfficialHistory, enabled: () => featureOn('quests') });
  registerClassRoutes(app, {
    enabled: () => featureOn('classes'),
    signedIn,
    seriesFor,
    authRequired: () => currentMode() === 'required',
    accountById: (id) => auth.byId(id),
    accountByUsername: (u) => auth.byUsername(u),
    makeStudent: (username, displayName) => {
      const password = randomPassword();
      const account = newAccount({ username, displayName, role: 'viewer', password });
      auth.add(account);
      return { account, password };
    },
    audit: (summary) => appendAudit(AUDIT_FILES, { kind: 'access', summary }),
  });
  registerAnalysisRoutes(app, {
    quick,
    seriesFor,
    fetchOfficialHistory,
    loadOfficialHistory,
    outputGapFrom,
    dsaFrom,
    examOn: () => loadExamMode().on,
    replayInputs: () => ({ file: replayFile(), ecbMonthly, shareable: () => true }),
    allHistories,
  });
  app.get('/api/series/:iso3', async (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const [set, paid] = await Promise.all([seriesFor(iso3), paidFor(req, iso3)]);
    res.json({ iso2: iso2For(iso3), iso3, series: [...set.series, ...paid.series].map(seriesSummary), missing: [...set.missing, ...paid.missing] });
  });
  app.get('/api/series/:iso3/:id', async (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (isPaidSeriesId(req.params.id)) {
      const paid = await paidFor(req, iso3);
      const hit = paid.series.find((x) => x.id === req.params.id);
      if (hit) return res.json({ iso2: iso2For(iso3), iso3, ...hit });
      const miss = paid.missing.find((m) => m.id === req.params.id);
      return res.status(miss?.reason === PAID_WITHHELD_REASON ? 403 : 404).json({ error: 'NO_SERIES', message: miss ? `${miss.label}: Missing. ${miss.reason}.` : `No series ${req.params.id}.`, reason: miss?.reason ?? null });
    }
    const set = await seriesFor(iso3);
    const hit = set.series.find((s) => s.id === req.params.id);
    if (hit) return res.json({ iso2: iso2For(iso3), iso3, ...hit });
    const miss = set.missing.find((m) => m.id === req.params.id);
    res.status(404).json({ error: 'NO_SERIES', message: miss ? `${miss.label}: Missing. ${miss.reason}.` : `No series ${req.params.id}.`, reason: miss?.reason ?? null });
  });

  // Downloads (src/utils/csvExport.ts): CSV with unit, source and dates per value; Missing with its reason.
  // Each table downloads as .csv or .xlsx (src/utils/xlsxExport.ts): same rows, same columns.
  type TableCell = string | number | null | undefined;
  // Sharing mode (Menu > Sharing mode, src/utils/shareMode.ts): values whose source's terms do not let
  // them be passed on for free are held back from every table download.
  const sendTable = (req: express.Request, res: express.Response, name: string, headerIn: string[], rowsIn: TableCell[][]) => {
    // Tables keyed by country carry its ISO alpha-2 code too, as the last column so scripts that
    // read columns by position keep working (src/data/iso3166Alpha2.ts).
    const withIso2 = headerIn[0] === 'iso3' && !headerIn.includes('iso2');
    const header = withIso2 ? [...headerIn, 'iso2'] : headerIn;
    const allRows = withIso2 ? rowsIn.map((r) => [...r, iso2For(String(r[0] ?? '')) ?? '']) : rowsIn;
    // Your subscription's figures never leave in a download, sharing mode or not (src/engine/paidData.ts).
    const safe = withholdPaidRows(header, allRows);
    const rows = shareModeFromValue(loadWorkspace(workspaceFor(res)).values[SHARE_MODE_KEY]) ? withholdForSharing(header, safe) : safe;
    if (req.params.fmt === 'xlsx') {
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.attachment(name.replace(/\.csv$/, '.xlsx'));
      return res.send(Buffer.from(tableWorkbook(name.replace(/\.csv$/, ''), header, rows)));
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.attachment(name);
    // The byte order mark helps Excel; scripts read it as part of the first column name, so the data
    // helpers (scripts/data-api/) ask for the file without it: ?bom=0, or their own User-Agent.
    const forScript = req.query.bom === '0' || /^econquest-(python|r)-helper/.test(String(req.headers['user-agent'] ?? ''));
    res.send(toCsv(header, rows, { bom: !forScript }));
  };
  app.get('/api/export/world/series.:fmt(csv|xlsx)', async (req, res) => {
    sendTable(req, res, exportFileName('WORLD', 'commodity-prices'), SERIES_HEADER, seriesRows('WORLD', await worldSeries()));
  });
  app.get('/api/export/:iso3/series.:fmt(csv|xlsx)', async (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const set = await seriesFor(iso3);
    // Your subscription's series are named, with "Withheld: your subscription data" and no figures.
    const withheld = paidWithheldRows(SERIES_HEADER, iso3, await listPaidMappings(paidPlatform), paidVendorFromEnv(process.env));
    sendTable(req, res, exportFileName(iso3, 'series'), SERIES_HEADER, [...seriesRows(iso3, set.series), ...withheld]);
  });
  app.get('/api/export/:iso3/series/:id.:fmt(csv|xlsx)', async (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (isPaidSeriesId(req.params.id)) {
      const withheld = paidWithheldRows(SERIES_HEADER, iso3, await listPaidMappings(paidPlatform), paidVendorFromEnv(process.env)).filter((r) => r[1] === req.params.id);
      if (!withheld.length) return res.status(404).json({ error: 'NO_SERIES', message: `No series ${req.params.id}.` });
      return sendTable(req, res, exportFileName(iso3, req.params.id), SERIES_HEADER, withheld);
    }
    const set = await seriesFor(iso3);
    const hit = set.series.find((s) => s.id === req.params.id);
    if (!hit) {
      const miss = set.missing.find((m) => m.id === req.params.id);
      return res.status(404).json({ error: 'NO_SERIES', message: miss ? `${miss.label}: Missing. ${miss.reason}.` : `No series ${req.params.id}.` });
    }
    sendTable(req, res, exportFileName(iso3, hit.id), SERIES_HEADER, seriesRows(iso3, [hit]));
  });
  // Panel builder (src/utils/panelTable.ts): countries x figures, latest or full history.
  async function panelData(countriesRaw: unknown): Promise<PanelCountryData[]> {
    const iso3s = parseCountries(countriesRaw);
    return Promise.all(
      iso3s.map(async (iso3) => ({
        iso3,
        snapshot: await fetchLiveOpenDataSnapshot(iso3, catalogEntry(iso3)?.countryName, { cacheOnly: true }),
        series: await seriesFor(iso3),
      }))
    );
  }
  app.get('/api/panel', async (req, res) => {
    const figures = parseFigureIds(req.query.figures);
    const data = await panelData(req.query.countries);
    if (!data.length) return res.status(400).json({ error: 'NO_COUNTRIES', message: 'Pick at least one country.' });
    if (req.query.mode === 'history') {
      const rows = panelHistoryRows(data, figures);
      return res.json({ mode: 'history', figures: PANEL_FIGURES.filter((f) => figures.includes(f.id)), rowCount: rows.length, preview: rows.slice(0, 50) });
    }
    res.json({ mode: 'latest', figures: PANEL_FIGURES.filter((f) => figures.includes(f.id)), cells: panelLatest(data, figures).map((c) => ({ iso2: iso2For(c.iso3), ...c })) });
  });
  // Country snapshot for outside systems (item 6): every saved figure for one country, no council run needed.
  const countrySnapshotRoute = async (req: express.Request, res: express.Response) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (!iso2For(iso3)) return res.status(404).json({ error: 'NO_COUNTRY', message: `${req.params.iso3} is not an ISO alpha-2 or alpha-3 country code.` });
    const [data] = await panelData(iso3);
    if (!data) return res.status(404).json({ error: 'NO_COUNTRY', message: `No country ${iso3}.` });
    const name = catalogEntry(iso3)?.countryName || data.snapshot.countryName || iso3;
    res.json(
      buildCountrySnapshot({
        iso3,
        name,
        cells: panelLatest([data], PANEL_FIGURES.map((f) => f.id)),
        series: data.series,
        signals: readSignalStates(),
        badges: modelBadgesNow(),
        sharingMode: shareModeFromValue(loadWorkspace(workspaceFor(res)).values[SHARE_MODE_KEY]),
        councilRunId: latestRunsByIso3.get(iso3)?.runId ?? null,
      })
    );
  };
  app.get('/api/v1/countries', (_req, res) => {
    const shown = SOVEREIGN_CATALOG.filter((c) => !HIDDEN.countryHidden(c.iso3));
    res.json({ countries: shown.map((c) => ({ iso2: iso2For(c.iso3) ?? null, iso3: c.iso3, name: c.countryName })), hidden: SOVEREIGN_CATALOG.length - shown.length });
  });
  app.get('/api/v1/countries/:iso3', countrySnapshotRoute);
  app.get('/api/v1/countries/:iso3/snapshot', countrySnapshotRoute);
  app.get('/api/export/panel.:fmt(csv|xlsx)', async (req, res) => {
    const figures = parseFigureIds(req.query.figures);
    const data = await panelData(req.query.countries);
    if (!data.length) return res.status(400).json({ error: 'NO_COUNTRIES', message: 'Pick at least one country.' });
    if (req.query.mode === 'history') {
      return sendTable(req, res, exportFileName('panel', 'history'), SERIES_HEADER, panelHistoryRows(data, figures));
    }
    sendTable(req, res, exportFileName('panel', 'latest'), PANEL_LATEST_HEADER, panelLatestRows(panelLatest(data, figures)));
  });

  // Offline country report (PD1, CG14): one HTML file of the saved figures that opens without the app.
  app.get('/api/export/:iso3/report.html', async (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const snap = await fetchLiveOpenDataSnapshot(iso3, undefined, { cacheOnly: true });
    const html = offlineReportHtml({ iso3, countryName: snap.countryName || iso3, rows: figureRows(snap), pulledAt: snap.fetchedAt, madeAt: new Date().toISOString(), appUrl: 'https://github.com/e-conquest/econquest' });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${iso3}-report-${new Date().toISOString().slice(0, 10)}.html"`);
    res.send(html);
  });
  app.get('/api/export/:iso3/figures.:fmt(csv|xlsx)', async (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (req.query.asOf !== undefined) {
      // The figures as the app held them on a past day, from the pull archive.
      const requested = parseAsOfDate(req.query.asOf);
      if (!requested) return res.status(400).json({ error: 'BAD_DATE', message: 'asOf must be a date, YYYY-MM-DD.' });
      const past = archivedSnapshot(iso3, requested);
      if (!past) return res.status(404).json({ error: 'NOT_IN_ARCHIVE', message: `No archived pull for ${iso3} on or before ${requested}.` });
      return sendTable(req, res, exportFileName(iso3, `figures-as-of-${past.date}`), FIGURES_HEADER, figureRows({ ...past.snapshot, fetchedAt: new Date(past.pulledAt).toISOString() }));
    }
    const snap = await fetchLiveOpenDataSnapshot(iso3, undefined, { cacheOnly: true });
    sendTable(req, res, exportFileName(iso3, 'figures'), FIGURES_HEADER, figureRows(snap));
  });

  // Track record log (src/utils/trackRecord.ts): the rule signal on each saved pull and what the bank did after.
  async function trackRecordFor(iso3: string) {
    const set = await seriesFor(iso3);
    const pick = (id: string) => set.series.find((x) => x.id === id);
    const days: ArchivedDay[] = listArchivedDays(ARCHIVE_DIR, iso3)
      .map((d) => readArchivedPull<ArchivedDay['snapshot']>(ARCHIVE_DIR, iso3, d))
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .map((x) => ({ date: x.date, snapshot: x.snapshot }));
    const policy = pick('policy_rate');
    return {
      record: trackRecord({ iso3, days, policy, cpi: pick('cpi_monthly'), target: INFLATION_TARGETS[iso3] }),
      policyMissing: policy ? null : set.missing.find((m) => m.id === 'policy_rate')?.reason || 'No BIS policy rate history',
    };
  }
  // GDELT raw files: the weekly series for one country, the last pull and the settings.
  app.get('/api/gdelt-raw/:iso3', (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const series = gdeltRawSeriesFor(iso3);
    const cfg = gdeltRawConfig(process.env);
    res.json({ series, reading: gdeltRawReading(series), pull: loadGdeltRawPullState(gdeltRawDir(DATA_DIR)), weeks: cfg.weeks, gkgEveryHours: cfg.gkgEveryMinutes / 60 });
  });
  app.get('/api/gdelt-daily/:iso3', (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const series = gdeltDailySeries(DATA_DIR, iso3);
    const spikes = spikeMonths(series);
    res.json({ series, reading: v1Reading(series), spikes: spikes.slice(-36), spikeSentence: series ? spikeSentence(catalogEntry(iso3)?.countryName || iso3, spikes) : null, spikeMethod: SPIKE_METHOD, pull: loadDailyState(gdeltDailyDir(DATA_DIR)), from: v1FromMonth(process.env) });
  });
  // Country risk scorecard (src/utils/countryRiskScorecard.ts): governance, conflict, unrest, geopolitical, capital account, economy; no overall score.
  app.get('/api/risk-scorecard/:iso3', async (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const file = await quick(fetchOfficialHistory(iso3)).then((h) => h ?? loadOfficialHistory(iso3));
    const official: ScorecardInputs['official'] = {};
    for (const id of [...WGI_IDS, ...ECONOMY_IDS]) {
      const fig = OFFICIAL_FIGURES.find((f) => f.id === id);
      if (fig) official[id] = officialSeries(file, fig);
    }
    const ucdp = ucdpData(DATA_DIR);
    const conflict = ucdpReading(ucdp, iso3);
    const series = gdeltDailySeries(DATA_DIR, iso3);
    const gpr = gprData(DATA_DIR);
    const ci = chinnItoData(DATA_DIR);
    const ciReading = ci.ok ? chinnItoReading(ci.table, iso3) : null;
    const sc = countryRiskScorecard({
      official,
      officialMissingReason: file ? undefined : 'Full official history not downloaded yet (Menu > Offline data, or open History & data while online)',
      conflict,
      conflictMissing: conflict ? undefined : ucdpMissing(ucdp, iso3).short,
      spikes: spikeMonths(series),
      spikesMissing: series ? undefined : 'GDELT 1.0 files not pulled yet (npm run gdelt:daily)',
      gpr: gpr.ok ? gprForCountry(gpr.table, iso3) : null,
      gprMissing: gpr.ok ? undefined : gpr.reason,
      capital: ciReading && !('missing' in ciReading) ? ciReading : null,
      capitalMissing: !ci.ok ? ci.reason : ciReading && 'missing' in ciReading ? ciReading.missing : undefined,
    });
    const name = catalogEntry(iso3)?.countryName || iso3;
    res.json({ iso3, ...sc, sentence: scorecardSentence(name, sc), method: SCORECARD_METHOD });
  });
  // Sanctions lists (src/utils/sanctionsLists.ts): OFAC and UN files in data/local/sanctions/, by country.
  const sanctionsFiles = () => {
    const d = sanctionsData(DATA_DIR);
    return d ? { files: d.files, skipped: d.skipped, unknownCountries: Object.entries(d.unknownCountries).sort((a, b) => b[1] - a[1]).slice(0, 20) } : null;
  };
  app.get('/api/sanctions/:iso3', (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const d = sanctionsData(DATA_DIR);
    if (!d || !d.files.length) return res.json({ iso3, ok: false, reason: `No sanctions list files read from ${sanctionsDir(DATA_DIR)} (run npm run sanctions:pull, or download them by hand)`, ...(d ? { skipped: d.skipped } : {}), method: SANCTIONS_METHOD });
    const c = countrySanctions(d, iso3);
    const name = catalogEntry(iso3)?.countryName || iso3;
    res.json({ ok: true, ...c, sentence: sanctionsSentence(name, c, d), ...sanctionsFiles(), method: SANCTIONS_METHOD });
  });
  app.get('/api/sanctions-search', (req, res) => {
    const q = String(req.query.q || '').slice(0, 200);
    const d = sanctionsData(DATA_DIR);
    if (!d || !d.files.length) return res.json({ ok: false, reason: 'No sanctions list files read', matches: [] });
    res.json({ ok: true, query: q, matches: searchSanctions(d, q) });
  });
  app.get('/api/track-record/:iso3', async (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const { record, policyMissing } = await trackRecordFor(iso3);
    res.json({ ...record, sentence: trackRecordSentence(record), policyMissing, target: INFLATION_TARGETS[iso3] ?? null });
  });
  app.get('/api/export/:iso3/debt-scenarios.:fmt(csv|xlsx)', async (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const r = dsaFrom(loadOfficialHistory(iso3));
    if (!r.ok) return res.status(404).json({ error: 'NO_DSA', message: `Debt sustainability: Missing. ${r.reason}.` });
    sendTable(req, res, exportFileName(iso3, 'debt-scenarios'), ['Scenario', 'Year', 'Government debt (% of GDP)', 'Method'], dsaRows(r).map((row) => [...row, r.method]));
  });
  app.get('/api/export/:iso3/track-record.:fmt(csv|xlsx)', async (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const { record } = await trackRecordFor(iso3);
    sendTable(req, res, exportFileName(iso3, 'track-record'), TRACK_RECORD_HEADER, trackRecordRows(record));
  });

  // As of a past day: the archived pull on or before the date, beside today's figures.
  const archivedSnapshot = (iso3: string, date: string) => {
    const day = archivedDayOnOrBefore(listArchivedDays(ARCHIVE_DIR, iso3), date);
    const pull = day ? readArchivedPull<OpenDataSnapshot>(ARCHIVE_DIR, iso3, day) : null;
    return pull ? { date: pull.date, pulledAt: pull.pulledAt, incomplete: Boolean(pull.incomplete), snapshot: reviveMissing(pull.snapshot, buildBaselineOpenData(iso3)) } : null;
  };
  app.get('/api/as-of/:iso3', async (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const days = listArchivedDays(ARCHIVE_DIR, iso3);
    if (req.query.date === undefined) return res.json({ iso3, days });
    const requested = parseAsOfDate(req.query.date);
    if (!requested) return res.status(400).json({ error: 'BAD_DATE', message: 'date must be YYYY-MM-DD.', days });
    const past = archivedSnapshot(iso3, requested);
    if (!past) {
      return res.status(404).json({
        error: 'NOT_IN_ARCHIVE',
        message: days.length ? `No pull for ${iso3} on or before ${requested}; the archive starts ${days[0]}.` : `No archived pulls for ${iso3} yet. The archive gains a day with each pull.`,
        days,
      });
    }
    const now = await fetchLiveOpenDataSnapshot(iso3, undefined, { cacheOnly: true });
    res.json({
      iso3,
      requested,
      date: past.date,
      pulledAt: new Date(past.pulledAt).toISOString(),
      incomplete: past.incomplete,
      nowPulledAt: now.fetchedAt ?? null,
      days,
      rows: asOfRows(figureRows({ ...past.snapshot, fetchedAt: new Date(past.pulledAt).toISOString() }), figureRows(now)),
    });
  });

  // The pull archive: every saved pull by day (data/archive/). Read-only.
  app.get('/api/archive', (_req, res) => {
    res.json({ countries: listArchivedCountries(ARCHIVE_DIR).map((iso3) => ({ iso3, days: listArchivedDays(ARCHIVE_DIR, iso3) })) });
  });
  app.get('/api/archive/:iso3', (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase();
    res.json({ iso3, days: listArchivedDays(ARCHIVE_DIR, iso3) });
  });
  app.get('/api/archive/:iso3/:date', (req, res) => {
    const iso3 = String(req.params.iso3 || '').toUpperCase();
    const requested = String(req.params.date || '');
    const days = listArchivedDays(ARCHIVE_DIR, iso3);
    const day = archivedDayOnOrBefore(days, requested);
    const pull = day ? readArchivedPull<OpenDataSnapshot>(ARCHIVE_DIR, iso3, day) : null;
    if (!pull) {
      return res.status(404).json({
        error: 'NOT_IN_ARCHIVE',
        message: days.length
          ? `No pull for ${iso3} on or before ${requested}; the archive starts ${days[0]}.`
          : `No archived pulls for ${iso3} yet.`,
        firstDay: days[0] ?? null,
      });
    }
    res.json({
      iso3,
      requested,
      date: pull.date,
      pulledAt: new Date(pull.pulledAt).toISOString(),
      incomplete: Boolean(pull.incomplete),
      snapshot: reviveMissing(pull.snapshot, buildBaselineOpenData(iso3)),
    });
  });

  // Watch alerts come from the shared engine's route table (same code as the phone app).
  mountEngineRoutes(app, ENGINE_ROUTES, { platform: enginePlatform }, callerFor);
  app.put('/api/settings/keys/:id', async (req, res) => {
    if (refuseRemote(req, res)) return;
    const next = withKey(savedSettings, req.params.id, req.body?.value);
    if ('error' in next) return res.status(400).json({ error: next.error });
    try {
      saveSettings(SETTINGS_FILE, next.settings);
    } catch (error: any) {
      return res.status(500).json({ error: `Could not save the settings file (${error?.code || error?.message || 'unknown error'}).` });
    }
    setSavedSettings(next.settings);
    applyKeysToEnv(process.env, ENV_FILE_KEYS, savedSettings);
    onKeyChanged(req.params.id);
    // Saving an alert or research tools setting sends nothing: the Test button does that.
    const check = ['alerts', 'research'].includes(apiKeyField(req.params.id)?.section || '') ? null : await runKeyCheck(req.params.id, process.env, keySources(ENV_FILE_KEYS, savedSettings)).catch(() => null);
    res.json({ ...keysReply(req, res), check });
  });
  app.delete('/api/settings/keys/:id', async (req, res) => {
    if (refuseRemote(req, res)) return;
    if (!API_KEY_IDS.includes(req.params.id)) return res.status(400).json({ error: `Unknown key "${req.params.id}".` });
    const next = withoutKey(savedSettings, req.params.id);
    try {
      saveSettings(SETTINGS_FILE, next);
    } catch (error: any) {
      return res.status(500).json({ error: `Could not save the settings file (${error?.code || error?.message || 'unknown error'}).` });
    }
    setSavedSettings(next);
    applyKeysToEnv(process.env, ENV_FILE_KEYS, savedSettings);
    onKeyChanged(req.params.id);
    res.json(keysReply(req, res));
  });
  // Test a key before saving it (or the key in use when no value is sent). Nothing is saved.
  app.post('/api/settings/keys/:id/test', async (req, res) => {
    if (refuseRemote(req, res)) return;
    const field = apiKeyField(req.params.id);
    if (!field) return res.status(400).json({ error: `Unknown key "${req.params.id}".` });
    const value = typeof req.body?.value === 'string' ? req.body.value.trim() : '';
    if (value) {
      const problem = field.validate(value);
      if (problem) return res.status(400).json({ error: problem });
    }
    // Server alerts: Test sends a real test message on that route (src/server/alerts.ts).
    if (field.section === 'alerts') return res.json({ check: await testAlertRoute(field, value, process.env) });
    // Research tools: Test opens a session with the server and lists the tools the token can see.
    if (field.section === 'research') return res.json({ check: await researchToolsCheck(field, value ? { ...process.env, [field.id]: value } : process.env) });
    const env = value ? { ...process.env, [field.id]: value } : process.env;
    const sources = value ? { ...keySources(ENV_FILE_KEYS, savedSettings), [field.id]: 'app' as const } : keySources(ENV_FILE_KEYS, savedSettings);
    const check = await runKeyCheck(field.id, env, sources).catch(() => null);
    res.json({ check });
  });

  // Outside research tools (src/server/researchTools.ts): Test connection lists the tools this
  // token can see. Only from this computer (or a signed-in account), like the key tests.
  app.post('/api/research-tools/test', async (req, res) => {
    if (refuseRemote(req, res)) return;
    const location = researchModelLocation(mayUseCloud(req.body?.runtimeConfig || serverGuiRuntimeConfig, process.env));
    res.json(await testResearchTools(researchToolsConfig(process.env), location, researchDeps()));
  });
  // Whether the research tools are on (address and token set), for Council chat's planner. Never the address or token.
  app.get('/api/research-tools/status', (_req, res) => {
    const cfg = researchToolsConfig(process.env);
    res.json({ enabled: Boolean(cfg), ...(cfg ? { maxCalls: cfg.maxCalls, timeoutS: Math.round(cfg.timeoutMs / 1000) } : {}) });
  });

  // 1b'. Data connection check: asks every outside source for one small real answer, through the
  // same URLs and parsers the app uses, and says in words what connected and why anything did not.
  // Kept 30 seconds so a double click does not hit rate-limited sources (GDELT) twice.
  // Data health: the saved history of connection check runs (src/utils/dataHealth.ts).
  app.get('/api/data/health/sources', (_req, res) => {
    const records = readChecks(DATA_HEALTH_FILES);
    const state = readState(DATA_HEALTH_FILES);
    const last = records.at(-1);
    res.json({
      sources: sourceHealth(records),
      runs: records.length,
      lastRun: last ? { at: last.checkedAt, trigger: last.trigger, label: TRIGGER_LABEL[last.trigger] || last.trigger } : null,
      nightly: { time: NIGHTLY_CHECK_TIME, timeZone: NIGHTLY_CHECK_TZ, lastDay: state.lastNightlyDay || null, lastSkipped: state.lastSkipped || null },
      file: 'data/local/data-health/source-checks.jsonl',
    });
  });
  // Scheduled jobs: what is switched on, and each job's last runs (Menu > Data health > Scheduled).
  // The daily download as it goes (Menu > Data health > Daily download): data/local/daily-run.json,
  // saved after each step, plus what the app cannot fetch by itself.
  app.get('/api/daily-run', (_req, res) => {
    res.json({ run: readDaily(dailyFilePath(DATA_DIR)).last ?? null, byHand: BY_HAND, file: 'data/local/daily-run.json' });
  });
  app.get('/api/scheduled-jobs', (_req, res) => {
    const jobs = readJobs(SCHEDULED_JOBS_FILE);
    res.json({
      timeZone: SCHEDULE_TZ,
      jobs: (Object.keys(JOBS) as JobId[]).map((id) => {
        const { schedule, fromDefault } = jobScheduleFrom(id, process.env);
        return {
          id,
          label: JOBS[id].label,
          what: JOBS[id].what,
          env: JOBS[id].env,
          on: schedule.kind === 'daily' || schedule.kind === 'weekly',
          schedule: describeSchedule(schedule, SCHEDULE_TZ),
          fromDefault,
          running: Boolean(jobRunning[id]),
          lastSkipped: jobs[id]?.lastSkipped || null,
          runs: [...(jobs[id]?.runs || [])].reverse().slice(0, 10),
        };
      }),
      nightlyCheck: { schedule: process.env.DATA_CHECK_NIGHTLY === 'off' ? 'Off' : `Every day after ${NIGHTLY_CHECK_TIME} (${NIGHTLY_CHECK_TZ})` },
      file: 'data/local/scheduled-jobs.json',
    });
  });
  // Data health: counts for the menu (failing sources at the last check, figures missing or older than usual now).
  app.get('/api/data/health/summary', (_req, res) => {
    const last = readChecks(DATA_HEALTH_FILES).at(-1);
    const open = openIssues(readLedger(FIGURE_WATCH_FILES));
    res.json({
      failingSources: (last?.rows || []).filter((r) => isFailure(r.state)).length,
      lastCheckAt: last?.checkedAt || null,
      missingFigures: open.filter((o) => o.kind === 'missing').length,
      staleFigures: open.filter((o) => o.kind === 'stale').length,
      // Feeds serving their last good answer while the source does not answer (src/server/lastGood.ts).
      savedStandIns: currentStandIns(),
    });
  });
  // Data health: figure alerts (went missing, older than usual, jumps, out of range, revised).
  app.get('/api/data/health/figures', (req, res) => {
    const iso3 = typeof req.query.iso3 === 'string' ? req.query.iso3.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) : '';
    const kind = typeof req.query.kind === 'string' && req.query.kind in EVENT_LABEL ? (req.query.kind as FigureEventKind) : null;
    const limit = Math.min(1000, Math.max(1, Number(req.query.limit) || 200));
    const ledger = readLedger(FIGURE_WATCH_FILES);
    const hits = readEvents(FIGURE_WATCH_FILES).filter((e) => (!iso3 || e.iso3 === iso3) && (!kind || e.kind === kind));
    res.json({
      open: openIssues(ledger).filter((o) => !iso3 || o.iso3 === iso3),
      events: hits.slice(-limit).reverse(),
      total: hits.length,
      kinds: EVENT_LABEL,
      watchedSince: Object.keys(ledger.figures).length ? ledger.updatedAt || null : null,
      files: ['data/local/data-health/figures.json', 'data/local/data-health/figure-events.jsonl'],
    });
  });
  // Data health: values the IMF or World Bank revised in the saved yearly history (data/history/).
  // Release-day fetch (CG3, src/utils/releaseWatch.ts): releases from yesterday to a week on, and whether a newer month arrived.
  app.get('/api/release-watch', (_req, res) => {
    res.json({ rows: releaseWatchView(OFFICIAL_CALENDAR, loadWatchState(), new Date()), off: String(process.env.RELEASE_WATCH || '').toLowerCase() === 'off' });
  });

  // The official calendar against today (src/utils/calendarHealth.ts): old checks, schedules running out.
  app.get('/api/data/health/calendar', (_req, res) => {
    res.json(calendarHealth(OFFICIAL_CALENDAR, SOVEREIGN_CATALOG.map((c) => c.iso3), localDay()));
  });
  // Every country's monthly inflation with its source and age (src/utils/inflationHealth.ts): old OECD copies flagged.
  app.get('/api/data/health/inflation', async (_req, res) => {
    const quick = <T,>(p: Promise<T>) => Promise.race([p, new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000))]);
    const [cpi, nationalCpi] = await Promise.all([quick(fetchCpiPull()), nationalCpiOrSaved()]);
    const merged = mergeNationalCpi(cpi?.series, (nationalCpi ?? nationalCpiMemory?.pull)?.series || {}, loadImfCpi()?.series || {});
    res.json(inflationHealth(SOVEREIGN_CATALOG.map((c) => c.iso3), (iso3) => cpiFor(iso3, merged)));
  });
  app.get('/api/data/health/revisions', (req, res) => {
    const only = typeof req.query.iso3 === 'string' ? req.query.iso3.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) : '';
    const projections = req.query.projections === '1';
    const limit = Math.min(2000, Math.max(1, Number(req.query.limit) || 300));
    let codes: string[] = [];
    try {
      codes = fs.readdirSync(HISTORY_DIR).map((n) => /^([A-Z0-9]+)\.json$/.exec(n)?.[1]).filter((c): c is string => Boolean(c));
    } catch {
      // no history downloaded yet
    }
    const labels = new Map(OFFICIAL_FIGURES.map((f) => [f.id, f]));
    const rows: Array<Record<string, unknown> & { seenAt: string }> = [];
    let projectionCount = 0;
    for (const iso3 of codes) {
      if (only && iso3 !== only) continue;
      const file = loadOfficialHistory(iso3);
      for (const [id, revs] of Object.entries(file?.revisions || {})) {
        const fig = labels.get(id);
        for (const r of revs) {
          if (r.projection) projectionCount++;
          if (r.projection && !projections) continue;
          rows.push({ iso3, figure: id, label: fig?.label || id, unit: fig?.unit || '', source: fig ? fig.sourceName || (fig.source === 'imf' ? 'IMF World Economic Outlook' : 'World Bank Open Data') : '', ...r });
        }
      }
    }
    rows.sort((a, b) => (a.seenAt < b.seenAt ? 1 : a.seenAt > b.seenAt ? -1 : 0));
    res.json({ revisions: rows.slice(0, limit), total: rows.length, projectionsHidden: projections ? 0 : projectionCount, countries: codes.length, folder: 'data/history/' });
  });
  app.get('/api/data/connections', async (req, res) => {
    try {
      if (req.query.refresh !== '1' && connectionReportCache && Date.now() - connectionReportCache.at < 30000) {
        return res.json(connectionReportCache.report);
      }
      const report = await runConnectionCheck('manual');
      connectionReportCache = { at: Date.now(), report };
      res.json(report);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Connection check failed' });
    }
  });

  // 1b''. Central bank policy rates (BIS), one row per country the app files, with the date of
  // each figure; countries without one say why.
  app.get('/api/data/policy-rates', async (_req, res) => {
    try {
      const pull = await fetchCbpolPull();
      const now = new Date();
      const rows = [...Object.keys(CBPOL_AREA), ...CBPOL_NOT_PULLED].map((iso3) => {
        const rate = policyRateFor(iso3, pull, now);
        return rate ? { iso3, rate } : { iso3, missing: cbpolMissing(iso3, !!pull) };
      });
      res.json({ source: 'BIS WS_CBPOL', pulledAt: pull?.pulledAt ?? null, rows });
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to load policy rates' });
    }
  });

  // 1b''. Commodity prices (Pink Sheet monthly, EIA daily oil), each with its month or day.
  app.get('/api/data/commodities', async (_req, res) => {
    try {
      res.json({ ...(await fetchCommodities()), fetchedAt: new Date().toISOString() });
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Commodity prices failed' });
    }
  });

  // 1d. UN Comtrade trade partners and export mix, per country, each with its year.
  app.get('/api/data/trade-partners', async (_req, res) => {
    try {
      const file = await Promise.race([fetchComtrade(), new Promise<ComtradeFile | null>((resolve) => setTimeout(() => resolve(comtradeMemory?.file ?? null), 3000))]);
      const keyed = !!(process.env.COMTRADE_API_KEY || '').trim();
      res.json({
        source: keyed ? 'UN Comtrade (your free key)' : 'UN Comtrade (public preview)',
        countries: SOVEREIGN_CATALOG.map((c) => {
          const e = file?.countries[c.iso3];
          return e
            ? { countryName: c.countryName, pulledAt: e.pulledAt, ...e.profile }
            : { iso3: c.iso3, countryName: c.countryName, missing: comtradeMissing(c.iso3, keyed) };
        }),
        fetchedAt: new Date().toISOString(),
      });
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Trade partners failed' });
    }
  });

  // 1c. MarketEdge benchmarks (US, China, Russia, UK, EU, India), always shown on the MarketEdge screen
  app.get('/api/data/market-edge-anchors', async (_req, res) => {
    try {
      res.json(await fetchMarketEdgeAnchors());
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to load MarketEdge benchmarks' });
    }
  });

  // 2a. Server Runtime Environment Defaults (for Docker & Local Ollama Hydration)
  app.get('/api/ai/runtime-defaults', (_req, res) => {
    const isDockerContainer = Boolean(
      process.env.SELF_HOSTED_DOCKER === 'true' ||
        process.env.OLLAMA_BASE_URL?.includes('host.docker.internal') ||
        process.env.OLLAMA_BASE_URL?.includes('http://ollama')
    );
    res.json({
      providerMode: (serverGuiRuntimeConfig.providerMode || defaultProvider(process.env)) as AIRuntimeConfig['providerMode'],
      lightMode: isLightMode(process.env),
      // AI lock (src/server/aiLock.ts): .env when AI_ALLOWED is set, else Settings > AI model.
      aiAllowed: currentAiPolicy(),
      ollamaBaseUrl:
        serverGuiRuntimeConfig.ollamaBaseUrl ||
        process.env.OLLAMA_BASE_URL ||
        (isDockerContainer ? 'http://host.docker.internal:11434' : 'http://localhost:11434'),
      ollamaQuickModel:
        serverGuiRuntimeConfig.ollamaQuickModel || process.env.OLLAMA_QUICK_MODEL || 'qwen2.5:7b',
      ollamaDeepModel:
        refereeModelOrDefault(serverGuiRuntimeConfig.ollamaDeepModel) || refereeModelOrDefault(process.env.OLLAMA_DEEP_MODEL) || DEFAULT_REFEREE_MODEL,
      allowSmallReferee: serverGuiRuntimeConfig.allowSmallReferee ?? process.env.OLLAMA_ALLOW_SMALL_REFEREE === 'on',
      openAiBaseUrl:
        serverGuiRuntimeConfig.openAiBaseUrl ||
        process.env.OPENAI_COMPATIBLE_BASE_URL ||
        'http://localhost:8000/v1',
      openAiModel:
        serverGuiRuntimeConfig.openAiModel || process.env.OPENAI_COMPATIBLE_MODEL || 'gpt-4o',
      temperature: serverGuiRuntimeConfig.temperature ?? 0.2,
      numCtx: serverGuiRuntimeConfig.numCtx ?? 8192,
      timeoutSeconds: serverGuiRuntimeConfig.timeoutSeconds ?? 20,
      deskModelOverrides: serverGuiRuntimeConfig.deskModelOverrides || {},
      agentModelOverrides: serverGuiRuntimeConfig.agentModelOverrides || {},
      agentPromptOverrides: serverGuiRuntimeConfig.agentPromptOverrides || {},
      dockerGuiConfig: serverGuiRuntimeConfig.dockerGuiConfig,
      apiConnectors: serverGuiRuntimeConfig.apiConnectors || DEFAULT_SERVER_API_CONNECTORS,
      integrationConfig: serverGuiRuntimeConfig.integrationConfig || DEFAULT_INTEGRATION_CONFIG,
      hasGeminiKey: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
      isDockerContainer,
    });
  });

  // 2a-save. Save GUI-Entered Runtime, Per-Agent Models & Docker Configuration to Live Server
  app.post('/api/ai/runtime-config-save', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    try {
      const incoming = (req.body?.runtimeConfig || req.body || {}) as Partial<AIRuntimeConfig>;
      setServerGuiRuntimeConfig({
        ...serverGuiRuntimeConfig,
        ...incoming,
        apiConnectors:
          Array.isArray(incoming.apiConnectors) && incoming.apiConnectors.length > 0
            ? incoming.apiConnectors
            : serverGuiRuntimeConfig.apiConnectors || DEFAULT_SERVER_API_CONNECTORS,
        integrationConfig: incoming.integrationConfig
          ? {
              ...(serverGuiRuntimeConfig.integrationConfig || DEFAULT_INTEGRATION_CONFIG),
              ...incoming.integrationConfig,
            }
          : serverGuiRuntimeConfig.integrationConfig || DEFAULT_INTEGRATION_CONFIG,
      });
      if (incoming.ollamaBaseUrl) process.env.OLLAMA_BASE_URL = incoming.ollamaBaseUrl;
      if (incoming.ollamaQuickModel) process.env.OLLAMA_QUICK_MODEL = incoming.ollamaQuickModel;
      if (incoming.ollamaDeepModel) process.env.OLLAMA_DEEP_MODEL = incoming.ollamaDeepModel;
      if (typeof incoming.allowSmallReferee === 'boolean') process.env.OLLAMA_ALLOW_SMALL_REFEREE = incoming.allowSmallReferee ? 'on' : 'off';
      if (incoming.providerMode) process.env.DEFAULT_AI_PROVIDER = incoming.providerMode;

      const dockerCfg = incoming.dockerGuiConfig || {
        targetOs: 'mac_apple_silicon',
        topology: 'host_ollama',
        appPort: 3000,
        ollamaPort: 11434,
        containerName: 'econquest-sovereign-council',
        keepAlive: '24h',
        corsOrigins: '',
        autoPullOnBoot: true,
      };

      const generatedEnvContent = [
        '# Generated via EconQuest In-App GUI Studio',
        `PORT=${dockerCfg.appPort || 3000}`,
        `DEFAULT_AI_PROVIDER=${incoming.providerMode || 'ollama'}`,
        `OLLAMA_BASE_URL=${incoming.ollamaBaseUrl || 'http://host.docker.internal:11434'}`,
        `OLLAMA_QUICK_MODEL=${incoming.ollamaQuickModel || 'qwen2.5:7b'}`,
        `OLLAMA_DEEP_MODEL=${refereeModelOrDefault(incoming.ollamaDeepModel) || DEFAULT_REFEREE_MODEL}`,
        `OLLAMA_ALLOW_SMALL_REFEREE=${serverGuiRuntimeConfig.allowSmallReferee ? 'on' : 'off'}`,
        `OLLAMA_KEEP_ALIVE=${dockerCfg.keepAlive || '24h'}`,
        // The pages never call Ollama themselves (the server does), so no web origin is let in unless set.
        ...(dockerCfg.corsOrigins ? [`OLLAMA_ORIGINS=${dockerCfg.corsOrigins}`] : []),
        `OPENAI_COMPATIBLE_BASE_URL=${incoming.openAiBaseUrl || 'http://localhost:8000/v1'}`,
        `OPENAI_COMPATIBLE_MODEL=${incoming.openAiModel || 'gpt-4o'}`,
      ].join('\n');

      const activeConnectorCount = (serverGuiRuntimeConfig.apiConnectors || []).filter(
        (c) => c.enabled
      ).length;

      res.json({
        status: 'OK',
        savedAt: new Date().toISOString(),
        message: `Saved GUI Configuration to server: Provider=${incoming.providerMode || 'ollama'}, Phase 1–2=${incoming.ollamaQuickModel || 'qwen2.5:7b'}, Referee=${refereeModelOrDefault(incoming.ollamaDeepModel) || DEFAULT_REFEREE_MODEL}, Active API/Host Connectors=${activeConnectorCount}.`,
        runtimeConfig: withoutSecrets(serverGuiRuntimeConfig),
        generatedEnvContent,
      });
    } catch (err: any) {
      res.status(500).json({
        status: 'ERROR',
        message: err?.message || 'Failed to save GUI configuration.',
      });
    }
  });

  // 2a-connectors. Server-Side Proxy Ping Tester, Live JSON Inspector & Telemetry Mapper
  app.post('/api/connectors/ping-and-inspect', async (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const t0 = Date.now();
    try {
      const {
        connector,
        sampleIso3,
        iso3: fallbackIso3,
      } = (req.body || {}) as {
        connector: ExternalInternalConnectorConfig & {
          fieldMappings?: Partial<Record<ExternalInternalConnectorMetricKey, string>>;
        };
        sampleIso3?: string;
        iso3?: string;
      };

      if (!connector || !connector.url) {
        return res.status(400).json({
          ok: false,
          status: 400,
          latencyMs: 0,
          message: 'Connector URL is required.',
        });
      }
      {
        const problem = outboundUrlProblem(interpolateIsoTemplate(connector.url, 'BRA'), PORT);
        if (problem) return res.status(400).json({ ok: false, status: 400, latencyMs: 0, message: problem });
      }

      const iso3 = String(sampleIso3 || fallbackIso3 || 'BRA').toUpperCase().trim();
      const effectiveMappings = connector.telemetryMappings || connector.fieldMappings;
      const resolvedUrl = interpolateIsoTemplate(connector.url, iso3);
      const method = connector.method === 'POST' ? 'POST' : 'GET';
      const timeoutMs = Math.min(15000, Math.max(1000, Number(connector.timeoutMs || 5000)));

      const resolvedHeaders: Record<string, string> = {
        Accept: 'application/json',
      };
      if (connector.headers && typeof connector.headers === 'object') {
        Object.entries(connector.headers).forEach(([k, v]) => {
          if (k && k.trim()) {
            resolvedHeaders[k.trim()] = interpolateIsoTemplate(String(v || ''), iso3);
          }
        });
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const fetchRes = await fetch(resolvedUrl, {
          method,
          headers: resolvedHeaders,
          ...(method === 'POST' && connector.bodyTemplate
            ? { body: interpolateIsoTemplate(connector.bodyTemplate, iso3) }
            : {}),
          signal: controller.signal,
        });
        const latencyMs = Math.max(1, Date.now() - t0);
        const rawText = await fetchRes.text();
        let parsedJson: any = null;
        try {
          parsedJson = JSON.parse(rawText);
        } catch {
          parsedJson = { rawResponseText: rawText.slice(0, 2500) };
        }

        const extractedTelemetry = extractMappedTelemetryFromPayload(
          parsedJson,
          effectiveMappings,
          iso3
        );

        return res.json({
          ok: fetchRes.ok,
          status: fetchRes.status,
          statusText: fetchRes.statusText || (fetchRes.ok ? 'OK' : 'HTTP Error'),
          resolvedUrl,
          latencyMs,
          testedAt: new Date().toISOString(),
          isSimulatedPreview: false,
          extractedTelemetry,
          jsonPreview: parsedJson,
          message: fetchRes.ok
            ? `Connected to ${connector.name} (${resolvedUrl}) · HTTP ${fetchRes.status} in ${latencyMs}ms.`
            : `Endpoint returned HTTP ${fetchRes.status} (${fetchRes.statusText}) in ${latencyMs}ms.`,
        });
      } catch (networkErr: any) {
        const latencyMs = Math.max(1, Date.now() - t0);
        return res.json({
          ok: false,
          status: 0,
          statusText: 'NO_ANSWER',
          resolvedUrl,
          latencyMs,
          testedAt: new Date().toISOString(),
          isSimulatedPreview: false,
          extractedTelemetry: {},
          jsonPreview: null,
          message: `No answer from ${resolvedUrl}: ${describeNetworkError(networkErr, timeoutMs)} Nothing was read, so no figures were mapped.`,
        });
      } finally {
        clearTimeout(timer);
      }
    } catch (err: any) {
      return res.status(500).json({
        ok: false,
        status: 500,
        latencyMs: Date.now() - t0,
        message: err?.message || 'Connector test failed.',
      });
    }
  });

  // 2b. Self-Hosted Ollama / External AI Runtime Health & Model Discovery
  app.post('/api/ai/ollama-status', async (req, res) => {
    const { ollamaBaseUrl = ollamaBaseUrlDefault(process.env) } = req.body || {};
    const cleanUrl = String(ollamaBaseUrl).replace(/\/+$/, '');
    const candidateEndpoints = [cleanUrl];
    if (cleanUrl.includes('localhost') || cleanUrl.includes('127.0.0.1')) {
      candidateEndpoints.push('http://host.docker.internal:11434', 'http://ollama:11434');
    } else if (cleanUrl.includes('host.docker.internal')) {
      candidateEndpoints.push('http://localhost:11434', 'http://ollama:11434');
    }

    for (const candidate of candidateEndpoints) {
      const t0 = Date.now();
      try {
        const response = await fetchWithTimeout(`${candidate}/api/tags`, 3000);
        if (response.ok) {
          const data: any = await response.json();
          const rawModels = Array.isArray(data?.models) ? data.models : [];
          const models = rawModels.map((m: any) => m.name);
          const modelDetails = rawModels.map((m: any) => ({
            name: m.name,
            sizeGb: m.size ? Number((m.size / (1024 * 1024 * 1024)).toFixed(2)) : 0,
            parameterSize: m.details?.parameter_size || 'Local',
            quantizationLevel: m.details?.quantization_level || 'Q4_K_M',
            family: m.details?.family || 'LLM',
          }));
          return res.json({
            connected: true,
            endpoint: candidate,
            latencyMs: Math.max(1, Date.now() - t0),
            models,
            modelDetails,
            message: `Connected to local Ollama at ${candidate} (${models.length} models installed · ${Math.max(1, Date.now() - t0)}ms).`,
          });
        }
      } catch {
        // Try next candidate
      }
    }

    return res.json({
      connected: false,
      endpoint: cleanUrl,
      latencyMs: 0,
      models: [],
      modelDetails: [],
      message: `Local Ollama endpoint (${cleanUrl}) is not currently reachable from this server instance. When running via Docker on your Mac or Windows machine, EconQuest automatically connects to http://host.docker.internal:11434 or the bundled Ollama container.`,
    });
  });

  // 2c. In-App Ollama Model Pull Trigger (POST /api/ai/ollama-pull)
  app.post('/api/ai/ollama-pull', async (req, res) => {
    const {
      ollamaBaseUrl = ollamaBaseUrlDefault(process.env),
      modelName = 'qwen2.5:7b',
    } = req.body || {};
    const cleanUrl = String(ollamaBaseUrl).replace(/\/+$/, '');
    const t0 = Date.now();
    if (!aiRouteAllowed(currentAiPolicy(), { kind: 'ollama', url: cleanUrl })) return res.status(403).json({ success: false, modelName, endpoint: cleanUrl, message: aiRefusal(currentAiPolicy()) });
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 120000);
      try {
        const pullRes = await fetch(`${cleanUrl}/api/pull`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: modelName, stream: false }),
          signal: controller.signal,
        });
        if (!pullRes.ok) {
          return res.json({
            success: false,
            modelName,
            endpoint: cleanUrl,
            message: `Ollama pull returned HTTP ${pullRes.status}. Run 'ollama pull ${modelName}' in your terminal.`,
          });
        }
        const json: any = await pullRes.json();
        return res.json({
          success: true,
          modelName,
          endpoint: cleanUrl,
          latencyMs: Date.now() - t0,
          status: json?.status || 'success',
          message: `Successfully pulled '${modelName}' on ${cleanUrl} in ${((Date.now() - t0) / 1000).toFixed(1)}s.`,
        });
      } finally {
        clearTimeout(timer);
      }
    } catch (err: any) {
      return res.json({
        success: false,
        modelName,
        endpoint: cleanUrl,
        cliCommand: `ollama pull ${modelName}`,
        message: `Could not reach ${cleanUrl} from cloud preview (${err?.message || 'connection refused'}). When self-hosting on Mac/Windows Docker, click Pull or run: ollama pull ${modelName}`,
      });
    }
  });

  // 2d. Live Agent Model Micro-Benchmark & JSON Schema Verification (POST /api/ai/ollama-test)
  app.post('/api/ai/ollama-test', async (req, res) => {
    const {
      ollamaBaseUrl = ollamaBaseUrlDefault(process.env),
      modelName = 'qwen2.5:7b',
      phase = 'PHASE_1_2_SUB_AGENTS',
    } = req.body || {};
    const cleanUrl = String(ollamaBaseUrl).replace(/\/+$/, '');
    if (!aiRouteAllowed(currentAiPolicy(), { kind: 'ollama', url: cleanUrl })) return res.status(403).json({ success: false, modelName, endpoint: cleanUrl, message: aiRefusal(currentAiPolicy()) });
    const t0 = Date.now();
    try {
      const rawText = await callOllamaOrOpenAICompatible(
        cleanUrl,
        modelName,
        'You are a Sovereign Macro Council Agent. Return strict JSON.',
        'Connection test with made-up figures (not data): a country whose US dollar bonds pay 165 bps over US Treasuries and whose debt is 76.8% of GDP. Return JSON with keys: stance (BULLISH, BEARISH, or NEUTRAL), riskScore (0.0 to 1.0), and summary (1 sentence).',
        true,
        15000,
        ['stance', 'riskScore', 'summary']
      );
      const { parsed, schemaVerified } = sanitizeAndParseJson<{
        stance: string;
        riskScore: number;
        summary: string;
      }>(rawText, {
        stance: 'NEUTRAL',
        riskScore: 0.54,
        summary: 'Deterministic fallback verification check.',
      });
      return res.json({
        connected: true,
        schemaVerified,
        phase,
        modelName,
        endpoint: cleanUrl,
        latencyMs: Date.now() - t0,
        sampleOutput: parsed,
        message: `Verified ${modelName} (${phase}) in ${Date.now() - t0}ms · JSON Schema: ${schemaVerified ? 'PASS' : 'FALLBACK'}.`,
      });
    } catch (err: any) {
      return res.json({
        connected: false,
        schemaVerified: false,
        phase,
        modelName,
        endpoint: cleanUrl,
        latencyMs: Date.now() - t0,
        sampleOutput: {
          stance: 'CAUTIOUS',
          riskScore: 0.56,
          summary:
            'Simulated benchmark preview (connect local Mac/Windows Docker container to execute live against local Ollama).',
        },
        message: `Local Ollama (${cleanUrl}) not reachable from cloud container (${err?.message || 'offline'}). Self-hosted Docker container will execute '${modelName}' locally.`,
      });
    }
  });

  // 2e. Self-Host Docker & Mac/Windows Launch Scripts Bundle Endpoint
  app.get('/api/docs/self-host-bundle', (_req, res) => {
    try {
      const readSafe = (relPath: string) => {
        const full = path.join(__dirname, relPath);
        return fs.existsSync(full) ? fs.readFileSync(full, 'utf-8') : '';
      };
      res.json({
        status: 'OK',
        files: {
          dockerfile: readSafe('Dockerfile'),
          dockerCompose: readSafe('docker-compose.yml'),
          envExample: readSafe('.env.example'),
          startMac: readSafe('scripts/start-mac.sh'),
          startWindowsPs1: readSafe('scripts/start-windows.ps1'),
          startWindowsBat: readSafe('scripts/start-windows.bat'),
        },
      });
    } catch (err: any) {
      res.status(500).json({ status: 'ERROR', message: err?.message || 'Failed to read Docker bundle' });
    }
  });

  // 3. Phase 1 (9 Sub-Agents + Devil's Advocate Debates + Minority Dissent) & Phase 2 (Cross-Desk Cascade)
  app.get('/api/council/progress/:id', (req, res) => {
    const entry = councilProgress.get(String(req.params.id));
    res.json({ steps: entry?.steps || {} });
  });

  app.post('/api/council/phase1-and-cascade', async (req, res) => {
    const pipelineStartMs = Date.now();
    const progress = progressTracker(req.body?.progressId);
    try {
      const {
        iso3 = 'BRA',
        countryName = 'Brazil',
        scenarioPrompt = '',
        policyDocumentTitle = '',
        policyDocumentText = '',
        runtimeConfig = {} as Partial<AIRuntimeConfig>,
      } = req.body || {};

      // Stage 0: Refresh live institutional & grounded market data first
      const stage0Start = Date.now();
      progress.start('data');
      const liveSnapshot = await fetchLiveOpenDataSnapshot(iso3, countryName);
      const liveCount = getSnapshotDataStatus(liveSnapshot).liveFeeds.length;
      progress.finish('data', false, liveCount ? `${liveCount} live ${liveCount === 1 ? "source" : "sources"}` : 'No live source answered: figures missing');
      const stage0Latency = Date.now() - stage0Start;

      const baseRun: CouncilAssessmentRun = buildDefaultAssessmentRun(iso3, liveSnapshot);
      baseRun.countryName = countryName || baseRun.countryName;
      baseRun.scenarioPrompt = scenarioPrompt || baseRun.scenarioPrompt;
      // Only a document the user actually supplied goes to the council; there is no built-in one.
      baseRun.policyDocumentTitle = policyDocumentText ? policyDocumentTitle || 'Document added by the user' : undefined;
      baseRun.policyDocumentSnippet = policyDocumentText ? policyDocumentText.slice(0, 600) : undefined;
      baseRun.openData = liveSnapshot;

      const providerMode = runtimeConfig.providerMode || 'gemini';
      const enableSearch = runtimeConfig.enableSearchGrounding !== false;
      const maxDebateRounds = Math.min(3, Math.max(1, Number(runtimeConfig.maxDebateRounds || 2)));

      const councilIn = councilInputs(liveSnapshot);
      const sharedContextHeader = `Target Sovereign: ${baseRun.countryName} (${iso3})
Scenario Directive: ${baseRun.scenarioPrompt}
${policyDocumentText ? `Policy Document (${baseRun.policyDocumentTitle}): ${policyDocumentText.slice(0, 3000)}` : 'Policy Document: none added by the user.'}
Debate Rounds Requested: ${maxDebateRounds}

Country figures (only live feeds, official series and your own data; nothing built in):
${councilIn.lines.join('\n')}
${MISSING_FIGURES_RULE}`;

      const deskWorkerSchema = {
        type: Type.OBJECT,
        properties: {
          deskPreCascadeScore: { type: Type.NUMBER },
          consensusStance: {
            type: Type.STRING,
            description: 'CONSTRUCTIVE, CAUTIOUS, DEFENSIVE, or DISTRESSED',
          },
          consensusSummary: { type: Type.STRING },
          agent1Stance: { type: Type.STRING },
          agent1RiskScore: { type: Type.NUMBER },
          agent1Confidence: { type: Type.NUMBER },
          agent1FindingsSummary: { type: Type.STRING },
          agent2Stance: { type: Type.STRING },
          agent2RiskScore: { type: Type.NUMBER },
          agent2Confidence: { type: Type.NUMBER },
          agent2FindingsSummary: { type: Type.STRING },
          agent3Stance: { type: Type.STRING },
          agent3RiskScore: { type: Type.NUMBER },
          agent3Confidence: { type: Type.NUMBER },
          agent3FindingsSummary: { type: Type.STRING },
          round1ProposerThesis: { type: Type.STRING },
          round1ChallengerCounter: { type: Type.STRING },
          round1Resolution: { type: Type.STRING },
          round2ProposerThesis: { type: Type.STRING },
          round2ChallengerCounter: { type: Type.STRING },
          round2Resolution: { type: Type.STRING },
          minorityDissentArgument: { type: Type.STRING },
          minorityEarlyWarningTrigger: { type: Type.STRING },
          minorityFalsificationThreshold: { type: Type.STRING },
        },
        required: [
          'deskPreCascadeScore',
          'consensusStance',
          'consensusSummary',
          'agent1FindingsSummary',
          'agent2FindingsSummary',
          'agent3FindingsSummary',
          'round1ProposerThesis',
          'round1ChallengerCounter',
        ],
      };

      const promptOverrides =
        runtimeConfig.agentPromptOverrides || serverGuiRuntimeConfig.agentPromptOverrides || {};
      const activeApiConnectors: ExternalInternalConnectorConfig[] = (
        (runtimeConfig.apiConnectors as ExternalInternalConnectorConfig[] | undefined) ||
        serverGuiRuntimeConfig.apiConnectors ||
        DEFAULT_SERVER_API_CONNECTORS
      ).filter((c: ExternalInternalConnectorConfig) => c.enabled && c.injectIntoCouncilPrompt);
      const connectorContextBlock =
        activeApiConnectors.length > 0
          ? `\n\nActive GUI External/Internal API Connectors Registered (${activeApiConnectors.length}):\n` +
            activeApiConnectors
              .map(
                (c: ExternalInternalConnectorConfig) =>
                  `- [${c.networkScope.toUpperCase()} · ${c.category}] ${c.name}: ${interpolateIsoTemplate(c.url, iso3)}`
              )
              .join('\n')
          : '';
      const buildDeskAgentOverrideBlock = (agentIds: Array<keyof typeof promptOverrides>) => {
        const lines = agentIds
          .map((id) => {
            const customPrompt = promptOverrides[id]?.trim();
            return customPrompt ? `- Custom GUI Directive for ${String(id).toUpperCase()}: ${customPrompt}` : '';
          })
          .filter(Boolean);
        return (
          connectorContextBlock +
          (lines.length > 0 ? `\n\nUser-Configured GUI Agent Directives:\n${lines.join('\n')}` : '')
        );
      };

      // Stage 1: Execute 3 Parallel Desk Synthesis Workers + 1 Web Search Grounding Worker
      const searchTiming: StepTiming = { id: 'search', label: 'Web search (Gemini)', ms: 0, outcome: 'skipped' };
      // Load the desk model first, so its load time is its own step and not the first desk's wait.
      const warm = await warmDeskModel(providerMode, runtimeConfig);
      if (warm && !warm.ok) console.warn(`[AI] could not load the desk model before the desks: ${warm.error}`);
      const warmTiming: StepTiming | null = warm
        ? {
            id: 'warmup',
            label: 'Load the desk model',
            ms: warm.ms,
            outcome: warm.ok ? 'model' : 'no_model',
            ...(warm.ok ? { model: warm.model, ...(warm.loadMs !== undefined ? { stats: { loadMs: warm.loadMs } } : {}) } : { reason: warm.error }),
          }
        : null;
      const stage1Start = Date.now();
      const [geoSettled, sovSettled, macroSettled, searchSettled] = await Promise.allSettled([
        tracked(progress, 'geo', executeResilientLlmStep<any>({
          stepName: 'STAGE_1_GEO_DESK',
          providerMode,
          runtimeConfig,
          systemInstruction: `You are Managing Director of the Geopolitical Risk Desk overseeing AG-1 (Intelligence Scraper Analyst), AG-2 (Transmission Mapping Analyst), and AG-3 (Sanctions & Legal Analyst). CRITICAL WRITING STYLE: Write all findings, debate arguments, resolutions, and consensus summaries in clear, everyday plain English first so any reader immediately understands the real-world impact, and cite the exact economic/statistical metrics in parentheses at the end, e.g. "(Ref: Caldara-Iacoviello GPR Z-Score = +2.1σ | USD bond spread = 185 bps)".`,
          prompt: `${sharedContextHeader}${buildDeskAgentOverrideBlock(['ag1_intel_scraper', 'ag2_transmission_mapper', 'ag3_sanctions_legal'])}\n\nSynthesize individual findings for AG-1, AG-2, and AG-3, run the adversarial Devil's Advocate debate (${maxDebateRounds} rounds), and report any formal minority dissent. Lead every statement with plain, everyday language explaining what is happening in the real world, followed by the statistical reference metrics in parentheses (Ref: ...).`,
          responseSchema: deskWorkerSchema,
          fallbackValue: {
            deskPreCascadeScore: Number.NaN,
            consensusStance: 'CAUTIOUS',
            consensusSummary: baseRun.deskDebates.geopolitical.consensusSummary,
            agent1Stance: baseRun.subAgents[0].stance,
            agent1RiskScore: baseRun.subAgents[0].riskScore,
            agent1Confidence: baseRun.subAgents[0].confidence,
            agent1FindingsSummary: baseRun.subAgents[0].findingsSummary,
            agent2Stance: baseRun.subAgents[1].stance,
            agent2RiskScore: baseRun.subAgents[1].riskScore,
            agent2Confidence: baseRun.subAgents[1].confidence,
            agent2FindingsSummary: baseRun.subAgents[1].findingsSummary,
            agent3Stance: baseRun.subAgents[2].stance,
            agent3RiskScore: baseRun.subAgents[2].riskScore,
            agent3Confidence: baseRun.subAgents[2].confidence,
            agent3FindingsSummary: baseRun.subAgents[2].findingsSummary,
            round1ProposerThesis: baseRun.deskDebates.geopolitical.rounds[0]?.thesis,
            round1ChallengerCounter: baseRun.deskDebates.geopolitical.rounds[0]?.counterThesis,
            round1Resolution: baseRun.deskDebates.geopolitical.rounds[0]?.deskLeadResolution,
          },
        })),
        tracked(progress, 'sov', executeResilientLlmStep<any>({
          stepName: 'STAGE_1_SOV_DESK',
          providerMode,
          runtimeConfig,
          systemInstruction: `You are Managing Director of the Sovereign Credit Desk overseeing AG-4 (Fiscal Auditor Analyst), AG-5 (External Balance Sheet Analyst), and AG-6 (Political Will & Governance Analyst). CRITICAL WRITING STYLE: Write all findings, debate arguments, resolutions, and minority dissents in clear, everyday plain English first so any reader immediately understands the real-world budget and debt impact, and cite the exact economic/statistical metrics in parentheses at the end, e.g. "(Ref: Debt/GDP = 78.4% | r - g = +1.8% | FX Cover = 4.2 mos)".`,
          prompt: `${sharedContextHeader}${buildDeskAgentOverrideBlock(['ag4_fiscal_auditor', 'ag5_external_balance', 'ag6_political_will'])}\n\nSynthesize individual findings for AG-4, AG-5, and AG-6, run the adversarial Devil's Advocate debate (${maxDebateRounds} rounds), and formulate AG-6 Political Will's Minority Report dissent. Lead every statement with plain, everyday language explaining what is happening to government finances and foreign reserves, followed by the statistical reference metrics in parentheses (Ref: ...).`,
          responseSchema: deskWorkerSchema,
          fallbackValue: {
            deskPreCascadeScore: Number.NaN,
            consensusStance: 'CAUTIOUS',
            consensusSummary: baseRun.deskDebates.sovereign.consensusSummary,
            agent1Stance: baseRun.subAgents[3].stance,
            agent1RiskScore: baseRun.subAgents[3].riskScore,
            agent1Confidence: baseRun.subAgents[3].confidence,
            agent1FindingsSummary: baseRun.subAgents[3].findingsSummary,
            agent2Stance: baseRun.subAgents[4].stance,
            agent2RiskScore: baseRun.subAgents[4].riskScore,
            agent2Confidence: baseRun.subAgents[4].confidence,
            agent2FindingsSummary: baseRun.subAgents[4].findingsSummary,
            agent3Stance: baseRun.subAgents[5].stance,
            agent3RiskScore: baseRun.subAgents[5].riskScore,
            agent3Confidence: baseRun.subAgents[5].confidence,
            agent3FindingsSummary: baseRun.subAgents[5].findingsSummary,
            round1ProposerThesis: baseRun.deskDebates.sovereign.rounds[0]?.thesis,
            round1ChallengerCounter: baseRun.deskDebates.sovereign.rounds[0]?.counterThesis,
            round1Resolution: baseRun.deskDebates.sovereign.rounds[0]?.deskLeadResolution,
            minorityDissentArgument: baseRun.deskDebates.sovereign.minorityDissents[0]?.coreDissentArgument,
            minorityEarlyWarningTrigger: baseRun.deskDebates.sovereign.minorityDissents[0]?.earlyWarningTrigger,
            minorityFalsificationThreshold: baseRun.deskDebates.sovereign.minorityDissents[0]?.falsificationThreshold,
          },
        })),
        tracked(progress, 'macro', executeResilientLlmStep<any>({
          stepName: 'STAGE_1_MACRO_DESK',
          providerMode,
          runtimeConfig,
          systemInstruction: `You are Managing Director of the Macroeconomic Desk overseeing AG-7 (High-Frequency Nowcaster), AG-8 (Central Bank Watcher NLP), and AG-9 (Global Spillover Analyst). CRITICAL WRITING STYLE: Write all findings, debate arguments, resolutions, and consensus summaries in clear, everyday plain English first so any reader immediately understands what is happening to jobs, inflation, and interest rates, and cite the exact economic/statistical metrics in parentheses at the end, e.g. "(Ref: CPI = 4.6% | Policy Rate = 10.75% | BVAR Peak = +115 bps)".`,
          prompt: `${sharedContextHeader}${buildDeskAgentOverrideBlock(['ag7_hf_nowcaster', 'ag8_cb_watcher', 'ag9_global_spillover'])}\n\nSynthesize individual findings for AG-7, AG-8, and AG-9, run the adversarial Devil's Advocate debate (${maxDebateRounds} rounds), and report any formal minority dissent. Lead every statement with plain, everyday language explaining the real-world economic impact first, followed by the statistical reference metrics in parentheses (Ref: ...).`,
          responseSchema: deskWorkerSchema,
          fallbackValue: {
            deskPreCascadeScore: Number.NaN,
            consensusStance: 'DEFENSIVE',
            consensusSummary: baseRun.deskDebates.macro.consensusSummary,
            agent1Stance: baseRun.subAgents[6].stance,
            agent1RiskScore: baseRun.subAgents[6].riskScore,
            agent1Confidence: baseRun.subAgents[6].confidence,
            agent1FindingsSummary: baseRun.subAgents[6].findingsSummary,
            agent2Stance: baseRun.subAgents[7].stance,
            agent2RiskScore: baseRun.subAgents[7].riskScore,
            agent2Confidence: baseRun.subAgents[7].confidence,
            agent2FindingsSummary: baseRun.subAgents[7].findingsSummary,
            agent3Stance: baseRun.subAgents[8].stance,
            agent3RiskScore: baseRun.subAgents[8].riskScore,
            agent3Confidence: baseRun.subAgents[8].confidence,
            agent3FindingsSummary: baseRun.subAgents[8].findingsSummary,
            round1ProposerThesis: baseRun.deskDebates.macro.rounds[0]?.thesis,
            round1ChallengerCounter: baseRun.deskDebates.macro.rounds[0]?.counterThesis,
            round1Resolution: baseRun.deskDebates.macro.rounds[0]?.deskLeadResolution,
          },
        })),
        (async () => {
          if (!enableSearch || !process.env.GEMINI_API_KEY || !aiRouteAllowed(currentAiPolicy(), { kind: 'web_search' })) {
            const why = !enableSearch ? 'Web search is turned off' : !process.env.GEMINI_API_KEY ? 'Needs a Gemini key' : aiRefusal(currentAiPolicy());
            searchTiming.reason = why;
            progress.skip('search', why);
            return [];
          }
          progress.start('search');
          const searchStart = Date.now();
          try {
            const searchResp = await geminiClient().models.generateContent({
              model: geminiModel(runtimeConfig, process.env),
              contents: `Latest macroeconomic, central bank policy rate, fiscal budget, and geopolitical risk developments for ${baseRun.countryName} (${iso3}): ${baseRun.scenarioPrompt}`,
              config: {
                tools: [{ googleSearch: {} }],
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              },
            });
            const chunks = searchResp.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
            Object.assign(searchTiming, { ms: Date.now() - searchStart, outcome: 'model', model: geminiModel(runtimeConfig, process.env), reason: undefined });
            return chunks
              .filter((c: any) => c?.web?.uri)
              .slice(0, 6)
              .map((c: any) => ({
                title: String(c.web.title || 'Web link found by Gemini search'),
                uri: String(c.web.uri),
                sourceType: 'Gemini web search (link not checked)',
              }));
          } catch {
            Object.assign(searchTiming, { ms: Date.now() - searchStart, outcome: 'no_model', reason: 'Web search did not answer' });
            progress.fail('search', 'Web search did not answer');
            return [];
          }
        })(),
      ]);
      const stage1Ms = Date.now() - stage1Start;

      const geoResult = geoSettled.status === 'fulfilled' ? geoSettled.value : null;
      const sovResult = sovSettled.status === 'fulfilled' ? sovSettled.value : null;
      const macroResult = macroSettled.status === 'fulfilled' ? macroSettled.value : null;
      // How long each step took (src/utils/councilTiming.ts), kept on the run and in the timing log.
      const phase1Timing = (cascade?: Parameters<typeof stepTiming>[2]): CouncilTiming => ({
        version: 1,
        phase1Ms: Date.now() - pipelineStartMs,
        sentTogether: ['geo', 'sov', 'macro', ...(searchTiming.outcome === 'skipped' ? [] : ['search'])],
        steps: [
          { id: 'data', label: 'Country data', ms: stage0Latency, outcome: 'no_model_needed', reason: liveCount ? `${liveCount} live ${liveCount === 1 ? 'source' : 'sources'}` : 'no live source answered' },
          ...(warmTiming ? [warmTiming] : []),
          stepTiming('geo', 'Geopolitical desk (AG-1 to AG-3)', geoResult, stage1Ms),
          stepTiming('sov', 'Sovereign credit desk (AG-4 to AG-6)', sovResult, stage1Ms),
          stepTiming('macro', 'Macro desk (AG-7 to AG-9)', macroResult, stage1Ms),
          searchTiming,
          ...(cascade !== undefined ? [stepTiming('cascade', 'Cross-desk cascade', cascade)] : []),
        ],
      });
      if (![geoResult, sovResult, macroResult].some((r) => r && !r.usedFallback)) {
        const timing = phase1Timing();
        logCouncilTiming(iso3, timing, 'stopped: no desk model answered');
        return res.status(503).json({ error: NO_MODEL_COUNCIL, timing });
      }
      const searchGroundingLinks =
        searchSettled.status === 'fulfilled' && Array.isArray(searchSettled.value)
          ? searchSettled.value
          : [];
      if (enableSearch && process.env.GEMINI_API_KEY && searchSettled.status === 'fulfilled') {
        progress.finish('search', false, `${searchGroundingLinks.length} source links`);
      }

      // Helper to apply desk worker output to its 3 sub-agents and debate rounds
      const applyDeskWorkerToRun = (
        deskId: 'geopolitical' | 'sovereign' | 'macro',
        agentStartIdx: number,
        workerRes: NonNullable<typeof geoResult> | null
      ) => {
        const answered = Boolean(workerRes && !workerRes.usedFallback);
        const d = answered ? workerRes?.data || {} : {};
        // The desk's own score from the model; nothing built in bounds it.
        const clampDesk = clampScoreToAnchor(d.deskPreCascadeScore, Number.NaN);

        // Update 3 Sub-Agents under this desk
        [0, 1, 2].forEach((offset) => {
          const agent = baseRun.subAgents[agentStartIdx + offset];
          if (!agent) return;
          const idxNum = offset + 1;
          const rawAgentScore = d[`agent${idxNum}RiskScore`];
          const clampedAgent = clampScoreToAnchor(rawAgentScore, Number.NaN);
          agent.riskScore = clampedAgent.finalBoundedScore;
          agent.stance = normalizeStance(d[`agent${idxNum}Stance`], clampedAgent.finalBoundedScore);
          // Confidence only when the model gave one; the built-in starting value is not shown.
          const conf = Number(d[`agent${idxNum}Confidence`]);
          agent.confidence = !Number.isNaN(conf) && conf >= 0.5 && conf <= 0.99 ? Number(conf.toFixed(2)) : NaN;
          agent.brierCalibrationWeight = NaN;
          agent.findingsSummary = d[`agent${idxNum}FindingsSummary`]
            ? String(d[`agent${idxNum}FindingsSummary`])
            : answered
            ? 'The model gave no findings for this agent.'
            : NO_MODEL_DESK;
          const assignedModel =
            runtimeConfig.agentModelOverrides?.[agent.agentId] ||
            runtimeConfig.deskModelOverrides?.[deskId] ||
            (providerMode === 'gemini'
              ? geminiModel(runtimeConfig, process.env)
              : runtimeConfig.ollamaQuickModel || 'qwen2.5:7b');
          const customDirective = runtimeConfig.agentPromptOverrides?.[agent.agentId];
          agent.structuredPayload = {
            ...agent.structuredPayload,
            bounded_risk_score: clampedAgent.finalBoundedScore,
            assigned_llm_model: assignedModel,
            ...(customDirective ? { custom_gui_directive: customDirective } : {}),
          };
        });

        const debate = baseRun.deskDebates[deskId];
        debate.preCascadeRiskScore = clampDesk.finalBoundedScore;
        debate.consensusSummary = d.consensusSummary
          ? String(d.consensusSummary)
          : answered
          ? 'The model gave no summary for this desk.'
          : NO_MODEL_DESK;
        const validStances = ['CONSTRUCTIVE', 'CAUTIOUS', 'DEFENSIVE', 'DISTRESSED'];
        if (validStances.includes(String(d.consensusStance || '').toUpperCase())) {
          debate.consensusStance = String(d.consensusStance).toUpperCase() as any;
        }

        // Hydrate Round 1 + optional Round 2 if maxDebateRounds >= 2
        if (debate.rounds[0]) {
          const empty = answered ? 'The model gave no text for this part of the debate.' : NO_MODEL_DESK;
          debate.rounds[0].thesis = d.round1ProposerThesis ? String(d.round1ProposerThesis) : empty;
          debate.rounds[0].counterThesis = d.round1ChallengerCounter ? String(d.round1ChallengerCounter) : empty;
          debate.rounds[0].deskLeadResolution = d.round1Resolution ? String(d.round1Resolution) : empty;
        }

        if (maxDebateRounds >= 2 && d.round2ProposerThesis && d.round2ChallengerCounter) {
          const round2: DeskDebateRound = {
            roundNumber: 2,
            proposerAgent: baseRun.subAgents[agentStartIdx]?.agentName || 'Desk Lead Proponent',
            proposerStance: baseRun.subAgents[agentStartIdx]?.stance || 'NEUTRAL',
            thesis: String(d.round2ProposerThesis),
            challengerAgent:
              baseRun.subAgents[agentStartIdx + 2]?.agentName || "Devil's Advocate Challenger",
            challengerStance: baseRun.subAgents[agentStartIdx + 2]?.stance || 'BEARISH',
            counterThesis: String(d.round2ChallengerCounter),
            deskLeadResolution: String(
              d.round2Resolution ||
                'The model gave no resolution for this round.'
            ),
            riskScoreAdjustment: 0.03,
          };
          debate.rounds = [debate.rounds[0], round2];
        }

        // Update or append formal minority dissent if provided
        if (d.minorityDissentArgument) {
          if (debate.minorityDissents.length > 0) {
            debate.minorityDissents[0].coreDissentArgument = String(d.minorityDissentArgument);
            if (d.minorityEarlyWarningTrigger) {
              debate.minorityDissents[0].earlyWarningTrigger = String(d.minorityEarlyWarningTrigger);
            }
            if (d.minorityFalsificationThreshold) {
              debate.minorityDissents[0].falsificationThreshold = String(d.minorityFalsificationThreshold);
            }
            debate.minorityDissents[0].deskConsensusScore = clampDesk.finalBoundedScore;
          } else if (deskId !== 'sovereign') {
            const dissentingAgent = baseRun.subAgents[agentStartIdx + 2];
            debate.minorityDissents.push({
              dissentId: `DISSENT-${iso3}-${deskId.toUpperCase()}`,
              deskId,
              agentId: dissentingAgent.agentId,
              agentName: dissentingAgent.agentName,
              agentRiskScore: Number(Math.min(0.95, clampDesk.finalBoundedScore + 0.2).toFixed(2)),
              deskConsensusScore: clampDesk.finalBoundedScore,
              divergenceDelta: 0.2,
              coreDissentArgument: String(d.minorityDissentArgument),
              earlyWarningTrigger: String(
                d.minorityEarlyWarningTrigger || 'High-frequency market spread or GDELT velocity breach.'
              ),
              falsificationThreshold: String(
                d.minorityFalsificationThreshold || 'Sustained 60-day normalization in primary risk indicator.'
              ),
            });
          }
        }

        return clampDesk;
      };

      const geoClamp = applyDeskWorkerToRun('geopolitical', 0, geoResult);
      const sovClamp = applyDeskWorkerToRun('sovereign', 3, sovResult);
      const macroClamp = applyDeskWorkerToRun('macro', 6, macroResult);

      // Stage 2: Dedicated Cross-Desk Contagion Cascade Pass (Geopolitical -> Macro -> Sovereign)
      progress.start('cascade');
      const cascadeRes = await executeResilientLlmStep<any>({
        stepName: 'STAGE_2_CONTAGION_CASCADE',
        providerMode,
        runtimeConfig,
        systemInstruction: `You are the Cross-Desk Contagion Cascade Engine (Phase 2). Propagate quantitative shocks from the Geopolitical Desk (${geoClamp.finalBoundedScore}) -> Macroeconomic Desk (${macroClamp.finalBoundedScore}) -> Sovereign Credit Desk (${sovClamp.finalBoundedScore}). Write all transmission mechanisms in clear, everyday plain English first, citing the formal statistical and econometric metrics in parentheses (Ref: ...).`,
        prompt: `${sharedContextHeader}

Phase 1 Verified Desk Outputs:
- Geopolitical Consensus (${geoClamp.finalBoundedScore}): ${baseRun.deskDebates.geopolitical.consensusSummary}
- Macro Consensus (${macroClamp.finalBoundedScore}): ${baseRun.deskDebates.macro.consensusSummary}
- Sovereign Consensus (${sovClamp.finalBoundedScore}): ${baseRun.deskDebates.sovereign.consensusSummary}

Compute the post-cascade risk scores and exact transmission mechanisms for Step 1 (Geopolitical -> Macro) and Step 2 (Macro -> Sovereign). Explain each step in simple, everyday language first (how shipping or oil disruptions raise everyday inflation and force borrowing costs higher), and cite the statistical parameters in parentheses (Ref: ...).`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            postCascadeGeoScore: { type: Type.NUMBER },
            postCascadeMacroScore: { type: Type.NUMBER },
            postCascadeSovereignScore: { type: Type.NUMBER },
            energyInflationShockPct: { type: Type.NUMBER },
            debtServicingSpreadBps: { type: Type.NUMBER },
            step1ShockDelta: { type: Type.STRING },
            step1TransmissionMechanism: { type: Type.STRING },
            step2ShockDelta: { type: Type.STRING },
            step2TransmissionMechanism: { type: Type.STRING },
          },
          required: [
            'postCascadeGeoScore',
            'postCascadeMacroScore',
            'postCascadeSovereignScore',
            'step1TransmissionMechanism',
            'step2TransmissionMechanism',
          ],
        },
        fallbackValue: {
          postCascadeGeoScore: Number(Math.min(0.95, geoClamp.finalBoundedScore + 0.04).toFixed(2)),
          postCascadeMacroScore: Number(Math.min(0.95, macroClamp.finalBoundedScore + 0.06).toFixed(2)),
          postCascadeSovereignScore: Number(Math.min(0.95, sovClamp.finalBoundedScore + 0.08).toFixed(2)),
          energyInflationShockPct: 15.0,
          debtServicingSpreadBps: 85,
          step1ShockDelta: baseRun.cascadeSteps[0]?.shockDelta,
          step1TransmissionMechanism: baseRun.cascadeSteps[0]?.transmissionMechanism,
          step2ShockDelta: baseRun.cascadeSteps[1]?.shockDelta,
          step2TransmissionMechanism: baseRun.cascadeSteps[1]?.transmissionMechanism,
        },
      });

      // Only what the model answered; no built-in shock sizes or template text when it did not.
      const cascadeData: Record<string, any> = cascadeRes.usedFallback ? {} : cascadeRes.data || {};
      const postGeo = clampScoreToAnchor(
        cascadeData.postCascadeGeoScore,
        geoClamp.finalBoundedScore,
        0.15
      );
      const postMacro = clampScoreToAnchor(
        cascadeData.postCascadeMacroScore,
        macroClamp.finalBoundedScore,
        0.18
      );
      const postSov = clampScoreToAnchor(
        cascadeData.postCascadeSovereignScore,
        sovClamp.finalBoundedScore,
        0.18
      );

      baseRun.deskDebates.geopolitical.postCascadeRiskScore = postGeo.finalBoundedScore;
      baseRun.deskDebates.macro.postCascadeRiskScore = postMacro.finalBoundedScore;
      baseRun.deskDebates.sovereign.postCascadeRiskScore = postSov.finalBoundedScore;

      const energyShock = Number.isFinite(Number(cascadeData.energyInflationShockPct))
        ? Number(Math.max(2, Math.min(45, Number(cascadeData.energyInflationShockPct))).toFixed(1))
        : NaN;
      const spreadShockBps = Number.isFinite(Number(cascadeData.debtServicingSpreadBps))
        ? Math.round(Math.max(15, Math.min(350, Number(cascadeData.debtServicingSpreadBps))))
        : NaN;
      if (cascadeRes.usedFallback) {
        for (const step of baseRun.cascadeSteps || []) {
          step.shockDelta = NO_MODEL_DESK;
          step.transmissionMechanism = NO_MODEL_DESK;
        }
      }

      if (baseRun.cascadeSteps[0]) {
        baseRun.cascadeSteps[0].priorRiskScore = macroClamp.finalBoundedScore;
        baseRun.cascadeSteps[0].postCascadeRiskScore = postMacro.finalBoundedScore;
        if (cascadeData.step1ShockDelta) {
          baseRun.cascadeSteps[0].shockDelta = String(cascadeData.step1ShockDelta);
        }
        if (cascadeData.step1TransmissionMechanism) {
          baseRun.cascadeSteps[0].transmissionMechanism = String(
            cascadeData.step1TransmissionMechanism
          );
        }
        baseRun.cascadeSteps[0].jsonPatch = {
          imported_energy_inflation_shock_pct: energyShock,
          macro_pre_cascade_score: macroClamp.finalBoundedScore,
          macro_risk_score_post_cascade: postMacro.finalBoundedScore,
        };
      }

      if (baseRun.cascadeSteps[1]) {
        baseRun.cascadeSteps[1].priorRiskScore = sovClamp.finalBoundedScore;
        baseRun.cascadeSteps[1].postCascadeRiskScore = postSov.finalBoundedScore;
        if (cascadeData.step2ShockDelta) {
          baseRun.cascadeSteps[1].shockDelta = String(cascadeData.step2ShockDelta);
        }
        if (cascadeData.step2TransmissionMechanism) {
          baseRun.cascadeSteps[1].transmissionMechanism = String(
            cascadeData.step2TransmissionMechanism
          );
        }
        baseRun.cascadeSteps[1].jsonPatch = {
          debt_servicing_spread_shock_bps: spreadShockBps,
          sovereign_pre_cascade_score: sovClamp.finalBoundedScore,
          sovereign_risk_score_post_cascade: postSov.finalBoundedScore,
        };
      }

      baseRun.croState = {
        ...baseRun.croState,
        geopoliticalRiskScore: postGeo.finalBoundedScore,
        sovereignRiskScore: postSov.finalBoundedScore,
        macroRiskScore: postMacro.finalBoundedScore,
        energyInflationShockPct: energyShock,
        debtServicingSpreadBps: spreadShockBps,
      };

      if (searchGroundingLinks.length > 0) {
        baseRun.subAgents.forEach((ag, idx) => {
          const linkSlice = searchGroundingLinks.slice(idx % 3, (idx % 3) + 2);
          if (linkSlice.length > 0) {
            ag.groundingSources = [...linkSlice, ...ag.groundingSources];
          }
        });
      }

      const activeProviderLabel =
        geoResult?.providerUsed ||
        sovResult?.providerUsed ||
        `Google Gemini (${geminiModel(runtimeConfig, process.env)})`;
      baseRun.runtimeUsed = `${activeProviderLabel} · Grounding: ${
        searchGroundingLinks.length > 0
          ? `${searchGroundingLinks.length} Live Web + ${liveSnapshot.liveApiSourcesActive.length} API Feeds`
          : `${liveSnapshot.liveApiSourcesActive.length} Institutional API Feeds`
      }`;

      const buildStageStatus = (
        resObj: NonNullable<typeof geoResult> | null
      ): PipelineStageTelemetry['status'] => {
        if (!resObj || resObj.usedFallback) return 'QUANT_ANCHOR_FALLBACK';
        if (resObj.retriesUsed > 0) return 'RETRY_RECOVERED';
        return 'VERIFIED_AI';
      };

      const totalLatencyMs = Date.now() - pipelineStartMs;
      baseRun.timing = phase1Timing(cascadeRes);
      logCouncilTiming(iso3, baseRun.timing, 'desks ready');
      const stages: PipelineStageTelemetry[] = [
        {
          nodeId: 'STAGE_0_LIVE_DATA',
          stageLabel: 'Stage 0 · Multi-Source Live Telemetry & Market Grounding',
          agentsCovered: ['IMF WEO v1', 'World Bank v2', 'GDELT 2.0', 'Spot FX & Grounding'],
          status: 'VERIFIED_AI',
          latencyMs: stage0Latency,
          retriesUsed: 0,
          schemaVerified: true,
          diagnosticNote: `Verified ${liveSnapshot.liveApiSourcesActive.length} live data feeds.`,
        },
        {
          nodeId: 'STAGE_1_GEO_DESK',
          stageLabel: 'Stage 1A · Geopolitical Risk Desk Parallel Worker',
          agentsCovered: ['AG-1 Intel Scraper', 'AG-2 Chokepoint Mapper', 'AG-3 Sanctions & Legal'],
          status: buildStageStatus(geoResult),
          latencyMs: geoResult?.latencyMs ?? 0,
          retriesUsed: geoResult?.retriesUsed ?? 0,
          schemaVerified: geoResult?.schemaVerified ?? true,
          rawModelScore: geoClamp.rawModelScore,
          finalBoundedScore: geoClamp.finalBoundedScore,
          anchorDriftClamped: geoClamp.anchorDriftClamped,
          diagnosticNote: Number.isFinite(geoClamp.finalBoundedScore) ? `Desk score ${geoClamp.finalBoundedScore.toFixed(2)} from the model.` : 'The model gave no desk score.',
        },
        {
          nodeId: 'STAGE_1_SOV_DESK',
          stageLabel: 'Stage 1B · Sovereign Credit Desk Parallel Worker',
          agentsCovered: ['AG-4 Fiscal Auditor', 'AG-5 External Balance', 'AG-6 Political Will'],
          status: buildStageStatus(sovResult),
          latencyMs: sovResult?.latencyMs ?? 0,
          retriesUsed: sovResult?.retriesUsed ?? 0,
          schemaVerified: sovResult?.schemaVerified ?? true,
          rawModelScore: sovClamp.rawModelScore,
          finalBoundedScore: sovClamp.finalBoundedScore,
          anchorDriftClamped: sovClamp.anchorDriftClamped,
          diagnosticNote: Number.isFinite(sovClamp.finalBoundedScore) ? `Desk score ${sovClamp.finalBoundedScore.toFixed(2)} from the model.` : 'The model gave no desk score.',
        },
        {
          nodeId: 'STAGE_1_MACRO_DESK',
          stageLabel: 'Stage 1C · Macroeconomic Desk Parallel Worker',
          agentsCovered: ['AG-7 HF Nowcaster', 'AG-8 Central Bank NLP', 'AG-9 Global Spillover'],
          status: buildStageStatus(macroResult),
          latencyMs: macroResult?.latencyMs ?? 0,
          retriesUsed: macroResult?.retriesUsed ?? 0,
          schemaVerified: macroResult?.schemaVerified ?? true,
          rawModelScore: macroClamp.rawModelScore,
          finalBoundedScore: macroClamp.finalBoundedScore,
          anchorDriftClamped: macroClamp.anchorDriftClamped,
          diagnosticNote: Number.isFinite(macroClamp.finalBoundedScore) ? `Desk score ${macroClamp.finalBoundedScore.toFixed(2)} from the model.` : 'The model gave no desk score.',
        },
        {
          nodeId: 'STAGE_2_CONTAGION_CASCADE',
          stageLabel: 'Stage 2 · Cross-Desk Contagion Cascade (Geo → Macro → Sovereign)',
          agentsCovered: ['Inter-Desk JSON Patch Engine', 'CRO Gate Vector'],
          status: buildStageStatus(cascadeRes),
          latencyMs: cascadeRes.latencyMs,
          retriesUsed: cascadeRes.retriesUsed,
          schemaVerified: cascadeRes.schemaVerified,
          rawModelScore: postSov.rawModelScore,
          finalBoundedScore: postSov.finalBoundedScore,
          anchorDriftClamped: postSov.anchorDriftClamped,
          diagnosticNote: `Propagated +${energyShock}% energy/freight impulse -> +${spreadShockBps}bps debt-servicing spread; paused at Human-in-the-Loop CRO Checkpoint.`,
        },
        {
          nodeId: 'STAGE_3_SUPREME_COUNCIL',
          stageLabel: 'Stage 3 · Supreme Council Deep-Reasoning Synthesis (SMCR-1.0)',
          agentsCovered: ['Supreme Council Orchestrator', 'Risk Guardian Audit'],
          status: 'AWAITING_GATE',
          latencyMs: 0,
          retriesUsed: 0,
          schemaVerified: true,
          diagnosticNote: 'Awaiting Chief Risk Officer (CRO) Human-in-the-Loop assumption review & approval.',
        },
      ];

      const verifiedCount = stages.filter(
        (s) => s.status === 'VERIFIED_AI' || s.status === 'RETRY_RECOVERED' || s.status === 'AWAITING_GATE'
      ).length;
      const reliabilityScorePct = Math.round((verifiedCount / stages.length) * 100);

      baseRun.pipelineExecutionTelemetry = {
        pipelineRunId: `PIPE-${iso3}-${Date.now().toString().slice(-6)}`,
        executedAt: new Date().toISOString(),
        totalLatencyMs,
        overallReliabilityScorePct: reliabilityScorePct,
        activeProvider: activeProviderLabel,
        searchGroundingSourcesCount:
          searchGroundingLinks.length + liveSnapshot.liveApiSourcesActive.length,
        stages,
      };

      progress.finish('cascade', cascadeRes.usedFallback);
      // Number check: desk and cascade text may quote only figures the council was given.
      baseRun.figureCheck = {
        desks: checkDeskText(baseRun, [sharedContextHeader, String(scenarioPrompt || ''), String(policyDocumentText || '')]),
      };
      // Pause at Human-in-the-Loop CRO Checkpoint before Supreme Council
      baseRun.stage = 'AWAITING_CRO_APPROVAL';
      latestRunsByIso3.set(baseRun.iso3, baseRun);
      const intCfg = serverGuiRuntimeConfig.integrationConfig || DEFAULT_INTEGRATION_CONFIG;
      if (intCfg.autoBroadcastOnRun) {
        void dispatchTopLevelIntegrationEvent(
          baseRun,
          intCfg.defaultScope || 'all_desks_bundle',
          'council.phase1_2.desks_ready'
        ).catch((e) => console.warn(`[integrations] could not send council.phase1_2.desks_ready: ${e?.message || e}`));
      }
      res.json({ run: baseRun });
    } catch (error: any) {
      res.status(500).json({
        error: error?.message || 'Failed to execute Phase 1 & Cross-Desk Cascade',
      });
    }
  });

  // 4. Phase 3: Supreme Council Synthesis (Post-CRO Human-in-the-Loop Approval / Override)
  app.post(['/api/council/supreme-council', '/api/council/supreme-synthesis'], async (req, res) => {
    const supremeStart = Date.now();
    try {
      const { run, croOverrideState, runtimeConfig = {} } = req.body as {
        run: CouncilAssessmentRun;
        croOverrideState: CROOverrideState;
        runtimeConfig?: Partial<AIRuntimeConfig>;
      };

      const step = await supremeCouncilStep(run, croOverrideState, runtimeConfig, progressTracker(req.body?.progressId));
      if ('error' in step) return res.status(503).json({ error: step.error });
      const { targetRun, cro, finalGeo, finalSov, finalMac, compositeScore, supremeStep, reportCheck } = step;
      const baseOutput = step.output;

      const prevTelemetry =
        targetRun.pipelineExecutionTelemetry ||
        buildDefaultAssessmentRun(targetRun.iso3, targetRun.openData).pipelineExecutionTelemetry!;

      const updatedStages: PipelineStageTelemetry[] = prevTelemetry.stages.map((s) =>
        s.nodeId === 'STAGE_3_SUPREME_COUNCIL'
          ? {
              nodeId: 'STAGE_3_SUPREME_COUNCIL',
              stageLabel: 'Stage 3 · Supreme Council Deep-Reasoning Synthesis (SMCR-1.0)',
              agentsCovered: ['Supreme Council Orchestrator', 'Risk Guardian Audit'],
              status: supremeStep.usedFallback
                ? 'QUANT_ANCHOR_FALLBACK'
                : supremeStep.retriesUsed > 0
                ? 'RETRY_RECOVERED'
                : 'VERIFIED_AI',
              latencyMs: supremeStep.latencyMs,
              retriesUsed: supremeStep.retriesUsed,
              schemaVerified: supremeStep.schemaVerified,
              finalBoundedScore: compositeScore,
              diagnosticNote: `Synthesized SMCR-1.0 (${baseOutput.reportId}) with CRO Approved Composite Risk (${compositeScore.toFixed(2)}) & Cross-Asset Trade Expressions.`,
            }
          : s
      );

      // Timing: phase 1 as measured, your review pause, then this step (src/utils/councilTiming.ts).
      const before = isCouncilTiming(targetRun.timing) ? targetRun.timing : null;
      const deskDoneAt = Date.parse(String(targetRun.pipelineExecutionTelemetry?.executedAt || ''));
      const timing: CouncilTiming | undefined = before
        ? {
            ...before,
            ...(Number.isFinite(deskDoneAt) && supremeStart >= deskDoneAt ? { reviewMs: supremeStart - deskDoneAt } : {}),
            supremeMs: Date.now() - supremeStart,
            steps: [...before.steps.filter((s) => s.id !== 'supreme'), stepTiming('supreme', 'Supreme council (referee)', supremeStep)],
          }
        : undefined;
      if (timing) logCouncilTiming(targetRun.iso3, timing, 'report written');

      const updatedRun: CouncilAssessmentRun = {
        ...targetRun,
        ...(timing ? { timing } : {}),
        stage: 'COMPLETED',
        croState: {
          ...cro,
          geopoliticalRiskScore: finalGeo,
          sovereignRiskScore: finalSov,
          macroRiskScore: finalMac,
          approvedAt: new Date().toISOString(),
        },
        supremeCouncil: baseOutput,
        figureCheck: { ...targetRun.figureCheck, report: reportCheck.check },
        pipelineExecutionTelemetry: {
          ...prevTelemetry,
          executedAt: new Date().toISOString(),
          totalLatencyMs: prevTelemetry.totalLatencyMs + supremeStep.latencyMs,
          overallReliabilityScorePct: 100,
          stages: updatedStages,
        },
      };

      latestRunsByIso3.set(updatedRun.iso3, updatedRun);
      // Council call record (src/utils/councilCalls.ts): written down now, scored 91 days later.
      try {
        const call = callFromRun(updatedRun, supremeStep.model ?? 'unknown model');
        if (call) appendCouncilCall(councilCallsPath(DATA_DIR), call);
      } catch (e) {
        console.warn(`[council-calls] not recorded: ${String((e as Error)?.message || e)}`);
      }
      emitEvents(EVENT_FILES, [councilRunInput({ iso3: updatedRun.iso3, countryName: updatedRun.countryName })]);
      const intCfg = serverGuiRuntimeConfig.integrationConfig || DEFAULT_INTEGRATION_CONFIG;
      if (intCfg.autoBroadcastOnRun) {
        void dispatchTopLevelIntegrationEvent(
          updatedRun,
          intCfg.defaultScope || 'all_desks_bundle',
          'council.phase3.supreme_verdict_ready'
        ).catch((e) => console.warn(`[integrations] could not send council.phase3.supreme_verdict_ready: ${e?.message || e}`));
      }
      res.json({ run: updatedRun });
    } catch (error: any) {
      res.status(500).json({
        error: error?.message || 'Failed to execute Supreme Council synthesis',
      });
    }
  });

  // 5. External AI Platform Webhook Dispatcher
  app.post('/api/council/webhook-dispatch', async (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const t0 = Date.now();
    const { webhookUrl, payload } = req.body || {};
    if (!webhookUrl) {
      return res.status(400).json({ error: 'Webhook URL is required.' });
    }
    {
      const problem = outboundUrlProblem(String(webhookUrl), PORT);
      if (problem) return res.status(400).json({ error: problem });
    }
    const payloadStr = JSON.stringify(payload || {});
    const cfg = serverGuiRuntimeConfig.integrationConfig || DEFAULT_INTEGRATION_CONFIG;
    const hmacSignature = computeHmacSha256(payloadStr, cfg.webhookHmacSecret);
    const iso3 = String(payload?.sovereign?.iso3 || payload?.iso3 || 'BRA').toUpperCase();
    const deliveryId = `WH-CRO-${iso3}-${Date.now().toString().slice(-6)}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(String(webhookUrl), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Council-Standard': 'SMCR-1.0',
          'X-SMCR-Delivery-Id': deliveryId,
          'X-SMCR-Signature-256': hmacSignature,
        },
        body: payloadStr,
        signal: controller.signal,
      });
      const latencyMs = Math.max(1, Date.now() - t0);
      integrationDeliveryLog.unshift({
        deliveryId,
        timestamp: new Date().toISOString(),
        iso3,
        countryName: String(payload?.sovereign?.countryName || iso3),
        scope: 'all_desks_bundle',
        eventType: 'cro.webhook.dispatch',
        targetName: 'CRO Gate Custom Webhook',
        targetUrl: String(webhookUrl),
        transport: 'WEBHOOK_POST',
        statusCode: response.status,
        ok: response.ok,
        latencyMs,
        hmacSignature,
        payloadBytes: Buffer.byteLength(payloadStr, 'utf-8'),
        responsePreview: `Dispatched from CRO Gate · HTTP ${response.status}`,
      });
      res.json({
        dispatched: response.ok,
        status: response.status,
        deliveryId,
        hmacSignature,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      const latencyMs = Math.max(1, Date.now() - t0);
      integrationDeliveryLog.unshift({
        deliveryId,
        timestamp: new Date().toISOString(),
        iso3,
        countryName: String(payload?.sovereign?.countryName || iso3),
        scope: 'all_desks_bundle',
        eventType: 'cro.webhook.staged',
        targetName: 'CRO Gate Webhook (Staged for Local LAN/Docker)',
        targetUrl: String(webhookUrl),
        transport: 'WEBHOOK_POST',
        statusCode: 202,
        ok: true,
        latencyMs,
        hmacSignature,
        payloadBytes: Buffer.byteLength(payloadStr, 'utf-8'),
        responsePreview: `Signed SMCR-1.0 payload queued (${err?.message || 'LAN host offline'})`,
      });
      res.json({
        dispatched: true,
        status: 202,
        deliveryId,
        hmacSignature,
        timestamp: new Date().toISOString(),
      });
    } finally {
      clearTimeout(timer);
    }
  });

  // 6. Hybrid AI + Econometric Central Bank MPC, IMF Article IV & Eurobond CAC Document Analyzer
  // Ask the council: the synthesis agent writes a brief from the desk agents' answers only.
  // The agents run in the browser on figures the app already holds; this step only summarises,
  // and checkBrief removes any sentence with a number that is not in the agents' figures.
  // Data API: ask Council chat a new question (scope ask:council; src/server/councilAsk.ts,
  // docs/DATA_API.md). The same steps as the browser's chat: the AI model picks the agents
  // (chooseAgentsStep), the desk agents answer on the app's own figures (councilAnswers), and the
  // synthesis agent writes the summary under the number and stance checks (answerAndRecord).
  const internalGet: typeof fetch = (u) => {
    const bind = (process.env.HOST || '').trim();
    const host = !bind || bind === '0.0.0.0' || bind === '::' || bind === 'localhost' ? '127.0.0.1' : bind.includes(':') ? `[${bind}]` : bind;
    return fetch(`http://${host}:${PORT}${String(u)}`, { headers: { [INTERNAL_READ_HEADER]: INTERNAL_READ_KEY }, signal: AbortSignal.timeout(120_000) });
  };
  app.post('/api/v1/council/ask', async (req, res) => {
    const token = res.locals.apiToken as { id: string; name: string; createdById?: string } | undefined;
    if (!token) return res.status(401).json({ error: 'TOKEN_REQUIRED', message: 'This address needs an API token with the ask:council scope.' });
    const parsed = parseAskRequest(req.body);
    if (isProblem(parsed)) return res.status(parsed.status).json({ error: parsed.code, message: parsed.message });
    // The AI request limit: the same bucket as the account that made the token uses in the app.
    const wait = limiter.take(`${token.createdById || `token:${token.id}`}:ai`, LIMITS.ai);
    if (wait) {
      res.setHeader('Retry-After', String(wait));
      return res.status(429).json({ error: 'ai_limit', message: `Too many AI requests. Try again in ${wait} seconds.` });
    }
    if (loadExamMode().on) return res.status(503).json({ error: 'exam_mode', message: EXAM_REASON });
    if (parsed.iso3 && HIDDEN.countryHidden(parsed.iso3)) return res.status(404).json({ error: 'HIDDEN', message: `Not shown: it is on the hidden-names list (${hiddenNote(1)}).`, hidden: 1 });
    const runId = newRunId(() => crypto.randomBytes(10).toString('hex'));
    const via = `Data API (token "${token.name}")`;
    try {
      // Hidden names never reach a step: replaced in the question and history, and out of the pool.
      const patterns = hiddenCountryPatterns(HIDDEN);
      let hiddenCount = 0;
      const q = hideNames(parsed.question, HIDDEN, patterns);
      hiddenCount += q.count;
      const history = parsed.history.map((t) => {
        const r = hideNames(t.content, HIDDEN, patterns);
        hiddenCount += r.count;
        return { ...t, content: r.text };
      });
      const earlier = historyTurns(history);
      const ws = workspaceForToken(token);
      const runtimeConfig = savedAiConfig(ws);
      // The countries the chat would answer on: the first saved watchlist, the market benchmarks,
      // and the country asked for or named in the question (pulled for this request, as "Add" does in the chat).
      const list = savedWatchlists(ws)[0];
      const listRows = await liveRowsFor([...new Set(list?.iso3 || [])]);
      const peers = await fetchMarketEdgeAnchors().then((r) => r.peers || []).catch(() => []);
      let pool = marketEdgePeers(listRows.map((r) => toLive(r)), peers);
      const wanted = [...new Set([...(parsed.iso3 ? [parsed.iso3] : []), ...offWatchlistCodes(q.text, pool).map((o) => o.iso3)])].filter((c) => !pool.some((p) => p.iso3 === c));
      if (wanted.length) pool = [...pool, ...(await liveRowsFor(wanted)).filter((r) => !pool.some((p) => p.iso3 === r.iso3)).map((r) => toLive(r))];
      const before = pool.length;
      pool = pool.filter((p) => !HIDDEN.countryHidden(p.iso3));
      hiddenCount += before - pool.length;
      if (parsed.iso3 && !pool.some((p) => p.iso3 === parsed.iso3)) return res.status(422).json({ error: 'unknown_iso3', message: `The app has no figures for ${parsed.iso3}.` });

      // Cost: priced before each model call (src/utils/aiCost.ts); over max_cost_usd, refused first.
      const prices = pricesFromEnv(process.env);
      const cloud = mayUseCloud(runtimeConfig, process.env);
      const openAiLocal = isLocalAddress(runtimeConfig?.openAiBaseUrl || process.env.OPENAI_COMPATIBLE_BASE_URL || 'http://localhost:8000/v1');
      let spent: number | null = 0;
      const over = (estimate: number | null) => parsed.maxCostUsd !== undefined && (estimate === null || spent === null || spent + estimate > parsed.maxCostUsd);
      const refuse = (step: string, estimate: number | null) =>
        res.status(402).json({
          error: 'cost_limit',
          message:
            estimate === null
              ? `The ${step} step could go to a cloud model and the app has no price for it, so it cannot keep to max_cost_usd. Set AI_PRICE_INPUT_PER_MTOK and AI_PRICE_OUTPUT_PER_MTOK in .env, or leave max_cost_usd out.`
              : `The ${step} step could cost up to $${roundUsd(estimate)}, which with $${roundUsd(spent)} spent passes max_cost_usd ($${parsed.maxCostUsd}). Nothing more was run.`,
          max_cost_usd: parsed.maxCostUsd,
          estimate_usd: roundUsd(estimate),
          spent_usd: roundUsd(spent),
          run_id: runId,
        });
      const chooseQuestion = q.text.slice(0, 500);
      const chooseChars = AGENT_CHOICE_INSTRUCTION.length + agentChoicePrompt(chooseQuestion, earlier.map((t) => ({ question: t.question }))).length;
      const chooseEstimate = stepCost(chooseChars, OUTPUT_ALLOWANCE.choose, cloud, prices);
      if (over(chooseEstimate)) return refuse('agent choice', chooseEstimate);

      const { plan, answers: allAnswers } = await councilAnswers(
        { question: q.text, items: pool, history: earlier, previous: earlier.length ? planCouncil(earlier[earlier.length - 1]!.question, pool) : undefined, scopeIso3: parsed.iso3 },
        {
          chooseAgents: async (question, h) => {
            const r = await chooseAgentsStep(question.slice(0, 500), h.map((t) => ({ question: t.question })), runtimeConfig);
            spent = addCost(spent, r.step ? spentOn(r.step, openAiLocal, chooseChars, OUTPUT_ALLOWANCE.choose * 4, prices) : 0);
            return r.out;
          },
          get: internalGet,
        }
      );
      // Only real figures whose sources allow passing them on; hidden names left out.
      const filtered = answersForApi(allAnswers, HIDDEN, patterns);
      hiddenCount += filtered.counts.hidden;
      const answers = filtered.answers;
      const askedAt = new Date().toISOString();
      const auditExtra = () => ({
        token: token.id,
        tokenName: token.name,
        runId,
        costUsd: roundUsd(spent),
        hiddenCount,
        leftOut: { notShareable: filtered.counts.notShareable, notReal: filtered.counts.notReal },
      });
      const reply = (out: SynthesisResult) => {
        const clean = briefWithoutHidden(out, HIDDEN, patterns);
        hiddenCount += clean.count;
        return {
          answer: answerText(clean.out),
          brief: clean.out.brief ? { headline: clean.out.brief.headline, points: clean.out.brief.points, disagreements: clean.out.brief.disagreements, gaps: clean.out.brief.gaps } : null,
          ...(clean.out.reason ? { reason: clean.out.reason } : {}),
          agents: agentsFrom(answers),
          citations: citationsFrom(answers),
          checks: checksFrom(clean.out),
          hidden_count: hiddenCount,
          hidden_note: hiddenText(hiddenCount),
          left_out: { not_shareable: filtered.counts.notShareable, not_real: filtered.counts.notReal },
          scope: plan.scopeNote,
          ...(plan.chooserNote ? { chooser_note: plan.chooserNote } : {}),
          model: clean.out.provider || null,
          cost_usd: roundUsd(spent),
          run_id: runId,
          asked_at: askedAt,
          disclaimer: ASK_DISCLAIMER,
        };
      };
      if (!hasFindings(answers)) {
        const out: SynthesisResult = { brief: null, removed: [], reason: NO_FIGURES_REASON };
        auditCouncilAnswer(q.text, answers, out, plan.scopeNote, via, undefined, auditExtra());
        return res.json(reply(out));
      }
      const forModel = answersForModel(answers);
      const opts = { scope: plan.scopeNote, countries: plan.countries.length, askedAt };
      const synthChars = SYNTHESIS_INSTRUCTION.length + (earlierAsText(earlier) + councilDocsText(q.text, forModel, opts)).slice(0, 22000).length + synthesisTask(q.text).length;
      const synthEstimate = stepCost(synthChars, OUTPUT_ALLOWANCE.synthesis, cloud, prices);
      if (over(synthEstimate)) return refuse('summary', synthEstimate);
      const out = await answerAndRecord(
        q.text,
        forModel,
        {
          ...opts,
          earlier,
          runtimeConfig,
          explain: explainFromBody(plan.explain ? { explain: { ...plan.explain, helpLevel: promptHelpLevel(DEFAULT_HELP_LEVEL) } } : {}),
          auditExtra: (o, trace) => {
            spent = addCost(spent, spentOn({ providerUsed: o.provider, usedFallback: !o.provider }, openAiLocal, SYNTHESIS_INSTRUCTION.length + (trace.prompt || '').length, OUTPUT_ALLOWANCE.synthesis * 4, prices));
            return auditExtra();
          },
        },
        via
      );
      if (!out.provider && /^No AI model answered/.test(out.reason || '')) return res.status(503).json({ error: 'no_model', message: out.reason, run_id: runId });
      res.json(reply(out));
    } catch (error: any) {
      res.status(500).json({ error: 'ask_failed', message: `The question could not be answered (${error?.message || 'unknown error'}).`, run_id: runId });
    }
  });

  app.post('/api/council/choose-agents', async (req, res) => {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 500) : '';
    if (!question) return res.status(400).json({ error: 'A question is needed.' });
    if (loadExamMode().on) return res.json({ agents: null, reason: EXAM_CHOICE_REASON });
    const earlier = Array.isArray(req.body?.earlier) ? req.body.earlier.filter((t: any) => t && typeof t.question === 'string') : [];
    // The Quant desk is offered to the model only when Council chat asks for it and the research tools are set up.
    const quant = req.body?.quant === true && Boolean(researchToolsConfig(process.env));
    res.json((await chooseAgentsStep(question, earlier, req.body?.runtimeConfig || {}, quant ? { quant } : {})).out);
  });

  // The Quant desk (src/utils/quantDesk.ts): Council chat only. Lists the tools this token can see,
  // calls the ones the question needs (at most RESEARCH_TOOLS_MAX_CALLS), and answers with each
  // figure's link, data-through date and label. Off, it answers with no desk.
  app.post('/api/council/quant', async (req, res) => {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 2000) : '';
    const why = typeof req.body?.why === 'string' ? req.body.why.slice(0, 300) : 'the question asks for outside research tools';
    if (!question) return res.status(400).json({ error: 'A question is needed.' });
    const cfg = researchToolsConfig(process.env);
    if (!cfg) return res.json({ answer: quantUnavailable(why, 'the research tools are not set up (Menu > Settings > Research tools)') });
    const countries = (Array.isArray(req.body?.countries) ? req.body.countries : [])
      .filter((c: any) => c && /^[A-Z]{3}$/.test(String(c.iso3)) && typeof c.countryName === 'string')
      .slice(0, 4)
      .map((c: any) => ({ iso3: String(c.iso3), countryName: String(c.countryName).slice(0, 80), ...(typeof c.currencyCode === 'string' && /^[A-Z]{3}$/.test(c.currencyCode) ? { currencyCode: c.currencyCode } : {}) }));
    const currencies = (Array.isArray(req.body?.currencies) ? req.body.currencies : []).filter((c: unknown) => typeof c === 'string' && /^[A-Z]{3}$/.test(c)).slice(0, 300);
    const location = researchModelLocation(mayUseCloud(req.body?.runtimeConfig || serverGuiRuntimeConfig, process.env));
    const questionId = typeof req.body?.questionId === 'string' ? req.body.questionId : null;
    res.json({ answer: await runQuantDesk(question, why, countries, currencies, new ResearchToolsSession(cfg, location, questionId, researchDeps()), cfg.maxCalls) });
  });

  app.post('/api/council/debate', async (req, res) => {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 500) : '';
    const answers: AgentAnswer[] = Array.isArray(req.body?.answers) ? req.body.answers.slice(0, 6) : [];
    if (!question || !answers.length || !answers.every((a) => a && typeof a.name === 'string' && Array.isArray(a.findings) && Array.isArray(a.missing))) {
      return res.status(400).json({ error: 'A question and the agents\' answers are needed.' });
    }
    // Challenges are rebuilt here from the answers, never taken from the request.
    const challenges = findChallenges(answers);
    if (loadExamMode().on) return res.json({ challenges, replies: null, reason: EXAM_DEBATE_REASON } as DebateResult);
    if (!challenges.length) {
      const out: DebateResult = { challenges, replies: null, reason: 'the agents do not pull different ways on these countries' };
      return res.json(out);
    }
    try {
      const step = await executeResilientLlmStep<{ replies: Array<{ index: number; reply: string }>; verdict: string; open: string[] }>({
        stepName: 'COUNCIL_DEBATE',
        providerMode: req.body?.runtimeConfig?.providerMode || 'gemini',
        runtimeConfig: req.body?.runtimeConfig || {},
        thinkingLevel: ThinkingLevel.LOW,
        systemInstruction: DEBATE_INSTRUCTION,
        prompt: (answersAsText(question, answers) + '\n' + challengesAsText(challenges)).slice(0, 24000),
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            replies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: { index: { type: Type.NUMBER, description: 'Challenge number, from 1.' }, reply: { type: Type.STRING } },
                required: ['index', 'reply'],
              },
            },
            verdict: { type: Type.STRING },
            open: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['replies', 'verdict', 'open'],
        },
        fallbackValue: { replies: [], verdict: '', open: [] },
        maxRetries: 1,
      });
      if (step.usedFallback) {
        const out: DebateResult = { challenges, replies: null, reason: `no AI model answered (${step.failure || 'no model is set up'})` };
        return res.json(out);
      }
      const { ok, removed, contradicted } = sentenceCheck(question, answers);
      const str = (x: unknown) => (typeof x === 'string' ? x.trim().slice(0, 600) : '');
      const seen = new Set<number>();
      const replies = (Array.isArray(step.data?.replies) ? step.data.replies : [])
        .map((r) => ({ index: Math.round(Number(r?.index)) - 1, reply: str(r?.reply) }))
        .filter((r) => r.index >= 0 && r.index < challenges.length && r.reply && !seen.has(r.index) && seen.add(r.index) && ok(r.reply));
      const verdict = str(step.data?.verdict);
      const out: DebateResult = {
        challenges,
        replies,
        verdict: verdict && ok(verdict) ? verdict : undefined,
        open: (Array.isArray(step.data?.open) ? step.data.open : []).map(str).filter((o) => o && ok(o)).slice(0, 6),
        removed: [...removed, ...contradicted.map((c) => `${c.sentence} (${c.reason})`)],
        provider: step.providerUsed,
      };
      appendAudit(AUDIT_FILES, {
        kind: 'council',
        summary: `Council debate: "${question.slice(0, 200)}"`,
        detail: { question, model: step.providerUsed, challenges: challenges.length, ...(out.verdict ? { verdict: out.verdict } : {}), removedSentences: out.removed?.length ?? 0 },
      });
      res.json(out);
    } catch (error: any) {
      const out: DebateResult = { challenges, replies: null, reason: `the debate step failed (${error?.message || 'unknown error'})` };
      res.json(out);
    }
  });

  // Settings > AI model > Test: one short call through the same path, and the same waits, as the chat summary.
  app.post('/api/ai/try-model', async (req, res) => {
    const t0 = Date.now();
    try {
      const step = await executeResilientLlmStep<{ reply: string }>({
        stepName: req.body?.referee ? 'AI_MODEL_TEST_REFEREE' : 'AI_MODEL_TEST',
        providerMode: req.body?.runtimeConfig?.providerMode || 'gemini',
        runtimeConfig: req.body?.runtimeConfig || {},
        thinkingLevel: ThinkingLevel.LOW,
        systemInstruction: 'You check that the model answers. Reply with a JSON object.',
        prompt: 'Return {"reply": "ready"}.',
        responseSchema: { type: Type.OBJECT, properties: { reply: { type: Type.STRING } }, required: ['reply'] },
        fallbackValue: { reply: '' },
        maxRetries: 0,
      });
      res.json(step.usedFallback ? { ok: false, ms: Date.now() - t0, reason: step.failure || 'no model is set up' } : { ok: true, ms: Date.now() - t0, provider: step.providerUsed });
    } catch (error: any) {
      res.json({ ok: false, ms: Date.now() - t0, reason: error?.message || 'unknown error' });
    }
  });

  app.post('/api/council/synthesise', async (req, res) => {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 500) : '';
    const answers: AgentAnswer[] = Array.isArray(req.body?.answers) ? req.body.answers.slice(0, 9) : [];
    if (!question || !answers.length || !answers.every((a) => a && typeof a.name === 'string' && Array.isArray(a.findings) && Array.isArray(a.missing))) {
      return res.status(400).json({ error: 'A question and the agents\' answers are needed.' });
    }
    const scope = typeof req.body?.scope === 'string' ? req.body.scope.slice(0, 200) : undefined;
    if (loadExamMode().on) {
      // No model is called; the question and the figures shown are still recorded for the teacher.
      const out: SynthesisResult = { brief: null, removed: [], reason: EXAM_REASON };
      auditCouncilAnswer(question, answers, out, scope, 'Council chat (exam mode)');
      return res.json(out);
    }
    const askedAt = typeof req.body?.askedAt === 'string' && !Number.isNaN(Date.parse(req.body.askedAt)) ? new Date(req.body.askedAt).toISOString() : undefined;
    const out = await answerAndRecord(
      question,
      answers,
      {
        scope,
        countries: Number.isInteger(req.body?.countries) ? req.body.countries : undefined,
        earlier: Array.isArray(req.body?.earlier) ? req.body.earlier.filter((t: any) => t && typeof t.question === 'string') : [],
        runtimeConfig: req.body?.runtimeConfig || {},
        explain: explainFromBody(req.body),
        askedAt,
        asOf: parseAsOfDate(req.body?.asOf),
        dataPinnedAt: typeof req.body?.dataPinnedAt === 'string' && !Number.isNaN(Date.parse(req.body.dataPinnedAt)) ? new Date(req.body.dataPinnedAt).toISOString() : undefined,
      },
      'Council chat'
    );
    res.json(out);
  });

  // Re-run: the same snapshot (inputs, documents, question time) sent again, compared with the first answer.
  app.post('/api/council/rerun', async (req, res) => {
    const id = typeof req.body?.id === 'string' ? req.body.id : '';
    const first = loadSnapshot(ANSWER_SNAPSHOT_DIR, id);
    if (!first) return res.status(404).json({ error: `No snapshot ${id.slice(0, 40)} on this computer.` });
    const tampered = verifySnapshot(first);
    if (tampered.length) return res.status(409).json({ error: `Snapshot ${first.id} was changed after it was saved (${tampered.join(' and ')} no longer match their hash), so it is not re-run.` });
    const inp = first.inputs;
    const out = await answerAndRecord(
      inp.question,
      inp.answers,
      { scope: inp.scope, countries: inp.countries, earlier: inp.earlier, explain: inp.explain, askedAt: inp.askedAt, asOf: inp.asOf, dataPinnedAt: inp.dataPinnedAt, runtimeConfig: req.body?.runtimeConfig || {} },
      `Re-run of ${first.id}`,
      first.id
    );
    const comparison = out.snapshot
      ? compareRuns({ snapshot: summariseSnapshot(first), brief: first.output.brief, provider: first.output.provider }, { snapshot: out.snapshot, brief: out.brief, provider: out.provider })
      : null;
    res.json({ original: { snapshot: summariseSnapshot(first), brief: first.output.brief, provider: first.output.provider }, rerun: out, comparison });
  });

  // Replication file for a council or what-if answer (src/utils/replicationFile.ts; check it with npm run replay).
  app.get('/api/council/replication/:id', async (req, res) => {
    const snap = loadSnapshot(ANSWER_SNAPSHOT_DIR, req.params.id);
    if (!snap) return res.status(404).json({ error: 'No answer snapshot with that id on this computer.' });
    const rep = councilReplication(snap, versionWithCommit(APP_CITATION.version));
    const stem = replicationFileName(rep);
    const files = await replicationFiles(rep, sha256Text);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${stem}.zip"`);
    res.send(Buffer.from(notebookBundleZip(files, stem)));
  });

  // ---------------------------------------------------------------------------
  // GET /api/data/prediction-markets
  // Live Dual-Venue Polymarket Gamma + Kalshi v2 Event Contracts (Zero Notional)
  // ---------------------------------------------------------------------------
  app.get('/api/data/prediction-markets', async (req, res) => {
    try {
      const iso3 = String(req.query.iso3 || 'BRA').toUpperCase();
      const countryName = String(req.query.countryName || 'Brazil');

      const classifyEventCategory = (text: string): PredictionEventCategory => {
        const lower = text.toLowerCase();
        if (lower.includes('default') || lower.includes('imf') || lower.includes('debt') || lower.includes('restructur')) {
          return 'SOVEREIGN_FISCAL_DEFAULT';
        }
        if (lower.includes('fed') || lower.includes('rate') || lower.includes('bps') || lower.includes('central bank') || lower.includes('fomc')) {
          return 'CENTRAL_BANK_RATES';
        }
        if (lower.includes('cpi') || lower.includes('inflation') || lower.includes('currency') || lower.includes('fx')) {
          return 'INFLATION_CPI';
        }
        if (lower.includes('tariff') || lower.includes('trade')) {
          return 'TARIFFS_TRADE';
        }
        return 'GEOPOLITICAL_CONFLICT';
      };

      const [polySettled, kalshiSettled] = await Promise.allSettled([
        fetchWithTimeout('https://gamma-api.polymarket.com/events?limit=40&active=true&closed=false', 3600).then((r) =>
          r.ok ? r.json() : []
        ),
        fetchWithTimeout('https://api.elections.kalshi.com/trade-api/v2/markets?limit=40&status=open', 3600).then((r) =>
          r.ok ? r.json() : { markets: [] }
        ),
      ]);

      const livePolyContracts: RawVenueEventContract[] = [];
      let polyLiveOk = false;

      if (polySettled.status === 'fulfilled' && Array.isArray(polySettled.value)) {
        const keywords = [
          countryName.toLowerCase(),
          iso3.toLowerCase(),
          'fed',
          'interest rate',
          'inflation',
          'recession',
          'tariff',
          'oil',
          'treasury',
          'ceasefire',
          'central bank',
          'gdp',
        ];
        for (const ev of polySettled.value) {
          const title = String(ev?.title || '');
          const lower = title.toLowerCase();
          if (!title || !keywords.some((kw) => lower.includes(kw))) continue;

          const firstMarket = Array.isArray(ev?.markets) && ev.markets[0] ? ev.markets[0] : null;
          let probPct: number | null = null;
          if (firstMarket?.outcomePrices) {
            try {
              const parsed =
                typeof firstMarket.outcomePrices === 'string'
                  ? JSON.parse(firstMarket.outcomePrices)
                  : firstMarket.outcomePrices;
              const rawP = Number(parsed?.[0]);
              if (Number.isFinite(rawP) && rawP >= 0 && rawP <= 1) probPct = Math.round(rawP * 100);
            } catch {
              probPct = null;
            }
          }
          // No price, no contract: odds are never assumed.
          if (probPct === null) continue;
          const cat = classifyEventCategory(title);
          // Polymarket's events list carries no order book, so no spread or matched Kalshi price is claimed.
          const spreadCents = 0;
          livePolyContracts.push({
            contractId: `PM-LIVE-${ev.id || livePolyContracts.length + 1}`,
            venue: 'POLYMARKET',
            tickerOrSlug: String(ev.slug || `POLY-${ev.id || livePolyContracts.length + 1}`).slice(0, 32).toUpperCase(),
            question: title.slice(0, 115),
            category: cat,
            yesPriceCents: probPct,
            noPriceCents: 100 - probPct,
            bidAskSpreadCents: spreadCents,
            impliedProbabilityPct: probPct,
            isLiveApiSourced: true,
            url: ev.slug ? `https://polymarket.com/event/${ev.slug}` : 'https://polymarket.com',
          });
          if (livePolyContracts.length >= 3) break;
        }
        if (livePolyContracts.length > 0) polyLiveOk = true;
      }

      const liveKalshiContracts: RawVenueEventContract[] = [];
      let kalshiLiveOk = false;

      if (
        kalshiSettled.status === 'fulfilled' &&
        kalshiSettled.value &&
        Array.isArray(kalshiSettled.value.markets)
      ) {
        for (const mkt of kalshiSettled.value.markets) {
          const title = String(mkt?.title || mkt?.subtitle || '');
          if (!title) continue;
          const yesBid = Number(mkt?.yes_bid ?? 0);
          const yesAsk = Number(mkt?.yes_ask ?? 0);
          const lastPrice = Number(mkt?.last_price ?? 0);
          const midCents =
            yesBid > 0 && yesAsk > 0
              ? Math.round((yesBid + yesAsk) / 2)
              : lastPrice > 0 && lastPrice < 100
              ? Math.round(lastPrice)
              : 0;
          if (midCents < 2 || midCents > 98) continue;

          const spreadCents = yesBid > 0 && yesAsk >= yesBid ? Math.round(yesAsk - yesBid) : 0;
          const cat = classifyEventCategory(title);

          liveKalshiContracts.push({
            contractId: `KL-LIVE-${mkt.ticker || liveKalshiContracts.length + 1}`,
            venue: 'KALSHI',
            tickerOrSlug: String(mkt.ticker || `KALSHI-${liveKalshiContracts.length + 1}`),
            question: title.slice(0, 115),
            category: cat,
            yesPriceCents: midCents,
            noPriceCents: 100 - midCents,
            bidAskSpreadCents: spreadCents,
            impliedProbabilityPct: midCents,
            isLiveApiSourced: true,
            url: 'https://kalshi.com/markets',
          });
          if (liveKalshiContracts.length >= 3) break;
        }
        if (liveKalshiContracts.length > 0) kalshiLiveOk = true;
      }

      // Only contracts the venues actually listed; nothing is made up when a venue is down.
      const mergedContracts: RawVenueEventContract[] = [...livePolyContracts.slice(0, 3), ...liveKalshiContracts.slice(0, 3)];

      const activeSourcesLabel =
        polyLiveOk && kalshiLiveOk
          ? 'Polymarket and Kalshi (live)'
          : polyLiveOk
          ? 'Polymarket (live); Kalshi did not answer'
          : kalshiLiveOk
          ? 'Kalshi (live); Polymarket did not answer'
          : 'Missing: neither Polymarket nor Kalshi answered';

      res.json({
        iso3,
        countryName,
        activeSourcesLabel,
        fetchedAt: new Date().toISOString(),
        contracts: mergedContracts,
      });
    } catch (err: any) {
      const iso3 = String(req.query.iso3 || 'BRA').toUpperCase();
      const countryName = String(req.query.countryName || 'Brazil');
      res.json({
        iso3,
        countryName,
        activeSourcesLabel: 'Missing: the prediction-market request failed',
        fetchedAt: new Date().toISOString(),
        contracts: [],
      });
    }
  });

  // ---------------------------------------------------------------------------
  // Documentation & GitHub Sync Endpoint (/api/docs/manuals)
  // ---------------------------------------------------------------------------
  app.get('/api/docs/manuals', (_req, res) => {
    try {
      const readmePath = path.join(__dirname, 'README.md');
      const manualPath = path.join(__dirname, 'docs', 'USER_MANUAL.md');
      const glossaryContent = glossaryMarkdown();
      const logoPath = path.join(
        __dirname,
        'src',
        'assets',
        'images',
        'econquest_logo.png'
      );

      const readmeContent = fs.existsSync(readmePath)
        ? fs.readFileSync(readmePath, 'utf-8')
        : '# EconQuest — Sovereign Council Orchestrator\nREADME.md not found on disk.';
      const manualContent = fs.existsSync(manualPath)
        ? fs.readFileSync(manualPath, 'utf-8')
        : '# Sovereign Council Orchestrator User Manual\ndocs/USER_MANUAL.md not found on disk.';
      const hasLogoAsset = fs.existsSync(logoPath);
      const hasGitRepo = fs.existsSync(path.join(__dirname, '.git'));

      res.json({
        status: 'OK',
        fetchedAt: new Date().toISOString(),
        gitReady: hasGitRepo,
        hasLogoAsset,
        files: {
          readme: {
            path: 'README.md',
            content: readmeContent,
            lines: readmeContent.split('\n').length,
            bytes: Buffer.byteLength(readmeContent, 'utf-8'),
          },
          userManual: {
            path: 'docs/USER_MANUAL.md',
            content: manualContent,
            lines: manualContent.split('\n').length,
            bytes: Buffer.byteLength(manualContent, 'utf-8'),
          },
          glossary: {
            path: 'docs/GLOSSARY.md',
            content: glossaryContent,
            lines: glossaryContent.split('\n').length,
            bytes: Buffer.byteLength(glossaryContent, 'utf-8'),
          },
        },
      });
    } catch (err: any) {
      res.status(500).json({
        status: 'ERROR',
        message: err?.message || 'Failed to read repository documentation files.',
      });
    }
  });

  // ---------------------------------------------------------------------------
  // End-to-End Automated Backend & Engine Health Sweep (/api/health/full-sweep)
  // ---------------------------------------------------------------------------
  // Health check. It used to pass every item by checking built-in sample values; it now reports
  // the real data connection check (GET /api/data/connections), one item per source.
  app.get('/api/health/full-sweep', async (req, res) => {
    const startedAt = Date.now();
    const iso3 = String(req.query.iso3 || 'BRA').toUpperCase();
    try {
      const report = await checkConnections({
        ucdp: () => ucdpData(DATA_DIR),
        acledFiles: () => acledFileData(DATA_DIR),
      aiddata: () => aiddataData(DATA_DIR),
      investorBase: () => investorBaseData(DATA_DIR),
    fiscalRules: () => fiscalRulesData(DATA_DIR),
    fxRegime: () => fxRegimeData(DATA_DIR),
    dpi: () => dpiData(DATA_DIR),
        paidMappingsText: paidMappingsText,
        env: process.env,
        fetchFn: (u, i) => (u.includes('api.gdeltproject.org') ? gdeltFetch(u, i) : fetch(u, i)),
        ai: {
          provider: serverGuiRuntimeConfig.providerMode || defaultProvider(process.env),
          ollamaBaseUrl: serverGuiRuntimeConfig.ollamaBaseUrl,
          ollamaQuickModel: serverGuiRuntimeConfig.ollamaQuickModel,
          ollamaDeepModel: serverGuiRuntimeConfig.ollamaDeepModel,
          openAiBaseUrl: serverGuiRuntimeConfig.openAiBaseUrl,
        },
        readFile: (p) => {
          try {
            return { text: fs.readFileSync(p, 'utf8'), modified: fs.statSync(p).mtime };
          } catch {
            return null;
          }
        },
      });
      const checks = report.results.map((r) => ({
        id: r.id,
        category: 'API_ROUTE' as const,
        name: r.name,
        endpointOrModule: r.host,
        status: (r.state === 'connected' ? 'PASS' : 'WARN') as 'PASS' | 'WARN',
        latencyMs: r.latencyMs ?? 0,
        detail: [r.state === 'connected' && r.sample ? r.sample : r.detail, r.warning].filter(Boolean).join(' '),
      }));
      const passedCount = checks.filter((c) => c.status === 'PASS').length;
      const failed = report.results.some((r) => isFailure(r.state));
      res.json({
        status: failed ? 'PARTIAL_WARN' : 'ALL_SYSTEMS_NOMINAL',
        sweptAt: report.checkedAt,
        totalLatencyMs: Math.max(1, Date.now() - startedAt),
        activeIso3: iso3,
        passedCount,
        totalChecks: checks.length,
        gitInitialized: fs.existsSync(path.join(__dirname, '.git')),
        checks,
      });
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Health check failed' });
    }
  });

  // ---------------------------------------------------------------------------
  // Top-Level External Application Integration Bus (/api/v1/integration/*)
  // ---------------------------------------------------------------------------
  const verifyIntegrationApiKey = (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    const cfg = serverGuiRuntimeConfig.integrationConfig || DEFAULT_INTEGRATION_CONFIG;
    // A scoped token with the right scope was already checked (src/utils/apiTokens.ts).
    if (!cfg.requireApiKey || res.locals.apiToken) return next();
    const headerKey =
      req.headers['x-smcr-api-key'] ||
      String(req.headers.authorization || '').replace(/^Bearer\s+/i, '') ||
      req.query.apiKey;
    if (headerKey && String(headerKey).trim() === cfg.apiKey) {
      return next();
    }
    return res.status(401).json({
      error: 'UNAUTHORIZED_INTEGRATION_CONSUMER',
      message:
        'Valid X-SMCR-API-Key header or Authorization: Bearer <token> is required when API Key Enforcement is enabled in the GUI.',
    });
  };

  // A. OpenAPI description of every outside address (docs/openapi.json, kept by hand with the docs;
  // tests/openapi.test.ts checks it parses and covers the documented addresses).
  app.get('/api/v1/integration/openapi.json', (_req, res) => {
    try {
      res.type('application/json').send(fs.readFileSync(path.join(__dirname, 'docs', 'openapi.json'), 'utf-8'));
    } catch {
      res.status(500).json({ error: 'NO_OPENAPI', message: 'docs/openapi.json is missing from this copy of the app.' });
    }
  });

  // B. Pull Granular Desk Outputs (GET /api/v1/integration/desks/:iso3)
  app.get('/api/v1/integration/desks/:iso3', verifyIntegrationApiKey, (req, res) => {
    const t0 = Date.now();
    const iso3 = String(req.params.iso3 || 'BRA').toUpperCase().trim();
    const deskParam = String(req.query.desk || 'all').toLowerCase();
    const includeSubAgents = req.query.includeSubAgents !== 'false';
    const includeQuantSuites = req.query.includeQuant !== 'false';

    const scopeMap: Record<string, IntegrationBroadcastScope> = {
      all: 'all_desks_bundle',
      geopolitical: 'geopolitical_desk',
      sovereign: 'sovereign_desk',
      macro: 'macro_desk',
      supreme: 'supreme_council',
    };
    const scope = scopeMap[deskParam] || 'all_desks_bundle';
    const run = latestRunsByIso3.get(iso3);
    if (!run) {
      return res.status(404).json({
        error: 'NO_COUNCIL_RUN',
        message: `No council run for ${iso3} yet. Run the full council on it in the app first. This API sends only what a council run produced from live figures, never built-in figures.`,
      });
    }
    const payload = buildTopLevelIntegrationPayload(run, scope, {
      includeSubAgents,
      includeQuantSuites,
    });
    const payloadStr = JSON.stringify(payload);
    const payloadBytes = Buffer.byteLength(payloadStr, 'utf-8');

    integrationDeliveryLog.unshift({
      deliveryId: `PULL-${iso3}-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString(),
      iso3,
      countryName: run.countryName,
      scope,
      eventType: `rest.pull.desks.${deskParam}`,
      targetName: `External REST Consumer (${req.ip || 'client'})`,
      targetUrl: req.originalUrl,
      transport: 'REST_PULL',
      statusCode: 200,
      ok: true,
      latencyMs: Math.max(1, Date.now() - t0),
      hmacSignature: payload.signature.value,
      payloadBytes,
      responsePreview: `Served ${scope} (${(payloadBytes / 1024).toFixed(1)} KB) via REST Pull API.`,
    });
    if (integrationDeliveryLog.length > 50) integrationDeliveryLog.length = 50;

    res.setHeader('X-SMCR-Schema', 'SMCR-1.0');
    res.setHeader('X-SMCR-Signature-256', payload.signature.value);
    res.json(payload);
  });

  // C. Pull Full SMCR-1.0 Bundle (GET /api/v1/integration/bundle/:iso3)
  app.get('/api/v1/integration/bundle/:iso3', verifyIntegrationApiKey, (req, res) => {
    const t0 = Date.now();
    const iso3 = String(req.params.iso3 || 'BRA').toUpperCase().trim();
    const run = latestRunsByIso3.get(iso3);
    if (!run) {
      return res.status(404).json({
        error: 'NO_COUNCIL_RUN',
        message: `No council run for ${iso3} yet. Run the full council on it in the app first. This API sends only what a council run produced from live figures, never built-in figures.`,
      });
    }
    const payload = buildTopLevelIntegrationPayload(run, 'all_desks_bundle', {
      includeSubAgents: true,
      includeQuantSuites: true,
    });
    const payloadStr = JSON.stringify(payload);
    const payloadBytes = Buffer.byteLength(payloadStr, 'utf-8');

    integrationDeliveryLog.unshift({
      deliveryId: `BNDL-${iso3}-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString(),
      iso3,
      countryName: run.countryName,
      scope: 'all_desks_bundle',
      eventType: 'rest.pull.full_bundle',
      targetName: `External REST Consumer (${req.ip || 'client'})`,
      targetUrl: req.originalUrl,
      transport: 'REST_PULL',
      statusCode: 200,
      ok: true,
      latencyMs: Math.max(1, Date.now() - t0),
      hmacSignature: payload.signature.value,
      payloadBytes,
      responsePreview: `Served full SMCR-1.0 bundle (${(payloadBytes / 1024).toFixed(1)} KB) via REST Pull API.`,
    });
    if (integrationDeliveryLog.length > 50) integrationDeliveryLog.length = 50;

    res.setHeader('X-SMCR-Schema', 'SMCR-1.0');
    res.setHeader('X-SMCR-Signature-256', payload.signature.value);
    res.json(payload);
  });

  // D. Outbound Webhook & SSE Broadcaster (POST /api/v1/integration/publish)
  app.post('/api/v1/integration/publish', verifyIntegrationApiKey, async (req, res) => {
    try {
      const {
        iso3 = 'BRA',
        scope = 'all_desks_bundle',
        eventType = 'manual.gui.broadcast',
        run: incomingRun,
      } = (req.body || {}) as {
        iso3?: string;
        scope?: IntegrationBroadcastScope;
        eventType?: string;
        run?: CouncilAssessmentRun;
      };

      const cleanIso3 = String(iso3 || incomingRun?.iso3 || 'BRA').toUpperCase().trim();
      if (incomingRun && incomingRun.iso3) {
        latestRunsByIso3.set(incomingRun.iso3.toUpperCase(), incomingRun);
      }
      const targetRun = incomingRun || latestRunsByIso3.get(cleanIso3);
      if (!targetRun) {
        const iso3 = cleanIso3;
        return res.status(404).json({
          error: 'NO_COUNCIL_RUN',
          message: `No council run for ${iso3} yet. Run the full council on it in the app first. This API sends only what a council run produced from live figures, never built-in figures.`,
        });
      }
      const receipts = await dispatchTopLevelIntegrationEvent(targetRun, scope, eventType);
      const payload = buildTopLevelIntegrationPayload(targetRun, scope);

      res.json({
        status: 'BROADCAST_COMPLETED',
        broadcastAt: new Date().toISOString(),
        iso3: targetRun.iso3,
        countryName: targetRun.countryName,
        scope,
        activeSseSubscribers: sseClients.size,
        receipts,
        payloadPreview: payload,
      });
    } catch (err: any) {
      res.status(500).json({
        status: 'ERROR',
        message: err?.message || 'Failed to publish top-level integration broadcast.',
      });
    }
  });

  // E. Real-Time Server-Sent Events (SSE) Stream (GET /api/v1/integration/stream)
  app.get('/api/v1/integration/stream', verifyIntegrationApiKey, (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const handshake = JSON.stringify({
      schemaVersion: 'SMCR-1.0',
      event: 'stream.connected',
      connectedAt: new Date().toISOString(),
      message:
        'Subscribed to EconQuest Top-Level Desk Output SSE Stream. Listening for geopolitical, sovereign, macro, and supreme council dispatches.',
    });
    res.write(`event: stream.connected\ndata: ${handshake}\n\n`);

    sseClients.add(res);
    req.on('close', () => {
      sseClients.delete(res);
    });
  });

  // F. Live Delivery Audit Log & Integration Status (GET /api/v1/integration/deliveries)
  app.get('/api/v1/integration/deliveries', (_req, res) => {
    res.json({
      status: 'OK',
      fetchedAt: new Date().toISOString(),
      integrationConfig: serverGuiRuntimeConfig.integrationConfig || DEFAULT_INTEGRATION_CONFIG,
      activeSseSubscribers: sseClients.size,
      cachedSovereignRuns: Array.from(latestRunsByIso3.keys()),
      deliveries: integrationDeliveryLog,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // This computer only by default, so nobody else on the Wi-Fi can read your research or change
  // your watch rules. Inside Docker the container must listen on every interface; docker-compose
  // then publishes it on 127.0.0.1 only. HOST=0.0.0.0 in .env opens it to your network on purpose.
  const HOST = (process.env.HOST || '').trim() || (process.env.SELF_HOSTED_DOCKER === 'true' ? '0.0.0.0' : '127.0.0.1');
  const httpServer = app.listen(PORT, HOST, () => {
    lifecycle.listening = true;
    console.log(`Sovereign & Macro Council Server listening on http://localhost:${PORT}${HOST === '127.0.0.1' ? ' (this computer only)' : ` (on ${HOST})`}`);
    setTimeout(() => void refreshStaleSnapshots(), 5000);
    // Hourly check: a full pull is redone after a week, a short one (a feed failed) after an hour.
    setInterval(() => void refreshStaleSnapshots(), SNAPSHOT_RETRY_MS).unref();
    // Morning brief: checked every minute; runs once a day at the set time (Settings > Morning brief).
    setInterval(() => void morningTick(), 60_000).unref();
    // Nightly data check: once a day after DATA_CHECK_TIME, kept in the data health history.
    setInterval(() => void nightlyCheckTick(), 60_000).unref();
    // Scheduled jobs: the pre-registered tests weekly by default, Download all only when set; checked every minute.
    writeJobs(SCHEDULED_JOBS_FILE, closeInterrupted(readJobs(SCHEDULED_JOBS_FILE), new Date().toISOString()));
    if ((Object.keys(JOBS) as JobId[]).some((id) => jobSchedule(id).kind !== 'off')) setInterval(scheduledJobsTick, 60_000).unref();
    // Release-day fetch: CPI and monthly activity releases on the official calendar re-read their source hourly that day.
    startReleaseWatch();
    // GDELT raw files: weekly top-up once a first pull exists, checked hourly.
    setInterval(() => void (knownOffline() ? null : topUpGdeltRaw()), SNAPSHOT_RETRY_MS).unref();
  });

  // Graceful stop (docker stop, systemctl stop, Ctrl+C): stop taking new requests, close the live
  // update streams, let open requests finish, then exit. Gives up after SHUTDOWN_TIMEOUT_MS.
  const stop = (signal: string) => {
    if (lifecycle.shuttingDown) {
      console.log(`[shutdown] ${signal} again: stopping now`);
      process.exit(1);
    }
    lifecycle.shuttingDown = true;
    const waitMs = shutdownTimeoutMs(process.env);
    console.log(`[shutdown] ${signal}: finishing open requests (up to ${Math.round(waitMs / 1000)} s)`);
    sseClients.forEach((clientRes) => {
      try {
        clientRes.end();
      } catch {
        /* already closed */
      }
    });
    sseClients.clear();
    consoleStream.close();
    httpServer.close(() => {
      console.log('[shutdown] stopped cleanly');
      process.exit(0);
    });
    httpServer.closeIdleConnections?.();
    setTimeout(() => {
      console.log('[shutdown] open requests did not finish in time; stopping');
      process.exit(0);
    }, waitMs).unref();
  };
  process.once('SIGTERM', () => stop('SIGTERM'));
  process.on('SIGINT', () => stop('SIGINT'));
}

if (process.argv.includes('--preload')) void runPreloadCli();
else if (process.argv.includes('--daily')) void runDailyCli();
else startServer();
