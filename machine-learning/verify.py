import json, csv, numpy as np
from api_texte import predict, root
from train import normalize
from sklearn.metrics import accuracy_score
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
rows=list(csv.DictReader((root/'uiforge_composants.csv').open(encoding='utf8')))
X=np.array([normalize(r['description']) for r in rows])
y=np.array([r['categorie'] for r in rows])
a,b=next(StratifiedGroupKFold(5,shuffle=True,random_state=42).split(X,y,X))
model=make_pipeline(TfidfVectorizer(ngram_range=(1,2)),LogisticRegression(C=10,max_iter=500))
model.fit(X[a],y[a])
assert not set(X[a]) & set(X[b])
assert accuracy_score(y[b],model.predict(X[b]))==json.loads((root/'metrics.json').read_text())['report']['accuracy']
for r,probs in zip(rows,model.predict_proba(X)):
    top=predict(r['description'])['top3']
    assert len(set(t['categorie'] for t in top))==3
    assert np.allclose([t['probabilite'] for t in top],sorted(probs,reverse=True)[:3])
    for t in top:
        assert abs(t['probabilite']-dict(zip(model.classes_,probs))[t['categorie']])<1e-7
print('1200 prédictions conformes à scikit-learn')
