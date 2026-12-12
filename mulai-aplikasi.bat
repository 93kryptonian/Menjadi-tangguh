@echo off
REM Klik dua kali file ini di Windows untuk menjalankan aplikasi Menjadi Tangguh.
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js belum terpasang. Lihat README.md bagian 4. & pause & exit /b 1)
if not exist node_modules call npm install
start "" http://localhost:5173
call npm run dev
