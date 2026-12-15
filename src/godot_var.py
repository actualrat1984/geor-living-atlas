#!/usr/bin/env python3
"""Decoder for Godot 3 binary Variants (the format behind store_var / var2bytes).

Wonderdraft writes its map as one Godot Dictionary, stored after a 4-byte
length prefix inside the GCPF container. This module decodes that structure
into plain Python values. Large byte blobs (embedded textures) are returned
as Blob(offset, length) so a 400 MB map never gets copied around.

Encoding reference (Godot 3.x core/io/marshalls.cpp):
  header  u32   type = low 8 bits, flags = high bits (bit 16 = 64-bit INT/REAL)
  STRING  u32 byte length (no terminator), bytes, padded to 4
  DICT    u32 count, then key/value Variants
  ARRAY   u32 count, then Variants
  POOL_*  u32 count, then packed elements (strings are length-prefixed)
"""
import struct

NIL, BOOL, INT, REAL, STRING = 0, 1, 2, 3, 4
VECTOR2, RECT2, VECTOR3, TRANSFORM2D, PLANE, QUAT, AABB = 5, 6, 7, 8, 9, 10, 11
BASIS, TRANSFORM, COLOR, NODE_PATH, RID, OBJECT = 12, 13, 14, 15, 16, 17
DICTIONARY, ARRAY = 18, 19
POOL_BYTE, POOL_INT, POOL_REAL, POOL_STRING = 20, 21, 22, 23
POOL_VECTOR2, POOL_VECTOR3, POOL_COLOR = 24, 25, 26

FLAG_64 = 1  # after shifting the header right by 16

FLOAT_COUNTS = {VECTOR2: 2, RECT2: 4, VECTOR3: 3, TRANSFORM2D: 6, PLANE: 4,
                QUAT: 4, AABB: 6, BASIS: 9, TRANSFORM: 12, COLOR: 4}


class Blob:
    """A byte run inside the decoded buffer (kept as an offset, not copied)."""

    __slots__ = ("offset", "length")

    def __init__(self, offset, length):
        self.offset = offset
        self.length = length

    def __repr__(self):
        return f"Blob(offset={self.offset}, length={self.length})"


class Reader:
    def __init__(self, buf, pos=0):
        self.buf = buf
        self.pos = pos
        self.path = []  # key/index trail, used to locate decode failures

    def _unpack(self, fmt, size):
        value = struct.unpack_from(fmt, self.buf, self.pos)
        self.pos += size
        return value

    def u32(self):
        return self._unpack("<I", 4)[0]

    def i32(self):
        return self._unpack("<i", 4)[0]

    def i64(self):
        return self._unpack("<q", 8)[0]

    def f32(self):
        return self._unpack("<f", 4)[0]

    def f64(self):
        return self._unpack("<d", 8)[0]

    def floats(self, count):
        return list(self._unpack(f"<{count}f", 4 * count))

    def pad4(self, length):
        self.pos += (4 - length % 4) % 4

    def string(self):
        length = self.u32()
        raw = bytes(self.buf[self.pos:self.pos + length])
        self.pos += length
        self.pad4(length)
        return raw.decode("utf-8", errors="replace")

    def blob(self, length):
        start = self.pos
        self.pos += length
        self.pad4(length)
        return Blob(start, length)


def decode_variant(r):
    header = r.u32()
    vtype = header & 0xFF
    flags = header >> 16
    if vtype == NIL:
        return None
    if vtype == BOOL:
        return r.i32() != 0
    if vtype == INT:
        return r.i64() if flags & FLAG_64 else r.i32()
    if vtype == REAL:
        return r.f64() if flags & FLAG_64 else r.f32()
    if vtype == STRING:
        return r.string()
    if vtype in FLOAT_COUNTS:
        values = r.floats(FLOAT_COUNTS[vtype])
        return tuple(values) if len(values) > 1 else values[0]
    if vtype == NODE_PATH:
        count_raw = r.u32()
        nsubs = r.u32()
        node_flags = r.u32()
        names = [r.string() for _ in range(count_raw & 0x7FFFFFFF)]
        subs = [r.string() for _ in range(nsubs)]
        return {"node_path": names + subs}
    if vtype == DICTIONARY:
        count = r.u32() & 0x7FFFFFFF
        result = {}
        for _ in range(count):
            key = decode_variant(r)
            r.path.append(str(key)[:40])
            result[key] = decode_variant(r)
            r.path.pop()
        return result
    if vtype == ARRAY:
        count = r.u32() & 0x7FFFFFFF
        items = []
        for index in range(count):
            r.path.append(f"[{index}]")
            items.append(decode_variant(r))
            r.path.pop()
        return items
    if vtype == OBJECT:
        # Object-as-id carries an int64 instance id; a full object carries its
        # class name and then (property name, Variant) pairs.
        if flags & FLAG_64:
            return {"__object_id__": r.i64()}
        class_name = r.string()
        if not class_name: return None
        props = {}
        for _ in range(r.u32()):
            name = r.string()
            r.path.append("prop:" + name)
            props[name] = decode_variant(r)
            r.path.pop()
        return {"__object__": class_name, "props": props}

    if vtype == POOL_BYTE:
        return r.blob(r.u32())
    if vtype == POOL_INT:
        count = r.u32()
        return list(r._unpack(f"<{count}i", 4 * count))
    if vtype == POOL_REAL:
        count = r.u32()
        return list(r._unpack(f"<{count}f", 4 * count))
    if vtype == POOL_STRING:
        count = r.u32()
        return [r.string() for _ in range(count)]
    if vtype in (POOL_VECTOR2, POOL_VECTOR3, POOL_COLOR):
        per = {POOL_VECTOR2: 2, POOL_VECTOR3: 3, POOL_COLOR: 4}[vtype]
        count = r.u32()
        flat = r._unpack(f"<{count * per}f", 4 * count * per)
        return [tuple(flat[i:i + per]) for i in range(0, len(flat), per)]
    raise ValueError(f"unsupported Godot variant type {vtype} at byte {r.pos - 4}")


def decode_payload(payload):
    """Decode the file-level store_var payload: u32 length prefix + Variant."""
    length = struct.unpack_from("<I", payload, 0)[0]
    if length + 4 > len(payload):
        raise ValueError("store_var length prefix exceeds payload size")
    reader = Reader(payload, 4)
    try:
        return decode_variant(reader)
    except (ValueError, struct.error) as exc:
        trail = " > ".join(reader.path[-6:])
        raise ValueError(f"{exc}; at byte {reader.pos}; path: {trail}") from None


def summarize(node, depth=0, max_depth=3):
    """Short human-readable structure: types, counts and a few sample keys."""
    pad = "  " * depth
    if isinstance(node, dict):
        lines = [f"{pad}dict({len(node)})"]
        if depth < max_depth:
            for key in list(node)[:80]:
                child = node[key]
                lines.append(f"{pad}  {key!r}: {_brief(child)}")
                if isinstance(child, (dict, list)) and depth + 1 < max_depth and len(lines) < 400:
                    lines.append(summarize(child, depth + 2, max_depth))
        return "\n".join(lines)
    if isinstance(node, list):
        head = _brief(node[0]) if node else "empty"
        return f"{pad}list({len(node)}) first={head}"
    return f"{pad}{_brief(node)}"


def _brief(value):
    if isinstance(value, dict):
        return f"dict({len(value)})"
    if isinstance(value, list):
        return f"list({len(value)})"
    if isinstance(value, Blob):
        return f"bytes({value.length})"
    if isinstance(value, str):
        return repr(value[:60])
    return repr(value)
