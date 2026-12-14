#Requires -Version 7.4
param([string]$SdkPath = "$PSScriptRoot/../../moi",[string]$Previous)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath $SdkPath).Path
$sdk = if ($env:MOI_SDK) { $env:MOI_SDK } else { "$HOME/.moi/sdk" }
. "$root/tools/project.ps1"
. "$root/tools/libraries.ps1"
$index = Read-MoiRegistry "$PSScriptRoot/../docs/registry-v1.json"
$entries = @{}
foreach ($entry in $index.packages) {
    $id = "$($entry.name)@$($entry.version)"
    if ($entry.source -cnotmatch '^(sdk:|https://)') { throw "Non-public source $id" }
    $entries[$id] = $entry
}
if ($Previous) {
    foreach ($old in (Read-MoiRegistry $Previous).packages) {
        $id = "$($old.name)@$($old.version)"
        $new = $entries[$id]
        if (!$new -or $new.sha256 -cne $old.sha256 -or $new.source -cne $old.source) {
            throw "Release pin changed or removed for $id"
        }
    }
}
function Test-Closure($id,$path,$versions) {
    if ($path -contains $id -or $path.Count -ge 64) { throw "Cycle or excessive depth at $id" }
    $item = $entries[$id]
    if (!$item) { throw "Missing $id" }
    if ($versions.Contains($item.name)) {
        if ($versions[$item.name] -cne $item.version) { throw "Version conflict at $id" }
        return
    }
    $versions[$item.name] = $item.version
    foreach ($dep in $item.requires.psbase.Keys) {
        $child = "$dep@$($item.requires[$dep])"
        Test-Closure $child ($path + @($id)) $versions
        $support = $entries[$child]
        if ([version]$support.sdk.min -gt [version]$item.sdk.min -or
            [version]$support.sdk.before -lt [version]$item.sdk.before -or
            ($item.targets | Where-Object { $_ -notin $support.targets })) { throw "Incompatible $child for $id" }
    }
}
foreach ($id in $entries.Keys) {
    $item = $entries[$id]
    Test-Closure $id @() @{}
    $pin = @{version=$item.version;source=$item.source;sha256=$item.sha256}
    $spec = Read-MoiArchiveSpec $root $pin
    if ($spec.name -cne $item.name -or $spec.version -cne $item.version) { throw "Wrong identity $id" }
    Test-MoiRegistryMatch $item $spec
    "Verified $id"
}
