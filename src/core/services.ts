import { join } from "node:path";
import { emptyTranscript } from "@shared/crewTranscript";
import { settingFrom } from "@shared/envSettings";
import { installSshHostName, type KnownForgeHost } from "@shared/forge";
import { said, saidLine } from "@shared/i18n/said";
import { speakChoice } from "@shared/i18n/start";
import { parseOfferingKey } from "@shared/modelSlots";
import { desktopConventions } from "@shared/platform";
import { BATCHED_PULL_REQUESTS_OFFER, FSEVENTSD_WATCH_OFFER } from "@shared/runbooks";
import type { TaskBrowserFact } from "@shared/taskBrowser";
import type { TaskRunsOn } from "@shared/taskPolicies";
import {
  BOARD_DELTA_TRIGGER,
  type TaskActionLine,
  type TaskPlace,
  type TaskView,
} from "@shared/tasks";
import type { WorkPosture } from "@shared/workPosture";
import { startClaudeAccountCards } from "./accounts/claudeAccountCardsHost";
import { CredentialHealthService } from "./accounts/credentialHealthService";
import { providerViewsOf } from "./accounts/providerViews";
import { AntigravityHome } from "./antigravity/antigravityHome";
import { initAttachmentsDir } from "./attachments";
import { recoverAtBoot } from "./bootRecovery";
import { openTaskChannel, startTaskBrowsers } from "./browser/homeTaskBrowsers";
import { accessFlagSettings, readClaudeAccess } from "./claude/claudeAccess";
import { ClaudeAuthBackend } from "./claude/claudeAuth";
import { primeClaudeExecutable } from "./claude/claudeCli";
import { claudeReportingDeps } from "./claude/claudeCostPolicy";
import { defaultClaudeConfigDir } from "./claude/claudeQuota";
import { createClaudeSessionFactory } from "./claude/session";
import { type SavedResets, signOutCodexHome } from "./codex/savedResets";
import { computerPortOf, homeCopiesOf, homeCopyKeeper } from "./computers/computers";
import type { CoreServices } from "./coreServices";
import { CORRECTION_CASES, CORRECTION_QUESTIONS } from "./decisions/correctionConsumer";
import { startHomeDecisions } from "./decisions/homeDecisions";
import { startCorrections } from "./decisions/startCorrections";
import { startTaskTagger } from "./decisions/taskTagger";
import { CaptainPlaces } from "./devices/captainPlaces";
import { ownComputerName } from "./devices/computerName";
import { startHomeDevices } from "./devices/homeDevices";
import { saveThereFor } from "./devices/saveThere";
import { homeSourceOf, starterBuild } from "./devices/sourceArchive";
import { createEventSeam } from "./eventSeam";
import type { CoreEventSink } from "./events";
import { startHomeFeedback } from "./feedback/feedbackHost";
import { homeCardFileReads } from "./files/cardFileReads";
import { startHomeFiles } from "./files/homeFiles";
import { startFirstLaunch } from "./firstLaunch";
import { startHomeForges } from "./forge/homeForges";
import { startHomeFreezeRecorder } from "./freeze/homeRecorder";
import { PassSteps, type StepRunner } from "./freeze/passSteps";
import { startHomeNotifier } from "./homeNotifier";
import { startHomeProjects } from "./homeProjects";
import type { HostCapabilities } from "./host";
import { captureLoginPath } from "./hostEnv";
import type { IntegrationKeys } from "./integrations";
import { startHomeIntegrations } from "./integrations/homeIntegrations";
import { startHomeSavedOutsideData } from "./integrations/homeSavedOutsideData";
import { type JobExit, JobManager, jobExitWake } from "./jobs/jobManager";
import { startHomeKnowledge } from "./knowledge/homeKnowledge";
import {
  CATALOG_REFRESH_EVERY_MS,
  createAccountStore,
  SETTINGS_READ_GAP_TICKS,
} from "./models/accountStore";
import { isObserveEnabled } from "./observe/gate";
import { ObserveService } from "./observe/observeService";
import { createCrewmateTranscriptResolver } from "./observe/transcriptSource";
import { CardDrafts } from "./orchestrator/cardDrafts";
import type { CrewSupervisor } from "./orchestrator/crewSupervisor";
import type { FirstmateAgent } from "./orchestrator/firstmateAgent";
import { Flagship } from "./orchestrator/flagship";
import { startHomeAutomation } from "./orchestrator/homeAutomation";
import { startHomeChangeDelivery } from "./orchestrator/homeChangeDelivery";
import { startHomeCrew } from "./orchestrator/homeCrew";
import { startHomeFirstmate } from "./orchestrator/homeFirstmate";
import { LocalOrchestratorService } from "./orchestrator/localOrchestrator";
import { TICK_PERIOD_MS, Ticker, tickPeriodFor } from "./orchestrator/ticker";
import type { TypedWake } from "./orchestrator/wakes";
import { initOverflowDir } from "./overflow";
import { appPathsFor, crewmateCardPicturesDir, crewmateSessionsDir } from "./paths";
import { startHomePersonal } from "./personal/homePersonal";
import { PanelOutsideData } from "./personal/panelOutsideData";
import { panelRemovalDeps, removePanel } from "./personal/panelRemoval";
import { PersonalStore } from "./personal/personalStore";
import { LaunchWatch } from "./personal/safeMode";
import { appPiAccountBackend } from "./pi/appPiAccountBackend";
import { CREWMATE_TOOLS } from "./pi/crewmateTaskTools";
import { standInCatalog } from "./pi/modelRuntime";
import { PiAuthService } from "./pi/piAuth";
import { createPiSessionFactory } from "./pi/sessionFactory";
import { readKeptValidationEvidence } from "./pi/validationEvidence";
import { AutomaticPlacement } from "./placed/automaticPlacement";
import { computerChooser } from "./placed/computerChoice";
import { attachComputerNotices } from "./placed/computerNotices";
import { startHomeFseventsd } from "./placed/homeFseventsd";
import { startHomePlacedSessions } from "./placed/homePlacedSessions";
import { accountKey } from "./placed/placedAccounts";
import type { PlacedBrowsers } from "./placed/placedBrowsers";
import { shellGroupsOf } from "./placed/shellGroups";
import { startHomePlugins } from "./plugins/homePlugins";
import { createMediatedFetch } from "./plugins/mediatedFetch";
import { PluginRecords } from "./plugins/pluginRecords";
import { ShellPreferencesService } from "./preferences/shellPreferences";
import { startProgramQuestions } from "./program/programQuestions";
import { startHomeCredits } from "./quota/homeCredits";
import { claudeLoginFoldersOf, claudeStoreDirOf, startHomeQuota } from "./quota/homeQuota";
import { syncSignInAgainCards } from "./quota/needsReauth";
import { RecordReader } from "./recordReads/recordReader";
import { DecisionKindClassifier } from "./routing/decisionKindClassifier";
import { startHomeRouting } from "./routing/homeRouting";
import { modelChoiceOf } from "./routing/modelChoice";
import { reconcileModelNews } from "./routing/modelNews";
import { modelReasonOf } from "./routing/modelReason";
import { PlacedWorkScores } from "./routing/placedWork";
import { servedSlots } from "./routing/router";
import { Runbooks } from "./runbooks/runbooks";
import type { SecretBroker } from "./secrets/brokers";
import { SIGNED_SECRET_REMOVALS } from "./secrets/fromAWindow";
import type { SecretsSettings } from "./secrets/settings";
import { hostSecretsInstall, startSecrets } from "./secrets/wiring";
import { readSelfSource, readSelfSourceIdentity, resolveSelfSourceDir } from "./selfSource/resolve";
import { SessionBinder } from "./session/binding";
import { BoundsWatcher } from "./session/bounds";
import { homePersonalSetOver } from "./session/homePersonalSet";
import type { SessionFactories } from "./session/session";
import { SharingService } from "./sharing/sharingService";
import { SqlService } from "./sql/sqlService";
import { SettledBeforeAct } from "./standby/settled";
import { readStandIns } from "./standIns";
import { ActivityStore } from "./storage/activityStore";
import { type CardResolution, CardStore } from "./storage/cardStore";
import { assertSavedDataCompatible, openCheckedDatabase } from "./storage/db";
import { DecisionStore } from "./storage/decisionStore";
import { homeUsage, usageReads } from "./storage/homeUsage";
import { FIRSTMATE_RECIPIENT, InboxStore } from "./storage/inboxStore";
import { SettingsStore } from "./storage/settingsStore";
import type { TaskRecord } from "./storage/taskRecords";
import { CrewActions } from "./tasks/crewActions";
import { CrewLiveText, CrewTranscripts } from "./tasks/crewTranscript";
import { startHomeTaskFiles } from "./tasks/homeTaskFiles";
import { keptRunningAt } from "./tasks/keptRunning";
import { leftoverProgramsAt } from "./tasks/leftoverPrograms";
import { TaskProtocol } from "./tasks/taskProtocol";
import { TaskService } from "./tasks/taskService";
import { TaskTimeline } from "./tasks/taskTimeline";
import { WorkPresentation } from "./tasks/workPresentation";
import { createAppTelemetry } from "./telemetry";
import { DEV_STARTER_SETTING, readStarterSession } from "./update/devStarter";
import { createInstalledUpdateChecker } from "./update/updateChecker";
import { sayingLetGo } from "./update/updateWork";
import { usageReportRoutes } from "./usageReport/usageConnection";
import { adoptBundledGit } from "./workspace/bundledGit";
import { RepoRegistry } from "./workspace/repoRegistry";
import { readProjectSshHosts, readSshHostNames, sshHostName } from "./workspace/sshHostName";

