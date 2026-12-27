"""Generate fixed, exploratory maps from a synthetic orbital sequence."""
import json
from pathlib import Path
import numpy as np
import sklearn
import umap
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE

t = np.arange(72) * np.pi / 18
x = np.column_stack([np.sin(t), np.cos(t), t / 6, np.sin(2*t), np.cos(2*t)])
pca = PCA(n_components=2, svd_solver="full")
data = dict(X=x.tolist(), PCA=pca.fit_transform(x).tolist(),
            variance=float(pca.explained_variance_ratio_.sum()),
            versions=[sklearn.__version__, umap.__version__, np.__version__])
for seed in [4, 17]:
    for k in [5, 20]:
        key = f"{seed}-{k}"
        data[key] = [
            TSNE(perplexity=k, random_state=seed, init="random", learning_rate="auto",
                 max_iter=1000).fit_transform(x).tolist(),
            umap.UMAP(n_neighbors=k, random_state=seed, min_dist=0.1,
                      n_jobs=1).fit_transform(x).tolist()]
Path(__file__).with_name("projections.json").write_text(json.dumps(data,separators=(',',':')))
