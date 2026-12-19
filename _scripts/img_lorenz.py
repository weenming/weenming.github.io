"""Build the public IMG teaching replay using Python 3.12, torch 2.15 and NumPy 2.5.

Run from the website root with python _scripts/img_lorenz.py.
Independent implementation of OpenReview w4h1cDcMpT, Appendix C.1, D.1 and D.2.
No checkpoint or trajectory files are needed. Only the small web asset is written.
"""
import base64
import json
import math
from pathlib import Path

import numpy as np
import torch
from torch import nn

BATCH, UPDATES, PERIOD, POINTS = 256, 2000, 50, 2048
MEAN = torch.tensor([0., 0., 25.])
SCALE = torch.tensor([12., 12., 10.])


def drift(x, y, z):
    return 10.75 * (y - x), x * (35 - z) - y, x * y - (8 / 3) * z


def evolve(states, durations, rng):
    """RK4 drift, then independent additive Brownian increments. Finish partial steps."""
    x, y, z = states.T.copy()
    for i in range(math.ceil(float(np.max(durations)) * 100)):
        h = np.clip(durations - i / 100, 0, 0.01)
        a, b, c = drift(x, y, z)
        d, e, f = drift(x + a*h/2, y + b*h/2, z + c*h/2)
        g, j, k = drift(x + d*h/2, y + e*h/2, z + f*h/2)
        l, m, n = drift(x + g*h, y + j*h, z + k*h)
        noise = np.sqrt(0.2*h) * rng.standard_normal((3, len(x)), dtype=np.float32)
        x += (a + 2*d + 2*g + l) * (h/6) + noise[0]
        y += (b + 2*e + 2*j + m) * (h/6) + noise[1]
        z += (c + 2*f + 2*k + n) * (h/6) + noise[2]
    return np.stack((x, y, z), axis=1)


class Velocity(nn.Module):
    def __init__(self):
        super().__init__()
        self.register_buffer("freq", torch.linspace(0, math.log(100), 32).exp())
        self.project = nn.Linear(67, 64)
        self.blocks = nn.ModuleList([
            nn.Sequential(nn.LayerNorm(64), nn.Linear(64, 256), nn.SiLU(), nn.Linear(256, 64))
            for _ in range(3)
        ])
        self.out = nn.Linear(64, 3)
        nn.init.zeros_(self.out.weight)
        nn.init.zeros_(self.out.bias)

    def forward(self, x, t):
        angles = self.freq * t
        state = self.project(torch.cat([x, angles.sin(), angles.cos()], dim=1))
        for block in self.blocks:
            state = state + block(state)
        return self.out(state)


@torch.no_grad()
def sample(net, z):
    # Generative time, distinct from the physical durations used by evolve().
    dt = 1 / 20
    time = torch.ones(len(z), 1)
    for i in range(20):
        mid = z + (dt / 2) * net(z, time * (i * dt))
        z = z + dt * net(mid, time * ((i + 0.5) * dt))
    return (MEAN + SCALE * z).numpy()


def pack(array):
    # Store physical coordinates in hundredths. Reject overflow instead of clipping.
    q = np.rint(array * 100)
    assert np.isfinite(q).all() and np.abs(q).max() < 32768
    return base64.b64encode(q.astype("<i2").tobytes()).decode("ascii")


def main():
    torch.set_num_threads(1)
    torch.manual_seed(2027)
    rng = np.random.default_rng(27)
    net = Velocity()
    opt = torch.optim.Adam(net.parameters(), lr=1e-4, betas=(0.9, 0.99))
    probes = torch.randn(POINTS, 3, generator=torch.Generator().manual_seed(29))
    frames = []
    for step in range(UPDATES + 1):
        if step % PERIOD == 0:
            samples = sample(net, probes)
            frames.append({"step": step, "xyz": pack(samples)})
            print(step, samples.mean(axis=0), samples.std(axis=0), flush=True)
        if step == UPDATES:
            break
        peak = min((step + 1) / 500, 1.)
        phase = max(0, step + 1 - 500) / (UPDATES - 500)
        opt.param_groups[0]["lr"] = 1e-4 * peak * (0.55 + 0.45 * math.cos(math.pi * phase))
        # Fresh samples, random physical lags and detached targets. DNS is never used.
        states = sample(net, torch.randn(BATCH, 3))
        evolved = evolve(states, rng.random(BATCH, dtype=np.float32), rng)
        target = (torch.from_numpy(evolved) - MEAN) / SCALE
        z, t = torch.randn_like(target), torch.rand(BATCH, 1)
        loss = (net((1-t)*z + t*target, t) - (target-z)).square().mean()
        opt.zero_grad(set_to_none=True)
        loss.backward()
        nn.utils.clip_grad_norm_(net.parameters(), 1., error_if_nonfinite=True)
        opt.step()

    # An independent ensemble of long simulations, generated only after training.
    dns_rng = np.random.default_rng(2031)
    initial = dns_rng.uniform([-15, -15, 10], [15, 15, 40], (POINTS, 3)).astype(np.float32)
    reference = evolve(initial, np.full(POINTS, 50., dtype=np.float32), dns_rng)
    out = {"count": POINTS, "reference": pack(reference), "frames": frames}
    Path("assets/json/img-lorenz.json").write_text(json.dumps(out, indent=2) + "\n")


if __name__ == "__main__":
    main()
