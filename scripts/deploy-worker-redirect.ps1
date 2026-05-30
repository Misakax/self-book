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

Write-Host "[deploy-worker] Using project root: $projectRoot"
Write-Host "[deploy-worker] Setting BLOG_URL to: $BlogUrl"

npm run worker:set-blog -- $BlogUrl
npm run worker:deploy:redirect

Write-Host "[deploy-worker] Done."
Write-Host "[deploy-worker] Now open your workers.dev URL and verify it redirects to your blog."
