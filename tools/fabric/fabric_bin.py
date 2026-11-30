"""Bin the Vivado site export into the fabric grid the landing page draws."""
import csv, json, collections, sys
BX, BY = 4, 4
rows = list(csv.DictReader(open("fabricdata/sites.csv"))) + [r for r in csv.DictReader(open("fabricdata/bram.csv")) if r["type"] in ("RAMB36E1", "RAMBFIFO36E1")]
X0, Y0 = 10, 0
W = (176 - X0) // BX + 1; H = (155 - Y0) // BY + 1
def cat(r):
    c = r["cell"]
    if "gpgpu_axi_0/inst/gpu/smx/cores[" in c: return "lane"
    if "gpgpu_axi_0/inst" in c: return "gpu"
    return "sys"
bins = collections.defaultdict(lambda: collections.Counter())
for r in rows:
    b = ((int(r["gx"]) - X0) // BX, (int(r["gy"]) - Y0) // BY)
    t = r["type"]; kind = "bram" if t.startswith("RAMB") else "dsp" if t.startswith("DSP") else "slice"
    bins[b][kind] += 1
    if r["used"] == "1": bins[b][kind + "_used"] += 1; bins[b]["u_" + cat(r)] += 1
out = []
for iy in range(H):
    line = ""
    for ix in range(W):
        b = bins.get((ix, iy))
        if not b: out.append(".."); line += " "; continue
        tot = b["slice"] + b["dsp"] + b["bram"]; used = b["slice_used"] + b["dsp_used"] + b["bram_used"]
        lane, gpu, sysc = b["u_lane"], b["u_gpu"], b["u_sys"]
        if b["bram"]: c = "B" if b["bram_used"] and gpu else "b"
        elif b["dsp"]: c = "D" if b["dsp_used"] else "d"
        elif used == 0: c = "0"
        elif lane >= max(gpu, sysc): c = "L"
        elif gpu >= sysc: c = "G"
        else: c = "S"
        h = min(9, round(9 * used / max(1, tot)))
        out.append(c + str(h)); line += c
    if "--map" in sys.argv: print(line)
ps = [(int(r["gx"]), int(r["gy"])) for r in rows]
json.dump({"w": W, "h": H, "cells": "".join(out)}, open("fabricdata/fabric.json", "w"))
print("grid", W, "x", H, "->", len(json.dumps({"cells": "".join(out)})), "bytes")
