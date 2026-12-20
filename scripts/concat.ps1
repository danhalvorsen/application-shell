[CmdletBinding()]
param(
	[string]$OutputPath = 'repo-concat.txt'
)

$ErrorActionPreference = 'Stop'

# $repoRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$repoRoot = (Get-Location).ProviderPath
$outputFullPath = if ([System.IO.Path]::IsPathRooted($OutputPath)) {
	[System.IO.Path]::GetFullPath($OutputPath)
} else {
	[System.IO.Path]::GetFullPath((Join-Path $repoRoot $OutputPath))
}

$excludedDirectories = @(
	'.git', '.hg', '.svn', '.next', '.nuxt', '.output', '.turbo', '.cache',
	'.vite', '.pnpm', '.pnpm-store', '.vercel', '.netlify', '.angular',
	'.svelte-kit', '.serverless', 'node_modules', 'dist', 'dist-ssr', 'build',
	'coverage', 'vendor', 'bin', 'obj', 'tmp', 'temp', 'playwright-report',
	'test-results'
)

$includedExtensions = @(
	'.astro', '.bat', '.c', '.cc', '.cjs', '.conf', '.config', '.cpp', '.cs',
	'.css', '.cts', '.dart', '.ex', '.exs', '.go', '.graphql', '.gradle',
	'.gql', '.h', '.hcl', '.hpp', '.html', '.ini', '.java', '.js', '.jsx',
	'.json', '.kt', '.kts', '.md', '.mjs', '.mts', '.php', '.properties',
	'.proto', '.ps1', '.psm1', '.py', '.rb', '.rs', '.scss', '.sh', '.sql',
	'.swift', '.svelte', '.tf', '.tfvars', '.toml', '.ts', '.tsx', '.txt',
	'.vue', '.xml', '.yaml', '.yml'
)

$includedFileNames = @(
	'.dockerignore', '.editorconfig', '.gitattributes', '.gitignore', '.npmrc',
	'.nvmrc', '.prettierignore', '.env.example', '.env.sample', '.babelrc',
	'.eslintrc', '.prettierrc', '.stylelintrc', '.postcssrc', 'Dockerfile',
	'GNUmakefile', 'Makefile', 'CMakeLists.txt', 'Justfile', 'LICENSE',
	'NOTICE', 'Procfile', 'Brewfile', 'Gemfile', 'Rakefile', 'Vagrantfile'
)

$excludedFileNames = @(
	'pnpm-lock.yaml', 'package-lock.json', 'yarn.lock', 'bun.lock', 'bun.lockb'
)

$directories = New-Object 'System.Collections.Generic.Stack[string]'
$directories.Push($repoRoot)
$files = New-Object 'System.Collections.Generic.List[System.IO.FileInfo]'

while ($directories.Count -gt 0) {
	$currentDirectory = $directories.Pop()

	foreach ($entry in Get-ChildItem -LiteralPath $currentDirectory -Force) {
		if ($entry.Attributes -band [System.IO.FileAttributes]::ReparsePoint) {
			continue
		}

		if ($entry.PSIsContainer) {
			if ($excludedDirectories -notcontains $entry.Name) {
				$directories.Push($entry.FullName)
			}
			continue
		}

		$isIncluded = ($includedExtensions -contains $entry.Extension) -or
			($includedFileNames -contains $entry.Name)

		if ($isIncluded -and $excludedFileNames -notcontains $entry.Name -and
			$entry.FullName -ne $outputFullPath) {
			$files.Add($entry)
		}
	}
}

$outputDirectory = Split-Path -Parent $outputFullPath
if ($outputDirectory) {
	New-Item -ItemType Directory -Path $outputDirectory -Force | Out-Null
}

$encoding = [System.Text.UTF8Encoding]::new($false)
$writer = [System.IO.StreamWriter]::new($outputFullPath, $false, $encoding)
$rootPrefix = $repoRoot.TrimEnd('\') + '\'
$orderedFiles = @($files | Sort-Object FullName)

try {
	$writer.WriteLine('===== REPOSITORY CONTEXT =====')
	$writer.WriteLine("Included files: $($orderedFiles.Count)")
	$writer.WriteLine('Dependencies, generated output, and lockfiles are excluded.')
	$writer.WriteLine()
	$writer.WriteLine('===== FILE INDEX =====')

	foreach ($file in $orderedFiles) {
		$relativePath = $file.FullName.Substring($rootPrefix.Length).Replace('\', '/')
		$writer.WriteLine($relativePath)
	}

	$writer.WriteLine('===== END FILE INDEX =====')
	$writer.WriteLine()

	foreach ($file in $orderedFiles) {
		$relativePath = $file.FullName.Substring($rootPrefix.Length).Replace('\', '/')
		$writer.WriteLine("===== BEGIN FILE: $relativePath =====")
		$writer.WriteLine([System.IO.File]::ReadAllText($file.FullName))
		$writer.WriteLine("===== END FILE: $relativePath =====")
		$writer.WriteLine()
	}
} finally {
	$writer.Dispose()
}

Write-Output ("Wrote {0} files to {1}" -f $files.Count, $outputFullPath)
