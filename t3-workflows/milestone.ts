// Milestone: take one spec from review to shipped, with two human gates.
//
//   t3 workflow start milestone --key <short-name> \
//     --input '{"project":"/abs/path/to/repo","spec":"https://github.com/<owner>/<repo>/issues/<n>"}'
//
// The stages are the standard workflow's: council review of the spec, gate 1,
// build on a worktree, council review of the branch, pull request and CI,
// merge brief, gate 2, ship, architecture scan. Each agent runs in an ordinary
// thread, so you can open it and steer it. A failed stage pauses the run; fix
// the cause and `t3 workflow resume <run>`.
//
// Raise `version` when you change the body, and keep the old version in this
// file until its runs have finished.

const { workflow, agent, ask, stop, title, subject, pullRequests } = T3;

const Payload = Schema.Struct({
  project: Schema.String, // absolute folder of the repo, or its T3 Code project id
  spec: Schema.String, // URL of the spec issue
  base: Schema.optional(Schema.String), // branch to build from, default origin/main
});

const SpecReview = Schema.Struct({
  verdict: Schema.Literals(["ready", "needs-work"]),
  summary: Schema.String, // one screen, for a reader who does not read code
  tickets: Schema.Number,
  openQuestions: Schema.Array(Schema.String),
});

const Built = Schema.Struct({
  pullRequest: Schema.String, // URL
  brief: Schema.String, // the merge brief, as markdown
  recommendation: Schema.Literals(["merge", "do-not-merge"]),
});

const Shipped = Schema.Struct({
  merged: Schema.Boolean,
  deployed: Schema.String, // what was deployed and how it was checked, or why not
  next: Schema.String, // the next ready ticket and the command that starts it
});

// Who does what. The standing rules hold the same table for work outside a workflow.
const FABLE = {
  instanceId: "claudeAgent",
  model: "claude-fable-5-2",
  options: [{ id: "effort", value: "high" }],
};
const MODELS = [
  "Models: you lead and do not write the code of a ticket yourself. Start every implementer,",
  "merger and review-fix subagent with `delegate_task` on Gemini 4 Neon (`antigravity`,",
  "`gemini-4-neon`, thought level high). Council seats run on Claude Opus 5.5, Gemini 4 Neon",
  "and GPT 6.2 Sol, as the `council-review` skill says. If a provider is out of quota, move",
  "its work to another provider and name the switch in your reply.",
].join(" ");

const RULES = [
  "Follow the repository's AGENTS.md or CLAUDE.md and use the terms in its GLOSSARY.md.",
  "Never run anything against the user's real data unless AGENTS.md allows that exact command.",
  "Do not ask the user a question in this thread. A workflow carries your result to the user,",
  "so put anything they must decide into the result you submit.",
].join(" ");

