function Get-Metrics($root, $pomDir, $specDir, $framework) {
  Write-Host "`n=== $framework ===" -ForegroundColor Cyan
  $groups = @(
    @{ Name = "POM"; Dir = (Join-Path $root $pomDir) },
    @{ Name = "Specs"; Dir = (Join-Path $root $specDir) }
  )

  foreach ($grp in $groups) {
    if (-not (Test-Path $grp.Dir)) {
      Write-Host "$($grp.Name): NOT FOUND ($($grp.Dir))"
      continue
    }
    $files = Get-ChildItem $grp.Dir -Recurse -File | Where-Object { $_.Extension -match '\.(js|ts)$' }
    $bytes = ($files | Measure-Object Length -Sum).Sum
    $nloc = 0
    $totalLines = 0
    foreach ($f in $files) {
      $lines = Get-Content $f.FullName
      $totalLines += $lines.Count
      $nloc += ($lines | Where-Object { $_.Trim() -ne '' -and $_.Trim() -notmatch '^(//|/\*|\*|\*/)' }).Count
    }
    $kb = [math]::Round($bytes / 1KB, 2)
    Write-Host "$($grp.Name): $($files.Count) files, $kb KB, NLOC=$nloc (total=$totalLines)"
  }

  $allCode = Get-ChildItem $root -Recurse -File | Where-Object {
    $_.FullName -notmatch 'node_modules|test-results|playwright-report' -and $_.Extension -match '\.(js|ts)$'
  }
  $text = ($allCode | ForEach-Object { Get-Content $_.FullName -Raw }) -join "`n"

  if ($framework -eq "Cypress") {
    $pauses = [regex]::Matches($text, 'cy\.wait\(\s*\d+').Count
    $intercept = [regex]::Matches($text, 'cy\.intercept\(').Count
    $waitAlias = [regex]::Matches($text, 'cy\.wait\(\s*["'']@').Count
    $should = [regex]::Matches($text, '\.should\(').Count
    Write-Host "cy.wait(ms): $pauses"
    Write-Host "cy.intercept: $intercept"
    Write-Host "cy.wait(@alias): $waitAlias"
    Write-Host ".should(): $should"
  } else {
    $pauses = [regex]::Matches($text, 'waitForTimeout\(\s*\d+').Count
    $route = [regex]::Matches($text, 'page\.route\(').Count
    $waitResp = [regex]::Matches($text, 'waitForResponse\(').Count
    $netIdle = [regex]::Matches($text, 'networkidle').Count
    $expectCnt = [regex]::Matches($text, '\bexpect\(').Count
    Write-Host "waitForTimeout(ms): $pauses"
    Write-Host "page.route: $route"
    Write-Host "waitForResponse: $waitResp"
    Write-Host "networkidle: $netIdle"
    Write-Host "expect(): $expectCnt"
  }
}

Get-Metrics ".\cypress-suite" "cypress\pages" "cypress\e2e" "Cypress"
Get-Metrics ".\playwright-suite" "pages" "tests" "Playwright"