"""Loopback-only embedding worker. Pretrained ONNX weights, no remote code."""
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import json, hmac
import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

root = Path.home()/'.local/share/ui-forge/vectors'
token = (root/'token').read_text().strip()
if len(token) < 32:
    raise ValueError('Missing local service token')
opts = ort.SessionOptions()
opts.intra_op_num_threads = 2
opts.inter_op_num_threads = 1
model = ort.InferenceSession(str(root/'model.onnx'), opts, providers=['CPUExecutionProvider'])
tokenizer = Tokenizer.from_file(str(root/'tokenizer.json'))
tokenizer.enable_truncation(max_length=128)
tokenizer.enable_padding(pad_id=1, pad_token='<pad>')
version = 'paraphrase-multilingual-MiniLM-L12-v2-int8'

def encode(texts):
    tokens=tokenizer.encode_batch(texts)
    ids=np.array([t.ids for t in tokens], dtype=np.int64)
    mask=np.array([t.attention_mask for t in tokens], dtype=np.int64)
    data={'input_ids':ids,'attention_mask':mask,'token_type_ids':np.zeros_like(ids)}
    vectors=model.run(None,{p.name:data[p.name] for p in model.get_inputs()})[0]
    mean=(vectors*mask[:,:,None]).sum(axis=1)/mask.sum(axis=1,keepdims=True)
    return (mean/np.maximum(np.linalg.norm(mean,axis=1,keepdims=True),1e-9)).round(7).tolist()

class Handler(BaseHTTPRequestHandler):
    timeout = 5
    def log_message(self,*args): pass
    def send_json(self,value):
        content=json.dumps(value).encode()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Content-Length',str(len(content)))
        self.end_headers()
        self.wfile.write(content)
    def do_GET(self):
        if self.path!='/health': return self.send_error(404)
        self.send_json({'model':version,'dimensions':384})
    def do_POST(self):
        if self.path!='/embed' or not hmac.compare_digest(self.headers.get('X-Studio',''),token):
            return self.send_error(403)
        try:
            length=int(self.headers.get('Content-Length',0))
            if not 0<length<=100000: raise ValueError
            texts=json.loads(self.rfile.read(length))
            if not isinstance(texts,list) or not 0<len(texts)<=12 or not all(isinstance(t,str) and len(t)<=1800 for t in texts):
                raise ValueError
            self.send_json({'model':version,'vectors':encode(texts)})
        except (ValueError, TypeError): self.send_error(400)
if __name__=='__main__':
    HTTPServer(('127.0.0.1',8766),Handler).serve_forever()
