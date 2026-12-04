# The Antigravity client

Infinitary runs crewmates and the first mate on a person's Google AI plan through the Antigravity program they installed (`agy`), in its mode for other apps, `agy acp`.
The captain granted this exception to the rule that every supported subscription runs through Pi (`docs/principles.md`); Claude is the other exception (`docs/claude-client.md`).
Every Antigravity touchpoint stays behind `src/core/antigravity/`.

## Google's terms

Google's Antigravity terms (`https://antigravity.google/terms`) let another app run Antigravity unchanged, for example as a subagent, which is how Infinitary uses it.
A use Google judges against its terms can cost the person their Antigravity access, which they can appeal, and leaves their Google account alone.
Google's FAQ (`https://antigravity.google/docs/faq`) still says other apps may not use an Antigravity sign-in, so the sign-in names both and says the FAQ lags the terms.

## What it may and may not do

The program holds the person's Google sign-in, and only the program uses it.
Infinitary never reads the program's saved sign-in, never calls Google itself, never names itself as another client, never switches the program's sign-in unless the person asks ("Signing in"), and never touches its AI credits setting.
It names itself `infinitary` in the protocol's `initialize`.
It offers Gemini models only: a session moves off a non-Gemini default to a Gemini model the sign-in offers, and refuses a non-Gemini model asked for by name.
A program that lists no models keeps its own model only when that one is Gemini.
Startup ends by confirming the model: the model the program said last, by a reply or a model update for the conversation being opened, counted in the order their lines arrive (`onAnswer` on `AcpConnection.request`), must be the chosen Gemini one, or no prompt is sent.
Each conversation confirms its own model: what the program said for a conversation it failed to reopen, or for any other, counts for nothing.
A model selector's answer names its current model, so one that names another model is refused with the Gemini-only words, and one that names none confirms nothing and is refused as unconfirmed; `session/set_model` answers nothing, and its success is the switch.
When the program moves a conversation to another model on its own, the session ends a running turn at once with the Gemini-only words and stops the program, so the next prompt starts it again and chooses a Gemini model or refuses.
An unsafe data reader never runs on Antigravity: its session must be fenced to reads (`docs/agents-reach.md`), which the program's own tools cannot be, so routing leaves Antigravity's models out for a reader (`providerFencesReaders`) and the factory refuses a fenced session before the program starts.
Tests use scripted stand-ins for the program (`tests/helpers/agyStandIn.ts` for `agy acp`, `tests/helpers/agyCommandStandIn.ts` for its sign-in and usage report), never a real Google sign-in.

## Finding and starting the program

