namespace RadianN.Logic
{
    /// <summary>
    /// The six values 0..5 of the logic. The member names borrow the six colours of light, one example
    /// reading of the values (used by Relation, Opposite and Advantage); the operations are defined on the numbers.
    /// </summary>
    public enum Sext
    {
        Red = 0,
        Yellow = 1,
        Green = 2,
        Cyan = 3,
        Blue = 4,
        Magenta = 5
    }

    /// <summary>
    /// Names of the six values in an earlier six-valued logic (Coniglio and Rodrigues, 2023: F, F0, n, b, T0, T of LET_K+).
    /// One example reading; the values are the same as the numbers. Kept out of the enum so that
    /// Sext.ToString() still gives the colour names.
    /// </summary>
    public static class SextTruth
    {
        public const Sext False = (Sext)0;
        public const Sext False0 = (Sext)1;
        public const Sext Neither = (Sext)2;
        public const Sext Both = (Sext)3;
        public const Sext True0 = (Sext)4;
        public const Sext True = (Sext)5;
    }

    public static class SextLogic
    {
        private static int Check(Sext value, string name)
        {
            int x = (int)value;
            if (x < 0 || x > 5) throw new System.ArgumentOutOfRangeException(name);
            return x;
        }

        private static int Within(int value, int low, int high, string name)
        {
            if (value < low || value > high) throw new System.ArgumentOutOfRangeException(name);
            return value;
        }

        // Chain logic: the numeric order 0 < 1 < 2 < 3 < 4 < 5 read as degrees from false to true.
        // Tables: docs/OPERATIONS.md.

        /// <summary>Reflection of the order (5 - X): swaps 0 with 5, 1 with 4 and 2 with 3. No value stays in place.</summary>
        public static Sext Mirror(this Sext value) { return (Sext)(5 - Check(value, "value")); }
        /// <summary>Smaller by the numeric order 0..5.</summary>
        public static Sext Min(this Sext left, Sext right)
        {
            return (Sext)System.Math.Min(Check(left, "left"), Check(right, "right"));
        }
        /// <summary>Larger by the numeric order 0..5.</summary>
        public static Sext Max(this Sext left, Sext right)
        {
            return (Sext)System.Math.Max(Check(left, "left"), Check(right, "right"));
        }
        /// <summary>Same as Mirror: negation on the numeric order.</summary>
        public static Sext Not(this Sext value) { return value.Mirror(); }
        /// <summary>Same as Min: conjunction on the numeric order.</summary>
        public static Sext And(this Sext left, Sext right) { return left.Min(right); }
        /// <summary>Same as Max: disjunction on the numeric order.</summary>
        public static Sext Or(this Sext left, Sext right) { return left.Max(right); }
        public static Sext Nand(this Sext left, Sext right) { return left.Min(right).Mirror(); }
        public static Sext Nor(this Sext left, Sext right) { return left.Max(right).Mirror(); }
        public static Sext Xor(this Sext left, Sext right)
        {
            return left.Min(right.Mirror()).Max(left.Mirror().Min(right));
        }
        public static Sext Xnor(this Sext left, Sext right) { return left.Xor(right).Mirror(); }
        /// <summary>Kleene (material) implication: Not(left) Or right.</summary>
        public static Sext Implies(this Sext left, Sext right) { return left.Mirror().Max(right); }
        /// <summary>Lukasiewicz implication: min(5, 5 - left + right).</summary>
        public static Sext ImpliesLukasiewicz(this Sext left, Sext right)
        {
            return (Sext)System.Math.Min(5, 5 - Check(left, "left") + Check(right, "right"));
        }
        /// <summary>Lukasiewicz strong conjunction: max(0, left + right - 5).</summary>
        public static Sext AndLukasiewicz(this Sext left, Sext right)
        {
            return (Sext)System.Math.Max(0, Check(left, "left") + Check(right, "right") - 5);
        }
        /// <summary>Lukasiewicz strong disjunction: addition that stops at 5.</summary>
        public static Sext OrLukasiewicz(this Sext left, Sext right)
        {
            return (Sext)System.Math.Min(5, Check(left, "left") + Check(right, "right"));
        }
        /// <summary>Goedel implication: Five when left is at most right, otherwise right.</summary>
        public static Sext ImpliesGodel(this Sext left, Sext right)
        {
            return Check(left, "left") <= Check(right, "right") ? (Sext)5 : right;
        }
        /// <summary>
        /// Implication of the six-element Sugihara chain (-3, -2, -1, 1, 2, 3 counted as 0..5):
        /// Not(left) Or right when left is at most right, otherwise Not(left) And right.
        /// </summary>
        public static Sext ImpliesSugihara(this Sext left, Sext right)
        {
            return Check(left, "left") <= Check(right, "right") ? left.Mirror().Max(right) : left.Mirror().Min(right);
        }
        /// <summary>The middle of three values by the numeric order.</summary>
        public static Sext Median(this Sext a, Sext b, Sext c)
        {
            return a.Min(b).Max(a.Max(b).Min(c));
        }

