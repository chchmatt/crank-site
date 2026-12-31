# Setting up Crank: from nothing to a first job

For Claude to walk a person through. Go one step at a time. At each step say what the command does before you run it, ask the question, and wait for the answer. Number your questions. Never ask the person to paste a key into the chat.

The same path, written for the person to follow alone, is https://crankbuild.com/help/start-here.html. A ready prompt for Claude in VS Code is on https://crankbuild.com/help/add-a-project-from-claude-in-vs-code.html.

## Step 0. An account

Ask: "Have you signed in to Crank before?" If not, the person opens https://crankbuild.com/dashboard, types their email address, presses **Send the code** and types the code that is emailed to them. There is no password and no separate sign-up: the first sign-in makes the account. You never see the code.

## Step 1. What is needed

Ask: "Are you on Windows?" The worker runs on Windows. It needs git and Claude Code signed in. Check each with `git --version` and `claude --version`. If one is missing, tell the person what to install and stop until it is there.

## Step 2. Get the worker

The worker is one downloaded program. On the Crank website, the **Get the worker** box (on the dashboard, and on the Connections page) has the **Download** button, the file's SHA-256 and the steps (without signing in: https://crankbuild.com/download/). Claude can also read the same steps with the connector's `worker_install_info`. Download it, check its SHA-256, and run it once (double-click, or the file you downloaded (crank-worker-win-x64.exe) with `install` after it, in a terminal in its folder): it puts itself in place, puts `crank` on the person's Path, and asks whether to sign in, start a worker and start at log-on. Open a NEW terminal and check with `crank worker status`. Later, `crank worker update` gets a newer program.

## Step 3. The project folder

Ask: "Which folder is the project? Is it a git repository?" If not, make one with `git init` (say what it does). Ask: "Does it have a remote on a git host such as GitHub?" If yes, check with `git remote -v`. A worker never builds in this folder: it clones the project from its repository address and pushes each lane's branch there. So the project needs a repository address, the main branch must have at least one commit pushed to it (check with `git ls-remote --heads origin`: an empty answer means there is none yet), and git on the worker's computer must be able to fetch and push without asking for a password. Ask: "Which branch is the main branch?" Usually `main`. That is where finished lanes are merged. Do not make a repository or push for the person unless they ask you to.

## Step 4. Connect Claude and make the project

Connect Claude to Crank once. On the computer with the worker, the install offers to set up Claude Code and Claude Desktop to use `crank mcp` (later: `crank mcp setup`, typed by the person in a terminal, then the Claude app is started again). Anywhere else the connector's address is `https://api.crankbuild.com/mcp`; the person signs in and ticks the projects, with **Read and change** (a first connection has no project to tick yet: `create_project` adds the new one to it). For a new project, use the connector's `slug_available` and `create_project`: ask the person for the project's name, its address, its project code (2 or 3 letters, the start of every job number) and its repository address. Give `create_project` the time zone of the person's computer (`timeZone`, an IANA name) and the folder's default branch (`mainBranch`). It answers with the text of the folder's `crank.project.json`: write it into the folder. It also gives a one-time link to the new project on the site: open it by starting the browser with it, never print it. It also gives a short CLAUDE.md block: offer it as an optional "write this too", at the end of the folder's CLAUDE.md. That file holds the project's identity and never a secret. The project's own settings (test and check commands, the release tag prefix) are changed by the owner on the project's **Settings** page, or with `change_settings`. A script that releases or deploys is not a setting: the owner ticks **This script releases** or **This script deploys** on it, on the Scripts page.

## Step 5. Lanes and work folders

A lane is a line of work; the jobs of one lane are built one after another, in order. A new project has four lanes, Lane 1 to Lane 4. Each lane has its own git branch (`lane-1`, `lane-2` and so on) and its own work folder on the worker's computer. A worker builds each job on a job branch in that folder, and the job is merged into the lane's branch. A merge bulldozer in the lane merges it into the lane's base branch, which is the main branch unless the owner changed it.

