"""Cross-check live browser math modules against independent Python calculations."""
import json
import subprocess
from pathlib import Path
import numpy as np
from sklearn.cluster import DBSCAN, KMeans
from sklearn.decomposition import PCA
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.neighbors import KNeighborsRegressor

root = Path(__file__).parent
sample = np.random.default_rng(42).normal(size=(30, 12))
script = """
import {predict} from './6.js'
import {field,kmeans} from './7.js'
import {density} from './8.js'
import {readings,contrast} from './9.js'
import {reduce} from './import.js'
import {unpack} from './12.js'
import {run,index} from './13.js'
import {readFileSync} from 'node:fs'
const X=field('Landing sites'), frames=kmeans(X,3,4),Z=readings(100,7)
const D=unpack(JSON.parse(readFileSync('embeddings.json')))
const out={X,start:frames[0].centers,cost:frames.at(-1).inertia,
db:density(X,2.5,2).groups,Z,contrast:contrast(Z,0),
hours:predict([3,4],1).estimate,
pca:reduce(JSON.parse(readFileSync(0,'utf8')),'PCA'),
ids:index(D).ids,vectors:D.X,query:run(D,'dog',5,1)}
console.log(JSON.stringify(out))
"""
r = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', script],
                                       input=json.dumps(sample.tolist()).encode(), cwd=root))
reg = KNeighborsRegressor(1).fit([[1,2],[2,1],[2,3],[3,2],[5,5],[6,4],[6,6],[7,5]],
                                 [2,3,5,4,8,6,9,10])
assert r['hours'] == reg.predict([[3,4]])[0]
fit = KMeans(3, init=np.array(r['start'], dtype=float), n_init=1).fit(r['X'])
np.testing.assert_allclose(fit.inertia_, r['cost'])
np.testing.assert_array_equal(DBSCAN(eps=2.5, min_samples=2).fit_predict(r['X']), r['db'])
z = np.array(r['Z'])
gaps = np.linalg.norm(z[1:]-z[0], axis=1)
np.testing.assert_allclose(1-gaps.min()/gaps.max(), r['contrast'])
fit = PCA(2).fit(sample)
np.testing.assert_allclose(1-fit.explained_variance_ratio_.sum(),r['pca']['loss'])
np.testing.assert_allclose(abs(fit.transform(sample)),abs(np.array(r['pca']['points'])),atol=1e-10)
v = np.array(r['vectors'])
scores = cosine_similarity(v[[r['query']['q']]], v)[0]
assert sorted(r['ids'], key=lambda i:-scores[i])[:5] == [x['i'] for x in r['query']['exact']]
print('Python cross-checks passed')
