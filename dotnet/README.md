# RadianN.SextLogic

Six-valued logic on the values 0..5 for plain C# / .NET: a chain logic on the order
0 < 1 < 2 < 3 < 4 < 5 (`Not`, `And`, `Or`, `Nand`, `Nor`, `Xor`, `Xnor`, `Implies`, the Lukasiewicz,
Goedel and Sugihara connectives, `Median`), the six-valued logic of evidence and truth LET_K+
(`NotLet`, `AndLet`, `OrLet`, `ImpliesLet`, `Classical`), and the ring of integers modulo 6
(`Add`, `Subtract`, `Negate`, `Multiply`, `Inverse`, `Divide`) with its 2 x 3 decomposition
(`Mod2`, `Mod3`, `FromResidues`, `High`, `Low`, `FromDigits`).

What the six values stand for is not fixed by the package. The enum `Sext` is named after the
numbers (`Zero` .. `Five`). `SextTruth.False`, `False0`, `Neither`, `Both`, `True0` and `True` (0..5)
take the truth values F, F0, n, b, T0, T of LET_K+ (Coniglio and Rodrigues, 2023); they are one
reading of the same values. The `SextTruth` constants live outside the enum, so `ToString()`
returns the number names.

```csharp
using RadianN.Logic;

Sext.Two.And(Sext.Three);                    // Two: the smaller one
Sext.Two.Not();                              // Three: 5 - x; no value stays in place
Sext.Two.ImpliesLukasiewicz(Sext.One);       // Four: min(5, 5 - 2 + 1)
SextTruth.Neither.AndLet(SextTruth.Both);    // One (False0): no evidence meets conflicting evidence
SextTruth.True0.Classical();                 // Zero (False): True0 is not a reliable value
Sext.Four.Add(Sext.Five);                    // Three: 4 + 5 (mod 6)
Sext.Two.Multiply(Sext.Three);               // Zero: 2 and 3 are zero divisors
Sext.Four.Divide(Sext.Five);                 // Two: 5 is its own inverse
SextLogic.FromResidues(1, 2);                // Five: the value that is 1 mod 2 and 2 mod 3
SextLogic.FromLeft(-3);                      // Zero: a digit of balanced senary, left form
```

Only `One` and `Five` have a multiplicative inverse. `Inverse` and `Divide` throw
`DivideByZeroException` for `Zero` and `ArgumentException` for the zero divisors `Two`, `Three`
and `Four`. A value outside 0..5 throws `ArgumentOutOfRangeException`. Every table is in
`docs/OPERATIONS.md` of the repository.

Targets .NET Standard 2.0, so it works on .NET Framework 4.6.1+, .NET Core 2.0+ and .NET 5+.
The source file is shared with the Unity package (`unity/Runtime/SextLogic.cs`).

MIT License — https://github.com/radiann-kswg/sext-logic
