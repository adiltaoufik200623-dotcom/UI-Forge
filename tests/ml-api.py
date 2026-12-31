import json, urllib.request as http, urllib.error, time, statistics
base='http://127.0.0.1:8765'
assert json.load(http.urlopen(base+'/health'))['ok']
def send(body,status=200,ctype='application/json'):
    try:
        res=http.urlopen(http.Request(base+'/predict',body,{'Content-Type':ctype}),timeout=4)
    except urllib.error.HTTPError as e:res=e
    assert res.code==status,(status,res.code)
    return json.load(res)
for data in [b'{}',b'[]',b'{',b'{"description": 3}',b'{"description":"   "}',b'{"description":"xyzzzyy"}',json.dumps({'description':'a'*501}).encode()]:send(data,422)
send(b'{}',415,'text/plain')
send(b'x'*9000,413)
samples={'bouton':'un bouton arrondi pour payer','formulaire':'un formulaire de connexion email et mot de passe','navigation':'barre de navigation avec logo et menus','modale':'une fenêtre modale de confirmation de suppression','tableau':'un tableau avec pagination et filtres','carte':'une carte produit avec une image et un prix','?':'un bouton dans une carte de navigation'}
times=[]
for k,text in samples.items():
    for _ in range(6):
        start=time.perf_counter()
        r=send(json.dumps({'description':text},ensure_ascii=False).encode())
        times.append(1000*(time.perf_counter()-start))
        prob=[x['probabilite'] for x in r['top3']]
        assert len(set(x['categorie'] for x in r['top3']))==len(prob)==3
        assert prob==sorted(prob,reverse=True) and 0<sum(prob)<1
        assert k=='?' or k==r['categorie'],r
    print(k,r['categorie'],prob)
print('Median ms',statistics.median(times),'max',max(times))
