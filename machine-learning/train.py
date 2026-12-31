"""Entraînement reproductible et évaluation sur des descriptions inédites."""
import csv, json, re, unicodedata
from collections import Counter
from pathlib import Path
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.pipeline import make_pipeline

ROOT = Path(__file__).resolve().parent

def normalize(s):
    return ' '.join(re.findall(r'[a-z0-9]+', unicodedata.normalize('NFKD', s.casefold()).encode('ascii','ignore').decode()))

def train():
    with (ROOT/'uiforge_composants.csv').open(encoding='utf-8-sig') as file:
        rows = list(csv.DictReader(file))
    assert len(rows)==len({r['composant_id'] for r in rows})==1200
    X = np.array([normalize(r['description']) for r in rows])
    y = np.array([r['categorie'].strip() for r in rows])
    assert all(X) and all(y) and len(set(y))==6
    splitter = StratifiedGroupKFold(5, shuffle=True, random_state=42)
    a,b = next(splitter.split(X,y,groups=X))
    assert not set(X[a]).intersection(X[b])
    vec = TfidfVectorizer(ngram_range=(1,2))
    clf = LogisticRegression(C=10,max_iter=500)
    model = make_pipeline(vec,clf)
    model.fit(X[a],y[a])
    labels = clf.classes_
    pred = model.predict(X[b])
    top = labels[np.argsort(-model.predict_proba(X[b]),axis=1,kind='stable')[:,:3]]
    stats = dict(total=len(y), unique=len(set(X)),train=len(a),test=len(b),
                 counts=dict(Counter(y.tolist())),labels=labels.tolist(),
                 report=classification_report(y[b],pred,output_dict=True,zero_division=0),
                 top3=float((top==y[b,None]).any(axis=1).mean()),
                 matrix=confusion_matrix(y[b],pred,labels=labels).tolist())
    weights=dict(terms=vec.get_feature_names_out().tolist(),idf=vec.idf_.tolist(),
                 labels=stats['labels'],coef=clf.coef_.tolist(),bias=clf.intercept_.tolist())
    for name,data in [('metrics',stats),('model',weights)]:
        (ROOT/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False),encoding='utf8')
    print('Train',len(a),'Test',len(b),'Top 1',stats['report']['accuracy'],'Top 3',stats['top3'],stats['report']['macro avg'])
    return model

if __name__=='__main__':
    train()
