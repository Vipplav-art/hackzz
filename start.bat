@echo off
echo ====================================================
echo Starting fundTogether MERN Application Setup...
echo ====================================================
echo.
echo Installing root dependencies...
call npm install
echo.
echo Installing backend dependencies...
cd server
call npm install
cd ..
echo.
echo Installing frontend dependencies...
cd client
call npm install
echo.
echo Building React application...
call npm run build
cd ..
echo.
echo Launching default browser to http://localhost:5000 ...
start http://localhost:5000
echo.
echo Starting Server...
node server/server.js
pause
