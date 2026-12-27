"""Offline developer recording. Pass the pinned local model directory."""
import base64
import hashlib
import json
import sys
from pathlib import Path
import numpy as np
from safetensors.numpy import load_file
from sklearn.decomposition import PCA
from tokenizers import Tokenizer

root = Path(sys.argv[1])
model = root / 'model.safetensors'
tokens = root / 'tokenizer.json'
table = load_file(model)['embeddings']
tokenizer = Tokenizer.from_file(str(tokens))
families = [
    ('dog puppy canine Labrador Indie retriever pet hound', 'Indie the Labrador fetches a ball', 'Our puppy naps beside the door'),
    ('star planet orbit spacecraft moon rocket astronaut telescope', 'The spacecraft enters lunar orbit', 'A telescope tracks the moon'),
    ('football soccer goal keeper stadium player pitch striker', 'The striker scores a goal', 'The goalkeeper saves the match'),
    ('robot machine motor sensor wheel arm circuit battery', 'A robot lifts the crate', 'A sensor controls the motor'),
    ('money loan savings interest finance credit cash account', 'The bank approved a loan', 'I left cash at the bank'),
    ('river water shore stream fish flood lake boat', 'The boat reached the river bank', 'Fish hide near the bank'),
    ('baseball cricket ball glove swing hitter game team', 'The player swung a bat', 'A wooden bat struck the ball'),
    ('mammal cave wing night animal flight insect forest', 'A bat flew out of a cave', 'The bat hunted insects at night'),
    ('job career recruiter interview hiring candidate skill vacancy', 'A recruiter arranged an interview', 'The candidate accepted a job'),
    ('physics gravity force energy matter particle mass motion', 'Gravity changes the path of a particle', 'A force accelerates the mass')
]
texts = ['bank', 'bat', 'dog', 'canine']
for words, a, b in families:
    texts.extend(words.split())
    texts.extend([a+'.', b+'.', a+'. '+b+'.'])
    texts.extend('Field notes about the '+w+'. '+a+'.' for w in words.split())
    texts.append(b+'. '+a+'.')
texts = list(dict.fromkeys(texts))
encoded = [tokenizer.encode(t, add_special_tokens=False) for t in texts]
X = np.stack([table[e.ids].mean(axis=0) for e in encoded])
assert np.all(np.linalg.norm(X,axis=1)>0)
X /= np.linalg.norm(X,axis=1,keepdims=True)
pca = PCA(3, svd_solver="full")
Y = pca.fit_transform(X.astype(float))
data = dict(texts=texts, tokens=[e.tokens for e in encoded],
            source='minishlab/potion-base-2M@389b9f64be5aa4ae7a6bc6fe95ef20ce485ae5da',
            hashes=[hashlib.sha256(p.read_bytes()).hexdigest() for p in (model,tokens)],
            vectors=base64.b64encode(X.astype('<f4').tobytes()).decode(),
            centre=pca.mean_.tolist(), axes=pca.components_.tolist(), variance=pca.explained_variance_ratio_.tolist(), Y=Y.round(8).tolist(),
            reference=float(X[0] @ X[1]))
Path(__file__).with_name('embeddings.json').write_text(json.dumps(data,separators=(',',':')))
