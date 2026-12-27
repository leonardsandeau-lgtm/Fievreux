; Installateur Windows : pour la personne seule, sans droits d'administrateur. SRC et SORTIE sont donnés par fabrique.mjs
Unicode true
!include MUI2.nsh
Name "Plan blanc"
OutFile "${SORTIE}"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Plan blanc"
SetCompressor /SOLID lzma
!define MUI_ICON "${ICONE}"
!define MUI_UNICON "${ICONE}"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Plan blanc.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Ouvrir Plan blanc"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "French"
!define CLE "Software\Microsoft\Windows\CurrentVersion\Uninstall\PlanBlanc"
Section
  encore:
  ClearErrors
  IfFileExists "$INSTDIR\Plan blanc.exe" 0 libre
  FileOpen $0 "$INSTDIR\Plan blanc.exe" a
  IfErrors 0 ferme
  MessageBox MB_RETRYCANCEL "Fermez d'abord Plan blanc, puis réessayez." IDRETRY encore
  Abort
  ferme:
  FileClose $0
  libre:
  SetOutPath "$INSTDIR"
  File /r "${SRC}/*"
  WriteUninstaller "$INSTDIR\Désinstaller.exe"
  CreateShortcut "$SMPROGRAMS\Plan blanc.lnk" "$INSTDIR\Plan blanc.exe"
  CreateShortcut "$DESKTOP\Plan blanc.lnk" "$INSTDIR\Plan blanc.exe"
  WriteRegStr HKCU "${CLE}" "DisplayName" "Plan blanc"
  WriteRegStr HKCU "${CLE}" "DisplayIcon" "$INSTDIR\Plan blanc.exe"
  WriteRegStr HKCU "${CLE}" "UninstallString" '"$INSTDIR\Désinstaller.exe"'
SectionEnd
; les parties, dans AppData\Roaming\Plan blanc, sont gardées
Section "Uninstall"
  Delete "$SMPROGRAMS\Plan blanc.lnk"
  Delete "$DESKTOP\Plan blanc.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${CLE}"
SectionEnd
