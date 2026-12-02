Option Explicit

' Update this path to the published NEXUS.WebShape.exe location.
Private Const NEXUS_WEBSHAPE_EXE As String = "C:\NEXUS\WebShape\NEXUS.WebShape.exe"

Public Sub NEXUS_OpenWebShape()
    Dim website As String
    Dim command As String

    website = InputBox("Website address to open:", _
                       "NEXUS WebShape", _
                       "https://example.com")

    If Len(Trim$(website)) = 0 Then Exit Sub

    If InStr(1, website, "://", vbTextCompare) = 0 Then
        website = "https://" & website
    End If

    If Dir$(NEXUS_WEBSHAPE_EXE) = "" Then
        MsgBox "NEXUS WebShape.exe was not found:" & vbCrLf & _
               NEXUS_WEBSHAPE_EXE & vbCrLf & vbCrLf & _
               "Update NEXUS_WEBSHAPE_EXE in this module to the actual EXE path.", _
               vbExclamation, "NEXUS WebShape"
        Exit Sub
    End If

    command = """" & NEXUS_WEBSHAPE_EXE & """ """ & Replace(website, """", "") & """"
    Shell command, vbNormalFocus
End Sub