The app ships and downloads no program.
`resolveAgyExecutable` looks in `~/.local/bin`, `/opt/homebrew/bin` and `/usr/local/bin`, then the search path of the host's environment, and never runs a path inside the app's own archive.
The program's documentation does not name where its installer puts `agy`, so those folders are the usual install homes, not a documented promise.
A crewmate's session starts `agy acp` in the task's working copy with the task's shell environment (`withTaskShell`); the first mate's starts it in the seat's neutral folder as the seat's custom agent ("The first mate's seat").
A crewmate's program must be 1.5.1 or later, the release that fixed cancel and resume after 1.5.0 added `agy acp`, and must reach MCP servers over HTTP.
The installed program (1.5.6) names no MCP capability in its `initialize` answer, yet lists an HTTP tool server's tools before it answers `session/new`; so a program that says it serves HTTP is trusted, and for a crewmate any other must list the tools when the conversation opens (`AcpToolServer.takeListed`).
The seat's program must name its version as 1.5.20 or later, the version its custom agent was checked on; it reads its tool server from its own folder's config, and must list it, whatever it advertises, before the seat sends work ("The first mate's seat").
A missing program, an older one, one that says it has no MCP over HTTP or never lists the tools, and a signed-out one (the protocol's `auth_required`) each refuse the session with plain words (`ANTIGRAVITY_WORDS`).

## The protocol

The Agent Client Protocol is JSON-RPC 2.0, one message per line on the program's stdin and stdout (`acpConnection.ts`).
A session opens with `session/new`, or reopens its recorded conversation with `session/resume` (or `session/load` on a program that offers only that), and chooses its model and thinking level with `session/set_config_option`.
Each of those exchanges, and `initialize`, waits two minutes at most for the program's answer; a program that stays silent is stopped and the session refused, so a hung program never holds the task.
A recorded conversation the program cannot reopen starts a new one; the session then names the new conversation, and the crew carries it as a conversation that could not be reopened: a note on the task's record, and the restart notice with the brief on its first prompt (`CrewSessions.openCrewmate`).
A turn is one `session/prompt`; the program streams `session/update` notifications for words, thinking and tool calls, and answers the prompt with its stop reason and usage.
Every permission question a crewmate's program asks is answered with its allow-once option, as a Claude crewmate runs with its permissions skipped; the seat answers only for its own tools ("The first mate's seat").
Allow-always is taken only when the program offers no allow-once, since a remembered grant could leave rules in the person's Antigravity settings or the working copy.
A stop is `session/cancel`; a program that does not end the turn within ten seconds is stopped, and its exit ends the turn.

## The app's tools

The app's tools reach the program as an MCP server on this computer's loopback (`acpToolServer.ts`), named `infinitary`, with the same names, descriptions and schemas Pi and Claude serve.
Each session's server has its own 256-bit key, handed to a crewmate's program only inside `session/new`, `session/resume` or `session/load`, and to the seat's in its own folder's config ("The first mate's seat"), never on a command line.
A request without the key, one naming another host, or one carrying an origin is refused before it is read, the task channel's rules (`docs/axi-commands.md`).
Each call is checked against its tool's schema before it runs.

## Instructions

The protocol has no field for a system prompt, so the crewmate's instructions arrive at the head of its conversation's first prompt, and again at the head of the next prompt after they change.
The same session's conversation, reopened after the program stops, holds what it was sent already.
A new session that reopens a recorded conversation, as after an app restart, serves them again, since the earlier session's instructions and staged skill folders may be gone.
The instructions carry the working copy's own instruction file (`AGENTS.md`, else `CLAUDE.md`) and its project skills, read through `src/core/session/projectResources.ts` as Pi and Claude read them.
With the personal opt-in on, the instructions also carry the person's own instructions and skills, read through `src/core/session/personalResources.ts` as Pi and Claude read them.
Even then, the crewmate is told not to use the tools of MCP servers the program loads from the person's own Antigravity folder (`ANTIGRAVITY_PERSONAL_MCP`), since Pi and Claude never offer personal MCP servers either.
With it off, nothing the program documents for `agy acp` stops it loading the rules, skills, hooks and MCP servers in the person's own Antigravity folder (`~/.gemini`): its custom agent settings that leave them out (`inheritCustomizations`) apply only to an agent file in a folder it scans, and hooks load regardless.
The app writes nothing into that folder or the working copy, so the crewmate is instead told to leave those rules, skills and servers alone (`ANTIGRAVITY_PERSONAL_OFF`); that is an instruction, not a block.
The first mate's seat leaves them out in fact, by running in a folder of its own ("The first mate's seat").
Runbook skills are written beside the record and listed in the instructions with where each one's `SKILL.md` is, after the project and personal skills, leaving out any a skill before them names.

## The record

The app keeps its own record of each conversation in the Pi session dialect (`antigravityRecord.ts`), so every reader of a rolling session reads it through `src/core/storage/sessionReader.ts` with nothing of its own.
It never reads the program's own conversation store.
The task keeps the conversation's id as its resume token, `antigravity:<id>`, so a Claude conversation's id never reopens as an Antigravity one.
The record file is named by the id without its prefix, `<id>.jsonl` in the task's sessions folder, and the task names that file (`recordNameOf`, `src/core/session/session.ts`).

## What it can deliver

`ANTIGRAVITY_CONTROL_PROFILE` says what the seat's session honestly delivers, and `ANTIGRAVITY_CREW_PROFILE` a crewmate's.
A crewmate's steer waits for its next turn (`followup-queue`), since a steer into a running turn was checked on the seat's custom agent alone.
On the seat a steer is native: it is another `session/prompt` sent while the turn runs.
The program answers the earlier prompt at once with `end_turn` and no usage, takes the steer into the running turn, and answers the steer's prompt when the turn ends, and the last prompt's answer ends the turn.
The session reads each steer the program took (`input_read`) only when the turn ends well; a steer the program refused, one in a turn that failed or was cut, and one with no turn running go back to their owner unread (`takeUndeliveredSteers`), which delivers them again.
A steer the program refuses after it already ended the turn with usage leaves that end standing: the turn keeps its work and only the steer goes back.
The only typed failure is the `refusal` stop, read as a spent plan; every other failure is prose.
Background work runs inside the program, out of the host's sight.

## The first mate's seat

The seat (`builtins: "none"`, `seatSessionSpec`) runs as a custom agent of the program's own, `infinitary-firstmate`, in a folder the app owns, `firstmate/antigravity` in the app's data folder, which the program reads as its home (`agy acp --gemini-dir <folder> --agent infinitary-firstmate`).
Its sign-in is the same: the program keeps it in the system keychain, not in its home folder.
The agent's file (`config/agents/infinitary-firstmate/agent.md`) leaves out the program's own tools (`excludeDefaultComponents`) and the person's own rules, skills and hooks (`inheritCustomizations: false`), and its body is the seat's base prompt, the agent's whole system prompt.
The app's tool server is named in the folder's `config/mcp_config.json`, with every tool loaded up front (`tools: {<name>: {eager: true}}`); a server named in `session/new` stays hidden from such an agent, and without loading up front the model sees one generic MCP caller instead of the app's tools.
The program reads that file's headers literally, so the key is written into it, in a folder and file only this user can read, rewritten each time the program starts.
The program offers the agent the app's tools and its own resource readers and background-task manager, which nothing can start a task from; no shell, file or web tool.
A program that cannot load the agent falls back to its default agent with all of its own tools, and says so only in words, so the seat establishes the agent before it sends any work, and refuses to open otherwise.
It opens only on 1.5.20 or later.
The agent names its slash commands (`available_commands_update`): the custom agent names only `plan`, `grill-me` and `learn`, and the default agent also names its own components and skills, so a command outside those three refuses the seat with plain words (`ANTIGRAVITY_WORDS.notIsolated`).
The list must name at least one command, each by name; a missing or malformed list refuses the seat too.
A reopened conversation names its commands as it reopens and keeps the agent it was made with; a new one names them only once a prompt arrives, so the seat sends it a fixed opening prompt with none of the captain's words and cancels it as soon as the commands arrive.
That opening must end `cancelled` with no words, thinking, tool, permission question or reported usage from the program; any other end refuses the seat.
The seat's tool server lists its tools from launch but runs none until the seat sends a turn's own prompt (`AcpToolServer.hold`), and every permission question while the seat starts is refused, so nothing the opening asks for runs; a call that reaches the held server, even one the program never mentions over the protocol, refuses the seat (`AcpToolServer.refused`), checked as the seat opens, again once its model is chosen, and again just before its first turn is sent, after its thinking is set.
The seat also needs the program to have listed the app's tool server by then.
Inside a turn, a tool that is neither the app's (`mcp_infinitary_<name>`) nor one of those three is refused when the program asks about it and stops the turn; one the program reports without asking also stops the turn, though what the program already ran stays done.
The seat reads no Google content, nor any other kind kept for a while: Antigravity keeps the first mate's conversation in its own history, which deleting words from outside cannot reach, so those reads are refused for the first mate while its seat runs here, and such words read before a switch are replaced with a note in whatever the seat sends the program; a crewmate still reads them ([Task retention](task-retention.md#words-from-outside)).
The prompt carries only the captain's served text, at the head of the first prompt and again after it changes.
The seat keeps two stores: the app's own record of its conversation in the Pi dialect (`firstmate/sessions`, as for a crewmate, "The record"), and the program's own conversation, in the seat's folder, which it resumes by the program's id (`firstmate-antigravity-session`).
Forget clears that id and removes the folder with the seat's other transcripts.
The program has no setting for a model request's output or the number of requests in a turn, so the session counts them: a turn stops at `maxModelTurns` model requests, counted from the first words after each round of tool answers, and at `maxOutputTokens` times four characters of words and thinking in one request.
Such a stop is the turn's end whatever the program answers while its cancel is on the way, a finished turn or an error included.
A thinking level the owner asks for a turn is set before its prompt (`thinking.perTurn`).
A turn the program ends with no usage ended on a failure it said in words, such as a quota error; on the seat that turn fails with those words.

## Signing in

Antigravity serves crewmates and the first mate in the catalog (`google-antigravity`, `src/shared/providers.ts`), backed by `AntigravityAuthBackend` (`antigravityAuth.ts`), and the seat stands on its `antigravity-login` binding (`SEAT_BINDINGS`).
Its chip is off, with "install Antigravity first", on a computer without the program.
Pressing it shows Google's terms before anything starts, in the catalog entry's own words (`signInWarning`, `ANTIGRAVITY_SIGN_IN_WORDS` in `src/shared/antigravity.ts`): five sentences (what runs where, who holds the sign-in, what the terms allow, what a breach costs, and that the FAQ lags the terms), links to Google's terms and FAQ, and "Sign in with Google" beside "Not now" (design skill `components/core/ConnectChips`).
Only "Sign in with Google" starts the program's sign-in, and it first asks the program whether it is signed in already (`checkSignIn`, `antigravitySignInCheck.ts`).
The check runs `agy acp --gemini-dir <folder>` in a folder of the account's own in the vault, never the person's own Antigravity folder, with the program's automatic update off and its account line hidden, as the allowance runs ("The allowance").
It sends `initialize`, then `session/new` with no tool servers, then `session/close`, and stops the program; it sends no prompt, so it spends nothing of the plan, takes 20 seconds at most, and removes its folder afterwards.
Only an opened session counts as signed in: the account is added at once with no Google page, and the program's models from that session go to `AntigravityOffers` as a session's do ("The model list").
The program answers a missing, expired or revoked sign-in with the protocol's `auth_required` (-32000); that, the time limit, an exit, or any other answer runs the program's own sign-in, `agy acp --login`.
The row names the plan tier the opened session reported (`_meta.antigravity.tier.name`, such as Antigravity Starter Quota), kept in the account's folder (`antigravity-tier.json`), and never the Google address.
The row's menu offers "Sign in with another Google account" (`inf:accounts:sign-in` with `another`), which runs `agy acp --login` with no check and forgets the tier; its line says it also switches the account the person's terminal Antigravity uses, since the program keeps one sign-in for the whole user.
The background offer check runs the same exchange with no sign-in after it ("The model list").
The program opens no browser: it prints Google's sign-in link and waits on its stdin for the code Google's page shows after the person signs in.
The app opens that link in the browser, also shows it in the sign-in's aside, and asks for the code in one prompt, which it writes to the program's stdin; the program's exit says whether it signed in.
Stopping the sign-in stops the program.
The program keeps one sign-in for the whole user, so the vault keeps one Antigravity account at most and runs one sign-in at a time (`MachineLogins`, `src/core/pi/machineLogins.ts`), as it does for Claude.
Removing the account never signs the program out.
Apart from the check on the person's press, nothing asks whether the sign-in still holds: a session that meets the protocol's sign-in error, at any step while its conversation opens or reopens or during a turn, records the typed `signed_out` cut-off (`onCutOff` when no turn exists yet to carry it), which withholds the account until its row's Sign in runs again (`docs/quota.md`, "Typed cut-offs").
That Sign in checks first too, so a program signed in again from the terminal clears the cut-off with no Google page; the program's live answer, not a refused login, decides.

## The model list

An Antigravity account serves the shipped Gemini list (`ANTIGRAVITY_MODELS`, `antigravityModels.ts`) until the program has named the models it offers that sign-in.
Each session hands over the models the program offered when its conversation opened, and `AntigravityOffers` keeps the Gemini ones as the account's list, read by the served-models catalog (`docs/model-lists.md`); a changed list re-reads the account's served list.
`AntigravityOffers` holds the list only while the app runs.

The background offer check (`AntigravityAuthBackend.checkOffers`, run by `AntigravityHome.checkOffers`) asks the program without a conversation, so a model Google adds to the plan reaches the lists with no session and no press (INF-8664's approved plan, the captain's answer "on its own, plus that menu item").
It is the sign-in check's exchange ("Signing in"): `agy acp --gemini-dir` in an `offer-check` folder inside the account's own folder, `initialize`, `session/new` with no tool servers, `session/close`, then the program is stopped and the folder removed, with no prompt, a 20-second limit and the usage report's environment (`usageEnv`).
It runs after the startup sweep, on each catalog pass (`CATALOG_REFRESH_EVERY_MS`, `docs/model-lists.md`), and when the person opens Settings → Intelligence (`inf:quota:opened`) while the account's offers and its last check are over ten minutes old (`OFFERS_FRESH_MS`); that last trigger is never awaited.
A session it opened that offers a Gemini model hands its Gemini models to `AntigravityOffers` and saves a plan tier the program named in `antigravity-tier.json`, whose one writer stays the backend, and the row reads it again.
Any other answer (the protocol's sign-in error, the time limit, an exit, a malformed answer, or no Gemini model offered) keeps the offers and the tier in hand and logs once until its reason changes.
The check never runs `agy acp --login`, `agy -p /usage` or `agy models`, opens no browser, reads no saved sign-in and records no cut-off: sessions and the person's press stay the only judges of the sign-in.
It leaves a paused account and one with a `signed_out` cut-off alone, does nothing on a computer without the program or while the program's own sign-in runs, and checks one account at a time; a trigger while a pass runs joins that pass.
The row's Check for new models (`AntigravityHome.checkAccount`, `docs/model-lists.md`, "Checking one account now") runs the same check for that one account now, whatever its age, after any pass already running, and answers how it ended for the row: checked, signed out (the protocol's sign-in error, or a `signed_out` cut-off), too slow, the program missing, busy while the sign-in runs, or failed.

The program asks Google which models a sign-in may use, so the offer changes on Google's side whatever the program's version.
The shipped list names the model choice of the program's recorded `session/new` answer, `tests/fixtures/antigravity/session-new.json`, and `antigravityHome.integration.test.ts` holds the list to that answer and runs a new account's first turn on it.
A shipped model Google no longer offers is refused when the account's first session opens ("Antigravity does not offer the model … on this sign-in"); that session has already handed over the program's list, which re-reads the account's served list, so later work routes to a model it offers.
When the offer changes, record the program's new `session/new` answer into the fixture and name its model choice in `ANTIGRAVITY_MODELS`.

## The allowance

The program's print-mode usage report, `agy -p /usage --output-format json --print-timeout 20s`, answers without starting a turn, spending any of the plan or leaving a conversation behind (`antigravityUsage.ts`).
It runs every five minutes while any turn runs on the program, and once when a turn starts more than five minutes after the last reading (`AntigravityAllowance.onTurn`, fed by the session's `onTurn`).
It also runs on the person's press: opening Settings → Intelligence (`inf:quota:opened`), pressing Recheck allowance (the first mate's recheck) or finishing a sign-in, which asks for the same recheck.
It never runs while no turn runs and nobody pressed, and never while the account is signed out, since a signed-out program opens a browser to sign in.
It never reads the program's saved sign-in.
It runs with the program's automatic update off (`AGY_CLI_DISABLE_AUTO_UPDATE`) and its account line hidden (`AGY_CLI_HIDE_ACCOUNT_INFO`); a report that takes longer than thirty seconds is stopped, and two seconds later it is killed and the read ends, even while a program it started still holds its output open.
Its JSON names each model group (`command.data.groups`) with its limits (`buckets`), each a `window` ("weekly"), a `remaining_fraction` and a `reset_time`.
The Gemini group's weekly limit becomes the account's `seven_day` window in the pushed quota store (`usageReport.ts`, `docs/quota.md`), shown with its age like any pushed reading; the other group (Claude and GPT models) and a limit with any other window name are left out, and with no reading the row says nothing was read rather than drawing a meter.
A report whose groups or limits are not lists reads as nothing, so the last reading stays.
A running session is never asked: the report is a separate run of the program.
A spent plan stops work through the typed `refusal` stop, above.

## On a computer that runs work

A paired computer that runs work offers Antigravity under its own Add account controls when both computers support it.
It uses its own installed Antigravity and Google sign-in, never the home’s sign-in.
After the terms, the computer checks for an existing sign-in first; otherwise the Google link appears at the home and the pasted code goes back to the work computer.
Its tier, weekly allowance, and Gemini model offers are read on that computer.
A crewmate there resumes on the same computer; a signed-out account cannot take new work until it is signed in again.
The first mate’s seat remains at the home, and one-shot roles and fenced readers do not use Antigravity.
A crewmate still runs in the person's own Antigravity home; the seat's own-folder shape could keep their rules, hooks and servers out of a crewmate too.
