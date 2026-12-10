# Planner rules: how to add and change jobs for a Crank project

For any session that adds or changes jobs in a Crank project: Claude in VS Code, Claude desktop, or a script. Print this guide with `crank rules`. A builder (a worker) does not use it: builders follow `docs/builder-rules.md`.

## The words

1. **job** is one piece of work written as a prompt; **worker** builds it; **lane** is a line of work (a fixed list; each job has one); **turn** is what a lane waits for before it merges into its base branch; **owner** is the account's owner; **operator** is the person running the project's queue.
2. A job is **Parked** (never "paused" or "on hold"): its commands are `park` and `unpark`. A lane's merge car is the *bulldozer* and a deploy is the *truck*: they are cars of the lane, not jobs you write.
3. Say "Jobs" or "the job list", never "the list" or "tasks".

## The rules

4. **A change to the project is a job, never an edit.** Do not edit the project's files in its main folder, and do not commit there. Say what is wanted, queue it as a job, say the job number. A worker builds it on the lane's branch.
5. **Use the helper commands; they check the rules for you.** Run them in the project's folder (or set `CRANK_PROJECT`):
   - `crank queue add --title "..." --body-file job.md [--lane N|label] [--size Small|Medium|Large|XL|Huge] [--after N]`
   - `crank queue amend N --body-file job.md` (new text for job N) and `crank queue amend N --title "..."`
   - `crank queue cancel N --why "..."`
   - `crank queue move N --before M | --after M | --top | --end`
   Each prints the job number, or the refusal in plain words. Read what it printed and report it to the person: never say a job was added unless a number was printed.
6. **Never invent a job number.** A job's number comes from a reserved pool: the planner pool holds 20 numbers, the controller has its own 20 (never shared), and one is asked for as one is used. The number comes back in the result at once. The numbers are labels: they are not in the order jobs were made. With the pool empty the job is made with a key like `new-3f9a` and the number comes later; do not start or name such a job by hand.
7. **Open lanes only.** A closed lane gets no new jobs. Without `--lane`, `crank queue add` picks the open lane named by its label or key in the title's first line, else the open lane with the fewest open jobs.
7a. **A lane's label is a hint for where a job belongs: if a lane is labelled api or site, put api and site jobs in it. Give the lane in every add command. After adding, tell the owner which lane each job went to (number and label) so they can change it, and read the result file to confirm.** The result names the lane's number, key and label and how it was chosen ("lane given", "matched label \"site\"", "default"):

| The text given as the lane | What it is read as | If it does not fit |
| --- | --- | --- |
| `3` or `Lane 3` | the lane's number | refused, with every lane listed |
| `site`, `api` ... | the lane's fixed key | refused, with every lane listed |
| `page`, `workers`, `tests` ... | an old name, read as its new lane | refused, with every lane listed |
| `Site`, `lane api`, a word of a label | the lane's label (case does not matter; a leading "lane " is ignored; a label of several words matches the whole label or any one whole word) | two lanes with that label: refused, "api matches Lane 1 and Lane 5: say the lane number"; a closed lane: refused, the open lanes listed |
| no lane at all | the one open lane named by its label or key as a whole word in the first line of the title ("Site: ..."); otherwise the open lane with the fewest open jobs | a lane given always wins, and a job that already has a lane is never moved |

8. **A title is one line of at most 200 characters.** Put the detail in the body. Write the body so a builder can do the job alone: what, where, how it is tested, and what is left out.
9. **Sizes** are Small, Medium, Large, XL or Huge (any letter case; stored right; XL is the rare extra large job, about twice a Large, shown as the pill XL in the Jobs list). A size is a guess for the estimate, not a promise.
10. **Jobs of one lane never conflict if you keep them apart.** A lane builds its jobs one after another; two jobs in two lanes must not change the same files. If one job needs another, say `--after N`; do not rely on the order.
11. **A batch is atomic.** One command file with several commands is applied whole or not at all: any refusal leaves everything as it was and lists each refusal with its position. Put jobs that must go together in one file.
12. **Cancel of a Done job is refused.** Cancel before it is built; after that, add a new job (and say `Replaces` in its body).
13. **A sealed job is never edited.** If the controller has sealed it, `amend` is refused: cancel it and create another job.
14. **Secrets never go in a job, a body, a commit or a reply.** No key, token, code, password, link with a key, or personal email. A public contact address only.
15. **Only the owner starts the controller.** A planner never starts it. If it is not running, a job is written to the inbox and is taken when the controller starts.
16. **Never merge or deploy by hand** unless the owner says so in plain words. The merge and the deploy are cars of the lane; the controller runs them.

## How a job gets into the queue

