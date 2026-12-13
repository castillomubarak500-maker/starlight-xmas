(() => {
  'use strict';
  const S = (window.Starlight = window.Starlight || {});

  // Compact 100% original pure-JS QR Code generator (ISO/IEC 18004, Byte mode, ECC Level L, Versions 1-18)
  // Supports up to ~718 UTF-8 bytes so customized #s=... share URLs always produce crisp scannable posters.
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  }

  function gfMul(a, b) {
    return a && b ? EXP[LOG[a] + LOG[b]] : 0;
  }

  function rsGenerator(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const root = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], root);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGenerator(ecLen);
    const out = new Uint8Array(data.length + ecLen);
    out.set(data);
    for (let i = 0; i < data.length; i++) {
      const factor = out[i];
      if (!factor) continue;
      for (let j = 0; j < gen.length; j++) {
        out[i + j] ^= gfMul(gen[j], factor);
      }
    }
    return out.slice(data.length);
  }

  // [totalCodewords, ecPerBlock, [[numBlocks, dataPerBlock], ...]] for ECC Level L (versions 1..18)
  const VER_L = [
    null,
    [26, 7, [[1, 19]]],
    [44, 10, [[1, 34]]],
    [70, 15, [[1, 55]]],
    [100, 20, [[1, 80]]],
    [134, 26, [[1, 108]]],
    [172, 18, [[2, 68]]],
    [196, 20, [[2, 78]]],
    [242, 24, [[2, 97]]],
    [292, 30, [[2, 116]]],
    [346, 18, [[2, 68], [2, 69]]],
    [404, 20, [[4, 81]]],
    [466, 24, [[2, 92], [2, 93]]],
    [532, 26, [[4, 107]]],
    [581, 30, [[3, 115], [1, 116]]],
    [655, 22, [[5, 87], [1, 88]]],
    [733, 24, [[5, 98], [1, 99]]],
    [815, 28, [[1, 107], [5, 108]]],
    [901, 30, [[5, 120], [1, 121]]]
  ];

  // Alignment pattern centers for versions 1..18
  const ALIGN = [
    null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
    [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
    [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66],
    [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82]
  ];

  function bchFormat(data5) {
    let rem = data5 << 10;
    for (let i = 14; i >= 10; i--) {
      if (rem & (1 << i)) rem ^= 0x537 << (i - 10);
    }
    return ((data5 << 10) | rem) ^ 0x5412;
  }

  function bchVersion(ver) {
    let rem = ver << 12;
    for (let i = 17; i >= 12; i--) {
      if (rem & (1 << i)) rem ^= 0x1f25 << (i - 12);
    }
    return (ver << 12) | rem;
  }

  function encodeQR(text) {
    const bytes = new TextEncoder().encode(String(text));
    let ver = 1;
    for (; ver < VER_L.length; ver++) {
      const cap = VER_L[ver][2].reduce((s, b) => s + b[0] * b[1], 0);
      const countBits = ver < 10 ? 8 : 16;
      const neededBytes = Math.ceil((4 + countBits + bytes.length * 8) / 8);
      if (neededBytes <= cap) break;
    }
    if (ver >= VER_L.length) {
      throw new Error('QR payload exceeds max version capacity');
    }

    const [, ecLen, groups] = VER_L[ver];
    const totalData = groups.reduce((s, b) => s + b[0] * b[1], 0);
    const bits = [];
    const pushBits = (val, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, ver < 10 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
    // Terminator + pad to byte boundary
    const maxBits = totalData * 8;
    for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    const data = new Uint8Array(totalData);
    for (let i = 0; i < bits.length / 8; i++) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
      data[i] = b;
    }
    const pads = [0xec, 0x11];
    for (let i = bits.length / 8, p = 0; i < totalData; i++, p ^= 1) data[i] = pads[p];

    // Split into RS blocks and interleave
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (const [count, size] of groups) {
      for (let i = 0; i < count; i++) {
        const slice = data.slice(offset, offset + size);
        offset += size;
        dataBlocks.push(slice);
        ecBlocks.push(rsEncode(slice, ecLen));
      }
    }
    const stream = [];
    const maxBlockLen = Math.max(...dataBlocks.map(b => b.length));
    for (let i = 0; i < maxBlockLen; i++) {
      for (const b of dataBlocks) if (i < b.length) stream.push(b[i]);
    }
    for (let i = 0; i < ecLen; i++) {
      for (const b of ecBlocks) stream.push(b[i]);
    }

    const size = ver * 4 + 17;
    const mod = Array.from({ length: size }, () => new Int8Array(size)); // 0=empty, 1=white, 2=black
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    const setF = (r, c, dark) => {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      mod[r][c] = dark ? 2 : 1;
      isFunc[r][c] = 1;
    };

    // Finder patterns + separators
    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const center = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setF(r, c, inBox && (border || center));
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setF(6, i, i % 2 === 0);
      setF(i, 6, i % 2 === 0);
    }

    // Alignment patterns (only skip the 3 finder corners, NOT timing patterns on row/col 6!)
    const centers = ALIGN[ver];
    for (const r of centers) {
      for (const c of centers) {
        if ((r < 9 && c < 9) || (r < 9 && c >= size - 8) || (r >= size - 8 && c < 9)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            setF(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
          }
        }
      }
    }

    // Reserve format + dark module
    for (let i = 0; i < 9; i++) {
      if (i !== 6) { setF(8, i, false); setF(i, 8, false); }
    }
    for (let i = 0; i < 8; i++) {
      setF(8, size - 1 - i, false);
      setF(size - 1 - i, 8, false);
    }
    setF(size - 8, 8, true);

    // Version info for v >= 7
    if (ver >= 7) {
      const vbits = bchVersion(ver);
      for (let i = 0; i < 18; i++) {
        const dark = ((vbits >>> i) & 1) === 1;
        const r = Math.floor(i / 3), c = size - 11 + (i % 3);
        setF(r, c, dark);
        setF(c, r, dark);
      }
    }

    // Place data bits zigzag
    let bitIdx = 0;
    const totalBits = stream.length * 8;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const upward = (((size - 1 - right) >> 1) & 1) === 0;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = right - dx;
          if (isFunc[r][c]) continue;
          let dark = false;
          if (bitIdx < totalBits) {
            dark = ((stream[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
          }
          bitIdx++;
          mod[r][c] = dark ? 2 : 1;
        }
      }
    }

    // Pick best mask (0..7) by standard penalty score
    const maskFns = [
      (r, c) => (r + c) % 2 === 0,
      (r) => r % 2 === 0,
      (_, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
      (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
      (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
      (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
    ];

    let bestMask = 0;
    let bestScore = Infinity;
    let bestGrid = null;

    for (let m = 0; m < 8; m++) {
      const grid = Array.from({ length: size }, (_, r) => {
        const row = new Uint8Array(size);
        for (let c = 0; c < size; c++) {
          let dark = mod[r][c] === 2;
          if (!isFunc[r][c] && maskFns[m](r, c)) dark = !dark;
          row[c] = dark ? 1 : 0;
        }
        return row;
      });
      // Write format bits (ECC L = 01)
      const fmt = bchFormat((0b01 << 3) | m);
      for (let i = 0; i <= 5; i++) grid[8][i] = (fmt >>> (14 - i)) & 1;
      grid[8][7] = (fmt >>> 8) & 1;
      grid[8][8] = (fmt >>> 7) & 1;
      grid[7][8] = (fmt >>> 6) & 1;
      for (let i = 0; i <= 5; i++) grid[5 - i][8] = (fmt >>> (5 - i)) & 1;
      for (let i = 0; i < 8; i++) grid[8][size - 1 - i] = (fmt >>> i) & 1;
      for (let i = 0; i < 7; i++) grid[size - 1 - i][8] = (fmt >>> (14 - i)) & 1;

      // ISO/IEC 18004 penalty: runs + 2x2 blocks + finder-like 1:1:3:1:1 patterns + dark balance
      let score = 0;
      let darkCount = 0;
      const isFinderLike = (arr, i) =>
        (arr[i] && !arr[i + 1] && arr[i + 2] && arr[i + 3] && arr[i + 4] && !arr[i + 5] && arr[i + 6] && !arr[i + 7] && !arr[i + 8] && !arr[i + 9] && !arr[i + 10]) ||
        (!arr[i] && !arr[i + 1] && !arr[i + 2] && !arr[i + 3] && arr[i + 4] && !arr[i + 5] && arr[i + 6] && arr[i + 7] && arr[i + 8] && !arr[i + 9] && arr[i + 10]);
      for (let r = 0; r < size; r++) {
        const row = grid[r];
        let run = 1;
        for (let c = 0; c < size; c++) {
          darkCount += row[c];
          if (c > 0 && row[c] === row[c - 1]) run++;
          else { if (run >= 5) score += 3 + (run - 5); run = 1; }
          if (r > 0 && c > 0 && row[c] === grid[r - 1][c] && row[c] === row[c - 1] && row[c] === grid[r - 1][c - 1]) {
            score += 3;
          }
          if (c <= size - 11 && isFinderLike(row, c)) score += 40;
        }
        if (run >= 5) score += 3 + (run - 5);
      }
      const colBuf = new Uint8Array(size);
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 0; r < size; r++) {
          colBuf[r] = grid[r][c];
          if (r > 0) {
            if (colBuf[r] === colBuf[r - 1]) run++;
            else { if (run >= 5) score += 3 + (run - 5); run = 1; }
          }
        }
        if (run >= 5) score += 3 + (run - 5);
        for (let r = 0; r <= size - 11; r++) {
          if (isFinderLike(colBuf, r)) score += 40;
        }
      }
      const ratio = Math.abs(darkCount * 100 / (size * size) - 50);
      score += Math.floor(ratio / 5) * 10;

      if (score < bestScore) {
        bestScore = score;
        bestMask = m;
        bestGrid = grid;
      }
    }

    return { size, version: ver, mask: bestMask, grid: bestGrid };
  }

  S.drawQR = function drawQR(ctx, text, x, y, pixelSize, fg = '#15192a', bg = '#ffffff') {
    const qr = encodeQR(text);
    const quiet = 2;
    const total = qr.size + quiet * 2;
    const cell = pixelSize / total;
    ctx.save();
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, pixelSize, pixelSize);
    ctx.fillStyle = fg;
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.grid[r][c]) {
          // Slight +0.35px overlap avoids hairline subpixel seams on scaled canvases
          ctx.fillRect(x + (c + quiet) * cell, y + (r + quiet) * cell, cell + 0.35, cell + 0.35);
        }
      }
    }
    ctx.restore();
    return qr;
  };

  S.encodeQR = encodeQR;
})();
