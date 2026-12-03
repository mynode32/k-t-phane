!macro customInit
  ; 1. Stop ONLY the Kutuphanem / Kütüphanem app process (never match *setup* or *uninst*)
  nsExec::ExecToLog 'powershell -NoProfile -WindowStyle Hidden -Command "Get-Process | Where-Object { $$_.ProcessName -eq ''Kutuphanem'' -or ($$_.ProcessName -like ''K*t*phanem'' -and $$_.ProcessName -notlike ''*setup*'' -and $$_.ProcessName -notlike ''*uninst*'') } | Stop-Process -Force -ErrorAction SilentlyContinue"'
  Sleep 1200

  ; 2. Cleanly remove old app binaries & uninstall registry entry so buggy legacy uninstaller never fails with exit code 2.
  ;    NOTE: User data lives in $APPDATA\kutuphanem (AppData\Roaming\kutuphanem) and is NEVER touched!
  RMDir /r "$LOCALAPPDATA\Programs\kutuphanem"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\62e08594-1d54-5d87-895b-60c868bffed6"
!macroend
