"""Check the Git index before publishing. Never print matching values."""
import re
import subprocess
from pathlib import PurePosixPath

def git(*args):
    return subprocess.check_output(['git',*args])

paths=git('ls-files','-z').decode().strip('\0').split('\0')
bad=re.compile(rb'(?<![A-Za-z0-9+/])(?:AIza[\w-]{34,}|GOCSPX-[\w-]{19,}|gh[pousr]_[\w-]{30,}|github_pat_[\w-]{32,}|AKIA[A-Z0-9]{16}|-----BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY-----)')
blocked=[]
for name in paths:
    file=PurePosixPath(name)
    if file.name == 'pyvenv.cfg' or any(
        part.lower() in {'.venv', 'venv', 'env', 'site-packages'} or part.startswith('.venv-')
        for part in file.parts[:-1]
    ):
        blocked.append(name)
        continue
    if name.startswith(('backend/premium/','backend/var/','backend/vendor/','frontend/dist/','mobile/build/','deploy/secrets/')) or '.local.' in name or (file.name.startswith('.env') and name!='.env.example') or file.suffix.lower() in {'.log','.zip','.gz','.tar','.bak','.pem','.key','.sqlite','.dump','.ipa','.apk','.phar','.jsonl'}:
        blocked.append(name)
        continue
    data=git('show',':'+name)
    if bad.search(data) or (name.endswith('.sql') and re.search(rb'INSERT\s+INTO\s+`?(users|sessions|account_tokens|payments|roles)`?\s',data,re.I)):
        blocked.append(name)
if blocked:
    raise SystemExit('Review these paths before publishing: '+', '.join(blocked))
print('Checked',len(paths),'indexed paths')
