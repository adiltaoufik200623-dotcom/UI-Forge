"""API locale sans dépendance externe. Les poids viennent de train.py."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import hashlib, json, re, math, unicodedata
from pathlib import Path
from collections import Counter

root = Path(__file__).resolve().parent
model = json.loads((root/'model.json').read_text(encoding='utf8'))
version = hashlib.sha256((root/'model.json').read_bytes()).hexdigest()[:16]
vocab = {t:i for i,t in enumerate(model['terms'])}

def predict(description):
    if not isinstance(description,str) or not description.strip() or len(description)>500:
        raise ValueError('Saisir entre 1 et 500 caractères.')
    text=unicodedata.normalize('NFKD',description.casefold()).encode('ascii','ignore').decode()
    words=re.findall(r'[a-z0-9]{2,}',text)
    counts=Counter(words+[a+' '+b for a,b in zip(words,words[1:])])
    features={vocab[t]:n*model['idf'][vocab[t]] for t,n in counts.items() if t in vocab}
    norm=math.sqrt(sum(x*x for x in features.values()))
    if not norm:
        raise ValueError('Précisez en français le composant recherché.')
    logits=[b+sum(row[i]*x for i,x in features.items())/norm for row,b in zip(model['coef'],model['bias'])]
    exp=[math.exp(x-max(logits)) for x in logits]
    ordered=sorted(range(len(exp)),key=lambda i:-exp[i])
    top=[dict(categorie=model['labels'][i],probabilite=exp[i]/sum(exp)) for i in ordered[:3]]
    return dict(categorie=top[0]['categorie'],top3=top)

class API(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass
    def setup(self):
        super().setup()
        self.connection.settimeout(5)
    def send_json(self,status,obj):
        body=json.dumps(obj).encode()
        self.send_response(status)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        if self.path=='/health':
            return self.send_json(200,{'ok':True,'version':version})
        self.send_json(404,{})
    def do_POST(self):
        if self.path!='/predict':
            return self.send_json(404,{})
        if self.headers.get_content_type()!='application/json':
            return self.send_json(415,{})
        try:
            size=int(self.headers.get('Content-Length',0))
            if not 0<size<=8192:
                return self.send_json(413,{})
            data=json.loads(self.rfile.read(size))
            if not isinstance(data,dict) or set(data) != {'description'}:
                raise ValueError()
            self.send_json(200,dict(predict(data['description']),version=version))
        except (ValueError,RecursionError):
            self.send_json(422,{'error':'Décrivez le composant en français (1 à 500 caractères).'})
if __name__=='__main__':
    print('UI Forge ML   http://127.0.0.1:8765/health',flush=True)
    ThreadingHTTPServer(('127.0.0.1',8765),API).serve_forever()
