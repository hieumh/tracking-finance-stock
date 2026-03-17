---
applyTo: "**"
---

# Windows & PowerShell Environment

This project runs on **Windows** with **PowerShell** as the default shell.
All terminal commands MUST be written for PowerShell, not bash/sh/zsh.

## Shell Syntax Rules

- Use `;` to chain commands on a single line, NOT `&&` (bash syntax).
  - ✅ `cd backend; go build ./...`
  - ❌ `cd backend && go build ./...`
- Use `$env:VAR=value` to set environment variables, NOT `export VAR=value`.
  - ✅ `$env:CGO_ENABLED=0; go build ./...`
  - ❌ `CGO_ENABLED=0 go build ./...`
- Use `\` as the path separator in file paths shown to the user.
  - Forward slashes are acceptable inside code strings and tool calls.
- Use PowerShell cmdlets when available instead of Unix equivalents:
  - `Get-ChildItem` not `ls` / `dir`
  - `Remove-Item` not `rm`
  - `Copy-Item` not `cp`
  - `Move-Item` not `mv`
  - `Test-Path` not `[ -f ... ]`
  - `New-Item -ItemType Directory` not `mkdir -p`
- Pipe to `Out-String` or `Format-List` when output may be paged.

## Package Managers

- **Backend (Go)**: use `go` commands directly (`go build`, `go test`, `go mod tidy`).
- **Frontend (Node/Bun)**: use `bun` — NOT `npm` or `yarn`.
  - ✅ `bun install`, `bun run dev`, `bun test`
  - ❌ `npm install`, `yarn dev`

## Running Scripts

- Prefer `.bat` or `.ps1` scripts over `.sh` scripts when both exist.
- When running `.ps1` scripts, use `.\script-name.ps1` (dot-slash prefix).
- Never suggest `chmod +x` or `bash script.sh` — these do not work on Windows.

## File & Path Handling

- Absolute paths use drive letters: `D:\Code\SaaS\voca-rep-learn\...`
- When creating or reading files via tools, always use absolute Windows paths.
- Avoid hardcoding `/tmp/` or `~/.config/` — use `$env:TEMP` and
  `$env:APPDATA` respectively.

## Process Management

- To kill a process by port: `Stop-Process -Id (Get-NetTCPConnection -LocalPort 8080).OwningProcess`
- To check if a port is in use: `Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue`
- Background jobs: use `Start-Job` or `isBackground: true` in terminal tool calls.

## CGO and Go Builds

- CGO is disabled by default on this machine (no GCC in PATH).
- Always build Go code with `$env:CGO_ENABLED=0` prepended:
  - ✅ `$env:CGO_ENABLED=0; go build ./...`
  - ✅ `$env:CGO_ENABLED=0; go test ./...`
