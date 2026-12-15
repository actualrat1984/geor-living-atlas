#!/usr/bin/env python3
"""Decode Wonderdraft .wonderdraft_map files (Godot 3 compressed-file container).

Wonderdraft is built on Godot. Its map files begin with the 'GCPF' magic that
Godot's FileAccessCompressed writes, followed by:
  int32  compression mode   (0 FastLZ, 1 Deflate, 2 Zstd, 3 Gzip)
  int32  block size         (uncompressed bytes per block)
  uint32 total uncompressed size
then the table of 32-bit compressed sizes, followed by the blocks.

This module only reads. It returns the decompressed payload so the layout
of the map (paths, labels, assets, fills) can be inspected.
"""
import gzip
import struct
import sys
import zlib
from pathlib import Path

MAGIC = b"GCPF"
MODE_NAMES = {0: "fastlz", 1: "deflate", 2: "zstd", 3: "gzip"}
BACK_OFFSET = 1  # FastLZ distance = ofs + byte + BACK_OFFSET; confirmed in the self-test


def fastlz_decompress(data, max_out, back_offset=1):
    """FastLZ level-1 decoder. back_offset selects distance encoding (1 = ref-1)."""
    out = bytearray()
    ip = 0
    n = len(data)
    ctrl = data[ip] & 31
    ip += 1
    while True:
        if ctrl >= 32:
            length = (ctrl >> 5) - 1
            ofs = (ctrl & 31) << 8
            if length == 6:
                length += data[ip]
                ip += 1
            distance = ofs + data[ip] + back_offset
            ip += 1
            length += 3
            start = len(out) - distance
            if start < 0:
                raise ValueError("fastlz back-reference before start of output")
            if distance >= length:
                out += out[start:start + length]
            else:  # overlapping copy repeats the last `distance` bytes
                pattern = out[start:]
                out += (pattern * (length // distance + 1))[:length]
        else:
            count = ctrl + 1
            out.extend(data[ip:ip + count])
            ip += count
        if len(out) > max_out:
            raise ValueError("fastlz output overflow")
        if ip >= n:
            break
        ctrl = data[ip]
        ip += 1
    return bytes(out)


def _decode_block(mode, blob, expected, back_offset=BACK_OFFSET):
    if mode == 1:
        return zlib.decompress(blob)
    if mode == 3:
        return gzip.decompress(blob)
    if mode == 2:
        try:
            import zstandard  # optional
        except ImportError as exc:
            raise RuntimeError("zstd mode needs the 'zstandard' module") from exc
        return zstandard.ZstdDecompressor().decompress(blob, max_output_size=expected)
    if mode == 0:
        return fastlz_decompress(blob, expected, back_offset)
    raise ValueError(f"unknown Godot compression mode {mode}")


def read_gcpf(path, back_offset=BACK_OFFSET):
    """Return (header dict, decompressed payload bytes) for a GCPF container.

    Layout (verified on Beta 0.3): magic[4] | mode u32 | block_size u32 |
    uncompressed_total u32 | block table of ceil(total/block_size) u32 compressed
    sizes | the compressed blocks back to back.
    """
    raw = Path(path).read_bytes()
    if raw[:4] != MAGIC:
        raise ValueError(f"not a GCPF container (magic={raw[:4]!r})")
    mode, block_size, total = struct.unpack_from("<III", raw, 4)
    count = (total + block_size - 1) // block_size
    sizes = struct.unpack_from(f"<{count}I", raw, 16)
    pos = 16 + 4 * count
    header = {"mode": mode, "mode_name": MODE_NAMES.get(mode, "?"),
              "block_size": block_size, "uncompressed_total": total,
              "blocks": count, "file_bytes": len(raw), "table_end": pos}
    out = bytearray()
    for comp_size in sizes:
        blob = raw[pos:pos + comp_size]
        pos += comp_size
        expected = min(block_size, total - len(out))
        out.extend(_decode_block(mode, blob, expected, back_offset))
    header["consumed_bytes"] = pos
    header["complete"] = pos == len(raw) and len(out) == total
    return header, bytes(out)


def load_map(path, back_offset=BACK_OFFSET):
    """Decode a .wonderdraft_map into (header, Python dict of the map)."""
    from godot_var import decode_payload

    header, payload = read_gcpf(path, back_offset)
    header["payload_bytes"] = len(payload)
    return header, decode_payload(payload)


def classify(payload):
    head = payload[:24]
    if head.lstrip()[:1] in (b"{", b"["):
        return "json"
    return f"binary (head={head[:12].hex()})"


def main(argv):
    if not argv:
        print("usage: wonderdraft_reader.py <file.wonderdraft_map> [--summary]")
        return 2
    header, map_data = load_map(argv[0])
    print(f"container: {header}")
    if "--summary" in argv:
        from godot_var import summarize
        print(summarize(map_data, max_depth=3))
    else:
        print(f"top-level keys: {list(map_data.keys())}")
    return 0



if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
