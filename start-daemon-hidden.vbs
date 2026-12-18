Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = scriptDir
nodeExe = "node.exe"
If WScript.Arguments.Count > 0 Then
  cand = WScript.Arguments(0)
  If fso.FileExists(cand) Then nodeExe = cand
End If
shell.Run """" & nodeExe & """ daemon.mjs --lg-companion", 0, False
