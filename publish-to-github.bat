@echo off
REM ============================================================================
REM jogokart - GitHub Publish Helper (CMD / .bat)
REM Uso:
REM   publish-to-github.bat
REM   publish-to-github.bat <PERSONAL_ACCESS_TOKEN>
REM ============================================================================

setlocal ENABLEDELAYEDEXPANSION

set "REPO_URL=https://github.com/henrimory/jogokart.git"
set "REMOTE_NAME=origin"
set "BRANCH_NAME=main"

REM Script directory (project root)
pushd "%~dp0"

echo.
echo ========================================
echo   jogokart - GitHub Publish Helper
echo ========================================
echo Project path : %CD%
echo Remote URL   : %REPO_URL%
echo.

REM ---- Pre-flight: must be a git repo ---------------------------------------
if not exist ".git" (
    echo [ERRO] Nenhum repositorio git encontrado em %CD%.
    popd
    exit /b 1
)

git --version >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Git nao encontrado no PATH.
    popd
    exit /b 1
)

REM ---- Ensure branch name ----------------------------------------------------
for /f "delims=" %%b in ('git rev-parse --abbrev-ref HEAD') do set "CURRENT_BRANCH=%%b"
if /i not "%CURRENT_BRANCH%"=="%BRANCH_NAME%" (
    echo Renomeando branch %CURRENT_BRANCH% -^> %BRANCH_NAME%...
    git branch -M %BRANCH_NAME%
) else (
    echo Ja estamos na branch %BRANCH_NAME%.
)

REM ---- Configure remote 'origin' ---------------------------------------------
git remote get-url %REMOTE_NAME% >nul 2>&1
if errorlevel 1 (
    echo Adicionando remote %REMOTE_NAME%...
    git remote add %REMOTE_NAME% %REPO_URL%
) else (
    echo Atualizando remote %REMOTE_NAME% -^> %REPO_URL%...
    git remote set-url %REMOTE_NAME% %REPO_URL%
)

REM ---- Auth strategy ---------------------------------------------------------
set "PUSH_URL=%REPO_URL%"
if not "%~1"=="" (
    echo Usando Personal Access Token ^(nao sera salvo^).
    set "PUSH_URL=https://x-access-token:%~1@github.com/henrimory/jogokart.git"
)

REM ---- Push ------------------------------------------------------------------
echo.
echo Fazendo push para GitHub...
echo.

if not "%~1"=="" (
    git push %PUSH_URL% %BRANCH_NAME% --set-upstream
) else (
    git push -u %REMOTE_NAME% %BRANCH_NAME%
)

if errorlevel 1 (
    echo.
    echo [FALHA] Push nao concluido.
    echo Se o repositorio remoto ja tem commits, tente:
    echo     git pull --rebase --autostash origin %BRANCH_NAME%
    echo Depois rode este script novamente.
    popd
    exit /b 1
)

echo.
echo ========================================
echo   Push concluido com sucesso!
echo ========================================
echo https://github.com/henrimory/jogokart
echo.

popd
endlocal
