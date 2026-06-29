@echo off
REM =============================================================================
REM SocialVibe AI Studio - One-Click Setup (Windows)
REM =============================================================================
REM This script bootstraps the entire project on Windows 10/11.
REM It handles common Windows gotchas automatically:
REM   - Enables git longpaths
REM   - Relaxes PowerShell execution policy for the current user (for Bun install)
REM   - Ensures Bun is on PATH after install
REM =============================================================================

setlocal EnableDelayedExpansion

set GREEN=[92m
set YELLOW=[93m
set CYAN=[96m
set RED=[91m
set NC=[0m

set RUN_SERVER=true
if "%1"=="--no-run" set RUN_SERVER=false

echo.
echo %CYAN%=============================================================%NC%
echo %CYAN%   SocialVibe AI Studio - One-Click Setup (Windows)          %NC%
echo %CYAN%   Model-Agnostic AI Creative Operating System               %NC%
echo %CYAN%=============================================================%NC%
echo.

cd /d "%~dp0"

REM ---------------------------------------------------------------------------
REM Step 0: Enable git longpaths (avoids "Filename too long" errors)
REM ---------------------------------------------------------------------------
echo %CYAN%Enabling git longpaths...%NC%
git config --system core.longpaths true >nul 2>nul
if %ERRORLEVEL% neq 0 (
  git config --global core.longpaths true >nul 2>nul
)
echo %GREEN%Long paths enabled.%NC%

REM ---------------------------------------------------------------------------
REM Step 0b: Relax PowerShell execution policy for current user
REM          (needed to install Bun via PowerShell script)
REM ---------------------------------------------------------------------------
echo %CYAN%Setting PowerShell execution policy (CurrentUser)...%NC%
powershell -Command "Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force" >nul 2>nul
echo %GREEN%PowerShell policy set.%NC%

REM ---------------------------------------------------------------------------
REM Step 1: Check for Bun
REM ---------------------------------------------------------------------------
echo.
echo %CYAN%Checking for Bun runtime...%NC%

where bun >nul 2>nul
if %ERRORLEVEL% neq 0 (
  echo %YELLOW%Bun not found. Installing Bun...%NC%
  powershell -Command "irm bun.sh/install.ps1 | iex"
  if %ERRORLEVEL% neq 0 (
    echo %RED%Failed to install Bun automatically.%NC%
    echo %YELLOW%Please install manually from https://bun.sh and re-run setup.bat%NC%
    exit /b 1
  )
  REM Add Bun to PATH for this session (install location: %USERPROFILE%\.bun\bin)
  set "PATH=%USERPROFILE%\.bun\bin;%PATH%"
  REM Verify it's available now
  where bun >nul 2>nul
  if %ERRORLEVEL% neq 0 (
    echo %GREEN%Bun installed.%NC%
    echo %YELLOW%Please CLOSE this terminal, reopen it, and run setup.bat again%NC%
    echo %YELLOW%so Bun is picked up from your PATH.%NC%
    exit /b 0
  )
  echo %GREEN%Bun installed and on PATH.%NC%
) else (
  echo %GREEN%Bun found.%NC%
)

REM ---------------------------------------------------------------------------
REM Step 2: Install dependencies
REM ---------------------------------------------------------------------------
echo.
echo %CYAN%Installing dependencies (bun install)...%NC%
call bun install
if %ERRORLEVEL% neq 0 (
  echo %RED%Failed to install dependencies.%NC%
  echo %YELLOW%Try deleting node_modules and bun.lock, then re-run setup.bat%NC%
  exit /b 1
)
echo %GREEN%Dependencies installed.%NC%

REM ---------------------------------------------------------------------------
REM Step 3: Generate Prisma client
REM ---------------------------------------------------------------------------
echo.
echo %CYAN%Generating Prisma client...%NC%
call bun run db:generate
if %ERRORLEVEL% neq 0 (
  echo %RED%Prisma client generation failed.%NC%
  exit /b 1
)
echo %GREEN%Prisma client generated.%NC%

REM ---------------------------------------------------------------------------
REM Step 4: Push database schema (creates SQLite DB)
REM ---------------------------------------------------------------------------
echo.
echo %CYAN%Pushing database schema...%NC%
call bun run db:push
if %ERRORLEVEL% neq 0 (
  echo %RED%Database setup failed.%NC%
  echo %YELLOW%Try deleting db\custom.db and re-run setup.bat%NC%
  exit /b 1
)
echo %GREEN%Database ready.%NC%

REM ---------------------------------------------------------------------------
REM Step 5: Create uploads directory
REM ---------------------------------------------------------------------------
echo.
echo %CYAN%Creating uploads directory...%NC%
if not exist "public\uploads" mkdir "public\uploads"
echo %GREEN%Uploads directory ready.%NC%

REM ---------------------------------------------------------------------------
REM Step 6: Done
REM ---------------------------------------------------------------------------
echo.
echo %GREEN%=============================================================%NC%
echo %GREEN%   Setup complete!                                            %NC%
echo %GREEN%=============================================================%NC%
echo.

if "%RUN_SERVER%"=="true" (
  echo %CYAN%Starting the dev server...%NC%
  echo Open %YELLOW%http://localhost:3000%NC% in your browser.
  echo Press %YELLOW%Ctrl+C%NC% to stop.
  echo.
  call bun run dev
) else (
  echo Next steps:
  echo   %CYAN%bun run dev%NC%    Start the dev server (http://localhost:3000)
  echo   %CYAN%bun run lint%NC%   Check code quality
  echo   %CYAN%setup.bat%NC%      Re-run full setup anytime
  echo.
)
