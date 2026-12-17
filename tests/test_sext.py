import re
import unittest
from pathlib import Path

from python import sext_logic as L


def operation(name):
    snake = re.sub(r"(?<=[a-z])(?=[A-Z])", "_", name).lower()
    return getattr(L, snake + "_" if snake in ("and", "or", "not") else snake)


class LogicTests(unittest.TestCase):
    def test_shared_vectors(self):
        errors = {"!range": ValueError, "!zero": ZeroDivisionError, "!unit": ValueError}
        for line in Path(__file__).with_name("vectors.txt").read_text(encoding="utf-8").splitlines():
            call, expected = line.split(" = ")
            name, *args = call.split()
            fn = operation(name)
            values = list(map(int, args))
            if expected.startswith("!"):
                with self.assertRaises(errors[expected], msg=call):
                    fn(*values)
            else:
                self.assertEqual(fn(*values), int(expected), call)

    def test_strict_integers(self):
        for bad in (False, True, 1.0, "1", None):
            with self.assertRaises(TypeError):
                L.and_(0, bad)
        for bad in (-1, 6):
            with self.assertRaises(ValueError):
                L.not_(bad)
