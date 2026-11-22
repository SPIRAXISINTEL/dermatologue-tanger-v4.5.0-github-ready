@echo off
setlocal
cd /d "%~dp0"
echo ============================================================
echo DERMATOLOGUE TANGER - APPLY PENDING D1 CMS MIGRATIONS
echo ============================================================
echo Project: dermtanger
echo Database: dermatologue-tanger-cms
echo Database ID: f66b8595-d025-44e5-bc89-a32f69909509
echo.
echo IMPORTANT: Confirm that this is the intended production D1 database.
echo The dashboard previously showed 0 tables. This script checks migration
 echo state and applies only pending migrations using Wrangler's migration system.
echo The script creates a local SQL export before applying migrations.
echo Keep that backup outside Git and do not share it publicly.
echo.
where node >nul 2>nul || (echo ERROR: Install Node.js LTS first.& pause & exit /b 1)
where npx >nul 2>nul || (echo ERROR: npm/npx is missing.& pause & exit /b 1)
if not exist "wrangler.toml" (echo ERROR: Run this file from the extracted repository root.& pause & exit /b 1)
echo.
echo [1/3] Checking Cloudflare authentication...
npx --yes wrangler@3.114.17 whoami
if errorlevel 1 (echo ERROR: Wrangler authentication failed. Run npx wrangler@3.114.17 login first.& pause & exit /b 1)
echo.
echo [2/3] Current remote migration state:
npx --yes wrangler@3.114.17 d1 migrations list dermatologue-tanger-cms --remote
if errorlevel 1 (echo ERROR: Could not read remote migration state. Check account access and DB binding.& pause & exit /b 1)
echo.
set /p CONFIRM=Type APPLY-CMS-MIGRATIONS to apply pending migrations: 
if not "%CONFIRM%"=="APPLY-CMS-MIGRATIONS" (echo Cancelled. No migrations applied.& pause & exit /b 0)
echo.
echo [BACKUP] Exporting current remote D1 database...
npx --yes wrangler@3.114.17 d1 export dermatologue-tanger-cms --remote --output=d1-backup-before-migrations.sql
if errorlevel 1 (echo ERROR: Backup export failed. No migrations were applied.& pause & exit /b 1)
echo Backup created: d1-backup-before-migrations.sql
echo.
echo [3/3] Applying pending migrations in order...
npx --yes wrangler@3.114.17 d1 migrations apply dermatologue-tanger-cms --remote
if errorlevel 1 (echo ERROR: Migration failed. Do not deploy CMS changes until resolved.& pause & exit /b 1)
echo.
echo Verifying migration state...
npx --yes wrangler@3.114.17 d1 migrations list dermatologue-tanger-cms --remote
if errorlevel 1 (echo WARNING: Migration command completed but verification failed.& pause & exit /b 1)
echo.
echo Checking that the CMS tables exist...
npx --yes wrangler@3.114.17 d1 execute dermatologue-tanger-cms --remote --command "SELECT name FROM sqlite_master WHERE type='table' AND name IN ('cms_articles','cms_videos','cms_audit_log') ORDER BY name;"
if errorlevel 1 (echo ERROR: Could not verify CMS tables. Check migrations before deploying.& pause & exit /b 1)
echo.
echo SUCCESS. Confirm cms_articles, cms_videos and cms_audit_log appear above.
echo Also confirm spoken_language exists in cms_videos using: PRAGMA table_info(cms_videos);
echo Finally verify https://dermatologue-tanger.com/sitemap-cms.xml returns HTTP 200 with application/xml.
pause
endlocal
