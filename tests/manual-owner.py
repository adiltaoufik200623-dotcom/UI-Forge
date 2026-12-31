"""Exercise the actual interactive terminal in the isolated QA database, without logging credentials."""
import os, pty, select, subprocess, time, re, base64, hashlib, hmac, struct
if os.environ.get("APP_ENV") != "testing":
    raise SystemExit(1)
uid = subprocess.check_output(["php","-r", """
require 'backend/platform.php';require 'backend/store.php';
$db=database(settings());
if($db->query('SELECT DATABASE()')->fetchColumn()!=='ui_forge_test') exit(1);
$id=ownerId($db);
if(!lookup($db,"SELECT id FROM users WHERE id=? AND email='owner@example.invalid'",[$id]))exit(1);
echo $id;
"""]).decode()
master, slave = pty.openpty()
proc = subprocess.Popen(["php","backend/owner.php",uid,"--rotate"],stdin=slave,stdout=slave,stderr=slave)
os.close(slave)
def until(marker):
    data=b''
    while marker not in data:
        if not select.select([master],[],[],15)[0]: raise RuntimeError("Timed out at private terminal")
        data+=os.read(master,4096)
    return data
try:
    until(b"invisible) : ")
    os.write(master,b"owner@example.invalid\n")
    data=until(b"invisible) : ")
    secret=re.search(rb'[A-Z2-7]{24,}',data).group()
    key=base64.b32decode(secret+b'='*(-len(secret)%8))
    if time.time()%30>27: time.sleep(3)
    digest=hmac.new(key,struct.pack(">Q",int(time.time())//30),hashlib.sha1).digest()
    token=(struct.unpack_from(">I",digest,digest[-1]&15)[0]&0x7fffffff)%1000000
    os.write(master,("%06d\n"%token).encode())
    data=until(b"apr")
    codes=re.findall(rb'\b[a-f0-9]{20}\b',data)
    if len(set(codes))!=8:raise RuntimeError("Expected eight unique recovery codes")
    os.write(master,b"\n")
    if proc.wait(timeout=10):raise RuntimeError("Enrollment failed")
    subprocess.run(["php","-r","""
    require 'backend/platform.php'; require 'backend/store.php';
    function fail($status,$message){throw new DomainException();}
    $config=settings();$db=database($config);
    session_start();$_SESSION=['uid'=>ownerId($db)];$code=trim(fgets(STDIN));
    verifyOwner($db,$code);if(!adminAccess($db))exit(1);
    try{verifyOwner($db,$code);exit(1);}catch(DomainException){}
    """],input=codes[0]+b'\n',check=True)
    print("OK · private manual TOTP, first code, 8 recovery codes, recovery replay denied")
finally:
    if proc.poll() is None:proc.terminate()
    os.close(master)
