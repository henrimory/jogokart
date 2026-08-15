<#
.SYNOPSIS
    Conecta o repositório local jogokart ao GitHub remoto e faz o push inicial.

.DESCRIPTION
    - Configura o remote 'origin' apontando para https://github.com/henrimory/jogokart.git
    - Renomeia a branch atual para 'main' (se necessário)
    - Faz o primeiro push seguro
    - Suporta dois modos de autenticação:
        1) HTTPS + Git Credential Manager (gh / GCM já logado)  -> padrão
        2) HTTPS + Personal Access Token (PAT) inline            -> se -Token for passado

.PARAMETER Token
    (Opcional) Personal Access Token do GitHub. Será usado na URL e NÃO será salvo em disco.

.EXAMPLE
    .\publish-to-github.ps1
    # Usa o Credential Manager já configurado.

.EXAMPLE
    .\publish-to-github.ps1 -Token "ghp_xxxxxxxxxxxxxxxxxxxx"
    # Usa PAT inline (não persiste no git config).

.NOTES
    Autor : henrimory
    Data  : 2026
    Requisitos: PowerShell 5.1+ e Git 2.x+
#>

[CmdletBinding()]
param(
    [string]$Token
)

$ErrorActionPreference = "Stop"

# ----------------------------------------------------------------------------
# Config
# ----------------------------------------------------------------------------
$RepoUrl      = "https://github.com/henrimory/jogokart.git"
$RemoteName   = "origin"
$BranchName   = "main"
$ProjectPath  = (Resolve-Path -LiteralPath $PSScriptRoot).Path

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  jogokart - GitHub Publish Helper"     -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Project path : $ProjectPath"
Write-Host "Remote URL   : $RepoUrl"
Write-Host ""

# ----------------------------------------------------------------------------
# Pre-flight checks
# ----------------------------------------------------------------------------
if (-not (Test-Path -LiteralPath (Join-Path $ProjectPath ".git"))) {
    throw "Nenhum repositório git encontrado em $ProjectPath. Rode 'git init' primeiro."
}

try {
    git --version | Out-Null
} catch {
    throw "Git não está instalado ou não está no PATH."
}

# ----------------------------------------------------------------------------
# Ensure we are on the target branch
# ----------------------------------------------------------------------------
$currentBranch = (git -C $ProjectPath rev-parse --abbrev-ref HEAD).Trim()
if ($currentBranch -ne $BranchName) {
    Write-Host "Renomeando branch '$currentBranch' -> '$BranchName'..." -ForegroundColor Yellow
    git -C $ProjectPath branch -M $BranchName
} else {
    Write-Host "Já estamos na branch '$BranchName'." -ForegroundColor Green
}

# ----------------------------------------------------------------------------
# Configure remote 'origin'
# ----------------------------------------------------------------------------
$existingRemote = (git -C $ProjectPath remote get-url $RemoteName 2>$null)
if ($LASTEXITCODE -eq 0) {
    Write-Host "Remote '$RemoteName' já existe: $existingRemote" -ForegroundColor Yellow
    Write-Host "Atualizando para $RepoUrl ..." -ForegroundColor Yellow
    git -C $ProjectPath remote set-url $RemoteName $RepoUrl
} else {
    Write-Host "Adicionando remote '$RemoteName'..." -ForegroundColor Yellow
    git -C $ProjectPath remote add $RemoteName $RepoUrl
}

# ----------------------------------------------------------------------------
# Authentication strategy
# ----------------------------------------------------------------------------
$pushUrl = $RepoUrl
if ($Token) {
    Write-Host "Usando Personal Access Token (não será salvo)." -ForegroundColor Yellow
    $pushUrl = $RepoUrl -replace "^https://", "https://x-access-token:$Token@"
}

# ----------------------------------------------------------------------------
# Push
# ----------------------------------------------------------------------------
Write-Host ""
Write-Host "Fazendo push para GitHub..." -ForegroundColor Cyan
Write-Host ""

if ($Token) {
    # Não persiste credenciais no git config
    git -C $ProjectPath push $pushUrl $BranchName --set-upstream
} else {
    # Usa GCM / gh / cache já configurado
    git -C $ProjectPath push -u $RemoteName $BranchName
}

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "Push falhou." -ForegroundColor Red
    Write-Host "Se o repositório remoto já tem commits (ex.: README inicial do GitHub)," -ForegroundColor Yellow
    Write-Host "faça primeiro um pull rebase:" -ForegroundColor Yellow
    Write-Host "    git pull --rebase --autostash origin $BranchName" -ForegroundColor Yellow
    Write-Host "Depois rode este script novamente." -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Push concluído com sucesso!"          -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "https://github.com/henrimory/jogokart"
Write-Host ""
