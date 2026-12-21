"""Offline host adapter. Exercises the deployed code and its validator callback."""

import json, sys, unittest
from types import SimpleNamespace as NS
from pathlib import Path


class Return:
    def __init__(self, data):
        self.calldata = data


def execute(leader, validator):
    value = leader()
    assert validator(Return(value))
    assert not validator(Return("{}"))
    assert not validator(None)
    return value


gl = NS(
    Contract=object,
    public=NS(write=lambda f: f, view=lambda f: f),
    vm=NS(Return=Return, run_nondet_unsafe=execute),
    message=NS(sender_address="0xABC"),
)
sys.modules["genlayer"] = NS(gl=gl, TreeMap=dict)
import contract as code


class TestProof(unittest.TestCase):
    def setUp(self):
        self.c = code.InkOrder()
        self.c.records = {}
        self.cases = json.loads(Path("examples.json").read_text())

        self.c.heads = {}
        self.c.tips = {}
        self.answer = []
        self.raw = b""
        gl.nondet = NS(
            exec_prompt=lambda *a, **k: {"labels": self.answer},
            web=NS(get=lambda url: NS(body=self.raw)),
        )
        gl.message.sender_address = "0x4f05720358643dfa19b157fea5743bbef60a3bd4"

    def submit(self, name):
        self.c.submit(name, json.dumps(self.cases[name]))
        return json.loads(self.c.lookup(gl.message.sender_address, name))["proof"]

    def test_bad_input(self):
        with self.assertRaises(ValueError):
            self.c.submit("x", "null")
        self.assertFalse(self.c.records)

    def fixture(self):
        self.raw = Path("button-policy.txt").read_bytes()
        self.answer = ["DIFFERENT"] + ["SAME"] * 4

    def test_last_release(self):
        self.fixture()
        self.assertEqual(self.submit("one")["status"], "RELEASED")
        self.assertEqual(self.submit("five")["status"], "BLOCKED")
        self.answer = ["UNKNOWN"] * 5
        self.assertEqual(self.submit("four")["status"], "REVIEW")
        self.assertEqual(
            self.c.active(gl.message.sender_address, self.cases["one"][1]), "one"
        )

    def test_changed_source(self):
        self.fixture()
        self.raw += b"!"
        with self.assertRaises(ValueError):
            self.submit("one")

    def test_repeated_classes(self):
        self.fixture()
        self.assertEqual(
            self.submit("four")["cascade"]["winners"], [0, 1, 2, 2, 3, 3, 2, 2]
        )

    def test_replay(self):
        self.fixture()
        self.submit("one")
        with self.assertRaises(ValueError):
            self.submit("one")

    def test_separate_policy_namespaces(self):
        self.fixture()
        self.submit("one")
        self.raw = Path("quiet-button.txt").read_bytes()
        self.answer = ["SAME"] * 5
        self.assertEqual(self.submit("two")["status"], "BLOCKED")
        self.assertEqual(self.submit("three")["status"], "RELEASED")
        self.assertEqual(
            self.c.active(gl.message.sender_address, self.cases["one"][1]), "one"
        )
        self.assertEqual(
            self.c.active(gl.message.sender_address, self.cases["two"][1]), "three"
        )

    def test_mutable_branch_rejected(self):
        self.fixture()
        self.cases["one"][0] = "org/demo/main/button.txt"
        with self.assertRaises(ValueError):
            self.submit("one")
