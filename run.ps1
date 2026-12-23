param([string]$script)
$env:PATH="C:\Program Files\Anki;C:\Program Files\Anki\app_packages\PyQt6\Qt6\bin;$env:PATH"
$env:QT_QPA_PLATFORM="offscreen"
Add-Type -TypeDefinition @"
using System.Runtime.InteropServices;
public class RuntimeAnki {
[DllImport("python313.dll", CallingConvention=CallingConvention.Cdecl)]
public static extern int Py_Main(int argc, [MarshalAs(UnmanagedType.LPArray,ArraySubType=UnmanagedType.LPWStr)] string[] argv);
}
"@
exit [RuntimeAnki]::Py_Main(3,@("C:\Program Files\Anki\Anki.exe","-B",$script))