        // Ring Z/6Z: 2 * 3 = 0, so only One and Five have a multiplicative inverse.

        public static Sext Add(this Sext left, Sext right)
        {
            return (Sext)((Check(left, "left") + Check(right, "right")) % 6);
        }
        public static Sext Subtract(this Sext left, Sext right)
        {
            return (Sext)((Check(left, "left") - Check(right, "right") + 6) % 6);
        }
        /// <summary>Additive inverse (6 - X): Zero and Three stay in place.</summary>
        public static Sext Negate(this Sext value) { return (Sext)((6 - Check(value, "value")) % 6); }
        public static Sext Multiply(this Sext left, Sext right)
        {
            return (Sext)((Check(left, "left") * Check(right, "right")) % 6);
        }
        /// <summary>
        /// Multiplicative inverse: One and Five are their own inverses. Zero throws DivideByZeroException;
        /// the zero divisors Two, Three and Four throw ArgumentException.
        /// </summary>
        public static Sext Inverse(this Sext value)
        {
            int x = Check(value, "value");
            if (x == 0) throw new System.DivideByZeroException();
            if (x != 1 && x != 5) throw new System.ArgumentException("Only One and Five have an inverse modulo 6.", "value");
            return value;
        }
        /// <summary>left times the inverse of right, so right has to be One or Five.</summary>
        public static Sext Divide(this Sext left, Sext right)
        {
            return (Sext)(Check(left, "left") * (int)right.Inverse() % 6);
        }

        // 2 x 3: the pair of residues (Chinese remainder theorem) and the pair of digits X = 3 * High + Low.

        public static int Mod2(this Sext value) { return Check(value, "value") % 2; }
        public static int Mod3(this Sext value) { return Check(value, "value") % 3; }
        /// <summary>The value with the given residues modulo 2 (0..1) and modulo 3 (0..2).</summary>
        public static Sext FromResidues(int r2, int r3)
        {
            return (Sext)((3 * Within(r2, 0, 1, "r2") + 4 * Within(r3, 0, 2, "r3")) % 6);
        }
        public static int High(this Sext value) { return Check(value, "value") / 3; }
        public static int Low(this Sext value) { return Check(value, "value") % 3; }
        /// <summary>3 * high + low for high in 0..1 and low in 0..2.</summary>
        public static Sext FromDigits(int high, int low)
        {
            return (Sext)(3 * Within(high, 0, 1, "high") + Within(low, 0, 2, "low"));
        }

        // Digits of balanced senary: the left form runs -3..2, the right form -2..3
        // (the same numbers as the unsigned digits of balanced-radix).

        public static Sext FromLeft(int digit) { return (Sext)(Within(digit, -3, 2, "digit") + 3); }
        public static int ToLeft(this Sext value) { return Check(value, "value") - 3; }
        public static Sext FromRight(int digit) { return (Sext)(Within(digit, -2, 3, "digit") + 2); }
        public static int ToRight(this Sext value) { return Check(value, "value") - 2; }

