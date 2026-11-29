# Собирает APK и выкладывает его на GitHub как новую версию (раздел Releases).
# Запуск (из папки проекта):  npm run release
# Только выложить уже собранный MoyPlan.apk, без сборки:  npm run release -- -SkipBuild
# Свой текст к версии:  npm run release -- -Notes "Что нового"
param([switch]$SkipBuild, [string]$Notes = '')
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$gh = (Get-Command gh -ErrorAction SilentlyContinue).Source
if (-not $gh) { $gh = 'C:\Program Files\GitHub CLI\gh.exe' }
if (-not (Test-Path $gh)) { throw 'Не найден GitHub CLI (gh). Установи его и выполни gh auth login.' }

if (-not $SkipBuild) {
  & "$PSScriptRoot\build-apk.ps1"
  if ($LASTEXITCODE -ne 0) { throw 'Сборка не удалась' }
}

$meta = Get-Content 'android\app\build\outputs\apk\release\output-metadata.json' -Raw | ConvertFrom-Json
$ver = $meta.elements[0].versionName
if (-not $ver) { throw 'Не удалось узнать номер версии из output-metadata.json' }
$tag = "v$ver"
if (-not (Test-Path 'MoyPlan.apk')) { throw 'Нет файла MoyPlan.apk' }

# Версия должна указывать на код, который уже лежит на GitHub
git push --quiet
if ($LASTEXITCODE -ne 0) { throw 'git push не удался' }

# «release not found» — ожидаемый ответ, а не ошибка (в PowerShell 5.1 вывод в stderr иначе останавливает скрипт)
$ErrorActionPreference = 'Continue'
& $gh release view $tag 2>&1 | Out-Null
$exists = ($LASTEXITCODE -eq 0)
$ErrorActionPreference = 'Stop'
if ($exists) {
  # Та же версия уже выложена (повторный запуск с -SkipBuild) — просто заменяем файл в ней
  Write-Host "Версия $tag уже есть, обновляю в ней APK..."
  & $gh release upload $tag 'MoyPlan.apk' --clobber
} else {
  if (-not $Notes) { $Notes = "Сборка от $(Get-Date -Format 'dd.MM.yyyy HH:mm'). Скачай MoyPlan.apk на телефон и установи поверх старой версии — данные сохранятся." }
  & $gh release create $tag 'MoyPlan.apk' --title "Мой план $ver" --notes $Notes
}
if ($LASTEXITCODE -ne 0) { throw 'Не удалось выложить версию на GitHub' }
Write-Host "Готово: https://github.com/uncrual/fitness-tracker/releases/tag/$tag"
