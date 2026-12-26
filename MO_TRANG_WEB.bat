@echo off
chcp 65001 >nul
echo ============================================================
echo   DOAN THANH NIEN DOAN TIEP VIEN VIETNAM AIRLINES - 2026
echo   Dang khoi dong may chu cuc bo de ho tro Micro (localhost)
echo ============================================================
echo.
echo   Mo trinh duyet tai: http://localhost:8000
echo   Nhan Ctrl + C de dung may chu.
echo.
start "" "http://localhost:8000"
python -m http.server 8000
pause
