# Technology register

|Active tool|Input and operation|Result and trade-off|
|---|---|---|
|Python 3.12|reference.py records fixed assignments, indexing and print|Actual line snapshots for verification. No browser interpreter.|
|JavaScript modules|lesson generates phases from integers. check parses a closed grammar|Immediate feedback offline. Equivalent Python accesses ordered lists. Valid alternative Python may be outside the grammar.|
|SVG and CSS|plot maps numbers through affine scales and overlays native buttons|Inspectable geometry and accessible selection for tiny samples. DOM cost rises with rows.|
|Web Storage and service worker|setItem serialises state. Cache.addAll snapshots shell|Fast local resume. Synchronous writes, quota and eviction limits.|
|Node and Python Playwright|assert compares fixtures. Browser engines interact with the static page|Local regression evidence. Emulation cannot qualify hardware.|

## Candidates only

Evaluate typed modules and React as tool state grows. Vite would add a build step. Node assertions and a standalone Python runner currently avoid Vitest and Pytest dependencies. IndexedDB and workers suit larger asynchronous jobs. Three.js and WebGL suit batched depth rendering after M2. Avoid the GPU cost for five points.

Consider Pandas for table selection, SciPy for reference distances and scikit-learn for neighbours, clustering and PCA. Consider Matplotlib or Plotly only for a concrete Python chart comparison. UMAP, Sentence Transformers, PyTorch and FAISS remain gated by the roadmap. Before adopting any tool, document purpose, function, input, output, mathematics, ordinary Python equivalent, limitations, cost and engineering use. No models are bundled.

## M2 library comparison

The Python standard library math.dist takes two equally long real coordinate sequences and returns their Euclidean separation as a float. Engineers use it for compact, tested straight-line comparisons. The arithmetic version exposes the signed differences, squares, sum and square root. Neither validates real-world units or path feasibility. Python abs maps each signed displacement to its length for the grid sum. CPython executes trusted examples during reference generation. Browser calculations use Math.sqrt and Math.abs over bounded integers. No package download is required.

## M3 geometry and execution

Python lists and tuples hold ordered values. range supplies indexes, list.append grows the result, and a running sum of squares gives the magnitude. JavaScript computes the matching sums and differences and uses Math.hypot for length. Ordinary Python makes each loop iteration visible. CPython sys.settrace provides trusted frame events for development verification only.

SVG draws a grid and three displacements projected with sine, cosine and perspective division in camera.js. Native buttons share those projected positions. This permits small accessible interactive examples on mobile without a WebGL dependency. Per-frame SVG updates are unsuitable for thousands of points. Reconsider Three.js and batched rendering when the dataset justifies it.

## M4 · NumPy

NumPy 2.3.5 runs in the reference generator and comparison tests. np.array turns each list into a one-dimensional array. For the matching shapes here, a * b produces the two component products, np.dot(a, b) sums them into one scalar, and np.linalg.norm(a) returns the Euclidean length. Plain Python reads indexes and multiplies, adds and takes the root explicitly. NumPy lets engineers express the same operations on larger arrays efficiently. Shape compatibility, dtype and correct feature order still matter. Arrays can broadcast in other settings. This case requires exact paired shapes.

The browser uses JavaScript arithmetic and Math.acos. NumPy checks all experimental pairs independently using a matrix of unit-vector dot products and arctan2 of absolute determinant and dot product for angles. Undefined directions are excluded from angle comparisons and checked as missing. No runtime library download reaches the learner.

## M5 · scikit-learn

Reference generation uses scikit-learn 1.8.0 and NumPy 2.3.5. MinMaxScaler().fit_transform reads a table and maps nonconstant training columns to [0, 1]. StandardScaler().fit_transform subtracts each column mean and divides by its population standard deviation. The returned array preserves row and column order. Both tools package the arithmetic traced in ordinary Python and retain fitted statistics for later transform calls. For this exploratory example all displayed rows are used. In predictive evaluation fit only on training data to prevent leakage.

Neither tool chooses a meaningful feature set. Both respond to extreme observations and can remove useful absolute scale. Neither is required at runtime. JavaScript computes the live chart values and the test runner compares them against genuine library outputs.

M11 records CPU outputs with labs/project.py using NumPy 2.3.5, scikit-learn 1.8.0 and umap-learn 0.6.1. PCA.fit_transform rotates centred rows into high-variance directions. TSNE.fit_transform optimises local probability agreement and UMAP.fit_transform models a weighted neighbour graph. Each maps 72 by 5 inputs to 72 by 2. Manual distance sorting checks local preservation. Seeds constrain randomness within a compatible environment. Cross-version coordinates may differ. The app ships the outputs only.

## Optional developer recording for M12

The browser reads about 101 KB of recorded outputs. It never needs model files. Before choosing to reproduce these results, review [MinishLab potion-base-2M](https://huggingface.co/minishlab/potion-base-2M/tree/389b9f64be5aa4ae7a6bc6fe95ef20ce485ae5da), MIT. Use a CPU computer with Python 3.12 and space for the 7.56 MB model.safetensors and approximately 0.7 MB tokenizer.json plus a scientific Python environment. No GPU required. Run python labs/embed.py MODEL_DIRECTORY using NumPy, tokenizers 0.21.4, safetensors and scikit-learn. Check hashes in embeddings.json. The script looks up WordPiece IDs without special tokens, averages pretrained static vectors and normalises each result. This compact distilled representation discards order. PCA coefficients and the little-endian float32 rows allow independent checks. No live transformer or tensor framework runs in the app.

## Optional Python execution

Vendored runtime/micropython.mjs and runtime/micropython.wasm are the base files from @micropython/micropython-webassembly-pyscript 1.29.0-6 on npm. See runtime/LICENSE for MIT terms. To reproduce, run npm pack for that exact version and compare the two extracted files byte for byte. No package manager is needed at runtime.

Run locally creates a fresh sandboxed iframe with an opaque origin, a one-use message channel and a dedicated worker. Chromium requires a classic worker in this context, so runner.js adapts the pinned module wrapper in memory. Its restrictive content policy permits local blob loading. No package installation, external network access or grading is required. The worker runs mp.runPython on the editor string with a 512 KiB interpreter heap, a bounded output buffer and a three-second watchdog. These limits do not guarantee an absolute browser memory ceiling. Use code you wrote yourself. The smaller standard library cannot run arbitrary CPython examples, particularly scientific imports. Trace playback and grading remain separate.
