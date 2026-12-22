@echo off
title Node CBT Semi-Offline LAN (ANBK)
echo ============================================
echo  Menjalankan Node CBT LAN di http://0.0.0.0:8080
echo  Siswa   : http://IP_PC_LAB:8080/
echo  Proktor : http://IP_PC_LAB:8080/proctor
echo ============================================
php -S 0.0.0.0:8080 -t public public/router.php
pause
