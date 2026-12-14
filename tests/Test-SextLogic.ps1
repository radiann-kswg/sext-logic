# Run from the repository root: powershell -NoProfile -File tests/Test-SextLogic.ps1
# Replays tests/vectors.txt (the results of the JavaScript implementation) with the C# implementation.
$ErrorActionPreference = 'Stop'
$source = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot '../unity/Runtime/SextLogic.cs')
Add-Type -TypeDefinition ($source + @'
namespace RadianN.Logic
{
    public static class SextLogicTests
    {
        // A line reads "function arguments... = result". The C# method has the same name with a capital first letter.
        public static int Run(string[] lines)
        {
            int count = 0;
            System.Collections.Generic.HashSet<string> seen = new System.Collections.Generic.HashSet<string>();
            foreach (string line in lines)
            {
                if (line.Length == 0) continue;
                string[] sides = line.Split(new[] { " = " }, System.StringSplitOptions.None);
                string[] t = sides[0].Split(' ');
                string name = char.ToUpperInvariant(t[0][0]) + t[0].Substring(1);
                System.Reflection.MethodInfo method = typeof(SextLogic).GetMethod(name);
                if (method == null) throw new System.Exception("No method " + name);
                System.Reflection.ParameterInfo[] parameters = method.GetParameters();
                if (parameters.Length != t.Length - 1) throw new System.Exception(name + " takes " + parameters.Length + " argument(s)");
                object[] args = new object[parameters.Length];
                for (int i = 0; i < args.Length; i++)
                {
                    int v = int.Parse(t[i + 1]);
                    args[i] = parameters[i].ParameterType == typeof(Sext) ? (object)(Sext)v : v;
                }
                string actual;
                try { actual = System.Convert.ToInt32(method.Invoke(null, args)).ToString(); }
                catch (System.Reflection.TargetInvocationException e)
                {
                    System.Exception inner = e.InnerException;
                    actual = inner is System.DivideByZeroException ? "!zero"
                        : inner is System.ArgumentOutOfRangeException ? "!range"
                        : inner is System.ArgumentException ? "!unit" : inner.GetType().Name;
                }
                if (actual != sides[1]) throw new System.Exception(line + ", but C# gives " + actual);
                seen.Add(name);
                count++;
            }
            foreach (System.Reflection.MethodInfo method in typeof(SextLogic).GetMethods(System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Static))
                if (!seen.Contains(method.Name)) throw new System.Exception(method.Name + " has no line in vectors.txt");

            Sext[] names = { SextTruth.False, SextTruth.False0, SextTruth.Neither, SextTruth.Both, SextTruth.True0, SextTruth.True };
            for (int i = 0; i < 6; i++)
                if ((int)names[i] != i) throw new System.Exception("LET names failed");
            if (SextTruth.True.NotLet() != SextTruth.False || SextTruth.Neither.AndLet(SextTruth.Both) != SextTruth.False0
                || Sext.Magenta.ToString() != "Magenta" || (int)Sext.Cyan != 3 || Sext.Green.And(Sext.Cyan) != Sext.Green
                || Sext.Red.Advantage(Sext.Green) != 1 || Sext.Red.Advantage(Sext.Cyan) != 0 || Sext.Red.Opposite() != Sext.Cyan)
                throw new System.Exception("named values failed");
            return count;
        }
    }
}
'@) -Language CSharp
$lines = [System.IO.File]::ReadAllLines((Join-Path $PSScriptRoot 'vectors.txt'))
$count = [RadianN.Logic.SextLogicTests]::Run($lines)
Write-Output "Passed all $count sext cases."
# The C# cheatsheat (cheatsheat/csharp) runs in its own process: Add-Type cannot load SextLogic twice in one session.
& (Get-Process -Id $PID).Path -NoProfile -File (Join-Path $PSScriptRoot '../cheatsheat/tests/Test-SextRadix.ps1')
if ($LASTEXITCODE -ne 0) { throw 'The C# cheatsheat tests failed.' }
