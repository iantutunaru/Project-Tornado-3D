"""check_refs.py: no picture from outside art/hero/ goes into the image tool (TOR-Q13; TOR-T03, Done when 5).
  python art/hero/check_refs.py [<job file> ...]     every jobs*.json in this folder when none is named
Reads every picture comfy_gen.py loads for a job: its refs, its init and its mask.
Exit 1 when one of them lies outside art/hero/ or is not there, or when no job was read. Paths are read
from the project's root, as comfy_gen.py reads them."""
import glob
import json
import os
import sys
from pathlib import Path

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))


def wrong(ref):
    path = Path(ROOT, ref).resolve()
    if not path.is_relative_to(Path(HERE).resolve()):
        return "outside art/hero/"
    return "" if path.is_file() else "not there"


def main(files):
    jobs = refs = bad = 0
    for f in files:
        with open(f, encoding="utf-8") as h:
            for job in json.load(h):
                jobs += 1
                for ref in (job.get("refs") or []) + [job[k] for k in ("init", "mask") if job.get(k)]:
                    refs += 1
                    why = wrong(ref)
                    if why:
                        bad += 1
                        print("FAIL", os.path.basename(f), job.get("name"), ref, why)
    print("OK  " if jobs and not bad else "FAIL", f"{len(files)} files, {jobs} jobs, {refs} pictures, {bad} wrong")
    return 0 if jobs and not bad else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:] or sorted(glob.glob(os.path.join(HERE, "jobs*.json")))))
