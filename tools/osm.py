"""Small OpenStreetMap .pbf reader (stdlib + numpy). load(path) -> ids, lon, lat, ways, rels"""
import struct, zlib
import numpy as np

def vi(b, p):
    r = s = 0
    while True:
        c = b[p]; p += 1; r |= (c & 127) << s; s += 7
        if c < 128: return r, p

def fields(b):
    p = 0; n = len(b)
    while p < n:
        k, p = vi(b, p); w = k & 7
        if w == 0: v, p = vi(b, p)
        elif w == 2: l, p = vi(b, p); v = b[p:p+l]; p += l
        elif w == 1: v = b[p:p+8]; p += 8
        else: v = b[p:p+4]; p += 4
        yield k >> 3, v

def packed(b):
    a = np.frombuffer(b, np.uint8)
    if not len(a): return np.zeros(0, np.int64)
    ends = np.flatnonzero(a < 128); starts = np.r_[0, ends[:-1] + 1]
    idx = np.arange(len(a)) - np.repeat(starts, ends - starts + 1)
    return np.add.reduceat((a & 127).astype(np.uint64) << (7 * idx).astype(np.uint64), starts).astype(np.int64)

zz = lambda v: (v >> 1) ^ -(v & 1)
delta = lambda b: np.cumsum(zz(packed(b)))

def load(path):
    I, X, Y, pts, ways, rels = [], [], [], [], {}, []
    with open(path, 'rb') as fh:
        while h := fh.read(4):
            hd = dict(fields(fh.read(struct.unpack('>I', h)[0]))); bl = dict(fields(fh.read(hd[3])))
            if hd[1] != b'OSMData': continue
            st, gr, g, la, lo = [], [], 100, 0, 0
            for k, v in fields(zlib.decompress(bl[3])):
                if k == 1: st = [x.decode() for _, x in fields(v)]
                elif k == 2: gr.append(v)
                elif k == 17: g = v
                elif k == 19: la = v
                elif k == 20: lo = v
            tags = lambda D: {st[a]: st[b] for a, b in zip(packed(D.get(2, b'')), packed(D.get(3, b'')))}
            for G in gr:
                for k, v in fields(G):
                    D = dict(fields(v)) if k in (2, 3, 4) else {}
                    if k == 2:
                        i = delta(D[1]); y = (la + g * delta(D[8])) / 1e9; x = (lo + g * delta(D[9])) / 1e9
                        I.append(i); X.append(x); Y.append(y); kv = packed(D.get(10, b'')).tolist(); j = 0
                        if kv:
                            for n in range(len(i)):
                                t = {}
                                while kv[j]: t[st[kv[j]]] = st[kv[j+1]]; j += 2
                                j += 1
                                if t: pts.append((x[n], y[n], t, int(i[n])))
                    elif k == 3: ways[D[1]] = (tags(D), delta(D.get(8, b'')))
                    elif k == 4: rels.append((tags(D), [st[r] for r in packed(D.get(8, b''))], delta(D.get(9, b'')).tolist(), packed(D.get(10, b'')).tolist()))
    I, X, Y = map(np.concatenate, (I, X, Y)); o = np.argsort(I)
    return I[o], X[o], Y[o], pts, ways, rels
