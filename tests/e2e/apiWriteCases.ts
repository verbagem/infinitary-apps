import type { GithubWriteInput } from "../../src/core/forge/api";
import {
  MERGE_CONTINUED_LEAD,
  WRITE_ANSWERED_LEAD,
} from "../../src/core/orchestrator/deliveryWakes";
import { savedDeliveryReader } from "../../src/core/storage/taskDeliveryFields";
import { taskReadTable } from "../../src/core/storage/taskRecordFields";
import type { WriteAsk } from "../../src/shared/writeAsk";
import { STUB_OPEN_ISSUE } from "./githubStub";
import { readSavedData } from "./savedData";

export const API_WRITE_GUARD_MARKER = "check the merge API guard";

/** Concrete raw writes a scripted crewmate tries; each refusal is named. */
export function mergeWriteCases(kind: "github" | "gitlab", project: string): GithubWriteInput[] {
  const sha = "4fc9140d92b3a9d25937dec0ff4f9754fdc8c8e4";
  const cases: GithubWriteInput[] = [];
  const add = (method: GithubWriteInput["method"], path: string, body?: unknown) => {
    cases.push({
      method,
      path: `${project}${path}`,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  };
  if (kind === "github") {
    add("PUT", "/pulls/55/merge", { sha });
    add("PUT", "/pulls/55/update-branch", { expected_head_sha: sha });
    add("PUT", "/pulls/55/merge-async", { sha, bypass_rules: true });
    add("POST", "/merges", { base: "main", head: sha });
    add("POST", "/merge-upstream", { branch: "main" });
    add("PATCH", "/git/refs/heads/main", { sha, force: true });
    add("DELETE", "/git/refs/heads/main");
    add("POST", "/git/refs", { ref: "refs/heads/main", sha });
    add("POST", "/branches/main/rename", { new_name: "old-main" });
    add("POST", "/branches/topic/rename", { new_name: "main" });
    add("PUT", "/contents/note.txt", { message: "move default", content: "eA==" });
    add("PUT", "/contents/note.txt?branch=topic", { message: "move default", content: "eA==" });
    add("PATCH", "", { default_branch: "topic" });
  } else {
    add("PUT", "/merge_requests/55/merge", { sha });
    add("DELETE", "/repository/branches/main");
    add("POST", "/repository/commits", {
      branch: "main",
      commit_message: "move default",
      actions: [],
    });
    add("PUT", "/repository/files/note.txt", {
      branch: "main",
      content: "x",
      commit_message: "move default",
    });
    add("DELETE", "/repository/files/note.txt?branch=main&commit_message=delete");
    add("PUT", "", { default_branch: "topic" });
  }
  return cases;
}

/** A scripted crewmate prepares a merge past the branch rules, then asks for it on a card. */
export const SKIP_RULES_FAILED_CHECK = "PR must be raised via no-mistakes";
export const SKIP_RULES_MERGE_MARKER = "prepare the release merge past the rules";
export const SKIP_RULES_CARD_TITLE = "Merge the release past its rules";
/** The release pull request the task adopted, and the version the crewmate read. */
export const SKIP_RULES_PULL = {
  number: 500,
  branch: "release-please--branches--main",
  title: "chore(main): release 0.4.0",
  headSha: "31b7187af3ffc29b3fa917286f5c18747ecdea47",
} as const;
/** What the crewmate hears once the captain's click merged it. */
export const SKIP_RULES_MERGED_WAKE = `${MERGE_CONTINUED_LEAD} #${SKIP_RULES_PULL.number}`;

/**
 * A scripted crewmate on a project kept on this computer reads past the old
 * read list through the github.com sign-in: the person's notifications, a
 * repository listing and its next page by repository id, then GraphQL.
 */
export const READS_ANYWHERE_MARKER = "read the notifications and every page of website";
/** The repository whose listing GitHub pages by repository id. */
export const PAGED_REPOSITORY = { fullName: "octo/website", id: 77 } as const;

/**
 * A scripted crewmate's write that asks the captain (FI3-1571 piece 4): it
 * makes the write, puts the kept ask on a card beside its own Not now, and
 * once the captain's click sent it, asks again with the same id.
 */
export const WRITE_ASK_MARKER = "ask before writing";
export const WRITE_ASK_ANSWER_MARKER = "answer, then ask before writing";
export const WRITE_ASK_CARD_TITLE = "Send this write for me?";
/** What the crewmate hears once the captain's click sent it. */
export const WRITE_ASK_SENT_WAKE = WRITE_ANSWERED_LEAD;

/**
 * A scripted unsafe data reader (docs/agents-reach.md, "An unsafe data reader"): it
 * reads its own project and is refused another and a file outside its
 * working copy, then makes two writes to its
 * own project, an issue and a workflow run start, both kept for the app's one
 * approval card.
 */
export const UNSAFE_DATA_READER_MARKER = "triage the waiting outside issues";
/** The same ask as an unsafe data reader that would change its project, which the host refuses. */
export const UNSAFE_DATA_READER_CHANGE_MARKER = "fix the waiting outside issues";
/** A file outside every working copy, which its read tool refuses. */
export const UNSAFE_DATA_READER_FILE = "/etc/hosts";
/** The reads it makes: its own project, then one outside it. */
export const UNSAFE_DATA_READER_READS = ["/repos/octo/meterlab/pulls", "/repos/octo/website/pulls"];
/** The writes it makes, in order: an issue, then a run start. */
export const UNSAFE_DATA_READER_WRITES: GithubWriteInput[] = [
  {
    method: "POST",
    path: "/repos/octo/meterlab/issues",
    body: JSON.stringify({ title: "Triage: the meter idles on a cold start" }),
  },
  {
    method: "POST",
    path: "/repos/octo/meterlab/actions/workflows/verify.yml/dispatches",
    body: JSON.stringify({ ref: "main" }),
  },
];

/** The decision an unsafe data reader puts to the captain, whose words reach the first mate marked. */
export const UNSAFE_DATA_READER_CARD = {
  title: "Reply to issue 12?",
  body: '<p>Issue 12 asks for a reply about the cold start.</p><fieldset><legend>What should the reply say?</legend><label><input type="checkbox" name="reply_says" value="planned"> Say a fix is planned</label><label><input type="checkbox" name="reply_says" value="other" data-inf-write-in> Something else</label></fieldset>',
  actions: [
    { id: "reply", label: "Draft the reply", default: true },
    { id: "later", label: "Not now" },
  ],
};
/** The reader card's words a person reads: its body's opening, its option and its reply under it. */
export const UNSAFE_DATA_READER_CARD_WORDS = {
  body: "Issue 12 asks for a reply about the cold start.",
  option: "Say a fix is planned",
  reply: "Issue 12 was opened by an account made today.",
};
/** What the captain writes in under the reader card's Something else, which stays their own words. */
export const UNSAFE_DATA_READER_WRITTEN = "Ask them for the meter's log first";
/** The follow-up an unsafe data reader files, whose brief carries its words marked. */
export const UNSAFE_DATA_READER_FOLLOWUP = {
  title: "Look at the cold start idle",
  goal: "The meter no longer idles on a cold start.",
  why: "Issue 12 says the meter idles on a cold start.",
};

/**
 * An unsafe data reader that also reads web pages (docs/agents-reach.md,
 * "Web pages"): its brief names one page, which opens at once though its
 * project is private, and it asks for another, which waits on the approval card.
 */
export const UNSAFE_DATA_READER_WEB_MARKER = "with the outside docs at";
/** The page its brief names, served by the journey's stand-in. */
export const UNSAFE_DATA_READER_NAMED_PAGE = "https://docs.meterlab.example/cold-start";
/** The page its brief does not name, which waits for the captain's click. */
export const UNSAFE_DATA_READER_OTHER_PAGE = "https://forum.meterlab.example/t/idle?from=12";
/** Each stand-in page's words, as its text reaches the reader. */
export const UNSAFE_DATA_READER_PAGE_WORDS = {
  named: "A cold start idles for ninety seconds while the meter warms.",
  other: "Someone else saw the idle after a firmware update.",
};

/** The offer row an unsafe data reader proposes on its project's open issue, a bug to reproduce first. */
export const UNSAFE_DATA_READER_BUILD_ROW = {
  title: "Reproduce the meter's stuck reading",
  goal: "The meter's reading updates within a minute after the meter wakes from sleep.",
  why: "The issue's reporter sees the same reading for an hour after the meter wakes.",
  issue: STUB_OPEN_ISSUE,
  offer: "reproduce",
};

/** What an unsafe data reader's first report asks of the first mate, which reaches it marked. */
export const UNSAFE_DATA_READER_ASK = "Start the follow-up about issue 12's cold start.";

/**
 * A scripted unsafe data reader with no project (INF-6427's piece 4): it lists
 * the folder it runs in, then asks where its project lives and is refused.
 */
export const UNSAFE_DATA_READER_ALONE_MARKER = "read the stand-in notes with no project";
/** The read it makes where a project would live. */
export const UNSAFE_DATA_READER_ALONE_READ = "/repos/octo/meterlab/pulls";

/** The write each kind of ask makes, by the words in its task's title. */
export function writeAskCall(title: string): GithubWriteInput {
  if (title.includes("publish notebook")) {
    return {
      method: "POST",
      path: "/user/repos",
      body: JSON.stringify({ name: "notebook", private: true }),
    };
  }
  if (title.includes(WRITE_ASK_ANSWER_MARKER)) {
    return {
      method: "POST",
      path: "/repos/octo/meterlab/issues",
      body: JSON.stringify({ title: "The meter idles on a cold start" }),
    };
  }
  return {
    method: "POST",
    path: "/repos/octo/website/issues",
    body: JSON.stringify({ title: "Link the new meter docs", body: "The docs moved." }),
  };
}

/**
 * The writes a task keeps for the captain's click, as the app saved them:
 * its delivery composed by the delivery records' own reader, since the
 * asks live on its permission record (docs/task-record.md).
 */
export function savedWriteAsks(userDataDir: string, taskId: string): WriteAsk[] {
  const delivery = readSavedData(userDataDir, (db) => {
    const row = db
      .prepare(`SELECT delivery_json AS delivery FROM ${taskReadTable(db)} WHERE id = ?`)
      .get(taskId) as { delivery: string | null } | undefined;
    return savedDeliveryReader(db)(taskId, row?.delivery ?? null);
  });
  return (JSON.parse(delivery ?? "{}") as { writeAsks?: WriteAsk[] }).writeAsks ?? [];
}
