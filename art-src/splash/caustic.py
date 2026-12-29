"""Water light (a tiling net of bright lines, like sun through bath water) -> caustic.png"""
import numpy as np
from PIL import Image
n = 256; rng = np.random.default_rng(5); k = 26; pts = rng.random((k, 2)) * n
yy, xx = np.mgrid[0:n, 0:n].astype(float); w = 9
xx, yy = xx + w * np.sin(2 * np.pi * yy / n * 2 + 1), yy + w * np.sin(2 * np.pi * xx / n * 2)
d = np.stack([np.sqrt(np.minimum(abs(xx - x) % n, n - abs(xx - x) % n) ** 2 + np.minimum(abs(yy - y) % n, n - abs(yy - y) % n) ** 2) for x, y in pts]); d.sort(0)
a = np.exp(-((d[1] - d[0]) / 4.2) ** 1.1) * 255 * .95 + np.exp(-((d[1] - d[0]) / 14) ** 1.2) * 60
im = np.full((n, n, 4), 255, np.uint8); im[..., 3] = np.clip(a, 0, 255); Image.fromarray(im).save(__file__.replace('.py', '.png'))
