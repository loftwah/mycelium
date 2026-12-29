"""Read-only GitHub check. Validate issue relationships, not implementation claims."""
import json
from subprocess import check_output
from audit import REGISTER


def read(path):
    return json.loads(check_output(["gh","api","repos/loftwah/mycelium/issues/"+path]))


def check():
    issues=set(json.loads(REGISTER.read_text())["owners"].values())
    proof={36,37,38,39,40,41,42}
    required={4:{5,43},5:proof,43:issues-proof}
    errors=[]
    for parent,numbers in required.items():
        records={j["number"]:j for j in read(f"{parent}/sub_issues?per_page=100")}
        for n in sorted(numbers):
            if n not in records:
                errors.append(f"Missing #{n} under #{parent}")
            elif not any(label in (records[n].get("body") or "") for label in
                         ("Required across every product","No feature left out")):
                errors.append(f"Coverage instructions missing from #{n}")
        print(f"#{parent} · {len(numbers)} required child issues")
    if errors:
        raise SystemExit("\n".join(errors))


if __name__=="__main__":
    check()
