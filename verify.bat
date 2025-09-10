@echo off
echo ========================================
echo   JobSphere Application Verification
echo ========================================
echo.

echo [1/6] Checking Backend Structure...
if exist "backend\server.js" (
    echo ✅ server.js found
) else (
    echo ❌ server.js missing
)

if exist "backend\index.js" (
    echo ✅ index.js found
) else (
    echo ❌ index.js missing
)

if exist "backend\.env" (
    echo ✅ .env file found
) else (
    echo ❌ .env file missing
)

echo.
echo [2/6] Checking Backend Dependencies...
cd backend
if exist "node_modules" (
    echo ✅ Backend dependencies installed
) else (
    echo ❌ Backend dependencies missing - run 'npm install'
)

echo.
echo [3/6] Testing Backend Syntax...
node -c server.js
if %ERRORLEVEL%==0 (
    echo ✅ Backend syntax is valid
) else (
    echo ❌ Backend has syntax errors
)

cd ..

echo.
echo [4/6] Checking Frontend Structure...
if exist "frontend\src\index.tsx" (
    echo ✅ React index.tsx found
) else (
    echo ❌ React index.tsx missing
)

if exist "frontend\src\App.tsx" (
    echo ✅ App.tsx found
) else (
    echo ❌ App.tsx missing
)

echo.
echo [5/6] Checking Frontend Dependencies...
cd frontend
if exist "node_modules" (
    echo ✅ Frontend dependencies installed
) else (
    echo ❌ Frontend dependencies missing - run 'npm install'
)

echo.
echo [6/6] Testing TypeScript Compilation...
npx tsc --noEmit
if %ERRORLEVEL%==0 (
    echo ✅ TypeScript compilation successful
) else (
    echo ❌ TypeScript has compilation errors
)

cd ..

echo.
echo ========================================
echo   Verification Complete!
echo ========================================
echo.
echo Ready to start? Run: start.bat
echo.
pause
