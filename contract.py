# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
from genlayer import *
import json


def pack(x):
    return json.dumps(x, sort_keys=True, separators=(",", ":"))


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


# One element, one property, author rules in a single layer.
import re


def check(rules):
    require(type(rules) is list and 2 <= len(rules) <= 10, "rules")
    for rule in rules:
        require(type(rule) is list and len(rule) == 3, "rule")
        selector, color, important = rule
        require(type(selector) is str and re.fullmatch(r"(?:button|#pay|\.cta)(?:\.cta|:hover|:focus|:disabled)*", selector) and len(selector) <= 60, "selector")
        require(type(color) is str and re.fullmatch("#[0-9a-fA-F]{6}", color), "color")
        require(type(important) is bool, "importance")


def table(rules, alternate):
    winners = []
    for state in range(8):
        scores = []
        for i, (s, color, important) in enumerate(rules):
            if alternate:
                parts = s.replace(".cta", "").split(":")
                flags = {"hover":1, "focus":2, "disabled":4}
                if any(not state & flags[p] for p in parts[1:]):
                    continue
                score = int(important)*10000 + int(parts[0].startswith("#"))*1000
                score += (len(parts)-1 + s.count(".cta"))*10 + int(parts[0].startswith("button"))
            else:
                if any(p in s and not state & (1 << j) for j,p in enumerate((":hover",":focus",":disabled"))):
                    continue
                score = (important, s.count("#"), s.count(".")+s.count(":"), s.startswith("button"))
            scores.append((score, i))
        winners.append(max(scores)[1] if scores else -1)
    return dict(winners=winners, unused=[i for i in range(len(rules)) if i not in winners])


def solve(rules):
    return table(rules, False)


def audit(rules):
    return table(rules, True)


class InkOrder(gl.Contract):
    records: TreeMap[str, str]

    def __init__(self):
        pass

    @gl.public.write
    def submit(self, label: str, payload: str) -> None:
        require(label.isascii() and label.isalnum() and len(label) <= 32, "label")
        require(len(payload) <= 2048, "size")
        owner = str(gl.message.sender_address).lower()
        key = owner + ":" + label
        require(not self.records.get(key, ""), "used label")
        data = json.loads(payload)
        check(data)

        def leader():
            return pack(solve(data))

        def validator(result):
            if not isinstance(result, gl.vm.Return):
                return False
            return result.calldata == pack(audit(data))

        proof = gl.vm.run_nondet_unsafe(leader, validator)
        require(proof == pack(solve(data)), "invalid proof")
        self.records[key] = pack(dict(owner=owner, label=label, input=data, proof=json.loads(proof)))

    @gl.public.view
    def lookup(self, owner: str, label: str) -> str:
        return self.records.get(owner.lower() + ":" + label, "")