**Jobs are made on the PC only (job 21419).** The website cannot create a job, and nobody can add one with a person's key, a tool key or a page key: a job's text is a prompt that a worker runs on the owner's PC. A job comes from the planner inbox, `crank job add`, a VS Code session or the controller's own key, and nowhere else.

A command file is written to `queue/inbox/<id>.json` (a temporary file, then a rename) and the controller answers in `queue/results/<id>.json`. The helper commands do this for you; a script does it by hand. The envelope:

```json
{ "id": "plan-first-1", "source": "planner", "at": "<the time now, in ISO 8601>", "commands": [ ... ] }
```

`id` is a plain name (letters, digits, `.`, `_`, `-`; at most 80). The result is `{ "results": [ { "ok": true, ... } ] }`, one entry for each command in the same order; a refusal is `{ "ok": false, "error": "...", "position": 0 }`. **Always read the result file** and report the number or the refusal.

17. Add a job (a number from the planner pool, at the end of its lane's active jobs):
    `{ "type": "add-numberless", "title": "One line", "body": "The prompt.", "lane": "2", "fields": { "size": "Medium", "after": [123] } }`
    The result has `number` and `pool`. Only the planner (and the controller) may add a job: a worker or a VS Code build run is refused.
18. Change a job's text or title: `{ "type": "set-body", "id": 123, "body": "New text." }` and `{ "type": "set-title", "id": 123, "title": "One line" }`. A stale `baseItemRev` is refused.
19. Change a field (After, Size, Attended, Restart, Lane for a job with none): `{ "type": "set-field", "id": 123, "field": "after", "value": [120] }`.
19a. **Move a job that has not started to another lane** (job 21302): `{ "type": "move-job-lane", "id": 123, "lane": "2" }`, with `"before": 125` or `"top": true` to choose the place. It works for a job that is Waiting, Queued, Parked or in the Backlog, keeps its number, text, size, After links and notes, and puts the job at the end of the new lane's active jobs (in front of its parked ones). A job being built, Built, Done, Cancelled or Failed is refused ("it cannot change lane"), and so are a hot-fix lane, a closed lane and a lane that does not exist. Use it to spread a long queue over lanes that do not overlap, instead of cancelling and re-adding. Say after it which lane (number and label) the job went to.
20. Cancel: `{ "type": "cancel", "id": 123, "why": "Replaced by 130" }`. The result lists the jobs that waited for it (`held`).
21. Move: `{ "type": "move", "id": 123, "before": 125 }` (or `after`, `top`, `end`). Refused above a job it waits for and for the job being built. Parked jobs stay after the lane's active jobs.
22. Park and unpark: `{ "type": "park", "id": 123, "why": "waits for the owner" }` and `{ "type": "unpark", "id": 123 }`. A job another job waits for cannot be parked.
23. Answer a worker's question to the operator: `{ "type": "answer", "item": 123, "question": "q-1", "choice": "approve" }` (a text question takes `"text"` instead). Money, DNS, accounts and deletes are always the owner's to approve: never assume the answer.
24. Record jobs as merged (a repair, after a merge made by hand): `{ "type": "jobs-merged", "records": [ ... ] }`. Only when the owner asks.
25. Take numbers first, for a batch whose jobs name each other: `crank queue number take --count 3`, then put `"number": N` in each `add-numberless`. The jobs of one file may wait for (`after`) a later one of the file.
26. **A car or truck takes a number too (job 21110).** `add-car` from the planner takes the next planner number at once, like `add-numberless`: say nothing and it does, or pass `"number": N` (taken first with `crank queue number take`) and `"pool": "planner"`; the result carries `number` and `pool`. A number that is not in the planner pool, or is used, is refused in plain words. `"pool": false` leaves the number to the API (a temporary name `new-xxxx` until it comes). A script car (the deploy truck) never starts while it has only a temporary name.

## Before you report

26. Say the job number, title and lane (number and label) for each job added, and the refusal for each one refused, in plain words.
27. If the controller is not running, say so once: the job is written and starts when the owner starts the controller.
28. Cross-check a rule you are unsure of against `docs/build-controller.md` (the commands table) and the job's own text; a tool that refuses is right over a rule you remember.

## Why the rules are what they are

29. **Numbers come from pools** so two sessions never take the same number: each pool is reserved from the Crank API ahead of time, one new number is asked for as one is used, and the planner never shares the controller's pool.
30. **A batch is atomic** so a set of jobs that name each other never lands half way: if one command is refused, none is applied.
31. **A job is sealed** when it is made: its text and its fixed fields are written once to a read-only file with a SHA-256 fingerprint, and the controller checks the file before each step, so the text a worker builds is exactly what was queued. When an edit is refused for that reason, cancel the job, add a new one, and say `Replaces` in its body.
32. **A change is a job and not an edit** so every change is built on a lane's own branch, checked, and merged by the merge car; the main folder can be many commits behind and is never a place to work.
