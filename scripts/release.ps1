# Выпускает новую версию: поднимает номер (1.2.3), собирает APK, коммитит номер и выкладывает релиз на GitHub.
# Запуск (из папки проекта):
#   npm run release                      — исправления:      1.2.3 → 1.2.4
#   npm run release -- -Bump minor       — новые функции:    1.2.3 → 1.3.0
#   npm run release -- -Bump major       — большие перемены: 1.2.3 → 2.0.0
#   npm run release -- -Notes "Что нового"
#   npm run release -- -SkipBuild        — заново выложить уже собранный APK текущей версии
param([ValidateSet('patch', 'minor', 'major', 'none')][string]$Bump = 'patch', [switch]$SkipBuild, [string]$Notes = '')
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$gh = (Get-Command gh -ErrorAction SilentlyContinue).Source
if (-not $gh) { $gh = 'C:\Program Files\GitHub CLI\gh.exe' }
if (-not (Test-Path $gh)) { throw 'Не найден GitHub CLI (gh). Установи его и выполни gh auth login.' }

# В релиз должен попасть именно закоммиченный код
if (git status --porcelain) { throw 'Есть незакоммиченные изменения. Сначала закоммить их, потом выпускай версию.' }
if ($SkipBuild) { $Bump = 'none' }
if (-not $Notes) { $Notes = 'Скачай MoyPlan.apk на телефон и установи поверх старой версии — данные сохранятся.' }

function Get-Ver { (Get-Content 'package.json' -Raw | ConvertFrom-Json).version }
$old = Get-Ver
if ($Bump -ne 'none') {
  npm version $Bump --no-git-tag-version | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Не удалось поднять номер версии' }
}
$ver = Get-Ver
$tag = "v$ver"
Write-Host "Версия: $old -> $ver"

if (-not $SkipBuild) {
  try { & "$PSScriptRoot\build-apk.ps1"; if ($LASTEXITCODE -ne 0) { throw 'код ' + $LASTEXITCODE } }
  catch {
    git checkout -- package.json package-lock.json   # сборка не удалась — номер версии возвращаем как был
    throw "Сборка не удалась: $_"
  }
}
$meta = Get-Content 'android\app\build\outputs\apk\release\output-metadata.json' -Raw | ConvertFrom-Json
if ($meta.elements[0].versionName -ne $ver) { throw "В собранном APK версия $($meta.elements[0].versionName), а ожидается $ver. Пересобери без -SkipBuild." }
if (-not (Test-Path 'MoyPlan.apk')) { throw 'Нет файла MoyPlan.apk' }

if ($Bump -ne 'none') {
  # version.json — по этому файлу приложение узнаёт о новой версии (обычный файл GitHub отдаёт без лимита запросов, в отличие от API)
  $base = 'https://github.com/uncrual/fitness-tracker/releases'
  $info = [ordered]@{ version = $ver; date = (Get-Date -Format 'yyyy-MM-dd'); notes = $Notes; url = "$base/tag/$tag"; apk = "$base/download/$tag/MoyPlan.apk" }
  [IO.File]::WriteAllText((Join-Path $root 'version.json'), ($info | ConvertTo-Json), (New-Object Text.UTF8Encoding $false))
  git add package.json package-lock.json version.json
  git commit --quiet -m "Версия $ver"
  if ($LASTEXITCODE -ne 0) { throw 'Не удалось закоммитить номер версии' }
}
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
  & $gh release create $tag 'MoyPlan.apk' --title "Мой план $ver" --notes $Notes
}
if ($LASTEXITCODE -ne 0) { throw 'Не удалось выложить версию на GitHub' }
Write-Host "Готово: https://github.com/uncrual/fitness-tracker/releases/tag/$tag"
