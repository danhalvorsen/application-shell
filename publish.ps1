$root = (Get-Location).Path
$library = 'C:\Users\Dan\repos\maintainace-powershell\library'

$env:GITHUB_PAT = [Environment]::GetEnvironmentVariable(
    'GITHUB_PAT', 'User'
)

& "$library\node\Package\Registry\GitHub\Publish-GitHubNpmModule.ps1" `
    -Path $root `
    -Owner 'danhalvorsen' `
    -Repository 'application-shell' `
    -PackageManager 'pnpm' `
    -Scripts @('build', 'test') `
    -Initialize `
    -MakePublishable `
    -Verbose `
    -WhatIf