workflow(
  "milestone",
  {
    version: 1,
    payload: Payload,
    returns: Shipped,
    asks: { build: "Start building a spec?", merge: "Merge a milestone?" },
  },
  Effect.fn(function* (payload) {
    const { project, spec } = payload;
    const base = payload.base ?? "origin/main";
    yield* title(`Milestone ${spec.split("/").slice(-1)[0]}: spec review`);
    yield* subject(spec);

    // Stage 1: council review of the spec, then gate 1. Up to three rounds.
    let review = yield* agent("spec-review-1", {
      project,
      title: "Milestone: spec review",
      model: FABLE,
      timeout: "2 hours",
      returns: SpecReview,
      brief: [
        `Review the spec at ${spec}, its tickets and its module plan before anyone builds it.`,
        "Call the Skill tool with `council-review` in spec mode. Fix what the council finds in",
        "the spec and the tickets themselves; change no code. If the spec has no tickets yet,",
        "write them with `to-tickets` first.",
        "Submit: `ready` or `needs-work`, a one-screen summary of what will be built and where",
        "the new code will live, the number of tickets, and every question only the user can answer.",
        RULES,
      ].join("\n"),
    });

    let approved = false;
    for (let round = 1; round <= 3 && !approved; round++) {
      const gate = yield* ask(`gate-1-${round}`, {
        kind: "build",
        title: `Build ${spec}? Council says ${review.value.verdict}, ${review.value.tickets} tickets.`,
        choices: ["build", "revise", "stop"],
        data: review.value,
        timeout: "14 days",
      });
      if (Option.isNone(gate) || gate.value.choice === "stop") {
        return yield* stop("gate 1: not approved");
      }
      if (gate.value.choice === "build") {
        approved = true;
      } else {
        if (round === 3) return yield* stop("gate 1: three rounds of revision, start again");
        review = yield* agent(`spec-review-${round + 1}`, {
          thread: review.thread,
          timeout: "2 hours",
          returns: SpecReview,
          brief: [
            "The user wants the spec revised before building. Their words:",
            gate.value.reason ?? "(no reason given: re-read the open questions and settle them)",
            "Revise the spec and tickets, run one more council round on what changed, and submit again.",
          ].join("\n"),
        });
      }
    }

    // Stage 2: build, verify and review on a worktree. One thread, three steps,
    // so that a failure resumes at the stage that failed.
    yield* title(`Milestone ${spec.split("/").slice(-1)[0]}: building`);
    const build = yield* agent("build", {
      project,
      title: "Milestone: build",
      model: FABLE,
      workspace: { type: "worktree", baseRef: base, startFromOrigin: true },
      timeout: "10 hours",
      brief: [
        `The user approved the spec at ${spec}. Build it on this worktree.`,
        "1. Call the Skill tool with `maintain-verification-skill`, so the new behaviour has checks waiting.",
        "2. Call the Skill tool with `implement-spec`. Stop before its closing review step.",
        "3. Run the project's check script and its verify skill, timings included, until both pass.",
        "4. Commit and push the branch. Do not open a pull request yet.",
        "Reply with what you built, what you could not build, and the evidence for each.",
        MODELS,
        RULES,
      ].join("\n"),
    });

    yield* agent("council", {
      thread: build.thread,
      timeout: "4 hours",
      brief: [
        "Call the Skill tool with `council-review` in code mode on this branch against the spec.",
        "Stay inside its round budget. Fix accepted findings through a fresh implementer, re-run",
        "the checks and the verify skill, commit and push.",
        "Reply with the council table and each finding you declined, with the reason.",
      ].join("\n"),
    });

    let built = yield* agent("pull-request", {
      thread: build.thread,
      timeout: "6 hours",
      quiet: "45 minutes",
      returns: Built,
      brief: [
        "Open a pull request with the `pr` skill and link it to this thread.",
        "Call the Skill tool with `babysit-pr` and stay until CI passes and review comments are answered.",
        "While you wait for checks, end your turn without submitting a result.",
        "Then call the Skill tool with `merge-brief`. Do steps 1 to 3 of it and skip step 4:",
        "the workflow asks the user for the merge. Do not merge.",
        "Submit the pull request URL, the brief as markdown, and your recommendation.",
      ].join("\n"),
    });

    // Stage 3: gate 2. CI must be passing when the question goes out.
    yield* title(`Milestone ${spec.split("/").slice(-1)[0]}: waiting for merge approval`);
    let merge = false;
    for (let round = 1; round <= 4 && !merge; round++) {
      const pr = { project, url: built.value.pullRequest };
      const at = yield* pullRequests.wait(`checks-${round}`, pr, {
        until: "checks",
        timeout: "2 hours",
      });
      if (Option.isSome(at) && at.value.state !== "open") {
        return yield* stop(`the pull request is ${at.value.state} already`);
      }
      const passing = Option.isSome(at) && at.value.checks === "passing";
      const gate = passing
        ? yield* ask(`gate-2-${round}`, {
            kind: "merge",
            title: `Merge ${built.value.pullRequest}? Agent recommends: ${built.value.recommendation}.`,
            choices: ["merge", "changes", "stop"],
            data: { brief: built.value.brief, pullRequest: built.value.pullRequest },
            timeout: "14 days",
          })
        : Option.some({ choice: "changes", reason: "CI is not passing. Read the failing checks and fix them." });
      if (Option.isNone(gate) || gate.value.choice === "stop") {
        return yield* stop("gate 2: not approved, the pull request stays open");
      }
      if (gate.value.choice === "merge") {
        merge = true;
      } else {
        if (round === 4) return yield* stop("gate 2: four rounds without approval, the pull request stays open");
        built = yield* agent(`changes-${round}`, {
          thread: build.thread,
          timeout: "6 hours",
          quiet: "45 minutes",
          returns: Built,
          brief: [
            "The pull request is not approved yet. What is wanted:",
            gate.value.reason ?? "(no reason given: ask nothing, re-read the brief's open items and fix them)",
            "Make the change, re-run the checks and the verify skill, push, babysit CI until it",
            "passes, and write the merge brief again (steps 1 to 3). Do not merge. Submit as before.",
          ].join("\n"),
        });
      }
    }

    // Stage 4: ship from the project root, so the build worktree can be removed.
    yield* title(`Milestone ${spec.split("/").slice(-1)[0]}: shipping`);
    const shipped = yield* agent("ship", {
      project,
      title: "Milestone: ship",
      model: FABLE,
      timeout: "2 hours",
      returns: Shipped,
      brief: [
        `The user approved the merge of ${built.value.pullRequest} at the workflow's merge gate.`,
        "Call the Skill tool with `ship` for that pull request: merge it at the approved head,",
        "close its issues, file the follow-ups, remove its branch and worktree, and deploy as the",
        "repository's AGENTS.md says. If the head moved since CI passed, do not merge: submit",
        "`merged: false` and say why.",
        "Submit whether it merged, what was deployed and how you checked it, and the next ready",
        "ticket with the command that starts it.",
        RULES,
      ].join("\n"),
    });

    // Stage 5: architecture scan. It files tickets and changes no code, and a
    // failure here must not hold up a milestone that already shipped.
    if (shipped.value.merged) {
      yield* agent.try("architecture-scan", {
        project,
        title: "Milestone: architecture scan",
      model: FABLE,
        timeout: "2 hours",
        brief: [
          `A milestone just merged (${built.value.pullRequest}). Update the main checkout first.`,
          "Call the Skill tool with `improve-codebase-architecture` and run it unattended: change",
          "no code and ask no questions. For each candidate worth doing, file one refactor ticket",
          "with the `needs-triage` label, saying which module gets deeper and what the deletion",
          "test shows. Skip a candidate that an open ticket already covers. File at most five.",
          "Update ARCHITECTURE.md's known-friction list if it is out of date, on a branch with a",
          "pull request. Reply with the tickets you filed.",
          RULES,
        ].join("\n"),
      });
    }

    yield* title(`Milestone ${spec.split("/").slice(-1)[0]}: ${shipped.value.merged ? "shipped" : "not merged"}`);
    return shipped.value;
  }),
);
