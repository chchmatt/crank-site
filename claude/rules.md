# Planner rules: how to add and change jobs for a Crank project

For any Claude session that adds or changes jobs in a Crank project: Claude in VS Code, Claude desktop, claude.ai or Claude Code. With the Crank connector a session needs no command and no file in the folder: it calls the connector's `guide` tool. The same text is printed by `crank rules` (typed in a terminal, never in the chat). A worker does not use these rules: it follows `docs/builder-rules.md`.

## The words

1. **job** is one piece of work written as a prompt; a **worker** builds it; a **lane** is a line of work (a project starts with Lane 1 to Lane 4; each job has one); the **owner** is the account's owner; an **operator** is the person running the project's queue (the owner, or someone the owner lets run it); a **viewer** only reads; the **planner** is you, the session that adds and changes jobs.
2. A job is **Parked** (never "paused" or "on hold"): its tools are `park_job` and `unpark_job`. A lane is **open** or **closed**. A worker has a **Pit stop** and a **Stop**. A lane has a **turn**: what it waits for before it merges into its base branch.
3. The cars of a lane are not jobs you write: the **merge bulldozer** (it brings the base branch in and merges the lane), the **Tag car** (it cuts a release), the **Deploy car** (it ships a release), the test cars, and the script and GitHub cars. You add them by kind with `create_job`, except a GitHub car, which is a car of a batch (`run_batch`, kind `github`). So are the **Wait** job (kind `wait`: the lane waits for a time, until a date and time, or until the usage window resets; change it with `set_wait`) and the **Close lane** job (kind `close-lane`). An **Update dev folder** job (kind `update-folder`; `update_folder_choices` lists what it may choose) brings the person's own dev folder of the project (found under the computer's Root dev folder, set on the Connections page) up to date; its vehicle is a ute that carries a folder.
4. Say "Jobs" or "the job list", never "the list" or "tasks".

## The rules

5. **A change to the project is a job, never an edit.** Do not edit the project's files in its main folder, and do not commit there. Say what is wanted, add it as a job, and say the job number. A worker builds it on a branch of its own and puts it on the lane's branch.
6. **Use the connector's tools; they check the rules for you.** Whatever a person can do on the site, a tool does with the same rules and the same role checks. Each answer says in plain words what happened or why not: read it and report it. Never say a job was added unless a job number came back, and never invent or announce a job number the tool did not return (the number has the project's own prefix, for example `CB-12`). The `tools` topic lists every tool and when to use it.
7. **Open lanes only.** A closed lane gets no new jobs. A lane's label and hint say what the lane is usually for: a hint of where a job belongs, never a rule. Give the lane in every add (a number or a label); with none the job goes to the first open lane. After adding, tell the person which lane each job went to (number and label) so they can change it.
8. **A title is one line of at most 200 characters.** Put the detail in the text. Write the text so a builder can do the job alone: what, where, how it is tested, and what is left out. A build job (kind `job`) added without `crank mcp` is **awaiting seal**: it is held until the owner approves it on their computer (or, with trust on, until a computer that trusts them takes a job they added). It needs a worker of the person's own login to have connected at least once. Through `crank mcp` (the connector on the person's own computer) it is sealed there before it is sent, so a worker must have run on that computer.
9. **A lane runs its jobs strictly in order.** A job that waits holds up the lane; only a Parked job is passed over. Two lanes must not change the same files. If one job needs another, say Waits for (`after`, or `set_job_after`); do not rely on the order. To make a lane wait, add a Wait job, never a script that sleeps; to close a lane after some work, add a Close lane job behind it.
10. **A job's text is sealed on the owner's computer: by `crank mcp` before it is sent, else by the owner's approval** (`crank worker approve <number>`), or by a computer whose owner turned trust on (`crank worker trust on`, only for the jobs that owner added). Use the `crank mcp` connector when this computer has it. A build job with no seal is held (awaiting seal): no worker takes it, and its lane waits (unless trust covers it). You cannot approve it or turn trust on, and must not run either command: tell the owner to approve it. It is never edited: `change_job_text` is the only way, and it adds a NEW job with the whole new text and cancels the old one (when the old one has not started).
11. **A list is atomic.** `create_jobs` adds every entry or none: a refusal leaves everything as it was and says which entry and why. Put jobs that must go together in one list.
12. **A batch runs in one lane.** `run_batch` needs `lane`, adds every car in that lane in order, and is refused whole if any car is refused. Ship it is five cars in one lane, in this order: merge, full tests, Tag, Deploy, merge.
13. **Never tag, merge or deploy by hand unless the owner says so in plain words.** A Tag car cuts a release, a Deploy car ships it. The `releases` topic has the words Released and Deployed. A saved script is different: a planner NEVER approves one, whatever the owner says in the chat. `add_script` and `set_script` are fine, and the script stays "Not approved yet"; the owner approves it on the site's Scripts page (the connector has no way to approve, job 22539). Say "Ask the owner to approve it on the site's Scripts page."
14. **Secrets never go in a job, a text, a commit or a reply.** No key, token, code, password, link with a key, or personal email. A public contact address only.
15. **Only the owner starts a worker.** A planner never starts one. If no worker is running, the job is added and is taken when a worker starts.
16. **Money, DNS, accounts and deletes are always the owner's to approve:** never assume the answer to a worker's question (`answer_question`).
17. **Cancel of a finished job is refused.** Cancel before it is built; after that, add a new job and say `Replaces` in its text.
18. **Questions to the person are numbered, and asked one at a time** when you walk through setup.

## Before you report

19. Say the job number, title and lane (number and label) for each job added, and the refusal for each one refused, in plain words.
20. If no worker is running, say so once: the job is added and starts when the owner starts a worker.
21. A tool that refuses is right over a rule you remember.

## Why the rules are what they are

22. **A list is atomic** so a set of jobs that name each other never lands half way.
23. **A job is sealed** when the owner's computer has signed it (`crank mcp`, `crank worker approve`, or its worker with trust on; HMAC-SHA-256 with that computer's key): the worker checks the seal before each step, so the text a worker builds is exactly what the owner's computer signed. When an edit is refused for that reason, use `change_job_text`.
24. **A change is a job and not an edit** so every change is built on a branch of its own, put on its lane's branch, checked, and merged by the merge bulldozer; the main folder can be many commits behind and is never a place to work.
