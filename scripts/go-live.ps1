param(
  [Parameter(Mandatory = $true)]
  [string]$BlogUrl
)

$ErrorActionPreference = 'Stop'
$projectRoot = 'D:\Desk\selfbook'

if (-not (Test-Path -LiteralPath $projectRoot)) {
  throw "Project root not found: $projectRoot"
}

Set-Location -LiteralPath $projectRoot
Write-Host "[go-live] Project: $projectRoot"

Write-Host "[go-live] Step 1/6 env init"
npm run env:init

Write-Host "[go-live] Step 2/6 local acceptance"
npm run acceptance:check

Write-Host "[go-live] Step 3/6 set worker BLOG_URL"
npm run worker:set-blog -- $BlogUrl

Write-Host "[go-live] Step 4/6 deploy worker redirect"
npm run worker:deploy:redirect

Write-Host "[go-live] Step 5/6 live check by pages.dev"
npm run check:live -- $BlogUrl

Write-Host "[go-live] Step 6/6 summary"
Write-Host "[go-live] Done. If all PASS, your blog is live."
