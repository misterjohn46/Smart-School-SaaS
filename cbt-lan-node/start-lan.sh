#!/usr/bin/env bash
set -euo pipefail
echo "Node CBT LAN berjalan di http://0.0.0.0:8080"
echo "  Siswa   : http://IP_PC_LAB:8080/"
echo "  Proktor : http://IP_PC_LAB:8080/proctor"
exec php -S 0.0.0.0:8080 -t public public/router.php
