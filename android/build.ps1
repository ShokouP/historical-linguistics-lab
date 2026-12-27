param([switch]$AssetsOnly, [string]$VoiceSource)
$ErrorActionPreference = 'Stop'
if (!(Test-Path -LiteralPath "$env:ANDROID_HOME\platforms\android-36\android.jar")) {throw "Set ANDROID_HOME to an Android SDK with platform 36 and build-tools 36.0.0"}
if ($env:JAVA_HOME) { $env:Path="$env:JAVA_HOME\bin;$env:Path" }
$env:PYTHONUTF8='1'
$env:ATLAS_INPUT="$PSScriptRoot\..\dist\atlas.html"
if($VoiceSource){ $env:ATLAS_VOICE_SOURCE=(Resolve-Path -LiteralPath $VoiceSource).Path }
Set-Location -LiteralPath $PSScriptRoot
$bt = "$env:ANDROID_HOME\build-tools\36.0.0"
$platform="$env:ANDROID_HOME\platforms\android-36\android.jar"
function Invoke-CheckedBuildTool {
 param([string]$Executable, [string[]]$Params)
 & $Executable @Params
 if ($LASTEXITCODE -ne 0) {throw "Build step failed ($LASTEXITCODE) $Executable"}
}
foreach ($d in @('release','release\classes','release\dex','signing')) {New-Item -Path $d -ItemType Directory -Force |Out-Null}
Invoke-CheckedBuildTool 'python.exe' @('-u','assets.py')
if($AssetsOnly){return}
Invoke-CheckedBuildTool "$bt\aapt2.exe" @('compile','--dir','res','-o','release\res.zip')
Invoke-CheckedBuildTool "$bt\aapt2.exe" @('link','-o','release\resources.apk','--manifest','AndroidManifest.xml','-I',$platform,'--min-sdk-version','26','--target-sdk-version','36','--version-code','10300','--version-name','1.3.0','release\res.zip')
Invoke-CheckedBuildTool 'javac.exe' @('-encoding','UTF-8','-source','8','-target','8','-Xlint:-options','-g:none','-classpath',$platform,'-d','release\classes','src\org\hanzang\atlas\AtlasActivity.java')
Invoke-CheckedBuildTool 'jar.exe' @('cf','release\app.jar','-C','release\classes','.')
Invoke-CheckedBuildTool 'java.exe' @('-Xmx768m','-classpath',"$bt\lib\d8.jar",'com.android.tools.r8.D8','--release','--min-api','26','--lib',$platform,'--output','release\dex','release\app.jar')
Invoke-CheckedBuildTool 'python.exe' @('package_apk.py')
Invoke-CheckedBuildTool "$bt\zipalign.exe" @('-f','-P','16','4','release\raw.apk','release\aligned.apk')
# Keep an independent private signing key for same-key upgrades in this workspace.
# Its passphrase is wrapped with DPAPI for the current Windows account.
$signing = "$PSScriptRoot\signing"
if ($env:ATLAS_SIGNING_DIR) {
 $signing = (Resolve-Path -LiteralPath $env:ATLAS_SIGNING_DIR).Path
 if (!(Test-Path -LiteralPath "$signing\atlas-release.p12") -or !(Test-Path -LiteralPath "$signing\password.dpapi")) {throw 'Expected an existing signing pair'}
}
$ks = "$signing\atlas-release.p12"
$pw = "$signing\password.dpapi"
if (!(Test-Path -LiteralPath $pw)){
 if(Test-Path -LiteralPath $ks) {throw "Missing local key passphrase"}
 $buf=[byte[]]::new(36)
 [Security.Cryptography.RandomNumberGenerator]::Fill($buf)
 $secure=ConvertTo-SecureString ([Convert]::ToBase64String($buf)) -AsPlainText -Force
 $secure|ConvertFrom-SecureString | Set-Content -LiteralPath $pw -Encoding ASCII
}
$secure=ConvertTo-SecureString (Get-Content -LiteralPath $pw -Raw).Trim()
$credential=[System.Management.Automation.PSCredential]::new('local',$secure)
$env:ATLAS_KEY_PASSWORD=$credential.GetNetworkCredential().Password
try{
 if(!(Test-Path -LiteralPath $ks)){
  Invoke-CheckedBuildTool 'keytool.exe' @('-genkeypair','-alias','atlas','-keyalg','RSA','-keysize','3072','-validity','18000','-storetype','PKCS12','-keystore',$ks,'-storepass:env','ATLAS_KEY_PASSWORD','-keypass:env','ATLAS_KEY_PASSWORD','-dname','CN=HanZang Offline Atlas, OU=Personal Study','-noprompt')
 }
 Invoke-CheckedBuildTool 'java.exe' @('-jar',"$bt\lib\apksigner.jar",'sign','--ks',$ks,'--ks-key-alias','atlas','--ks-pass','env:ATLAS_KEY_PASSWORD','--key-pass','env:ATLAS_KEY_PASSWORD','--min-sdk-version','26','--v1-signing-enabled','false','--v2-signing-enabled','true','--v3-signing-enabled','true','--v4-signing-enabled','false','--out','release\HanZang.apk','release\aligned.apk')
}finally{Remove-Item Env:\ATLAS_KEY_PASSWORD -ErrorAction SilentlyContinue}
Invoke-CheckedBuildTool 'java.exe' @('-jar',"$bt\lib\apksigner.jar",'verify','--verbose','--print-certs','release\HanZang.apk')
Invoke-CheckedBuildTool "$bt\zipalign.exe" @('-c','-P','16','4','release\HanZang.apk')
Get-FileHash -LiteralPath release\HanZang.apk |Select-Object -ExpandProperty Hash
Get-Item -LiteralPath release\HanZang.apk|Select-Object Name,Length