/**
 * The core composition root (daemon study D1,
 * data/fm3000-daemon-process-study-s1 section 4.5).
 *
 * Everything the app actually IS - the Firstmate agent, the supervisor and
 * the supervision session, the model sessions, the durable inbox, jobs, the
 * scheduler, quota, the account vault, routing, workspaces, the stores - is
 * built here, in plain Node. The only way out to the desktop shell is
 * `host` (src/core/host.ts); the only way back to a client is `emit`. That
 * is the whole reason src/core/ is import-fenced against Electron.
 */
export async function createServices(
  host: HostCapabilities,
  emit: CoreEventSink,
  // `paused`: a home stopped mid-move starts no timer, recovery or quota reading (docs/devices.md, "The stop").
  // `accepted`: told once the saved data is accepted, before anything starts; it may throw to start nothing.
  options: { computerLanguage?: string; paused?: boolean; accepted?: () => void } = {},
): Promise<CoreServices> {
  const paths = appPathsFor(host.app.userDataDir);
  // Refuse before account warming, shell probes, counters or any service writes.
  assertSavedDataCompatible(paths.userData);
  options.accepted?.();
  // A message-length cap that truncates spills its full text here (2026-09-04
  // captain decision) rather than just dropping it - wire the app-scoped dir
  // before anything can call capWithOverflow.
  initOverflowDir(paths.overflowDir);
  initAttachmentsDir(paths.attachmentsDir);
  // Every development and end-to-end stand-in this run names, read once; a
  // packaged app reads none of them (standIns.ts).
  const standIns = readStandIns(host.app.packaged, process.env);
  // Before the first Pi runtime below, so none of them asks the real pi.dev.
  if (standIns.piCatalogUrl) standInCatalog(standIns.piCatalogUrl);
  // The person's shell's search path, asked once (a run asked as its code
  // loaded, main/runCommand.ts): every child the core starts runs on it
  // (hostEnv.ts). Awaited below, before anything that can dispatch work.
  const loginPath = captureLoginPath();
  // The app's own git (git integration phase 2): every host git runs it and
  // a crewmate's shell finds it first, before anything below runs git.
  adoptBundledGit(host.app);
  const auth = await PiAuthService.create(paths);
  // Settled reads move the lists and the news; wired once the feed exists.
  let onCatalogSettled: () => void = () => {};
  // The registered account backends (broker phase 7). Pi serves everything
  // it can reach; a subscription it cannot reach gets its own first-party
  // client, and the vault owns the store matrix over both.
  // A pi.dev overlay that lands after a sign-in, or after the account-list
  // read it races, moves what an account serves just as a settled read does.
  const piBackend = appPiAccountBackend(paths.modelsPath, standIns, () => onCatalogSettled());
  // Learn where the machine's Claude Code is before anything asks (F14),
  // on the person's own search path once it is known, so the Claude chip
  // and the first health read never wait on it.
  void loginPath.then(() => primeClaudeExecutable());
  const renewalRecord = paths.claudeRenewalRecordPath;
  const claudeBackend = new ClaudeAuthBackend({ keychain: host.keychain, renewalRecord });
  const antigravity = new AntigravityHome({}, { clientVersion: host.app.version });
  // A sign-in or sign-out first holds the Firstmate's seat off the account
  // it rewrites (W1 S9); late-bound because the agent is built below.
  let holdSeat: ((accountId: string) => Promise<() => void>) | undefined;
  // The store and the runtime catalog reads (docs/model-lists.md), built as
  // every computer that runs work builds its own. The rail protects the
  // slot record's starter and kept ids, read once a read lands, long after
  // the record exists below.
  const { vault, served, refreshCatalogs, readAccount, checkAccount, readStale } =
    createAccountStore(paths, {
      pi: piBackend,
      backends: [claudeBackend, antigravity.backend],
      antigravityOffers: antigravity.offers,
      holdSeat: async (accountId) => (await holdSeat?.(accountId)) ?? (() => {}),
      signOutCodex: (home) => signOutCodexHome(home, host.app.version),
      packaged: host.app.packaged,
      claudeConfigDir: () => defaultClaudeConfigDir(),
      rail: { protectedIds: (providerId) => slots.protectedIds(providerId) },
      onSettled: () => onCatalogSettled(),
      log: (line) => console.warn(`[models] ${line}`),
      info: (line) => console.info(`[models] ${line}`),
    });
  await vault.warm();
  await loginPath;
  const claudeLoginFolders = () => claudeLoginFoldersOf(vault);
  // Checked at the top of this start, before anything could write to it.
  const db = openCheckedDatabase(paths.userData);
  // The one decision ledger (P6): routing, account and whose-turn sort rows,
  // one writer.
  const ledger = new DecisionStore(db);
  // The `sql` read (plugin data surface, Phase B): a process of its own with
  // its own read-only connection, started on the first query. The database
  // path goes to it and to no plugin.
  const recordReader = new RecordReader(host.recordProcess, join(paths.userData, "firstmate.db"));
  const sql = new SqlService({
    spawner: host.sqlProcess,
    databasePath: join(paths.userData, "firstmate.db"),
    log: (message) => console.warn(`[infinitary] sql: ${message}`),
  });
  // The person's own-server hosts the app knows (GitHub Enterprise), read from the sign-ins below.
  let knownForgeHosts: () => KnownForgeHost[] = () => [];
  const knownHosts = () => knownForgeHosts();
  // Before any project's address is read: an ssh address through a host alias
  // of this computer's SSH config lives on the forge the alias names, a known
  // host included (docs/forge.md, "An SSH host alias").
  installSshHostName(sshHostName, knownHosts);
  const runbookSource = resolveSelfSourceDir({
    isPackaged: host.app.packaged,
    resourcesPath: host.app.resourcesDir,
    appPath: host.app.appDir,
  });
  const namingRule = () => runbooks.naming();
  const workspace = homeCopyKeeper(paths, namingRule, knownHosts);
  const settings = new SettingsStore(db, desktopConventions(host.app.platform).dictationKey);
  const pluginRecords = new PluginRecords(db);
  const runbooks = new Runbooks(
    join(runbookSource, "resources/runbooks"),
    settings,
    () =>
      pluginRecords
        .installed()
        .filter((record) => record.kind === "runbook")
        .map((record) => join(paths.pluginsDir, record.id)),
    join(paths.personalWorkspaceDir, "runbooks"),
    // Batched pull requests stay offered while a project still uses them (docs/runbooks.md, "Built-ins").
    (offer) =>
      offer === BATCHED_PULL_REQUESTS_OFFER
        ? repos
            .list()
            .filter((repo) => repo.kind !== "personal" && repo.delivery === "queue-pr")
            .map((repo) => repo.name)
        : [],
  );
  const repos = new RepoRegistry(db, paths.fleetDir, {
    settings,
    appDataDir: paths.userData,
    knownHosts,
    readSshHosts: readSshHostNames,
    namingRule,
    batchesOffered: () => runbooks.offers().has(BATCHED_PULL_REQUESTS_OFFER),
  });
  // Before the forges below stamp the projects already here.
  await readProjectSshHosts(repos.list());
  // Before the runbook is kept on below: that start reads the project list,
  // and the registry would keep the answer it read before the runbook went on.
  runbooks.subscribe(() => repos.runbooksChanged());
  // Every resource refresh asks this, and offers() rescans the runbook folders.
  let fseventsdWatched = runbooks.offers().has(FSEVENTSD_WATCH_OFFER);
  runbooks.subscribe(() => {
    fseventsdWatched = runbooks.offers().has(FSEVENTSD_WATCH_OFFER);
  });
  // Someone already batching keeps the runbook on after the update that started it off.
  runbooks.keepOffersInUse();
  // The app's own sign-ins and forges where projects live (docs/forge.md).
  // The wait before an act that cannot be taken back, which the copies on
  // other computers follow while they run (docs/devices.md, "Before an act
  // that cannot be undone").
  const settledBeforeAct = new SettledBeforeAct();
  const beforeAct = () => settledBeforeAct.settled();
  const forges = startHomeForges({
    host,
    paths,
    repos,
    namingRule,
    push: (view) => emit("inf:forges", view),
    beforeAct,
  });
  const forgeSignIns = forges.signIns;
  const forgeFor = forges.forgeFor;
  knownForgeHosts = () => forgeSignIns.knownHosts();
  // The host's one clock and one interval (P5, docs/architecture.md §17):
  // the watchdog, the idle ladder, the sweeps and the schedules register
  // on it, and the stores they compare against read its clock. Dev/e2e may
  // shorten its period, so a journey waiting on a pass need not wait out
  // the minute; a packaged build always ticks at the design's.
  let holdUpdates = (): (() => void) => () => {};
  const measurePass = (name: string, durationMs: number) =>
    console.info(`[ticker] ${name}: ${durationMs.toFixed(3)} ms synchronous`);
  // The freeze recorder times each pass and the work it sets off as steps
  // (docs/freeze-recorder.md, "The minute pass's steps").
  const passSteps = new PassSteps();
  const step: StepRunner = (name, run, options) => passSteps.run(name, run, options);
  const ticker = new Ticker({
    periodMs: tickPeriodFor(host.app.packaged, process.env),
    betweenPasses: () => new Promise((resolve) => setImmediate(resolve)),
    sweep: () => holdUpdates(),
    measured: measurePass,
    steps: passSteps,
  });
  // The one task writer (task-system P0): records, keys, timeline. The
  // dev boot assertion is strict off a packaged build.
  let readTaskFacts = <T>(read: () => T): T =>
    settings.readProjection(() => repos.readProjection(read));
  const tasks = new TaskService({
    db,
    repos,
    strict: !host.app.packaged,
    now: ticker.now,
    readFacts: (read) => readTaskFacts(read),
  });
  const cardStore = new CardStore(db);
  const preferences = new ShellPreferencesService(settings, emit);
  // Boot recovery and the inbox below word their turns in the captain's choice.
  speakChoice(settings.getAppearance().language, options.computerLanguage);
  // The two switches (roadmap 1.4, docs/sharing.md): the wire is built here
  // from the build-time ids and handed to the sharing service, the one
  // caller of it. Diagnostics - the allowlisted events of
  // src/shared/diagnostics.ts with the anonymous install ID - is on by
  // default, goes once the person has been told, and stops with the switch.
  const appTelemetry = createAppTelemetry({ version: host.app.version });
  const sharing = new SharingService({
    settings,
    emit,
    raw: appTelemetry.client,
    telemetryConfig: appTelemetry.body,
    destination: appTelemetry.destination,
    decisions: {
      list: (since, limit) => tasks.decisionBacklog(since, limit),
      count: (since) => tasks.decisionBacklogCount(since),
    },
  });
  // The launch event, and whatever an earlier run left unsent.
  sharing.start();
  // Safe-mode boot (talk-to-personalize Step 5): before anything a personal
  // panel could reach, decide whether the last two launches survived. Two
  // that did not come up with the captain's own panels off, with the reason
  // recorded so the app can say why rather than losing them silently.
  //
  // Dev/e2e may widen the window a launch has to survive, so the crash-loop
  // fixture kills the app on a signal rather than racing a slow boot; a
  // packaged build always uses the design's.
  const launchWatch = new LaunchWatch({
    read: () => settings.getLaunchRecord(),
    write: (record) => settings.setLaunchRecord(record),
    ...(standIns.earlyLaunchMs !== undefined ? { earlyLaunchMs: standIns.earlyLaunchMs } : {}),
  });
  const launch = launchWatch.begin();
  const enteredSafeMode = launch.safeMode && preferences.get().panels.enabled;
  if (enteredSafeMode) preferences.setPersonalPanels(false, "safe-mode");
  const personalPanelsEnabled = preferences.get().panels.enabled;
  const activity = new ActivityStore(db);
  let closingResolutionOf: (taskId: string) => CardResolution | undefined = () => undefined;
  const knowledge = startHomeKnowledge({
    db,
    paths,
    repos,
    tasks,
    closingResolutionOf: (taskId) => closingResolutionOf(taskId),
    broadcastEvent: (event) => broadcastEvent(event),
    now: ticker.now,
  });
  // The durable inbox (design A): rows a dead process left in-flight go
  // back to pending before anything can drain - the boot half of
  // ack-after-handling (at-least-once; a rare duplicate over a silent loss).
  // Dev/e2e may shorten the grace between delivery attempts, so a journey
  // that quits mid-turn sees its redelivery without waiting it out; a
  // packaged build always uses the design's.
  const inbox = new InboxStore(db, {
    now: ticker.now,
    ...(standIns.inboxGraceMs !== undefined ? { graceMs: standIns.inboxGraceMs } : {}),
  });
  // Declare non-task owners before any boot sweep can interpret their rows as orphan task guidance.
  inbox.reserveServiceRecipient(CORRECTION_QUESTIONS);
  inbox.reserveServiceRecipient(CORRECTION_CASES);
  // A lane whose turn runs on a computer that runs work stays in flight:
  // that turn went on without this process (docs/helper.md).
  inbox.resetInFlight(
    tasks
      .listActive()
      .filter((record) => record.deviceId)
      .map((record) => record.id),
  );
  // Retire only the obsolete typed composition request, not prose or other work.
  inbox.retireTypedWakes(FIRSTMATE_RECIPIENT, ["welcome"]);
  let browserFactOf: (taskId: string) => TaskBrowserFact | undefined = () => undefined;
  let crewActionsOf: (record: TaskRecord) => readonly TaskActionLine[] = () => [];
  let crewSaidOf: (record: TaskRecord) => TaskActionLine | null = () => null;
  // The Crewmate tab's transcripts, read from the same files (late-bound
  // too), and what each crewmate is writing now, fed from the seam below.
  let crewTranscripts: CrewTranscripts | undefined;
  const crewLive = new CrewLiveText();
  let runsOnOf: (record: TaskRecord) => TaskRunsOn | undefined = () => undefined;
  let placeOf: (record: TaskRecord) => TaskPlace | undefined = () => undefined;
  let computerMoveOf: (record: TaskRecord) => Pick<TaskView, "movable" | "computerMove"> =
    () => ({});
  let scheduleWorkPresentation = () => {};
  let readWorkWaitFacts:
    | ((record: TaskRecord) => import("./tasks/taskWaits").TaskWaitFacts)
    | undefined;
  let taskCostOf: ((record: TaskRecord) => import("@shared/costLimit").TaskCostView) | undefined;
  let readWorkPosture: ((record: TaskRecord) => WorkPosture) | undefined;
  // Every event broadcast passes one seam (eventSeam.ts).
  const eventSeam = createEventSeam({ tasks, activity, sharing, crewLive, emit });
  const broadcastEvent = eventSeam.broadcastEvent;
  // The task protocol's emitter (P3): every committed TaskService write
  // becomes task_changed / task_event FmEvents through the seam above and
  // one coalesced inf:tasks board push, rebuilt from SQLite after the commit.
  // Dev/e2e may lower the delta trigger (P5) to drive the delta carrier on
  // a small fleet; a packaged build always measures against the design's.
  // Task readers can run during async boot, before the supervisor restores the stack.
  let cardStack: Pick<CrewSupervisor, "cards" | "cardActions"> | undefined;
  const taskProtocol = new TaskProtocol({
    tasks,
    timeline: { history: (id) => timeline.history(id) },
    validationEvidence: (taskId, evidence) =>
      readKeptValidationEvidence(evidence, crewmateCardPicturesDir(paths, taskId), taskId),
    repos,
    cards: {
      listOpen: () => (cardStack ? [...cardStack.cards.values()] : cardStore.listOpen()),
      answerNoteForTask: (taskId) => cardStack?.cards.answerNoteForTask(taskId),
      shownAs: (cardId) => cardStack?.cards.shownAs(cardId) ?? cardId,
      snapshot: () => cardStack?.cards.taskSnapshot() ?? [],
      forTask: (taskId, extraIds) => cardStore.forTask(taskId, extraIds),
    },
    beforePush: () => cardStack?.cards.flushBroadcast(),
    step,
    workPosture: (record) =>
      readWorkPosture?.(record) ?? { state: "unknown", reason: "unobserved" },
    waitFacts: (record) => readWorkWaitFacts?.(record) ?? { job: false, timerOwned: false },
    // Late-bound: each task's own browser is built below, on a host with one.
    browser: (taskId) => browserFactOf(taskId),
    // Late-bound too: what a crewmate did, from its kept session, read below.
    actions: (record) => crewActionsOf(record),
    said: (record) => crewSaidOf(record),
    transcript: {
      of: (record, events, closed, served) =>
        crewTranscripts?.of(record, events, closed, served) ?? emptyTranscript(record.id),
      result: (record, ref) => crewTranscripts?.result(record, ref) ?? null,
      picture: (record, ref) => crewTranscripts?.picture(record, ref) ?? null,
    },
    // And where a task runs, which the crew supervisor below decides.
    cost: (record) => taskCostOf?.(record),
    runsOn: (record) => runsOnOf(record),
    place: (record) => placeOf(record),
    computerMove: (record) => computerMoveOf(record),
    startAttempt: (taskId) => tasks.starts.startAttemptOf(taskId),
    // The crewmate's solid on the orbit: the slot its newest routing chose.
    tiers: (taskIds) => servedSlots(ledger, taskIds),
    // The window's search of earlier work reads in the record process, off this thread.
    searchClosed: host.recordProcess ? (input) => recordReader.closed(input) : undefined,
    // The summary's line under the model: the same decision, its typed columns.
    modelReason: (record) =>
      modelReasonOf(record, {
        decisions: ledger,
        pins: () => settings.getRoutingSettings().pins,
        keyOf: (ref) => tasks.resolve(ref)?.key || undefined,
      }),
    // The record's Why this model: the comparison that same decision saved (INF-1714).
    modelChoice: (record) => modelChoiceOf(record, ledger),
    // Read at a detail read, long after the slot record below is built:
    // the one model-name lookup the renderer applies too (FI3-565 piece 2).
    modelLabel: (model) => slots.nameOf(parseOfferingKey(model)),
    broadcastEvent,
    emit,
    ...(standIns.taskDeltaRows !== undefined
      ? { deltaTrigger: { rows: standIns.taskDeltaRows, bytes: BOARD_DELTA_TRIGGER.bytes } }
      : {}),
  });
  // Background jobs (R2): the exit is the wake. Routing is late-bound
  // because the agent and supervisor are built below.
  let routeJobExit: (exit: JobExit) => void = () => {};
  const shellGroups = shellGroupsOf(tasks);
  const jobs = new JobManager({
    db,
    onExit: (exit) => routeJobExit(exit),
    now: ticker.now,
    onChange: () => scheduleWorkPresentation(),
    shellGroups,
  });
  // A crewmate's transcript is its task's record: Pi's is the session file
  // itself, Claude's the app's copy under the session id the row holds,
  // else the client's own file in the account's store.
  const crewmateTranscript = createCrewmateTranscriptResolver({
    recordDirOf: (taskId) => crewmateSessionsDir(paths, taskId),
    backendOf: (accountId) => vault.backendIdOf(accountId),
    configDirOf: (accountId) => {
      try {
        return claudeStoreDirOf(vault, accountId);
      } catch {
        return undefined;
      }
    },
  });
  // The record's Activity reads what each crewmate did from the same files.
  const crewActions = new CrewActions({
    recordDirOf: (taskId) => crewmateSessionsDir(paths, taskId),
    currentSession: (record) => crewmateTranscript(record).path,
    appTools: new Set(CREWMATE_TOOLS.map((tool) => tool.name)),
  });
  crewActionsOf = (record) => crewActions.of(record);
  const timeline = new TaskTimeline({
    tasks,
    modelLabel: (model) => slots.nameOf(parseOfferingKey(model)),
    cards: cardStore,
    actions: (record) => crewActions.sourced(record),
  });
  crewSaidOf = (record) => crewActions.said(record);
  crewTranscripts = new CrewTranscripts({
    recordDirOf: (taskId) => crewmateSessionsDir(paths, taskId),
    currentSession: (record) => crewmateTranscript(record).path,
  });
  // A refresh can un-bench a quota-benched Firstmate; wired after creation.
  let onQuotaRefreshed: () => void = () => {};
  let reconcileFirstRun: () => void = () => {};
  let onCardsChanged: () => void = () => {};
  let onCaptainTurnAccepted: () => void = () => {};
  const placedWork = new PlacedWorkScores(
    db,
    settings,
    host.recordProcess ? (input) => recordReader.placed(input) : undefined,
  );
  // The quota sensor, its catalog and the readings sessions push (docs/quota.md).
  const homeQuota = startHomeQuota({
    host,
    standIns,
    db,
    vault,
    served,
    auth,
    claudeAccess: () => claudeBackend.access(),
    // A plan change can change what the account is offered: its list is read now.
    planChanged: (accountId) => void readAccount(accountId),
    broadcast: (snapshot) => {
      placedWork.observe("home", snapshot);
      onQuotaRefreshed();
      reconcileFirstRun();
      emit("inf:quota", snapshot);
    },
  });
  const quota = homeQuota.quota;
  antigravity.connect(vault, homeQuota.pushed, quota, homeQuota.noteCutOff, {
    served,
    accountsDir: paths.accountsDir,
  });
  const quotaCatalogModels = homeQuota.catalogModels;
  const { recordClaudeRateLimit, noteCutOff } = homeQuota;
  const savedQuota = quota.latest();
  if (savedQuota) placedWork.observe("home", savedQuota);
  // The crew's run-out card, once per spent allowance of an account (docs/quota.md
  // "Keep going on credits"); wired once the card stack exists.
  let onSpentAt: (piProviders: string[], deviceId?: string) => void = () => {};
  // Use saved resets on their own (docs/quota.md); wired with the saved-reset use.
  let onCreditsAt: (piProviders: string[], deviceId?: string) => void = () => {};
  let savedResetsSpent: (accountId: string) => void = () => {};
  let setKeepGoingOnCredits: CoreServices["setKeepGoingOnCredits"] = async () => {};
  // Using a saved Codex reset (docs/codex-client.md); wired once the computers' sign-ins exist.
  let savedResets: SavedResets | undefined;
  // A computer that runs work said its sign-ins: its accounts' credits lines and offers.
  let onDeviceCredits: (deviceId: string) => void = () => {};
  const homeRouting = startHomeRouting({
    onSpentAt: (piProviders, deviceId) => onSpentAt(piProviders, deviceId),
    onCreditsAt: (piProviders, deviceId) => onCreditsAt(piProviders, deviceId),
    standIns,
    settings,
    vault,
    served,
    auth,
    quota,
    placedWork,
    ledger,
    tasks,
    ticker,
  });
  const {
    availableModels,
    capabilityFor,
    slots,
    routableModels,
    decisionServedModels,
    decisionNamedModels,
    accounts,
    router,
  } = homeRouting;
  /**
   * Every model session the app opens comes from one factory per backend
   * (the session contract): a crewmate's, the question's one-shots and the
   * Firstmate seat's rolling session alike, each its role's preset. Pi's in
   * process, a crewmate's bash the host's own event-driven one (R2); Claude's
   * on the machine's own client and default login, a rolling session's record
   * in the app's own store. One watcher holds every session of both to its
   * spec's time bounds on the one clock (`session/bounds.ts`). The admission
   * gate is each factory's: a role states the steer it needs, and a backend
   * that cannot honestly deliver it refuses the session rather than degrade
   * into it.
   */
  const bounds = new BoundsWatcher(ticker);
  let bypassNoticed = false;
  const sessionFactories: SessionFactories = {
    pi: bounds.factory(
      createPiSessionFactory({
        agentDir: paths.piAgentDir,
        runBash: (input) => jobs.run(input),
        speedCapabilities: (accountId, id) =>
          accountId ? served.speeds(accountId, id) : undefined,
      }),
    ),
    claude: bounds.factory(
      createClaudeSessionFactory({
        configDir: defaultClaudeConfigDir(),
        configDirOf: (accountId) => claudeStoreDirOf(vault, accountId) ?? defaultClaudeConfigDir(),
        loginFolders: claudeLoginFolders,
        clock: ticker,
        onRateLimit: (accountId, reading) => recordClaudeRateLimit(accountId, reading),
        onServed: (accountId) => vault.noteAccepted(accountId),
        // Once a run: every Claude session meets the same policy, and the
        // captain who put the notice away has read it.
        onBypassWithheld: () => {
          if (bypassNoticed) return;
          bypassNoticed = true;
          supervisor.cards.hostCards.addClaudeBypassCard();
        },
        log: (line) => console.warn(`[claude-session] ${line}`),
        accessSettings: async () => accessFlagSettings(await readClaudeAccess()),
        ...claudeReportingDeps(),
      }),
    ),
    // Crewmates and the first mate on the person's installed Antigravity (docs/antigravity-client.md).
    antigravity: bounds.factory(antigravity.sessions(host.app.version, served, paths)),
  };
  // A clean copy `pnpm dev`'s starter started names its commit (docs/alpha.md, "Updates from source").
  const starterDir = host.app.packaged ? undefined : settingFrom(process.env, DEV_STARTER_SETTING);
  const starter = starterDir ? readStarterSession(starterDir.trim()) : null;
  // The home's devices, each named where they are taken apart below (docs/devices.md).
  const homeDevices = await startHomeDevices({
    host,
    paths,
    standIns,
    fseventsdWatched: () => fseventsdWatched,
    tasks,
    emit,
    broadcastEvent,
    // A computer's Codex and Grok lists are judged by this Mac's rail.
    protectedIds: (providerId) => slots.protectedIds(providerId),
    // Late-bound: the board's presentation refresh is set up with the crew below.
    scheduleWorkPresentation: () => scheduleWorkPresentation(),
    // The build this Mac runs, which each computer is matched to (docs/devices.md, "Matching the home's build").
    ...(starter ? { homeBuild: starterBuild(starter) } : {}),
  });
  const {
    work: workDevices,
    loadLine,
    computerResources,
    computerLoads,
    pairing: devices,
    computerResourceFeed,
    sshConnections,
    resetFarewells,
    reachOf,
    remoteLogin,
    signIns: deviceSignIns,
  } = homeDevices;
  const deviceById = (id: string) => devices.list().find((device) => device.id === id);
  // A phone that left the list drops its Diagnostics install ID
  // (docs/sharing.md, "A phone's events"); an unreadable list drops none.
  const keepPhones = () => {
    if (devices.readable()) sharing.keepPhones((deviceId) => devices.holds(deviceId));
  };
  keepPhones();
  devices.subscribe(keepPhones);
  readTaskFacts = (read) =>
    settings.readProjection(() =>
      repos.readProjection(() =>
        devices.readProjection(() =>
          deviceSignIns.readProjection(() => computerLoads.readProjection(read)),
        ),
      ),
    );
  // The browsers of tasks there, composed below with this Mac's own.
  let browsersThere: PlacedBrowsers | undefined;
  // The home's personal set, kept on each computer that runs work (docs/personal-resources.md).
  const homePersonalSet = homePersonalSetOver(settings, { now: ticker.now });
  const placed = startHomePlacedSessions({
    tasks,
    paths,
    beforeAct,
    homeDevices,
    browsers: () => browsersThere,
    sessionFactories,
    repos,
    workspace,
    // The crew is not built yet; its repair path is needed only when a branch is refused.
    folderMissing: (repoId, taskId): string =>
      supervisor.inPlaceWork.folderMissing(repoId, "branch-home", tasks.get(taskId)),
    quotaCatalogModels,
    scheduleWorkPresentation: () => scheduleWorkPresentation(),
    broadcastEvent,
    now: ticker.now,
    homePersonalSet,
    // A task there binds the account the one account rule picks there.
    selectors: () => homeRouting.selectors,
  });
  homeRouting.attachComputerSignIns(deviceSignIns, placed.accountOf.bind(placed));
  /**
   * A crewmate's account to its binding: the account's own Pi runtime, or
   * the machine's Claude login, by the account's provider. Direct injection
   * (broker phase 4): exactly one store in reach.
   */
  const crewBinder = new SessionBinder({
    runtimeFor: (accountId) => vault.runtimeFor(accountId),
    baseRuntime: auth.modelRuntime,
  });
  const usageRoutes = usageReportRoutes(paths, (taskId) => tasks.get(taskId), crewmateTranscript);
  const { usageStore, costLimitStore, appCostLimitView, recordUsage, ...usage } = homeUsage(db, {
    appLimit: () => settings.getTaskCostLimit(),
    projectLimit: (repoId) => repos.get(repoId)?.costLimit,
    isTask: (taskId) => tasks.get(taskId) !== undefined,
    hearEvents: (hear) => eventSeam.attachUsageReport(hear),
    ...usageRoutes.facts,
  });
  taskCostOf = usage.taskCostOf;
  const { notifier, someoneHere } = startHomeNotifier({
    host,
    settings,
    devices,
    relayUrl: standIns.pushRelayUrl,
    tasks,
    repos,
    cardStore,
    board: () => taskProtocol.board(),
  });
  const sourceComputer = await ownComputerName({ packaged: host.app.packaged, env: process.env });
  const homeName = (): string => devices.names.own() ?? sourceComputer;
  const sourceLocation = {
    isPackaged: host.app.packaged,
    resourcesPath: host.app.resourcesDir,
    appPath: host.app.appDir,
    version: host.app.version,
    computer: sourceComputer,
    ...(starter && !starter.edited ? { sourceCommit: starter.commit } : {}),
  };
  const source = () => readSelfSource(sourceLocation);
  const selfSourceDir = resolveSelfSourceDir({
    isPackaged: host.app.packaged,
    resourcesPath: host.app.resourcesDir,
    appPath: host.app.appDir,
  });
  const { workflowEvidence, batches, changeDelivery, githubGateway } = startHomeChangeDelivery({
    step,
    tasks,
    repos,
    forgeFor,
    accountForge: forges.accountForge,
    directions: knowledge.directions,
    placed,
    paths,
    namingRule,
    runbooks,
    ticker,
    inbox,
    broadcastEvent,
    beforeAct,
    later: {
      supervisor: () => supervisor,
      firstmate: () => firstmateForSeat,
      projectContributions: () => projectContributions,
    },
  });
  // The panels' own saved data (one plugin vehicle, Phase A) and how long each holds outside words.
  const personalStore = new PersonalStore(db);
  const panelOutside = new PanelOutsideData(paths.integrationsDir, personalStore);
  // The app's own task commands, the inbox's among them (docs/axi-commands.md).
  const axiBinDir = host.app.packaged
    ? join(host.app.resourcesDir, "axi-bin")
    : join(host.app.appDir, "resources", "axi-bin");
  // Secrets is built after the crew it raises cards through; a sign-in's key
  // and the reporting connection's headers reach it through these keys.
  let integrationSecrets: SecretsSettings | undefined;
  const integrationBrokers: SecretBroker[] = [];
  const integrationKeys: IntegrationKeys = usageRoutes.keys({
    shown: () => host.secrets !== undefined,
    reference: async (label) => integrationSecrets?.reference(label),
    keepHidden: async (input) => integrationSecrets?.keepHidden(input),
    programKeys: async () => integrationSecrets?.programKeys(),
    forgetHidden: async (ref) => (await integrationSecrets?.forgetHidden(ref)) ?? false,
    registerBroker: (broker) => {
      if (integrationSecrets) integrationSecrets.registerBroker(broker);
      else integrationBrokers.push(broker);
    },
    use: async (input) =>
      (await integrationSecrets?.use(input)) ?? { state: "unavailable" as const },
  });
  // Integrations (docs/integrations.md): every binding, the inbox and the asks.
  const {
    integrations,
    inbox: integrationInbox,
    panelAsks,
    outsideReads,
    moveKeys: moveIntegrationKeys,
  } = startHomeIntegrations({
    host,
    paths,
    standIns,
    axiBinDir,
    forgeSignIns,
    keys: integrationKeys,
    gateway: githubGateway,
    tasks,
    panelOutside,
    crew: () => supervisor,
    decisions: () => decisions,
    deleteOutside: () => savedOutsideData.deleteNow(),
    now: ticker.now,
    emit,
  });
  forges.attachIntegrations(() => integrations.changed());
  // Personal extensions: seed the workspace, compile what is there, watch it
  // (personal/homePersonal.ts); started before the supervisor because the
  // live build loop (Step 4) is the supervisor's delegate.
  const homePersonal = await startHomePersonal({
    host,
    paths,
    db,
    store: personalStore,
    repos,
    namingRule,
    knowledge,
    skillsSourceDir: selfSourceDir,
    enabled: personalPanelsEnabled,
    tasks,
    preferences,
    sql,
    integrations,
    panelAsks,
    crew: () => supervisor,
    pluginRecords,
    runbooks,
    clock: ticker,
    emit,
  });
  const { personal, panelMounts } = homePersonal;
  const credentialHealth = new CredentialHealthService({
    host: {
      listEnabled: () =>
        vault.list().flatMap((account) => (account.enabled ? [{ accountId: account.id }] : [])),
      health: (accountId) => vault.health(accountId, { refresh: true }),
      renew: (accountId, reason) => vault.renew(accountId, reason),
    },
  });
  // The decision models (decisions/homeDecisions.ts): typed, bounded questions for any module.
  const questionModels = {
    availableModels: () => decisionServedModels(),
    capabilityFor,
    quotaModels: () => quota.latestModels(),
    sessions: sessionFactories,
    // Whoever observes a typed cut-off records it on the account.
    noteCutOff,
  };
  const selectQuestionAccount = (taskId: string, piProviderId: string) =>
    accounts.selectForSpawn(taskId, piProviderId);
  const decisions = startHomeDecisions({
    paths,
    standIns,
    settings,
    vault,
    baseRuntime: auth.modelRuntime,
    adapted: { ...questionModels, namedModels: () => decisionNamedModels() },
    selectAccount: selectQuestionAccount,
    recordUsage,
    onNote: (text) => broadcastEvent({ type: "firstmate_note", text }),
  });
  // A program's ask() is answered by the person's own models, apart from
  // the decision models (programs/programQuestions.ts).
  const programQuestions = startProgramQuestions({
    paths,
    settings,
    vault,
    baseRuntime: auth.modelRuntime,
    models: questionModels,
    selectAccount: selectQuestionAccount,
    recordUsage,
  });
  // The class's first consumer (S7a): what a spawn IS, so the captain's table can route it.
  const classifier = new DecisionKindClassifier(decisions);
  const browsers = startTaskBrowsers({
    host,
    paths,
    tasks,
    workDevices,
    devices,
    cardStack: () => cardStack,
    broadcastEvent,
  });
  browsersThere = browsers?.there;
  const taskCommands = await openTaskChannel({
    host,
    paths,
    axiBinDir,
    tasks,
    jobs,
    shellGroups,
    browsers,
  });
  if (browsers) browserFactOf = (taskId) => browsers.fact(taskId);
  // Files on the captain's other computers, for every crewmate (docs/files.md).
  const files = startHomeFiles({
    paths,
    homeName,
    homeOwnName: sourceComputer,
    machines: placed,
    onThisMac: (deviceId) => devices.onThisMac(deviceId),
    work: workDevices,
    tasks,
    crew: () => supervisor,
    ...(host.setAsideProcess ? { setAsideProcess: host.setAsideProcess } : {}),
  });
  // A computer connected on an older Firstmate takes no new work: answered
  // by the devices list, which is made after the supervisor.
  const { takesNoWorkUntilUpdated } = homeDevices;
  const automaticPlacement: AutomaticPlacement = new AutomaticPlacement({
    takesNoWorkUntilUpdated,
    reachOf,
    updatingOf: homeDevices.updatingOf,
    restartingOf: homeDevices.restartingOf,
    tasks,
    resources: computerResourceFeed,
    work: workDevices,
    devices: () => devices.list(),
    router,
    repo: (id) => repos.get(id),
    catalog: quotaCatalogModels,
    protectedIds: (providerId) => slots.protectedIds(providerId),
    selectors: () => homeRouting.selectors,
    running: (record): boolean => supervisor.placement.placementRunning(record),
    eligible: (record): boolean => supervisor.placement.automaticFor(record),
    forgeSignIns: () => forgeSignIns.view().signIns,
    knownForgeHosts: () => forgeSignIns.knownHosts(),
    homeName,
    chooser: computerChooser(decisions, knowledge.directions),
  });
  // What a closed task left running on this Mac stops at its close, before
  // its working copy and temporary folder go (docs/leftover-programs.md).
  const leftoverPrograms = leftoverProgramsAt(paths.crewmatesDir, placed.keptJobs, tasks);
  const leftBehind = leftoverPrograms.leftBehind(() => loadLine.snapshot().runs);
  // Where the captain's input comes from, for a crewmate's card that needs
  // them at a named computer (docs/devices.md, "Where the captain is").
  const captainPlaces = new CaptainPlaces({
    devices: () => devices.list(),
    homeName,
    now: ticker.now,
    onPhone: () => emit("inf:window:captain-on-phone", {}),
  });
  // What a /feedback report's command reads and keeps (docs/feedback.md).
  const feedbackHost = startHomeFeedback({
    host,
    computerName: sourceComputer,
    chosenName: () => devices.names.own(),
    computers: () => computers,
    vault,
    repos,
    forgeSignIns,
    accountForge: forges.accountForge,
    secrets: () => secrets,
    integrations,
    tasks,
    timeline,
    githubGateway,
  });
  const supervisor: CrewSupervisor = startHomeCrew({
    captainPlaces,
    decisions,
    tasks,
    automaticPlacement,
    host,
    programQuestions,
    slots,
    settings,
    homePersonalSet,
    runbooks,
    sourceLocation,
    sessionFactories,
    placed,
    takesNoWorkUntilUpdated,
    reachOf,
    homeDevices,
    crewBinder,
    vault,
    classifier,
    workspace,
    repos,
    timeline,
    cardStore,
    knowledge,
    inbox,
    router,
    auth,
    selectors: homeRouting.selectors,
    recordReader,
    noteCutOff,
    costLimitStore,
    recordUsage,
    usageStore,
    paths,
    ticker,
    credentialHealth,
    forgeSignIns,
    jobs,
    computerLoads,
    ledger,
    changeDelivery,
    integrations,
    githubGateway,
    panelAsks,
    workflowEvidence,
    batches,
    forgeFor,
    leftoverPrograms,
    step,
    homePersonal,
    browsers,
    taskCommands,
    feedback: feedbackHost,
    leftBehind,
    loadLine,
    files,
    availableModels,
    quota,
    broadcastEvent,
    scheduleWorkPresentation: () => scheduleWorkPresentation(),
    notifier,
    emit,
    onCardsChanged: () => onCardsChanged(),
    later: {
      projectContributions: () => projectContributions,
      secrets: () => secrets,
      secretBrings: () => secretBrings,
      fileRules: (repoId) => scheduler.fileRules(repoId),
      port: () => computerPort,
    },
  });
  runsOnOf = (record) => supervisor.placement.runsOnFact(record);
  placeOf = (record) => supervisor.placement.taskPlace(record);
  computerMoveOf = (record) => supervisor.moves.computerMoveFacts(record);
  closingResolutionOf = (taskId) => supervisor.cards.newestResolutionForTask(taskId);
  cardStack = supervisor;
  const { secrets, secretBrings } = startSecrets({
    host: host.secrets,
    install: hostSecretsInstall(host.app),
    userData: paths.userData,
    worktreesDir: paths.worktreesDir,
    beforeUse: beforeAct,
    supervisor,
    tasks,
    emit,
    homeName,
    computerName: (device) => deviceById(device)?.name,
    approvingMac: (id) =>
      workDevices.viewSupports(id, SIGNED_SECRET_REMOVALS) &&
      devices.list().some((device) => device.id === id && device.system === "macos"),
    note: (line) => broadcastEvent({ type: "firstmate_note", ...saidLine(line), tone: "info" }),
  });
  workDevices.onViewDevice(() => emit("inf:secrets:changed", {}));
  integrationSecrets = secrets;
  for (const broker of integrationBrokers.splice(0)) secrets.registerBroker(broker);
  // A Google sign-in an earlier version kept in its own file, and the keys an
  // earlier version kept on an MCP server's line, move into Secrets now.
  void moveIntegrationKeys();
  readWorkPosture = (record) => supervisor.postures.workPosture(record);
  readWorkWaitFacts = (record) => supervisor.postures.workWaitFacts(record);
  const workPresentation = new WorkPresentation({
    tasks,
    protocol: taskProtocol,
    broadcastEvent: (event) => broadcastEvent(event),
    measured: (durationMs) => measurePass("presentation-refresh", durationMs),
    step,
  });
  holdUpdates = () => {
    const presentation = workPresentation.hold();
    const board = taskProtocol.holdPushes();
    return () => {
      // The refresh runs at the end of this event-loop turn, before the
      // board's coalescing timer, so the board includes the sweep and its
      // final derived posture.
      presentation();
      board();
    };
  };
  eventSeam.attachPresentation((event) => workPresentation.heard(event));
  scheduleWorkPresentation = () => workPresentation.schedule();
  inbox.onChange(scheduleWorkPresentation);
  // Holds may change without a task write. Reconcile on the existing host clock too.
  ticker.register("work-presentation", TICK_PERIOD_MS, scheduleWorkPresentation);
  scheduleWorkPresentation();

  // The microphone note an earlier version raised on the first hold to talk
  // is a line under the input now (docs/composer.md, "Voice"); one still on
  // the stack comes down.
  supervisor.cards.hostCards.withdrawHostCard(
    "card-voice-mic-primer",
    "microphone line under the input",
  );
  // Seed the notifier with the restored stack: cards surviving a restart are
  // old news, and only cards born after this moment ping.
  notifier.observe(supervisor.cards.ended.stack());
  // The old name's warning card, once per folder (docs/integrations.md, "The inbox").
  integrationInbox.warnOldNameThrough((card) => supervisor.cards.hostCards.raiseHostCard(card));
  // Install by talking (plugins/homePlugins.ts).
  const pluginInstaller = await startHomePlugins({
    pluginRecords,
    runbooks,
    paths,
    personalStore,
    supervisor,
    broadcastEvent,
    personal,
    preferences,
  });
  // Every door that removes one of the captain's panels (personal/panelRemoval.ts).
  const panelRemoval: CoreServices["removePanel"] = (id) =>
    removePanel(
      panelRemovalDeps({ personal, pluginInstaller, preferences, broadcastEvent, tasks }),
      id,
    );
  const { projectContributions, projectSetups, projectChanges, teamQueueLeft } = startHomeProjects({
    repos,
    tasks,
    devices: () => devices.list(),
    forgeFor,
    supervisor,
    broadcastEvent,
    notify: (notice) => firstmateForSeat?.notifyOp(notice, "agent"),
    // The scheduler starts below; a move card is only asked for later.
    automationsAbout: (projectId) =>
      scheduler.rules().filter((rule) => rule.projectId === projectId).length,
    fileRulesOf: (repoId) => scheduler.fileRules(repoId).length,
  });
  // A sign-in where projects live, as the captain meets it (PR 1.2), and
  // the first read of every sign-in, below the UI.
  forges.attachCrew({ supervisor, tasks, broadcastEvent, settings });
  // The quiet-crewmate watchdog (P4): a stalled turn surfaces instead of
  // spinning forever; escalation only, never an automatic interrupt.
  supervisor.watch.startWatchdog(ticker);
  placed.serve({
    adopt: (taskId) => supervisor.adoptPlaced(taskId),
    caughtUp: (taskIds) => supervisor.placedCaughtUp(taskIds),
    jobExit: (taskId, exit) =>
      supervisor.watch.deliverJobResult(taskId, jobExitWake(exit, "crewmate")),
    reopened: (taskId) => supervisor.placedReopened(taskId),
    toolsNow: (taskId) => supervisor.toolsNow(taskId),
    reopenModel: (taskId, machine, attach) => supervisor.reopenModel(taskId, machine, attach),
    modelKept: (taskId, machine) => supervisor.moves.keepsModel(taskId, machine),
    letGo: (taskId, now) =>
      now ? supervisor.placedLetGo(taskId, undefined, now) : supervisor.placedLetGo(taskId),
    awayCopyKept: (taskId) => supervisor.moves.tellAwayCopies(taskId),
    letGoUpdate: (deviceId) =>
      supervisor.updates.letGoReturned(deviceId, saveThereFor(workDevices, deviceId)),
  });
  // A computer with work out of reach for a minute is said once in the feed.
  ticker.register("placed-reach", TICK_PERIOD_MS, (now) => placed.tick(now));
  // Your devices, Remove and Update, and each computer's setup and update
  // cards (docs/devices.md), now that the supervisor holds the stack.
  const { computers, setup: deviceSetup } = homeDevices.attachCrew({
    supervisor,
    placed,
    repos,
    ticker,
  });
  // The boot sweep (R1): overdue parked decisions return, and time gates
  // that passed while the app was closed dispatch once, now.
  void supervisor.watch.sweepGates(ticker.now());
  // A hold that waited for this Mac's app update ends once it is installed (INF-5578).
  supervisor.holdRules.appRan(null, host.app.version);
  // Fleet hygiene (interaction P0, WI-7): closed rows still holding a
  // worktree, and worktree directories no record explains, retire it with
  // their unlanded work saved first; leftover task branches are reported
  // as one feed line - never deleted.
  void supervisor.watch.reconcileFleetHygiene().catch((caught) => {
    console.warn("[fleet] reconciliation failed:", caught);
  });
  // Warm pool: returns a quit interrupted finish, and idle trees past the
  // pool's budget or age are retired (into the trash swept next).
  workspace.sweepPool();
  // Retired worktrees a quit left half-deleted finish deleting, below the UI.
  workspace.sweepTrash();
  // What a closed task left on disk goes on its owners' clocks (docs/task-retention.md).
  const keptFiles = startHomeTaskFiles({
    paths,
    tasks,
    placed,
    workspace,
    leftoverPrograms,
    workDevices,
    ticker,
    settings,
    outsideReads,
  });
  const flagship = new Flagship({
    vault,
    settings,
    quota,
    baseRuntime: auth.modelRuntime,
    // Every seat-binding decision is an account row on the one ledger.
    decisions: ledger,
  });
  // The dev-only local seat (roadmap 1.7, docs/local-orchestrator.md): an
  // unpackaged checkout may point the Firstmate - only the Firstmate - at a
  // local OpenAI-compatible endpoint. The resolver answers nothing for a
  // packaged build whatever the environment says, so the release carries
  // no way to re-point its orchestrator.
  // The row (Settings -> General, dev only) and the environment make the
  // same choice; a later write hands the Firstmate its new seat, and it
  // binds at an idle boundary like an explicit pin.
  let firstmateForSeat: FirstmateAgent | undefined;
  const localOrchestrator = new LocalOrchestratorService({
    isPackaged: host.app.packaged,
    env: process.env,
    paths,
    settings,
    broadcastEvent,
    onSeat: (seat) => firstmateForSeat?.setLocalOrchestrator(seat),
  });
  const localSeat = await localOrchestrator.boot();
  // Persistent cron prompts (R3) wake the first mate through the inbox, late-bound as it is built
  // below; the scheduler follows each delivery's row, and runbooks bring the heartbeat's rule.
  let notifyFirstmate: (wake: TypedWake, origin: "scheduled") => number | null = () => null;
  const { scheduleStore, eventScreenOffer, scheduler, projectFiles } = startHomeAutomation({
    db,
    decisions,
    supervisor,
    broadcastEvent,
    notifyFirstmate: (wake, origin) => notifyFirstmate(wake, origin),
    inbox,
    now: ticker.now,
    tasks,
    integrations,
    integrationInbox,
    runbooks,
    repos,
    defaultBranchHead: async (repoDir, fetch) =>
      (await workspace.dispatchBase(repoDir, "origin", { fetch })).sha,
  });
  const decisionUses = { db, tasks, models: decisions, settings, ticker };
  const corrections = startCorrections({
    ...decisionUses,
    inbox,
    cards: cardStore,
    supervisor,
    knowledge,
    repos,
  });
  const tagging = startTaskTagger({ ...decisionUses, broadcastEvent });
  const firstmate = startHomeFirstmate({
    step,
    corrections,
    workDevices,
    computers,
    ownKeyAt: (address) => devices.ownKeyPlacedIn(address),
    homeComputerName: homeName,
    host,
    runbooks,
    paths,
    inbox,
    ticker,
    settings,
    onCaptainTurnAccepted: () => onCaptainTurnAccepted(),
    forges,
    integrations,
    secrets,
    sharing,
    auth,
    flagship,
    quota,
    antigravity,
    vault,
    setKeepGoingOnCredits: (...args) => setKeepGoingOnCredits(...args),
    redeemSavedReset: (accountId, options) => {
      if (!savedResets) throw new Error("Infinitary is still starting.");
      return savedResets.use(accountId, options);
    },
    setUseSavedResets: (accountId, on, options) => {
      if (!savedResets) throw new Error("Infinitary is still starting.");
      return savedResets.setUseSavedResets(accountId, on, options);
    },
    savedResetsSpent: (accountId) => savedResetsSpent(accountId),
    broadcastEvent,
    sessionFactories,
    localSeat,
    routing: homeRouting,
    slots,
    homeQuota,
    repos,
    supervisor,
    tasks,
    batches,
    knowledge,
    scheduler,
    keptJobs: placed.keptJobs,
    selfSourceDir,
    source,
    sourceLocation,
    noteCutOff,
    recordUsage,
    ledger,
    preferences,
    personal,
    pluginInstaller,
    panelMounts,
    projectSetups,
    projectChanges,
  });
  firstmateForSeat = firstmate;
  notifyFirstmate = (wake, origin) => firstmate.notifyOp(wake, origin);
  homePersonal.attachFirstmate((wake) => {
    firstmate.notifyOp(wake, "agent");
  });
  homeDevices.cardAdds.attach((wake) => firstmate.notifyOp(wake, "agent"));
  const observeFseventsd = startHomeFseventsd({
    homeName,
    app: host.app,
    watched: () => fseventsdWatched,
    supervisor,
    settings,
    standIns,
    homeDevices,
  });
  attachComputerNotices(homeDevices, {
    tasks,
    moves: supervisor.moves,
    here: leftBehind,
    work: workDevices,
    notify: (wake) => notifyFirstmate(wake, "scheduled"),
    inbox,
    observeDaemon: observeFseventsd,
    onHomeMac: (id) => homeDevices.pairing.onThisMac(id),
    broadcast: broadcastEvent,
  });
  // The freeze recorder, in alpha builds only (docs/freeze-recorder.md).
  const freezeRecorder = startHomeFreezeRecorder({
    host,
    paths,
    build: () => readSelfSourceIdentity(sourceLocation),
    steps: passSteps,
    projects: () => repos.list(),
    notify: (wake) => notifyFirstmate(wake, "scheduled"),
  });
  holdSeat = (accountId) => firstmate.holdSeatFor(accountId);
  if (!options.paused) {
    scheduler.start(ticker);
    projectFiles.start(ticker);
  }
  const savedOutsideData = startHomeSavedOutsideData({
    paths,
    outsideReads,
    panelOutside,
    tasks,
    integrations,
    claudeLoginFolders,
    settings,
    firstmate,
    supervisor,
    placed,
    scheduleStore,
    inbox,
    ticker,
  });
  // Before boot recovery: its cut-off sweep reads accounts through it.
  const providerViews = () => providerViewsOf(vault, auth, [claudeBackend, antigravity.backend]);
  const computerPort = computerPortOf(
    {
      providers: providerViews,
      forges: forgeSignIns,
      vault,
      homeQuota,
      upkeep: { served, settings, slots, firstmate, sessions: supervisor.sessions, emit },
      firstRun: () => firstLaunch.firstRun,
      now: ticker.now,
      copies: homeCopiesOf(tasks, workspace),
    },
    { signIns: deviceSignIns, reachOf, versions: workDevices, copies: placed.copies },
  );
  if (!options.paused) ticker.start();
  // R2 wakes: a job exit reaches its owner - the agent through the durable
  // inbox, a crewmate as its next turn. Jobs interrupted by the last quit
  // are reported honestly, once.
  routeJobExit = (exit) => {
    if (exit.ownerId === "firstmate") {
      // The `[fm-op]` label stays: it is the wording the Firstmate's prompt
      // names for host operations and only the model is served it (Observe,
      // a dev-only surface, is the one place a person can read it). Origin
      // is the `agent` stamp, never the label.
      firstmate.notifyOp(jobExitWake(exit, "firstmate"), "agent");
    } else {
      supervisor.watch.deliverJobResult(exit.ownerId, jobExitWake(exit, "crewmate"));
    }
  };
  // Boot recovery (bootRecovery.ts): safe mode and the jobs the last quit
  // stranded are said once each, then the cut-off, inbox and idle sweeps
  // run, and wakes parked on the retired supervision lane go to the first mate.
  if (!options.paused)
    recoverAtBoot({
      enteredSafeMode,
      jobs,
      tasks,
      supervisor,
      inbox,
      now: ticker.now,
      broadcastEvent,
    });
  // The Claude accounts' own cards (docs/claude-client.md): the one sign-in
  // an account connected before the update is asked for, the move by itself
  // of work on a Claude account that ran out to a same-side one with room,
  // and the offer to move work that would cross between work and personal.
  const claudeMoveFailed = (taskId: string, from: string, error: unknown) =>
    broadcastEvent({
      type: "firstmate_note",
      ...saidLine(
        said("crewmateClaudeRunOutMoveFailed", {
          from,
          detail: error instanceof Error ? error.message : String(error),
        }),
      ),
      taskId,
    });
  const claudeCardIds = () => deviceSignIns.view().map((computer) => computer.deviceId);
  const claudeCards = startClaudeAccountCards({
    computerIds: () => claudeCardIds(),
    computers: () => computerPort,
    selectors: () => homeRouting.selectors,
    tasks,
    boundAccount: (record) =>
      record.deviceId
        ? placed.accountOf(record.deviceId, record.id)
        : (record.accountId ?? undefined),
    servedModel: (taskId) => router.servedChoice(taskId)?.model,
    switchAccount: (taskId, accountId, ranOut) =>
      supervisor.moves.switchAccount(taskId, accountId, ranOut),
    couldNotMove: claudeMoveFailed,
    cards: supervisor.cards.hostCards,
    ticker,
  });
  const syncClaudeCards = claudeCards.sync;
  // The sign-in-again card, only from proof, on every computer (needsReauth.ts).
  const syncSignInAgain = () =>
    syncSignInAgainCards(claudeCardIds(), computerPort, supervisor.cards);
  tasks.onChange(claudeCards.tasksChanged);
  // A cut-off recorded or cleared is heard now, not at the next tick: a
  // held lane goes on the moment its account serves again, and so does a
  // paused seat.
  vault.onCutOffChange(() => {
    scheduleWorkPresentation();
    supervisor.reconcileCutOffs();
    firstmate.onCutOffChanged();
    syncClaudeCards();
  });
  // A changed login (the machine's Claude login switched, say): what the old
  // login was refused or read is not this account's any more, so its saved
  // refusals and last reading go and a new reading is taken now
  // (docs/quota.md "A changed login"). Health and allowance share the
  // same store reader; there is no separate focus-time identity check.
  vault.onLoginChange((accountId) => homeQuota.forgetLogin(accountId));
  // So is one a computer that runs work names on its own sign-ins; its
  // setup card reads them too, and a task waiting for a sign-in there
  // starts now rather than at the next tick.
  homeDevices.attachSignIns(
    (deviceId) => {
      const reading = deviceSignIns.lastSaid(deviceId)?.quota;
      if (reading) placedWork.observe(deviceId, reading);
      onDeviceCredits(deviceId);
      scheduleWorkPresentation();
      supervisor.reconcileCutOffs();
      deviceSetup.signInsChanged(deviceId);
      supervisor.placement.deviceSignInsChanged(deviceId);
      syncClaudeCards();
      syncSignInAgain();
    },
    (deviceId, accountId) => claudeCards.signInEnded(accountKey(deviceId, accountId)),
  );
  firstmate.pokeInbox();
  // Models a read brought in or took away, seeded and said once each (modelNews.ts).
  const reconcileActivation = () =>
    reconcileModelNews({
      vault,
      served,
      slots,
      providerName: (providerId) => flagship.providerNameOf(providerId),
      note: (text) => broadcastEvent({ type: "firstmate_note", text }),
    });
  const credits = startHomeCredits({
    homeQuota,
    vault,
    quota,
    deviceSignIns,
    computerPort,
    cards: supervisor.cards.hostCards,
    models: decisions,
    version: host.app.version,
    broadcastEvent,
  });
  const { creditsCards, autoSavedResets } = credits;
  setKeepGoingOnCredits = credits.setKeepGoingOnCredits;
  savedResets = credits.savedResets;
  onSpentAt = credits.onSpentAt;
  onCreditsAt = credits.onCreditsAt;
  savedResetsSpent = credits.savedResetsSpent;
  onDeviceCredits = credits.onDeviceCredits;
  onQuotaRefreshed = () => {
    const snapshot = quota.latest();
    syncSignInAgain();
    creditsCards.readHere(snapshot);
    autoSavedResets.read();
    syncClaudeCards();
    firstmate.onQuotaRefreshed();
    // A refresh may clear a quota-reset gate (R1).
    void supervisor.watch.sweepGates(ticker.now());
    reconcileActivation();
  };
  // The low-frequency liveness sweep (broker refresh posture): a
  // harness-owned auth status read per enabled account on app start and
  // daily - keeps idle Pi tokens warm. Cards for a dead credential come
  // from the quota snapshot's proof, not from !connected.
  const sweepAccountLiveness = async () => {
    await vault.sweepLiveness().catch(() => []);
  };
  reconcileActivation();
  // A settled read moved what an account serves: the catalog routing walks
  // is rebuilt over the last snapshot (no fetch), then the lists and news.
  onCatalogSettled = () => {
    quota.recatalog();
    reconcileActivation();
    reconcileFirstRun();
  };
  // The runtime catalog reads (docs/model-lists.md): started, never awaited,
  // and only once the sweep has refreshed which accounts are connected.
  // Claude's catalog read takes the store slot; a rejected allowance read
  // during it defers until the next reading rather than queueing a refresh.
  void sweepAccountLiveness().then(() => {
    reconcileActivation();
    reconcileFirstRun();
    void served.refreshAll();
    // Antigravity's offers are the program's answer, asked with no conversation.
    void antigravity.checkOffers();
  });
  // The first launch and the startup note (firstLaunch.ts).
  const firstLaunch = startFirstLaunch({
    host,
    paths,
    standIns,
    settings,
    routing: { routableModels, availableModels },
    flagship,
    localOrchestrator,
    vault,
    auth,
    firstmate,
    tasks,
    cards: cardStore,
    repos,
    hasConnections: () => integrations.hasConnections() || devices.mayHoldDevices(),
    supervisor,
    sharing,
    deviceSetup,
    now: ticker.now,
    emit,
  });
  reconcileFirstRun = () => firstLaunch.reconcile();
  onCardsChanged = () => firstLaunch.cardsChanged();
  onCaptainTurnAccepted = () => firstLaunch.captainTurnAccepted();
  eventSeam.attachFirstLaunch(() => firstLaunch.crewmateStarted());
  firstLaunch.begin();
  const livenessInterval = setInterval(
    () => {
      void sweepAccountLiveness().then(() => {
        reconcileFirstRun();
        return served.refreshAll();
      });
    },
    24 * 60 * 60 * 1000,
  );
  // A model a connected account's provider publishes reaches its lists while
  // the app stays open (docs/model-lists.md, "Where "served" comes from").
  const catalogInterval = setInterval(() => {
    void refreshCatalogs({ clientLists: true });
    void antigravity.checkOffers();
  }, CATALOG_REFRESH_EVERY_MS);
  const observe = new ObserveService({
    enabled: isObserveEnabled({
      packaged: host.app.packaged,
      version: host.app.version,
      env: process.env,
    }),
    db,
    tasks,
    settings,
    repos,
    liveStatus: () => ({
      firstmateBusy: firstmate.isBusy(),
      firstmateModel: firstmate.modelRef(),
      firstmateSessionFile: firstmate.sessionFile(),
    }),
    crewmateTranscript,
    cardThreads: (sessionId) => supervisor.cards.observeThreads(sessionId),
  });
  eventSeam.attachObserve((event) => observe.onEvent(event));
  if (!options.paused) {
    quota.start();
    // The daily read of each phone's box of letters (docs/phone-push.md, "Letters").
    notifier.start();
  }
  const updateChecker = createInstalledUpdateChecker({
    app: host.app,
    ...(host.macUpdates ? { macDriver: host.macUpdates } : {}),
    openExternal: (url) => host.openExternal(url),
    ...(host.relaunch ? { relaunch: host.relaunch } : {}),
    ...(host.endForInstaller ? { endForInstaller: host.endForInstaller } : {}),
    // This computer's crew saves its running work before an update
    // replaces the copy (docs/alpha.md, "Saving work before an update").
    work: sayingLetGo(
      {
        save: (options) => supervisor.updates.saveForUpdate(options),
        release: () => supervisor.updates.releaseUpdate(),
        resuming: () => supervisor.updates.resumingAfterUpdate(),
      },
      (fact) => broadcastEvent({ type: "firstmate_note", ...saidLine(fact) }),
    ),
  });
  return {
    paths,
    someoneHere,
    recordDatabase: db,
    cardFiles: homeCardFileReads((cardId) => cardStore.get(cardId), paths, files),
    cardDrafts: new CardDrafts(db, (draft) => emit("inf:cards:draft", draft)),
    captainPlaces,
    timeline,
    auth,
    vault,
    setKeepGoingOnCredits: (...args) => setKeepGoingOnCredits(...args),
    claudeSignInEnded: claudeCards.signInEnded,
    redeemSavedReset: (accountId, options) => {
      if (!savedResets) throw new Error("Infinitary is still starting.");
      return savedResets.use(accountId, options);
    },
    setUseSavedResets: (accountId, on, options) => {
      if (!savedResets) throw new Error("Infinitary is still starting.");
      return savedResets.setUseSavedResets(accountId, on, options);
    },
    codexSignedIn: (accountId) => vault.codexSignedIn(accountId),
    flagship,
    scheduler,
    projectFiles,
    ticker,
    step,
    jobs,
    shellGroups,
    providerViews,
    computerPort,
    availableModels,
    slots,
    servedModels: served,
    decisions,
    eventScreenOffer,
    corrections,
    tagging,
    stopLivenessSweep: () => {
      clearInterval(livenessInterval);
      clearInterval(catalogInterval);
      // The daily read of each phone's box of letters (docs/phone-push.md, "Letters").
      notifier.stop();
      return usageRoutes.stop(() => usage.usageReporter.stop());
    },
    stopWorkPresentation: () => workPresentation.dispose(),
    supervisor,
    tasks,
    taskProtocol,
    firstmate,
    firstRun: firstLaunch.firstRun,
    localOrchestrator,
    observe,
    crewLive,
    usage: { ...usageReads(usageStore, slots, recordReader), ...usageRoutes.reads },
    costLimit: {
      view: () => appCostLimitView(),
      set: (limit) => {
        settings.setTaskCostLimit(limit);
        return appCostLimitView();
      },
    },
    pluginFetch: createMediatedFetch(),
    sql,
    recordReader,
    personal,
    removePanel: panelRemoval,
    panelMounts,
    ...(browsers ? { browsers } : {}),
    ...(taskCommands ? { taskCommands } : {}),
    launchWatch,
    repos,
    projectSetups,
    projectContributions,
    projectChanges,
    teamQueueLeft,
    batches,
    workspace,
    forges: forgeSignIns,
    integrations,
    integrationInbox,
    secrets,
    secretBrings,
    savedOutsideData,
    keptFiles,
    devices,
    ownComputerName: sourceComputer,
    settledBeforeAct,
    computers,
    inviteDevice: homeDevices.inviteDevice,
    appBundle: () => homeDevices.appBundle,
    farBuild: homeDevices.farBuild,
    // The committed source a computer matched to this run from source builds.
    homeSource: () => (starter ? homeSourceOf(starter) : null),
    remoteLogin,
    cardAdds: homeDevices.cardAdds,
    nearbyMacs: homeDevices.nearbyMacs,
    homeAnnouncement: homeDevices.homeAnnouncement,
    ...(homeDevices.phoneDoor ? { phoneDoor: homeDevices.phoneDoor } : {}),
    privacyWatch: homeDevices.privacyWatch,
    freezeRecorder,
    sshConnections,
    resetFarewells,
    workDevices,
    computerResources,
    computerResourceFeed,
    loadLine,
    computerLoads,
    automaticPlacement,
    placed,
    keptRunning: keptRunningAt(placed.keptJobs, workDevices, devices, homeName),
    leftovers: leftoverPrograms,
    deviceSignIns,
    forgeChanges: forges.changes,
    forgeProjects: forges.projects,
    forgeProjectsListed: forges.projectsListed,
    broadcastEvent,
    activityRun: eventSeam.activityRun,
    quota,
    // Opening Settings reads each account's list unless it was tried in the
    // last ten periods (ten minutes in a packaged app); nothing waits on it.
    allowanceOpened: () => {
      void readStale(SETTINGS_READ_GAP_TICKS * ticker.periodMs);
      return antigravity.opened();
    },
    checkModels: (accountId) => antigravity.checkModels(accountId, checkAccount),
    settings,
    notificationsSwitched: () => notifier.switched(),
    runbooks,
    preferences,
    sharing,
    activity,
    knowledge,
    updateChecker,
  };
}
