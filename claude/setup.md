# Setting up Crank: from nothing to a first job

For Claude to walk a person through. Go one step at a time. At each step say what the command does before you run it, ask the question, and wait for the answer. Number your questions. Never ask the person to paste a key into the chat.

## Step 1. What is needed

Ask: "Are you on Windows?" Crank runs on Windows with PowerShell 7 (not the older Windows PowerShell 5.1). It needs git, Node 22 or later, and Claude Code signed in. Check each with `git --version`, `node --version`, `pwsh --version` and `claude --version`. If one is missing, tell the person what to install and stop until it is there. The exact Node requirement is in Crank's `package.json` under `engines`.

## Step 2. Install the crank command

Crank is one folder of code with no packages to fetch. From inside that folder, `npm link` puts the `crank` command on the PATH. Check with `crank help`. Crank holds nothing of any project; a command finds its project from the folder it is run in.

## Step 3. The project folder

Ask: "Which folder is the project? Is it a git repository?" If not, make one with `git init` (say what it does). Ask: "Does it have a remote on GitHub?" If yes, check with `git remote -v`. Crank pushes each lane's branch to that remote and keeps the main branch in step with it; with no remote, Crank works locally and says "not synced with GitHub". Ask: "Which branch is the main branch?" Usually `main`. That is where finished lanes are merged.

## Step 4. The project settings

A project has one tracked file at its root, `crank.project.json`. It holds the project's name, its main branch, its check commands (light checks for each job, full checks before a merge to main) and the other settings. It never holds a secret. A project may add an adapter file of its own for checks that need code. The keys are listed in Crank's `docs/project-settings.md`. Check the file with `node scripts/queue/project.js check` from Crank's folder.

## Step 5. Lanes and work folders

A lane is a line of work; jobs of one lane are built one after another. Each lane has its own git worktree: a separate work folder beside the project, with a branch of its own (`lane-1`, `lane-2` and so on). A worker builds each job on a job branch in that folder, and the job is merged into the lane's branch. When the lane is ready, a merge car merges it to the main branch after the checks pass. So the project's main folder is never edited by a worker or by you: all changes go through jobs.

## Step 6. Sign in the worker

A worker talks to the Crank API as the person who signed it in: the owner runs `crank worker login` on the computer, and the sign-in is kept in the computer's own credential store, not in a project file. A script that calls the API uses a script key instead, made by the owner with `crank api key` (the command prints its own usage). Neither is ever pasted into a chat, a job or a commit.

## Step 7. The worker

Only the owner starts a worker, on the owner's own computer, with `crank worker` (a window that stays open). You never start one. If no worker is running, jobs are written down and wait.

## Step 8. A first test job

Give the planner rules to Claude (below), then ask: "What small change would you like as a first job?" Queue it with `crank queue add --title "..." --body-file job.md`, tell the person the job number, and show them where to watch it on the status page at crankbuild.com.

## Giving Claude the rules next time

- `crank rules --install` adds a short block to the project's `CLAUDE.md`.
- `crank rules --skill` prints a skill file for Claude Desktop.
- `crank rules --claude-md` prints the block to paste into a Claude project's instructions.

## What this page does not cover

How a brand-new user gets Crank's folder onto their PC, and how the first project and its `crank.project.json` are created for them, are not described anywhere in Crank's own files. If the person has neither, ask them to contact the owner rather than guess.
