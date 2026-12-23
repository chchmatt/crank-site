# Setting up Crank: from nothing to a first job

For Claude to walk a person through. Go one step at a time. At each step say what the command does before you run it, ask the question, and wait for the answer. Number your questions. Never ask the person to paste a key into the chat.

## Step 1. What is needed

Ask: "Are you on Windows?" The worker runs on Windows. It needs git and Claude Code signed in. Check each with `git --version` and `claude --version`. If one is missing, tell the person what to install and stop until it is there.

## Step 2. Get the worker

The worker is one downloaded program. On the Crank website, the **Get the worker** box (on the dashboard, and on the Connections page) has the **Download** button, the file's SHA-256 and the steps (without signing in: https://crankbuild.com/download/). Claude can also read the same steps with the connector's `worker_install_info`. Download it, check its SHA-256, and run it once (double-click, or the file you downloaded (crank-worker-win-x64.exe) with `install` after it, in a terminal in its folder): it puts itself in place, puts `crank` on the person's Path, and asks whether to sign in, start a worker and start at log-on. Open a NEW terminal and check with `crank worker status`. Later, `crank worker update` gets a newer program.

## Step 3. The project folder

Ask: "Which folder is the project? Is it a git repository?" If not, make one with `git init` (say what it does). Ask: "Does it have a remote on GitHub?" If yes, check with `git remote -v`. A worker clones the project from its repository address and pushes each lane's branch there, so the project needs one. Ask: "Which branch is the main branch?" Usually `main`. That is where finished lanes are merged.

## Step 4. Connect Claude and make the project

Connect Claude to Crank once: the connector's address is `https://api.crankbuild.com/mcp`; the person signs in and ticks the projects, with **Read and change**. For a new project, use the connector's `slug_available` and `create_project`: ask the person for the project's name, its address, its project code (2 or 3 letters, the start of every job number) and its repository address. `create_project` answers with the text of the folder's `crank.project.json`: write it into the folder. It also gives a short CLAUDE.md block: offer it as an optional "write this too", at the end of the folder's CLAUDE.md. That file holds the project's identity and never a secret. The project's own settings (the Deploy script, test and check commands, the release tag prefix) are changed by the owner on the project's **Settings** page, or with `change_settings`.

## Step 5. Lanes and work folders

A lane is a line of work; the jobs of one lane are built one after another, in order. A new project has four lanes, Lane 1 to Lane 4. Each lane has its own git branch (`lane-1`, `lane-2` and so on) and its own work folder on the worker's computer. A worker builds each job on a job branch in that folder, and the job is merged into the lane's branch. A merge bulldozer in the lane merges it into the lane's base branch, which is the main branch unless the owner changed it.

## Step 6. Sign in the worker

A worker talks to the Crank API as the person who signed it in: the person runs `crank worker login` (it asks for an email address and a code). The sign-in is kept in the computer's own credential store, not in a project file. It is never pasted into a chat, a job or a commit.

## Step 7. Start the worker

Only the owner starts a worker, on the owner's own computer, with `crank worker start` in the project folder (a window that stays open), or `crank worker startup` to start one at every log-on. You never start one. If no worker is running, jobs are added and wait.

## Step 8. A first test job

Have Claude read the planner rules (call `guide` with topic `rules`, see below), then ask: "What small change would you like as a first job?" Add it with `create_job`, tell the person the job number, and show them where to watch it on the Crank website.

## Giving Claude the rules next time

- With the connector, a session needs no command and no file in the folder: it calls the tool `guide`, then `guide` with topic `rules`, and passes the version as `rulesVersion`.
- `crank rules` is optional. Run it in a terminal (typed in a chat it is only words): it prints the same rules text.
- `crank rules --install` (in a terminal, in the project folder) adds a short block to the project's `CLAUDE.md`. `create_project` gives the same block as an optional "write this too".
- `crank rules --skill` prints a skill file for Claude Desktop. `crank rules --claude-md` prints the block to paste into a Claude project's instructions.
- The other way: say "Read https://crankbuild.com/claude/start.md and follow it".

## What this page does not cover

How a brand-new user gets an account is not described anywhere in Crank's own files. If the person has none, ask them to contact the owner rather than guess.
