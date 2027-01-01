import json,sys
rows=[json.loads(s) for s in open(sys.argv[1],encoding='utf-8')]
assert len(rows)==8, "expected 8 fixture rows"
bad=[r for r in rows if r['expectedFromFixture']!=r['result']]
for r in bad: print(f"RED {r['label']} facing={r['mirror']} expected={r['expectedFromFixture']} actual={r['result']}")
print(f"{len(bad)} red / {len(rows)-len(bad)} green")
sys.exit(bool(bad))