## Step 6. Sign in the worker

A worker talks to the Crank API as the person who signed it in: the person runs `crank worker login` (it asks for an email address and a code), unless the install already did it. The sign-in is kept in the worker's own folder on the computer, in a file only the person's Windows account can read, not in a project file. It is never pasted into a chat, a job or a commit.

## Step 7. Start the worker

Only the owner starts a worker, on the owner's own computer, with `crank worker start` (from any folder; a window that stays open), or `crank worker startup` to start one at every log-on. You never start one. A build job can only be added once a worker has run under the person's sign-in. If no worker is running, jobs are added and wait.

## Step 8. A first test job

Have Claude read the planner rules (call `guide` with topic `rules`, see below), then ask: "What small change would you like as a first job?" Show the title and the text, add it with `create_job` when the person agrees, tell them the job number and the lane it went to, and show them where to watch it on the Crank website (the project's Grid). A job added through `crank mcp` is sealed as it is added. One added through the online connector waits for the owner's approval: tell the person to run `crank worker approve` themselves in a terminal. You never run it. When the job is Built, the person merges it with a merge bulldozer from the lane's menu on the Grid, or asks you to add one (`create_job`, kind `merge`).

## Step 9. A light check

A new project has no light check, so every job runs its whole test suite. Say so, and ask: "Shall I add a job that writes a light check script?" Add it with `create_job` when the person agrees. It is a job like any other: you do not write the script yourself. If the project has no tests yet, leave this step until it has some.

The job's text says where to put the script and how to run it (one command line, at most 500 characters, such as `node scripts/light-check.js`), and that the job's report must name that command. It also says what the script is given and what it must do.

The script is given these in its environment:

- `CRANK_CHANGED_FILES`: the files the lane added or changed since its base branch, one name on each line, relative to the project folder with forward slashes.
- `CRANK_DELETED_FILES`: the files the lane deleted, the same way.
- `CRANK_CHANGED_FILES_PATH` and `CRANK_DELETED_FILES_PATH`: for a very long list (over about 6000 characters) the plain variable is not set, and this one names a file holding the list, one name on each line. The script reads whichever is there.
- `CRANK_CHANGED_FILES_COUNT` and `CRANK_DELETED_FILES_COUNT`: how many of each.

The script must:

- run the added or changed tests, and the tests that may be affected by the other changed and deleted files;
- run more when in doubt, all of them if it cannot tell which are affected, or if it was given no lists and no counts;
- do nothing and succeed when nothing changed and nothing was deleted;
- fail (a non-zero exit) when a test fails.

More: https://crankbuild.com/help/project-settings.html#light-checks-and-the-changed-files

**Do not set the Light checks setting before the script is merged** into the main branch: until then a lane has no script to run, and its checks fail. The job is Built first, and merged by a merge bulldozer. When it is Merged, set **Light checks** to the command with `change_settings` (field `lightChecks`; only the owner changes it), or the owner types it on the project's **Settings** tab. If the session ends first, tell the person that this is left to do.

A light check can miss something, so a **Full tests** car should run before a release. Ship it includes one.

## Giving Claude the rules next time

- With the connector, a session needs no command and no file in the folder: it calls the tool `guide`, then `guide` with topic `rules`, and passes the version as `rulesVersion`.
- `crank rules` is optional. Run it in a terminal (typed in a chat it is only words): it prints the same rules text.
- `crank rules --install` (in a terminal, in the project folder) adds a short block to the project's `CLAUDE.md`. `create_project` gives the same block as an optional "write this too".
- `crank rules --skill` prints a skill file for Claude Desktop. `crank rules --claude-md` prints the block to paste into a Claude project's instructions.
- The other way: say "Read https://crankbuild.com/claude/start.md and follow it".

## What this page does not cover

The project's own settings beyond the first job (test and check commands, the scripts that release or deploy, schedules) and what each page of the website shows: the help pages at https://crankbuild.com/help/ have them. If a step here does not match what the person sees, say so and read the help page rather than guess.
