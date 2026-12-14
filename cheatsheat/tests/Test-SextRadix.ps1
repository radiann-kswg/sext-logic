# Run from the repository root: powershell -NoProfile -File cheatsheat/tests/Test-SextRadix.ps1
# The C# version of cheatsheat/tests/radix.test.mjs. The same test source also runs on .NET:
#   dotnet run --project cheatsheat/tests/SextRadix.Tests.csproj
$ErrorActionPreference = 'Stop'
$files = '../../unity/Runtime/SextLogic.cs', '../csharp/SextRadix.cs', 'SextRadixTests.cs'
$sources = $files | ForEach-Object { Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot $_) }
Add-Type -TypeDefinition ($sources -join "`n") -ReferencedAssemblies System.Numerics, System.Core
[RadianN.Cheatsheat.SextRadixTests]::Run()
