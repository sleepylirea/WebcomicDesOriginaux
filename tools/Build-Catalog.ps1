# Preparation locale et GitHub : lit les dossiers, puis recree js/catalogue.js.
# Ce script ne modifie ni les dessins, ni les fichiers JSON sources.
param(
    [string]$Root = (Join-Path $PSScriptRoot '..')
)

$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path -LiteralPath $Root).Path
$extensions = @('.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif')

function Read-Json([string]$Path) {
    try {
        return Get-Content -LiteralPath $Path -Raw -Encoding UTF8 | ConvertFrom-Json
    } catch {
        throw "Invalid JSON: $Path`n$($_.Exception.Message)"
    }
}

# Completer les nombres avec des zeros permet de trier ch2 avant ch10.
function Natural-Key([string]$Name) {
    return [regex]::Replace($Name.ToLowerInvariant(), '\d+', {
        param($number)
        $number.Value.PadLeft(20, '0')
    })
}

# Seuls les dossiers contenant story.json sont consideres comme des histoires.
$stories = @(
    foreach ($storyDirectory in (Get-ChildItem -LiteralPath $Root -Directory | Sort-Object Name)) {
        $configPath = Join-Path $storyDirectory.FullName 'story.json'
        if (-not (Test-Path -LiteralPath $configPath -PathType Leaf)) { continue }
        $config = Read-Json $configPath
        if (-not $config.title -or -not $config.image -or -not $config.languages) {
            throw "Missing title, image or languages in $configPath"
        }
        if (-not (Test-Path -LiteralPath (Join-Path $storyDirectory.FullName $config.image) -PathType Leaf)) {
            throw "Story image not found: $($config.image) in $configPath"
        }

        $translationsPath = Join-Path $storyDirectory.FullName 'translations.json'
        $translations = if (Test-Path -LiteralPath $translationsPath -PathType Leaf) { Read-Json $translationsPath } else { $null }
        $languages = @(
            foreach ($language in $config.languages) {
                $languageRoot = Join-Path $storyDirectory.FullName $language.code
                if (-not (Test-Path -LiteralPath (Join-Path $storyDirectory.FullName 'html/archive.html') -PathType Leaf)) {
                    throw "Story archive not found: $($storyDirectory.Name)/html/archive.html"
                }
                $comicsRoot = $languageRoot
                $chapters = @(
                    if (Test-Path -LiteralPath $comicsRoot -PathType Container) {
                        foreach ($directory in (Get-ChildItem -LiteralPath $comicsRoot -Directory | Sort-Object { Natural-Key $_.Name }, Name)) {
                            if ($config.ignoredChapterFolders -contains $directory.Name) { continue }
                            # Un chapitre peut fonctionner sans chapter.json ; les brouillons sont exclus.
                            $metadataPath = Join-Path $directory.FullName 'chapter.json'
                            $metadata = if (Test-Path -LiteralPath $metadataPath -PathType Leaf) { Read-Json $metadataPath } else { $null }
                            if ($null -ne $metadata -and $metadata.published -eq $false) { continue }
                            # Les notes et les miniatures ne doivent pas apparaitre parmi les planches.
                            $files = @(
                                Get-ChildItem -LiteralPath $directory.FullName -File |
                                    Where-Object { $extensions -contains $_.Extension.ToLowerInvariant() -and $_.BaseName -notin @('cover', 'thumb', 'thumbnail') } |
                                    Sort-Object { Natural-Key $_.Name }, Name |
                                    ForEach-Object { $_.Name }
                            )
                            if ($files.Count -eq 0) { continue }
                            $folder = "$($storyDirectory.Name)/$($language.code)/$($directory.Name)"
                            $name = if ($metadata.title) {
                                $metadata.title
                            } elseif ($directory.Name -match '^ch(\d+)$') {
                                "$($language.chapterLabel) $($Matches[1])"
                            } else {
                                $directory.Name -replace '[-_]', ' '
                            }
                            $thumbnail = if ($metadata.thumbnail) {
                                if (-not (Test-Path -LiteralPath (Join-Path $directory.FullName $metadata.thumbnail) -PathType Leaf)) {
                                    throw "Thumbnail not found in $metadataPath"
                                }
                                "$folder/$($metadata.thumbnail)"
                            } else {
                                "$folder/$($files[0])"
                            }
                            [ordered]@{
                                id = $directory.Name
                                name = $name
                                date = $metadata.date
                                folder = $folder
                                files = $files
                                thumbnail = $thumbnail
                            }
                        }
                    }
                )
                [ordered]@{
                    code = $language.code
                    name = $language.name
                    locale = $language.locale
                    content = if ($null -ne $translations) { $translations.($language.code) } else { $null }
                    chapters = $chapters
                }
            }
        )
        [ordered]@{
            id = $storyDirectory.Name
            title = $config.title
            author = $config.author
            image = "$($storyDirectory.Name)/$($config.image)"
            href = "$($storyDirectory.Name)/html/index.html"
            languages = $languages
        }
    }
)

# Une variable JavaScript permet au navigateur de lire les donnees meme sans serveur local.
$catalogue = [ordered]@{ stories = $stories }
$outputDirectory = Join-Path $Root 'js'
[void][System.IO.Directory]::CreateDirectory($outputDirectory)
$json = $catalogue | ConvertTo-Json -Depth 30
$encoding = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText((Join-Path $outputDirectory 'catalogue.js'), "// Fichier genere par tools/Build-Catalog.ps1 : ne pas modifier a la main.`nwindow.webcomicCatalogue = $json;`n", $encoding)
Write-Host "Catalogue updated: $($stories.Count) story/stories."
foreach ($story in $stories) {
    foreach ($language in $story.languages) {
        Write-Host "  $($story.id)/$($language.code): $($language.chapters.Count) chapter(s)."
    }
}