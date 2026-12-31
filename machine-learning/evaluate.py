"""Manual validation only. Build a candidate in isolation, never publish it."""
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parent
folder = root.parent / 'backend' / 'var'
folder.mkdir(mode=0o700,exist_ok=True)
os.umask(0o077)
os.environ['OPENBLAS_NUM_THREADS']='1'

def run(script):
    subprocess.run([sys.executable, '-B', str(script)], check=True)

def version(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()[:16]

if __name__ == '__main__':
    run(root / 'verify.py')
    with tempfile.TemporaryDirectory() as d:
        work=Path(d)
        for name in ['train.py','api_texte.py','verify.py','uiforge_composants.csv']:
            shutil.copyfile(root/name,work/name)
        run(work/'train.py')
        run(work/'verify.py')
        m=json.loads((work/'metrics.json').read_text())
        record=dict(utc=datetime.now(timezone.utc).isoformat(timespec='seconds'),
                    candidate=version(work/'model.json'),active=version(root/'model.json'),
                    dataset=version(work/'uiforge_composants.csv'),accuracy=m['report']['accuracy'],
                    top3=m['top3'],f1=m['report']['macro avg']['f1-score'],
                    same_metrics=m==json.loads((root/'metrics.json').read_text()))
        with (folder/'ml-history.jsonl').open('a') as file:
            file.write(json.dumps(record)+'\n')
        print(record)
