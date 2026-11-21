$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$distRoot    = Join-Path $projectRoot "dist"

if (Test-Path $distRoot) {
    Remove-Item -Recurse -Force $distRoot
}

New-Item -ItemType Directory -Force -Path (Join-Path $distRoot "server") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $distRoot ".openai") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $distRoot "client\saas-ui") | Out-Null

Copy-Item -Path (Join-Path $projectRoot "worker\index.js") -Destination (Join-Path $distRoot "server\index.js") -Force
Copy-Item -Path (Join-Path $projectRoot ".openai\hosting.json") -Destination (Join-Path $distRoot ".openai\hosting.json") -Force

$drizzleSrc = Join-Path $projectRoot "drizzle"
if (Test-Path $drizzleSrc) {
    Copy-Item -Path $drizzleSrc -Destination (Join-Path $distRoot ".openai\drizzle") -Recurse -Force
}

$saasSrc = Join-Path $projectRoot "saas-ui"
$saasDst = Join-Path $distRoot "client\saas-ui"
Get-ChildItem -Path $saasSrc -Recurse -Force | ForEach-Object {
    $rel = $_.FullName.Substring($saasSrc.Length).TrimStart('\')
    if ($_.PSIsContainer) {
        New-Item -ItemType Directory -Force -Path (Join-Path $saasDst $rel) | Out-Null
    } else {
        if ($_.Extension -ieq ".md") { return }
        $target = Join-Path $saasDst $rel
        New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
        Copy-Item -Path $_.FullName -Destination $target -Force
    }
}

Write-Output "Built $distRoot"
