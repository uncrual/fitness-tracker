# Собирает APK «Мой план» и кладёт его в корень проекта как MoyPlan.apk
# Запуск (из папки проекта):  npm run apk
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$env:JAVA_HOME = 'C:\Users\ordinary\Android\jdk-21'
$env:ANDROID_HOME = 'C:\Users\ordinary\Android\Sdk'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"

Write-Host '1/3  Копирую www в Android-проект...'
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw 'cap sync не удался' }

Write-Host '2/3  Собираю APK (первый раз долго, потом ~1 минута)...'
Push-Location android
.\gradlew.bat assembleRelease --console=plain
$code = $LASTEXITCODE
Pop-Location
if ($code -ne 0) { throw 'Сборка не удалась, смотри ошибки выше' }

Write-Host '3/3  Копирую результат...'
Copy-Item 'android\app\build\outputs\apk\release\app-release.apk' 'MoyPlan.apk' -Force
$size = [math]::Round((Get-Item 'MoyPlan.apk').Length / 1MB, 1)
Write-Host "Готово: $root\MoyPlan.apk ($size МБ)"