        // LET_K+ (Coniglio and Rodrigues, 2023, section 3.2). A value is a snapshot of three bits:
        // evidence for (4), evidence against (2), classicality (1).
        // 0 F = 011, 1 F0 = 010, 2 n = 000, 3 b = 110, 4 T0 = 100, 5 T = 101.
        private static readonly int[] Snapshots = { 3, 2, 0, 6, 4, 5 };

        private static Sext FromSnapshot(int z1, int z2, int z3)
        {
            return (Sext)System.Array.IndexOf(Snapshots, z1 << 2 | z2 << 1 | z3);
        }

        /// <summary>Negation of LET_K+: swaps F with T and F0 with T0; n and b stay in place.</summary>
        public static Sext NotLet(this Sext value)
        {
            int z = Snapshots[Check(value, "value")];
            return FromSnapshot(z >> 1 & 1, z >> 2, z & 1);
        }
        /// <summary>Classicality operator of LET_K+: T for the reliable values F and T, otherwise F.</summary>
        public static Sext Classical(this Sext value)
        {
            int z3 = Snapshots[Check(value, "value")] & 1;
            return FromSnapshot(z3, 1 - z3, 1);
        }
        /// <summary>Conjunction of LET_K+. Differs from And only where n meets b (the result is F0).</summary>
        public static Sext AndLet(this Sext left, Sext right)
        {
            int z = Snapshots[Check(left, "left")], w = Snapshots[Check(right, "right")];
            int z1 = z >> 2, z2 = z >> 1 & 1, z3 = z & 1, w1 = w >> 2, w2 = w >> 1 & 1, w3 = w & 1;
            return FromSnapshot(z1 & w1, z2 | w2, (z1 & z3 & w1 & w3) | (z2 & z3) | (w2 & w3));
        }
        /// <summary>Disjunction of LET_K+. Differs from Or only where n meets b (the result is T0).</summary>
        public static Sext OrLet(this Sext left, Sext right)
        {
            int z = Snapshots[Check(left, "left")], w = Snapshots[Check(right, "right")];
            int z1 = z >> 2, z2 = z >> 1 & 1, z3 = z & 1, w1 = w >> 2, w2 = w >> 1 & 1, w3 = w & 1;
            return FromSnapshot(z1 | w1, z2 & w2, (z2 & z3 & w2 & w3) | (z1 & z3) | (w1 & w3));
        }
        /// <summary>Implication of LET_K+.</summary>
        public static Sext ImpliesLet(this Sext left, Sext right)
        {
            int z = Snapshots[Check(left, "left")], w = Snapshots[Check(right, "right")];
            int z1 = z >> 2, z2 = z >> 1 & 1, z3 = z & 1, w1 = w >> 2, w2 = w >> 1 & 1, w3 = w & 1;
            return FromSnapshot((1 - z1) | w1, z1 & w2, (z1 & w2 & w3) | (z2 & z3) | (w1 & w3));
        }

        // Ring operations: the values on a ring in the direction of adding 1, decided by how many steps apart.
        // The six colours of light are one reading; who has the advantage is a convention of this package.

        /// <summary>Steps from left to right around the ring: right - left (mod 6).</summary>
        public static int Relation(this Sext left, Sext right) { return (Check(right, "right") - Check(left, "left") + 6) % 6; }
        /// <summary>Three steps ahead, the opposite side of the ring (the complementary colour). Twice gives the value back.</summary>
        public static Sext Opposite(this Sext value) { return (Sext)((Check(value, "value") + 3) % 6); }
        /// <summary>1 when right is one or two steps ahead (left has the advantage), -1 when four or five (right has it), 0 for the same value and for opposites (even).</summary>
        public static int Advantage(this Sext left, Sext right)
        {
            int d = left.Relation(right);
            return d == 0 || d == 3 ? 0 : d < 3 ? 1 : -1;
        }
    }
}
