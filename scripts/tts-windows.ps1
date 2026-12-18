# 윈도우 기본 목소리로 wav 만들기. gen-audio.ts 가 부른다.
# 입력: 작업 목록 JSON [{id, lang, text}], 출력 폴더
param([string]$Jobs, [string]$OutDir)
Add-Type -AssemblyName System.Speech
$voices = @{ ko = 'Microsoft Heami Desktop'; en = 'Microsoft Zira Desktop' }
$rates = @{ ko = -1; en = -3 }
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(22050, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$list = Get-Content -Raw -Encoding UTF8 $Jobs | ConvertFrom-Json
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$n = 0
foreach ($j in $list) {
  $s.SelectVoice($voices[$j.lang])
  $s.Rate = $rates[$j.lang]
  $s.SetOutputToWaveFile((Join-Path $OutDir ($j.id + '.wav')), $fmt)
  $s.Speak($j.text)
  $s.SetOutputToNull()
  $n++
  if ($n % 100 -eq 0) { Write-Output "  $n / $($list.Count)" }
}
$s.Dispose()
Write-Output "done $n"
