# Runs a test file against mutated copies of its module in a scratch folder inside the project, then removes it.
# Usage: mutate2.py <root> <module path> <test path> <cases json>
import json, os, shutil, subprocess, sys
root, mod, tst, cases = sys.argv[1], sys.argv[2], sys.argv[3], json.loads(open(sys.argv[4], encoding='utf-8').read())
mut = os.path.join(root, '.t32-mut')
src = open(os.path.join(root, mod), encoding='utf-8').read()
os.makedirs(mut, exist_ok=True)
try:
  shutil.copy(os.path.join(root, tst), os.path.join(mut, os.path.basename(tst)))
  for name, (a, b) in [['unmutated', ['', '']]] + list(cases.items()):
    s = src
    if a:
      assert s.count(a) == 1, name
      s = s.replace(a, b)
    open(os.path.join(mut, os.path.basename(mod)), 'w', encoding='utf-8').write(s)
    r = subprocess.run(['node', '--test', os.path.join(mut, os.path.basename(tst))], capture_output=True, text=True)
    fails = sorted({l.split(' (')[0] for l in r.stdout.splitlines() if l.startswith('✖') and 'failing tests' not in l})
    print(f"{name}: exit {r.returncode}, failing: {fails}")
finally:
  shutil.rmtree(mut)
