# Ces tests utilisent uniquement une fausse histoire dans un dossier temporaire.
# Aucune image du site n'est modifiee ni supprimee.
$ErrorActionPreference = 'Stop'
$builder = Join-Path $PSScriptRoot 'Build-Catalog.ps1'
$fixture = Join-Path ([System.IO.Path]::GetTempPath()) ("webcomic-test-" + [guid]::NewGuid().ToString('N'))
$encoding = New-Object System.Text.UTF8Encoding($false)

function Write-Fixture([string]$RelativePath, [string]$Content = '') {
    $path = Join-Path $fixture $RelativePath
    [void][System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($path))
    [System.IO.File]::WriteAllText($path, $Content, $encoding)
}

function Read-Catalogue {
    & $builder -Root $fixture
    $source = Get-Content -LiteralPath (Join-Path $fixture 'js/catalogue.js') -Raw -Encoding UTF8
    $prefix = "// Fichier genere par tools/Build-Catalog.ps1 : ne pas modifier a la main.`nwindow.webcomicCatalogue = "
    if (-not $source.StartsWith($prefix)) { throw 'Invalid catalogue wrapper.' }
    return $source.Substring($prefix.Length).TrimEnd(";`r`n".ToCharArray()) | ConvertFrom-Json
}

function Assert-Equal($Actual, $Expected, [string]$Message) {
    if (($Actual | ConvertTo-Json -Compress -Depth 10) -cne ($Expected | ConvertTo-Json -Compress -Depth 10)) {
        throw "Assertion failed: $Message"
    }
}

try {
    $config = @{
        title = 'Test Story'
        author = 'Test'
        image = 'logo.png'
        ignoredChapterFolders = @('ch00')
        languages = @(@{ code = 'FR'; name = 'Francais'; locale = 'fr'; chapterLabel = 'Chapitre' })
    }
    Write-Fixture 'Test Story/story.json' ($config | ConvertTo-Json -Depth 10)
    Write-Fixture 'Test Story/translations.json' '{"FR":{"aboutTitle":"Presentation"}}'
    Write-Fixture 'Test Story/logo.png'
    Write-Fixture 'Test Story/html/archive.html'
    Write-Fixture 'Test Story/FR/ch2/pg10.PNG'
    Write-Fixture 'Test Story/FR/ch2/pg02.png'
    Write-Fixture 'Test Story/FR/ch2/pg1.webp'
    Write-Fixture 'Test Story/FR/ch2/notes.txt'
    Write-Fixture 'Test Story/FR/ch2/thumb.png'
    Write-Fixture 'Test Story/FR/ch2/chapter.json' '{"title":"A custom chapter","date":"2026-01-01","thumbnail":"thumb.png"}'
    Write-Fixture 'Test Story/FR/ch10/page.jpg'
    Write-Fixture 'Test Story/FR/ch0/.gitkeep'
    Write-Fixture 'Test Story/FR/ch00/pg1.png'
    Write-Fixture 'Test Story/FR/draft/pg1.png'
    Write-Fixture 'Test Story/FR/draft/chapter.json' '{"published":false}'

    $catalogue = Read-Catalogue
    $chapters = $catalogue.stories[0].languages[0].chapters
    Assert-Equal $catalogue.stories[0].href 'Test Story/html/index.html' 'Story links point to the story HTML directory.'
    Assert-Equal $catalogue.stories[0].image 'Test Story/logo.png' 'Assets remain relative to the site root.'
    Assert-Equal $catalogue.stories[0].languages[0].content.aboutTitle 'Presentation' 'Translated content is included for local opening without a server.'
    Assert-Equal @($chapters.id) @('ch2', 'ch10') 'Natural chapter order; empty, ignored and unpublished folders stay hidden.'
    Assert-Equal @($chapters[0].files) @('pg1.webp', 'pg02.png', 'pg10.PNG') 'Natural image order, mixed extensions and thumbnail exclusion.'
    Assert-Equal $chapters[0].name 'A custom chapter' 'Optional title.'
    Assert-Equal $chapters[0].date '2026-01-01' 'Optional date.'
    Assert-Equal $chapters[0].thumbnail 'Test Story/FR/ch2/thumb.png' 'Optional thumbnail.'

    # Verifier qu'un ajout de dossier ou de planche est detecte sans modifier de liste.
    Write-Fixture 'Test Story/FR/ch3/pg1.png'
    Write-Fixture 'Test Story/FR/ch2/pg3.png'
    $catalogue = Read-Catalogue
    $chapters = $catalogue.stories[0].languages[0].chapters
    Assert-Equal @($chapters.id) @('ch2', 'ch3', 'ch10') 'Adding a folder adds a chapter automatically.'
    Assert-Equal @($chapters[0].files) @('pg1.webp', 'pg02.png', 'pg3.png', 'pg10.PNG') 'Adding an image updates the chapter automatically.'

    # Un JSON incomplet doit bloquer la publication au lieu de produire un catalogue partiel.
    Write-Fixture 'Test Story/FR/ch3/chapter.json' '{'
    $invalidJsonRejected = $false
    try { & $builder -Root $fixture } catch { $invalidJsonRejected = $_.Exception.Message -like '*Invalid JSON*' }
    Assert-Equal $invalidJsonRejected $true 'Malformed metadata must stop publication.'
    Write-Host 'All catalogue tests passed.'
} finally {
    if (Test-Path -LiteralPath $fixture) { Remove-Item -LiteralPath $fixture -Recurse -Force }
}