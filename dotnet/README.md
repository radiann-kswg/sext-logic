# RadianN.SextLogic

Six-valued logic on the values 0..5 for plain C# / .NET: a chain logic on the order
0 < 1 < 2 < 3 < 4 < 5 (`Not`, `And`, `Or`, `Nand`, `Nor`, `Xor`, `Xnor`, `Implies`, the Lukasiewicz,
Goedel and Sugihara connectives, `Median`), the six-valued logic of evidence and truth LET_K+
(`NotLet`, `AndLet`, `OrLet`, `ImpliesLet`, `Classical`), the ring of integers modulo 6
(`Add`, `Subtract`, `Negate`, `Multiply`, `Inverse`, `Divide`) with its 2 x 3 decomposition
(`Mod2`, `Mod3`, `FromResidues`, `High`, `Low`, `FromDigits`), and the ring operations
`Relation`, `Opposite` and `Advantage`.

What the six values stand for is not fixed by the package; the operations are defined on the
numbers. The members of the enum `Sext` borrow the six colours of light (`Red`, `Yellow`, `Green`,
`Cyan`, `Blue`, `Magenta` = 0..5), one reading of the values. `SextTruth.False`, `False0`,
`Neither`, `Both`, `True0` and `True` (0..5) take the truth values F, F0, n, b, T0, T of LET_K+
(Coniglio and Rodrigues, 2023), another reading of the same values. The `SextTruth` constants live
outside the enum, so `ToString()` returns the colour names; cast with `(int)` to show the number.

```csharp
using RadianN.Logic;

Sext.Green.And(Sext.Cyan);                   // Green (2): the smaller one
Sext.Green.Not();                            // Cyan (3): 5 - x; no value stays in place
Sext.Green.ImpliesLukasiewicz(Sext.Yellow);  // Blue (4): min(5, 5 - 2 + 1)
SextTruth.Neither.AndLet(SextTruth.Both);    // Yellow (1, False0): no evidence meets conflicting evidence
SextTruth.True0.Classical();                 // Red (0, False): True0 is not a reliable value
Sext.Blue.Add(Sext.Magenta);                 // Cyan (3): 4 + 5 (mod 6)
Sext.Green.Multiply(Sext.Cyan);              // Red (0): 2 and 3 are zero divisors
Sext.Blue.Divide(Sext.Magenta);              // Green (2): 5 is its own inverse
SextLogic.FromResidues(1, 2);                // Magenta (5): the value that is 1 mod 2 and 2 mod 3
SextLogic.FromLeft(-3);                      // Red (0): a digit of balanced senary, left form
Sext.Red.Relation(Sext.Green);               // 2: steps from red to green around the ring
Sext.Red.Advantage(Sext.Green);              // 1: one or two steps ahead, the first has the advantage
Sext.Red.Advantage(Sext.Cyan);               // 0: opposites (complementary colours) are even
Sext.Red.Opposite();                         // Cyan (3): three steps ahead
```

Only 1 and 5 have a multiplicative inverse. `Inverse` and `Divide` throw `DivideByZeroException`
for 0 and `ArgumentException` for the zero divisors 2, 3 and 4. A value outside 0..5 throws
`ArgumentOutOfRangeException`. Who has the advantage is a convention of this package, not a claim
about colours. Every table is in `docs/OPERATIONS.md` of the repository.

Targets .NET Standard 2.0, so it works on .NET Framework 4.6.1+, .NET Core 2.0+ and .NET 5+.
The source file is shared with the Unity package (`unity/Runtime/SextLogic.cs`).

MIT License — https://github.com/radiann-kswg/sext-logic
