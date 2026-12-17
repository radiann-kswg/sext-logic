"""6 値論理と剰余演算。演算表は docs/OPERATIONS.md を参照。"""

import builtins as _builtins

FALSE, FALSE0, NEITHER, BOTH, TRUE0, TRUE = range(6)
RED, YELLOW, GREEN, CYAN, BLUE, MAGENTA = range(6)


def _value(x, low=0, high=5):
    if type(x) is not int:
        raise TypeError("expected an integer")
    if not low <= x <= high:
        raise ValueError(f"expected {low}..{high}")
    return x


def min(a, b):
    return _builtins.min(_value(a), _value(b))


def max(a, b):
    return _builtins.max(_value(a), _value(b))


def not_(x):
    return 5 - _value(x)


mirror = not_
and_ = min
or_ = max


def xor(a, b):
    return max(min(a, not_(b)), min(not_(a), b))


def nand(a, b):
    return not_(and_(a, b))


def nor(a, b):
    return not_(or_(a, b))


def xnor(a, b):
    return not_(xor(a, b))


def implies(a, b):
    return or_(not_(a), b)


def implies_lukasiewicz(a, b):
    return _builtins.min(5, 5 - _value(a) + _value(b))


def and_lukasiewicz(a, b):
    return _builtins.max(0, _value(a) + _value(b) - 5)


def or_lukasiewicz(a, b):
    return _builtins.min(5, _value(a) + _value(b))


def implies_godel(a, b):
    return 5 if _value(a) <= _value(b) else b


def implies_sugihara(a, b):
    op = max if _value(a) <= _value(b) else min
    return op(not_(a), b)


def median(a, b, c):
    return sorted((a, b, c), key=_value)[1]


def add(a, b):
    return (_value(a) + _value(b)) % 6


def subtract(a, b):
    return (_value(a) - _value(b)) % 6


def negate(x):
    return -_value(x) % 6


def multiply(a, b):
    return (_value(a) * _value(b)) % 6


def inverse(x):
    if _value(x) == 0:
        raise ZeroDivisionError("0 has no inverse")
    return pow(x, -1, 6)


def divide(a, b):
    return _value(a) * inverse(b) % 6


def relation(a, b):
    return subtract(b, a)


def mod2(x):
    return _value(x) % 2


def mod3(x):
    return _value(x) % 3


def from_residues(r2, r3):
    return (3 * _value(r2, 0, 1) + 4 * _value(r3, 0, 2)) % 6


def high(x):
    return _value(x) // 3


def low(x):
    return _value(x) % 3


def from_digits(high, low):
    return 3 * _value(high, 0, 1) + _value(low, 0, 2)


def from_left(d):
    return _value(d, -3, 2) + 3


def to_left(x):
    return _value(x) - 3


def from_right(d):
    return _value(d, -2, 3) + 2


def to_right(x):
    return _value(x) - 2


# LET_K⁺ の 3 成分を値の順に並べる。
_SNAPSHOT = ((0, 1, 1), (0, 1, 0), (0, 0, 0), (1, 1, 0), (1, 0, 0), (1, 0, 1))


def not_let(x):
    a, b, c = _SNAPSHOT[_value(x)]
    return _SNAPSHOT.index((b, a, c))


def classical(x):
    return TRUE if _SNAPSHOT[_value(x)][2] else FALSE


def and_let(a, b):
    x, y, z = _SNAPSHOT[_value(a)]
    u, v, w = _SNAPSHOT[_value(b)]
    return _SNAPSHOT.index((x & u, y | v, (x & z & u & w) | (y & z) | (v & w)))


def or_let(a, b):
    x, y, z = _SNAPSHOT[_value(a)]
    u, v, w = _SNAPSHOT[_value(b)]
    return _SNAPSHOT.index((x | u, y & v, (y & z & v & w) | (x & z) | (u & w)))


def implies_let(a, b):
    x, y, z = _SNAPSHOT[_value(a)]
    u, v, w = _SNAPSHOT[_value(b)]
    return _SNAPSHOT.index(((1 - x) | u, x & v, (x & v & w) | (y & z) | (u & w)))


def opposite(x):
    return add(x, 3)


def advantage(a, b):
    return (0, 1, 1, 0, -1, -1)[relation(a, b)]
