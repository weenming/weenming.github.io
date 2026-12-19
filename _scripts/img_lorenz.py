"""Recompute the two IMG website curves from the public samples with NumPy.

From the site root run python _scripts/img_lorenz.py --lag 0.10, or pass the
downloaded img-lorenz.json as a positional argument. This checks the display
metrics, not the paper's full Wasserstein distance. No weights are needed.
"""
import argparse
import base64
import json
from pathlib import Path

import numpy as np


def advance(samples, steps, dt):
    def drift(points):
        x, y, z = points.T
        return np.column_stack((10.75 * (y - x), x * (35 - z) - y, x * y - (8 / 3) * z))

    u = samples.copy()
    for _ in range(steps):
        a = drift(u)
        b = drift(u + dt * a / 2)
        c = drift(u + dt * b / 2)
        d = drift(u + dt * c)
        u += dt * (a + 2 * b + 2 * c + d) / 6
    return u


def project(samples):
    # Antipodal directions give identical one-dimensional distances.
    k = np.arange(32)
    z = (k + 0.5) / 32
    r = np.sqrt(1 - z * z)
    angle = k * np.pi * (3 - np.sqrt(5))
    directions = np.stack((r * np.cos(angle), r * np.sin(angle), z))
    return np.sort(samples @ directions, axis=0)


def distance(a, b):
    return np.sqrt(np.mean((a - b) ** 2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path, nargs="?", default=Path("assets/json/img-lorenz.json"))
    parser.add_argument("--lag", type=float, choices=[0, .01, .05, .1, .25, .5, 1], default=.1)
    args = parser.parse_args()
    data = json.loads(args.file.read_text())
    if data["version"] != 2 or data["dt"] != .01:
        parser.error("Expected the deterministic Lorenz-63 website replay (version 2).")
    steps = round(args.lag / data["dt"])

    def unpack(encoded):
        raw = base64.b64decode(encoded, validate=True)
        return np.frombuffer(raw, dtype="<i2").reshape(data["count"], 3) / 100

    reference = project(unpack(data["reference"]))
    print("training_step,model_to_reference,model_to_pushforward")
    for frame in data["frames"]:
        points = unpack(frame["xyz"])
        model = project(points)
        pushed = project(advance(points, steps, data["dt"]))
        print(f"{frame['step']},{distance(model, reference):.9f},{distance(model, pushed):.9f}")


if __name__ == "__main__":
    main()
