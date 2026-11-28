/* ==========================================================================
   BESTSELL SOCIAL POSTER & QR STUDIO KIT (Zero External APIs / Pure Canvas)
   - Pure-JS ISO/IEC 18004 QR Code Generator (Byte Mode, ECC Level M, V1-V10)
   - 3 Aspect Ratios: 1:1 (FB/Zalo), 9:16 (Story/Reels), 16:9 (Cover/Banner)
   - 3 Luxury Themes: Navy Gold, Editorial Ivory, Midnight Emerald
   - 1-Click PNG Download + Direct Save to BestSell Media Hub (/api/media)
   ========================================================================== */
(function (global) {
    'use strict';

    // =========================================================================
    // 1. PURE-JS QR CODE ENCODER (ISO/IEC 18004, ECC Level M, Version 1..10)
    // =========================================================================
    const GF_EXP = new Uint8Array(512);
    const GF_LOG = new Uint8Array(256);
    (function initGF() {
        let x = 1;
        for (let i = 0; i < 255; i++) {
            GF_EXP[i] = x;
            GF_LOG[x] = i;
            x <<= 1;
            if (x & 0x100) x ^= 0x11D;
        }
        for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
    })();

    function gfMul(a, b) {
        if (a === 0 || b === 0) return 0;
        return GF_EXP[GF_LOG[a] + GF_LOG[b]];
    }

    function rsGeneratorPoly(degree) {
        let poly = [1];
        for (let i = 0; i < degree; i++) {
            const next = new Array(poly.length + 1).fill(0);
            const root = GF_EXP[i];
            for (let j = 0; j < poly.length; j++) {
                next[j] ^= poly[j];
                next[j + 1] ^= gfMul(poly[j], root);
            }
            poly = next;
        }
        return poly;
    }

    function rsComputeRemainder(data, ecLen) {
        const gen = rsGeneratorPoly(ecLen);
        const res = new Uint8Array(ecLen);
        for (let i = 0; i < data.length; i++) {
            const factor = data[i] ^ res[0];
            for (let j = 0; j < ecLen - 1; j++) res[j] = res[j + 1];
            res[ecLen - 1] = 0;
            if (factor !== 0) {
                for (let j = 0; j < ecLen; j++) {
                    res[j] ^= gfMul(gen[j + 1], factor);
                }
            }
        }
        return res;
    }

    // ECC Level M specification for Versions 1..10:
    // [version, totalDataBytes, ecPerBlock, [[blockCount, dataBytesPerBlock], ...], alignmentCenters]
    const QR_SPEC_M = [
        null,
        { v: 1, dataBytes: 16, ecPerBlock: 10, groups: [[1, 16]], align: [] },
        { v: 2, dataBytes: 28, ecPerBlock: 16, groups: [[1, 28]], align: [6, 18] },
        { v: 3, dataBytes: 44, ecPerBlock: 26, groups: [[1, 44]], align: [6, 22] },
        { v: 4, dataBytes: 64, ecPerBlock: 18, groups: [[2, 32]], align: [6, 26] },
        { v: 5, dataBytes: 86, ecPerBlock: 24, groups: [[2, 43]], align: [6, 30] },
        { v: 6, dataBytes: 108, ecPerBlock: 16, groups: [[4, 27]], align: [6, 34] },
        { v: 7, dataBytes: 124, ecPerBlock: 18, groups: [[4, 31]], align: [6, 22, 38] },
        { v: 8, dataBytes: 154, ecPerBlock: 22, groups: [[2, 38], [2, 39]], align: [6, 24, 42] },
        { v: 9, dataBytes: 182, ecPerBlock: 22, groups: [[3, 36], [2, 37]], align: [6, 26, 46] },
        { v: 10, dataBytes: 216, ecPerBlock: 26, groups: [[4, 43], [1, 44]], align: [6, 28, 50] }
    ];

    // Precomputed 18-bit version info for V7..V10 (Golay BCH)
    const VERSION_BITS = {
        7: 0x07C94,
        8: 0x085BC,
        9: 0x09A99,
        10: 0x0A4D3
    };

    function encodeUtf8Bytes(str) {
        if (typeof TextEncoder !== 'undefined') {
            return Array.from(new TextEncoder().encode(String(str || '')));
        }
        const out = [];
        const s = unescape(encodeURIComponent(String(str || '')));
        for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
        return out;
    }

    function buildFormatBits(ecBits2, mask3) {
        const data5 = (ecBits2 << 3) | mask3;
        let rem = data5 << 10;
        const poly = 0x537;
        for (let i = 14; i >= 10; i--) {
            if (rem & (1 << i)) rem ^= poly << (i - 10);
        }
        return ((data5 << 10) | rem) ^ 0x5412;
    }

    function generateQrMatrix(text) {
        let bytes = encodeUtf8Bytes(text || 'https://bestsell.vn');
        if (bytes.length > 213) bytes = bytes.slice(0, 213);

        // Pick smallest version (1..10) that holds 4-bit mode + count(8 or 16) + bytes
        let spec = null;
        for (let v = 1; v <= 10; v++) {
            const s = QR_SPEC_M[v];
            const headerBits = 4 + (v >= 10 ? 16 : 8);
            const neededBits = headerBits + bytes.length * 8;
            if (neededBits <= s.dataBytes * 8) {
                spec = s;
                break;
            }
        }
        if (!spec) spec = QR_SPEC_M[10];

        // 1. Build bit stream (Byte mode 0100)
        const bits = [];
        const pushBits = (val, len) => {
            for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
        };
        pushBits(0b0100, 4);
        pushBits(bytes.length, spec.v >= 10 ? 16 : 8);
        for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

        const capBits = spec.dataBytes * 8;
        const termLen = Math.min(4, capBits - bits.length);
        for (let i = 0; i < termLen; i++) bits.push(0);
        while (bits.length % 8 !== 0) bits.push(0);

        const dataCodewords = [];
        for (let i = 0; i < bits.length; i += 8) {
            let b = 0;
            for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
            dataCodewords.push(b);
        }
        const padBytes = [0xEC, 0x11];
        let padIdx = 0;
        while (dataCodewords.length < spec.dataBytes) {
            dataCodewords.push(padBytes[padIdx % 2]);
            padIdx++;
        }

        // 2. Split into blocks & compute Reed-Solomon ECC
        const dataBlocks = [];
        const ecBlocks = [];
        let offset = 0;
        for (const [count, blockDataLen] of spec.groups) {
            for (let b = 0; b < count; b++) {
                const slice = dataCodewords.slice(offset, offset + blockDataLen);
                offset += blockDataLen;
                dataBlocks.push(slice);
                ecBlocks.push(Array.from(rsComputeRemainder(slice, spec.ecPerBlock)));
            }
        }

        // 3. Interleave data + ECC codewords
        const finalBytes = [];
        const maxDataLen = Math.max(...dataBlocks.map(b => b.length));
        for (let i = 0; i < maxDataLen; i++) {
            for (let b = 0; b < dataBlocks.length; b++) {
                if (i < dataBlocks[b].length) finalBytes.push(dataBlocks[b][i]);
            }
        }
        for (let i = 0; i < spec.ecPerBlock; i++) {
            for (let b = 0; b < ecBlocks.length; b++) {
                finalBytes.push(ecBlocks[b][i]);
            }
        }

        const size = spec.v * 4 + 17;
        const base = Array.from({ length: size }, () => new Int8Array(size)); // 0=empty, 1=light, 2=dark
        const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

        const setFunc = (r, c, dark) => {
            if (r < 0 || c < 0 || r >= size || c >= size) return;
            base[r][c] = dark ? 2 : 1;
            isFunc[r][c] = 1;
        };

        // Finder patterns + separators
        const drawFinder = (top, left) => {
            for (let dr = -1; dr <= 7; dr++) {
                for (let dc = -1; dc <= 7; dc++) {
                    const r = top + dr;
                    const c = left + dc;
                    if (r < 0 || c < 0 || r >= size || c >= size) continue;
                    const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
                    const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
                    const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
                    setFunc(r, c, inOuter && (onBorder || inCore));
                }
            }
        };
        drawFinder(0, 0);
        drawFinder(0, size - 7);
        drawFinder(size - 7, 0);

        // Timing patterns
        for (let i = 8; i < size - 8; i++) {
            setFunc(6, i, i % 2 === 0);
            setFunc(i, 6, i % 2 === 0);
        }

        // Alignment patterns
        const align = spec.align;
        for (let i = 0; i < align.length; i++) {
            for (let j = 0; j < align.length; j++) {
                const cr = align[i];
                const cc = align[j];
                // Larger versions have alignment patterns centered on a timing line.
                // Only the three finder corners suppress alignment patterns.
                const last = align.length - 1;
                if ((i === 0 && (j === 0 || j === last)) || (i === last && j === 0)) continue;
                for (let dr = -2; dr <= 2; dr++) {
                    for (let dc = -2; dc <= 2; dc++) {
                        const dist = Math.max(Math.abs(dr), Math.abs(dc));
                        setFunc(cr + dr, cc + dc, dist === 2 || dist === 0);
                    }
                }
            }
        }

        // Dark module
        setFunc(4 * spec.v + 9, 8, true);

        // Reserve format info areas
        for (let i = 0; i < 9; i++) {
            if (i !== 6) {
                if (!isFunc[8][i]) setFunc(8, i, false);
                if (!isFunc[i][8]) setFunc(i, 8, false);
            }
        }
        for (let i = 0; i < 8; i++) {
            if (!isFunc[8][size - 1 - i]) setFunc(8, size - 1 - i, false);
            if (!isFunc[size - 1 - i][8]) setFunc(size - 1 - i, 8, false);
        }

        // Version info (V7..V10)
        if (spec.v >= 7 && VERSION_BITS[spec.v]) {
            const vb = VERSION_BITS[spec.v];
            for (let i = 0; i < 18; i++) {
                const bit = ((vb >>> i) & 1) === 1;
                const a = Math.floor(i / 3);
                const b = size - 11 + (i % 3);
                setFunc(a, b, bit);
                setFunc(b, a, bit);
            }
        }

        // Place data bits in zig-zag columns
        let bitIdx = 0;
        const totalBits = finalBytes.length * 8;
        for (let col = size - 1; col >= 1; col -= 2) {
            if (col === 6) col--;
            const upward = ((size - 1 - col) >> 1) % 2 === 0;
            for (let step = 0; step < size; step++) {
                const row = upward ? (size - 1 - step) : step;
                for (let dc = 0; dc < 2; dc++) {
                    const c = col - dc;
                    if (isFunc[row][c]) continue;
                    let dark = false;
                    if (bitIdx < totalBits) {
                        const byteVal = finalBytes[bitIdx >> 3];
                        dark = ((byteVal >>> (7 - (bitIdx & 7))) & 1) === 1;
                        bitIdx++;
                    }
                    base[row][c] = dark ? 2 : 1;
                }
            }
        }

        // Evaluate all 8 masks & pick lowest penalty
        const maskFns = [
            (r, c) => (r + c) % 2 === 0,
            (r) => r % 2 === 0,
            (r, c) => c % 3 === 0,
            (r, c) => (r + c) % 3 === 0,
            (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
            (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
            (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
            (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
        ];

        const applyMaskAndFormat = (maskId) => {
            const fn = maskFns[maskId];
            const mat = Array.from({ length: size }, (_, r) => {
                const row = new Uint8Array(size);
                for (let c = 0; c < size; c++) {
                    let dark = base[r][c] === 2;
                    if (!isFunc[r][c] && fn(r, c)) dark = !dark;
                    row[c] = dark ? 1 : 0;
                }
                return row;
            });

            // ECC Level M indicator bits = 00 (binary)
            const fmt = buildFormatBits(0b00, maskId);
            for (let i = 0; i <= 5; i++) mat[8][i] = (fmt >>> (14 - i)) & 1;
            mat[8][7] = (fmt >>> 8) & 1;
            mat[8][8] = (fmt >>> 7) & 1;
            mat[7][8] = (fmt >>> 6) & 1;
            for (let i = 9; i < 15; i++) mat[14 - i][8] = (fmt >>> (14 - i)) & 1;

            for (let i = 0; i < 8; i++) mat[8][size - 1 - i] = (fmt >>> i) & 1;
            for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = (fmt >>> (14 - i)) & 1;
            mat[4 * spec.v + 9][8] = 1;
            return mat;
        };

        const scoreMatrix = (mat) => {
            let penalty = 0;
            // Rule 1: Runs of >=5 same color
            for (let r = 0; r < size; r++) {
                let run = 1;
                for (let c = 1; c < size; c++) {
                    if (mat[r][c] === mat[r][c - 1]) {
                        run++;
                        if (run === 5) penalty += 3;
                        else if (run > 5) penalty += 1;
                    } else run = 1;
                }
            }
            for (let c = 0; c < size; c++) {
                let run = 1;
                for (let r = 1; r < size; r++) {
                    if (mat[r][c] === mat[r - 1][c]) {
                        run++;
                        if (run === 5) penalty += 3;
                        else if (run > 5) penalty += 1;
                    } else run = 1;
                }
            }
            // Rule 2: 2x2 blocks
            for (let r = 0; r < size - 1; r++) {
                for (let c = 0; c < size - 1; c++) {
                    const v = mat[r][c];
                    if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) penalty += 3;
                }
            }
            // Rule 4: Dark balance
            let darkCount = 0;
            for (let r = 0; r < size; r++) {
                for (let c = 0; c < size; c++) if (mat[r][c]) darkCount++;
            }
            const pct = (darkCount * 100) / (size * size);
            penalty += Math.floor(Math.abs(pct - 50) / 5) * 10;
            return penalty;
        };

        let bestMat = null;
        let bestScore = Infinity;
        for (let m = 0; m < 8; m++) {
            const cand = applyMaskAndFormat(m);
            const sc = scoreMatrix(cand);
            if (sc < bestScore) {
                bestScore = sc;
                bestMat = cand;
            }
        }
        return { version: spec.v, size, matrix: bestMat };
    }

    // Export QR generator for automated verification & reuse
    global.BestSellQrEncoder = { generateQrMatrix };

    if (typeof document === 'undefined') return; // Allow Node.js unit test import

    // =========================================================================
    // 2. SOCIAL POSTER RENDERING ENGINE (HTML5 CANVAS)
    // =========================================================================
    const FORMATS = {
        '1:1': { key: '1:1', label: 'Vuông 1:1 (FB / Zalo)', w: 1080, h: 1080 },
        '9:16': { key: '9:16', label: 'Dọc 9:16 (Story / TikTok)', w: 1080, h: 1920 },
        '16:9': { key: '16:9', label: 'Ngang 16:9 (Cover / Banner)', w: 1600, h: 900 }
    };

    const POSTER_THEMES = {
        'navy-gold': {
            key: 'navy-gold',
            label: 'Navy Hoàng Gia & Vàng Gold',
            bg: '#0b1b33',
            panel: 'rgba(10, 24, 46, 0.90)',
            panelSolid: '#0a182e',
            accent: '#d8aa4d',
            accentText: '#141923',
            text: '#ffffff',
            subtext: '#dbe7f5',
            scrimTop: 'rgba(9, 22, 42, 0.62)',
            scrimBottom: 'rgba(9, 22, 42, 0.96)',
            isLight: false
        },
        'editorial-ivory': {
            key: 'editorial-ivory',
            label: 'Tạp Chí Sáng Thanh Lịch',
            bg: '#f7f4ec',
            panel: 'rgba(249, 246, 238, 0.96)',
            panelSolid: '#f9f6ee',
            accent: '#b4832e',
            accentText: '#ffffff',
            text: '#141c2b',
            subtext: '#3b4a62',
            scrimTop: 'rgba(20, 28, 43, 0.25)',
            scrimBottom: 'rgba(247, 244, 236, 0.98)',
            isLight: true
        },
        'midnight-emerald': {
            key: 'midnight-emerald',
            label: 'Xanh Ngọc Sinh Thái & Đồng',
            bg: '#082925',
            panel: 'rgba(8, 38, 34, 0.92)',
            panelSolid: '#082622',
            accent: '#cfa152',
            accentText: '#0b221e',
            text: '#ffffff',
            subtext: '#d3ece7',
            scrimTop: 'rgba(7, 36, 32, 0.56)',
            scrimBottom: 'rgba(7, 36, 32, 0.96)',
            isLight: false
        }
    };

    const FONT_SANS = '"Segoe UI", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';

    function resolveImageUrl(url) {
        if (!url) return '/saas-ui/assets/images/re_en_emerald_marina_hero.jpg';
        if (/^(https?:|data:|blob:|\/)/i.test(url)) return url;
        return '/saas-ui/' + url.replace(/^\.?\//, '');
    }

    function loadImage(src) {
        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = resolveImageUrl(src);
        });
    }

    function drawRoundedRect(ctx, x, y, w, h, r) {
        const rad = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + w, y, x + w, y + h, rad);
        ctx.arcTo(x + w, y + h, x, y + h, rad);
        ctx.arcTo(x, y + h, x, y, rad);
        ctx.arcTo(x, y, x + w, y, rad);
        ctx.closePath();
    }

    function drawCoverImage(ctx, img, dx, dy, dw, dh) {
        if (!img || !img.naturalWidth || !img.naturalHeight) {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(dx, dy, dw, dh);
            return;
        }
        const ir = img.naturalWidth / img.naturalHeight;
        const dr = dw / dh;
        let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
        if (ir > dr) {
            sw = img.naturalHeight * dr;
            sx = (img.naturalWidth - sw) / 2;
        } else {
            sh = img.naturalWidth / dr;
            sy = (img.naturalHeight - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    }

    function wrapLines(ctx, text, maxWidth, maxLines) {
        const words = String(text || '').trim().split(/\s+/).filter(Boolean);
        if (!words.length) return [];
        const lines = [];
        let cur = words[0];
        for (let i = 1; i < words.length; i++) {
            const test = cur + ' ' + words[i];
            if (ctx.measureText(test).width <= maxWidth) {
                cur = test;
            } else {
                lines.push(cur);
                cur = words[i];
                if (lines.length === maxLines - 1) {
                    const rest = words.slice(i).join(' ');
                    let clipped = rest;
                    while (clipped.length > 3 && ctx.measureText(clipped + '…').width > maxWidth) {
                        clipped = clipped.slice(0, -1);
                    }
                    lines.push(clipped === rest ? rest : clipped.trim() + '…');
                    return lines;
                }
            }
        }
        lines.push(cur);
        return lines.slice(0, maxLines);
    }

    function validQrLink(value) {
        if (!value || encodeUtf8Bytes(value).length > 213) return false;
        try {
            const url = new URL(value);
            return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password;
        } catch { return false; }
    }

    function drawQrCard(ctx, url, x, y, cardSize, caption, accentColor) {
        if (!validQrLink(url)) return;
        const qr = generateQrMatrix(url);
        // White card with subtle border & shadow
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 8;
        drawRoundedRect(ctx, x, y, cardSize, cardSize + 36, 18);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();

        drawRoundedRect(ctx, x, y, cardSize, cardSize + 36, 18);
        ctx.strokeStyle = accentColor || '#d8aa4d';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Draw crisp pixel-aligned QR code with 3-module quiet zone
        const quiet = 4;
        const totalModules = qr.size + quiet * 2;
        const innerPad = 10;
        const drawArea = cardSize - innerPad * 2;
        const modPx = Math.floor(drawArea / totalModules);
        const actualSize = modPx * totalModules;
        const ox = Math.round(x + (cardSize - actualSize) / 2);
        const oy = Math.round(y + (cardSize - actualSize) / 2);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox, oy, actualSize, actualSize);
        ctx.fillStyle = '#0f172a';
        for (let r = 0; r < qr.size; r++) {
            for (let c = 0; c < qr.size; c++) {
                if (qr.matrix[r][c]) {
                    ctx.fillRect(ox + (c + quiet) * modPx, oy + (r + quiet) * modPx, modPx, modPx);
                }
            }
        }

        // Caption below QR
        ctx.fillStyle = '#0f172a';
        ctx.font = `800 ${Math.max(13, Math.round(cardSize * 0.085))}px ${FONT_SANS}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(caption || 'QUÉT MÃ XEM BẢNG GIÁ', x + cardSize / 2, y + cardSize + 18);
        ctx.textAlign = 'left';
    }

    async function renderPosterToCanvas(canvas, state) {
        const fmt = FORMATS[state.format] || FORMATS['1:1'];
        const theme = POSTER_THEMES[state.theme] || POSTER_THEMES['navy-gold'];
        canvas.width = fmt.w;
        canvas.height = fmt.h;
        const ctx = canvas.getContext('2d');
        const W = fmt.w;
        const H = fmt.h;

        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, W, H);

        const heroImg = await loadImage(state.imageUrl);

        if (fmt.key === '16:9') {
            // Split luxury editorial layout: Left 58% Hero Photo, Right 42% Deep Brand Panel + QR
            const splitX = Math.round(W * 0.56);
            drawCoverImage(ctx, heroImg, 0, 0, splitX + 40, H);
            const grad = ctx.createLinearGradient(splitX - 180, 0, splitX + 20, 0);
            grad.addColorStop(0, 'rgba(0,0,0,0)');
            grad.addColorStop(1, theme.panelSolid);
            ctx.fillStyle = grad;
            ctx.fillRect(splitX - 180, 0, 210, H);

            ctx.fillStyle = theme.panelSolid;
            ctx.fillRect(splitX, 0, W - splitX, H);

            // Top-left gold accent badge over photo
            if (state.eyebrow) {
                ctx.font = `700 22px ${FONT_SANS}`;
                const ew = Math.min(splitX - 96, ctx.measureText(state.eyebrow.toUpperCase()).width + 44);
                drawRoundedRect(ctx, 48, 44, ew, 48, 24);
                ctx.fillStyle = theme.accent;
                ctx.fill();
                ctx.fillStyle = theme.accentText;
                ctx.textBaseline = 'middle';
                ctx.fillText(state.eyebrow.toUpperCase(), 70, 68, ew - 40);
            }

            // Right content column
            const rx = splitX + 44;
            const rw = W - rx - 48;
            let cy = 62;

            ctx.fillStyle = theme.accent;
            ctx.fillRect(rx, cy, 68, 5);
            cy += 26;

            ctx.fillStyle = theme.text;
            ctx.font = `800 50px ${FONT_SANS}`;
            ctx.textBaseline = 'top';
            const titleLines = wrapLines(ctx, state.title || 'THE SOLARIS RESIDENCES', rw, 3);
            for (const line of titleLines) {
                ctx.fillText(line, rx, cy);
                cy += 60;
            }
            cy += 6;

            if (state.tagline) {
                ctx.fillStyle = theme.subtext;
                ctx.font = `600 24px ${FONT_SANS}`;
                const tagLines = wrapLines(ctx, state.tagline, rw, 2);
                for (const line of tagLines) {
                    ctx.fillText(line, rx, cy);
                    cy += 34;
                }
                cy += 16;
            }

            if (state.priceBadge) {
                ctx.font = `800 28px ${FONT_SANS}`;
                const pw = Math.min(rw, ctx.measureText(state.priceBadge).width + 46);
                drawRoundedRect(ctx, rx, cy, pw, 56, 14);
                ctx.fillStyle = theme.accent;
                ctx.fill();
                ctx.fillStyle = theme.accentText;
                ctx.textBaseline = 'middle';
                ctx.fillText(state.priceBadge, rx + 23, cy + 28, rw - 36);
                cy += 78;
            }

            const bullets = String(state.highlights || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 3);
            ctx.font = `600 22px ${FONT_SANS}`;
            ctx.textBaseline = 'top';
            for (const b of bullets) {
                ctx.fillStyle = theme.accent;
                ctx.fillText('✦', rx, cy);
                ctx.fillStyle = theme.text;
                ctx.fillText(b, rx + 28, cy, rw - 30);
                cy += 34;
            }

            // Bottom row: Contact left + QR right
            const qrSize = 186;
            const qrX = W - qrSize - 44;
            const qrY = H - qrSize - 76;
            drawQrCard(ctx, state.qrUrl, qrX, qrY, qrSize, state.qrCaption || 'QUÉT XEM BẢNG GIÁ', theme.accent);

            let fy = qrY + 24;
            if (state.consultantName) {
                ctx.fillStyle = theme.accent;
                ctx.font = `700 18px ${FONT_SANS}`;
                ctx.fillText('CHUYÊN VIÊN PHỤ TRÁCH', rx, fy);
                fy += 26;
                ctx.fillStyle = theme.text;
                ctx.font = `800 24px ${FONT_SANS}`;
                ctx.fillText(state.consultantName, rx, fy, qrX - rx - 20);
                fy += 40;
            }
            ctx.fillStyle = theme.subtext;
            ctx.font = `700 18px ${FONT_SANS}`;
            ctx.fillText('HOTLINE / ZALO TƯ VẤN', rx, fy);
            fy += 26;
            ctx.fillStyle = theme.accent;
            ctx.font = `800 34px ${FONT_SANS}`;
            ctx.fillText(state.hotline || (location.hostname.includes('shophongto') ? '0903 178 339' : '0819 005 040'), rx, fy, qrX - rx - 20);
            fy += 46;
            ctx.fillStyle = theme.subtext;
            ctx.font = `600 17px ${FONT_SANS}`;
            ctx.fillText((state.displayUrl || state.qrUrl || '').replace(/^https?:\/\//i, ''), rx, fy, qrX - rx - 20);

        } else if (fmt.key === '9:16') {
            // Vertical Story / TikTok / Reels (1080 x 1920)
            const photoH = Math.round(H * 0.58);
            drawCoverImage(ctx, heroImg, 0, 0, W, photoH + 60);

            // Top subtle dark scrim for eyebrow
            const topGrad = ctx.createLinearGradient(0, 0, 0, 260);
            topGrad.addColorStop(0, theme.scrimTop);
            topGrad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = topGrad;
            ctx.fillRect(0, 0, W, 260);

            // Bottom blend into luxury card
            const botGrad = ctx.createLinearGradient(0, photoH - 220, 0, photoH + 40);
            botGrad.addColorStop(0, 'rgba(0,0,0,0)');
            botGrad.addColorStop(1, theme.panelSolid);
            ctx.fillStyle = botGrad;
            ctx.fillRect(0, photoH - 220, W, 280);

            ctx.fillStyle = theme.panelSolid;
            ctx.fillRect(0, photoH, W, H - photoH);

            // Eyebrow pill top center
            if (state.eyebrow) {
                ctx.font = `800 26px ${FONT_SANS}`;
                const ew = Math.min(W - 100, ctx.measureText(state.eyebrow.toUpperCase()).width + 64);
                drawRoundedRect(ctx, (W - ew) / 2, 76, ew, 58, 29);
                ctx.fillStyle = theme.accent;
                ctx.fill();
                ctx.fillStyle = theme.accentText;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(state.eyebrow.toUpperCase(), W / 2, 105, ew - 36);
                ctx.textAlign = 'left';
            }

            // Gold hairline + Content
            const pad = 64;
            let cy = photoH - 36;
            ctx.fillStyle = theme.accent;
            ctx.fillRect(pad, cy, 88, 6);
            cy += 28;

            ctx.fillStyle = theme.text;
            ctx.font = `800 66px ${FONT_SANS}`;
            ctx.textBaseline = 'top';
            const titleLines = wrapLines(ctx, state.title || 'THE SOLARIS RESIDENCES', W - pad * 2, 2);
            for (const line of titleLines) {
                ctx.fillText(line, pad, cy);
                cy += 78;
            }
            cy += 10;

            if (state.tagline) {
                ctx.fillStyle = theme.subtext;
                ctx.font = `600 30px ${FONT_SANS}`;
                const tagLines = wrapLines(ctx, state.tagline, W - pad * 2, 2);
                for (const line of tagLines) {
                    ctx.fillText(line, pad, cy);
                    cy += 42;
                }
                cy += 22;
            }

            if (state.priceBadge) {
                ctx.font = `800 36px ${FONT_SANS}`;
                const pw = Math.min(W - pad * 2, ctx.measureText(state.priceBadge).width + 64);
                drawRoundedRect(ctx, pad, cy, pw, 72, 16);
                ctx.fillStyle = theme.accent;
                ctx.fill();
                ctx.fillStyle = theme.accentText;
                ctx.textBaseline = 'middle';
                ctx.fillText(state.priceBadge, pad + 32, cy + 36, W - pad * 2 - 40);
                cy += 98;
            }

            const bullets = String(state.highlights || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 3);
            ctx.font = `600 28px ${FONT_SANS}`;
            ctx.textBaseline = 'top';
            for (const b of bullets) {
                ctx.fillStyle = theme.accent;
                ctx.fillText('✦', pad, cy);
                ctx.fillStyle = theme.text;
                ctx.fillText(b, pad + 36, cy, W - pad * 2 - 40);
                cy += 44;
            }

            // Footer strip with Hotline & QR
            const qrSize = 240;
            const qrX = W - pad - qrSize;
            const qrY = H - pad - qrSize - 36;
            drawQrCard(ctx, state.qrUrl, qrX, qrY, qrSize, state.qrCaption || 'QUÉT MÃ XEM BẢNG GIÁ', theme.accent);

            let fy = qrY + 28;
            if (state.consultantName) {
                ctx.fillStyle = theme.accent;
                ctx.font = `700 22px ${FONT_SANS}`;
                ctx.fillText('CHUYÊN VIÊN PHỤ TRÁCH', pad, fy);
                fy += 30;
                ctx.fillStyle = theme.text;
                ctx.font = `800 30px ${FONT_SANS}`;
                ctx.fillText(state.consultantName, pad, fy, qrX - pad - 24);
                fy += 48;
            }
            ctx.fillStyle = theme.subtext;
            ctx.font = `700 22px ${FONT_SANS}`;
            ctx.fillText('HOTLINE / ZALO TRỰC TIẾP', pad, fy);
            fy += 32;
            ctx.fillStyle = theme.accent;
            ctx.font = `800 46px ${FONT_SANS}`;
            ctx.fillText(state.hotline || (location.hostname.includes('shophongto') ? '0903 178 339' : '0819 005 040'), pad, fy, qrX - pad - 24);
            fy += 60;
            ctx.fillStyle = theme.subtext;
            ctx.font = `600 22px ${FONT_SANS}`;
            ctx.fillText((state.displayUrl || state.qrUrl || '').replace(/^https?:\/\//i, ''), pad, fy, qrX - pad - 24);

        } else {
            // Square 1:1 (1080 x 1080 — Facebook / Zalo Post)
            const photoH = Math.round(H * 0.62);
            drawCoverImage(ctx, heroImg, 0, 0, W, photoH + 80);

            // Top subtle scrim
            const topGrad = ctx.createLinearGradient(0, 0, 0, 180);
            topGrad.addColorStop(0, theme.scrimTop);
            topGrad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = topGrad;
            ctx.fillRect(0, 0, W, 180);

            // Bottom gradient blend
            const botGrad = ctx.createLinearGradient(0, photoH - 210, 0, photoH + 20);
            botGrad.addColorStop(0, 'rgba(0,0,0,0)');
            botGrad.addColorStop(1, theme.panelSolid);
            ctx.fillStyle = botGrad;
            ctx.fillRect(0, photoH - 210, W, 240);

            ctx.fillStyle = theme.panelSolid;
            ctx.fillRect(0, photoH, W, H - photoH);

            // Frame border accent
            ctx.strokeStyle = theme.accent;
            ctx.lineWidth = 4;
            ctx.strokeRect(20, 20, W - 40, H - 40);

            const pad = 54;
            if (state.eyebrow) {
                ctx.font = `800 22px ${FONT_SANS}`;
                const ew = Math.min(W - pad * 2, ctx.measureText(state.eyebrow.toUpperCase()).width + 48);
                drawRoundedRect(ctx, pad, 46, ew, 48, 24);
                ctx.fillStyle = theme.accent;
                ctx.fill();
                ctx.fillStyle = theme.accentText;
                ctx.textBaseline = 'middle';
                ctx.fillText(state.eyebrow.toUpperCase(), pad + 24, 70, ew - 36);
            }

            // QR card anchored bottom-right
            const qrSize = 216;
            const qrX = W - pad - qrSize;
            const qrY = H - pad - qrSize - 36;
            const leftColW = qrX - pad - 30;

            let cy = photoH - 72;
            ctx.fillStyle = theme.accent;
            ctx.fillRect(pad, cy, 74, 5);
            cy += 20;

            ctx.fillStyle = theme.text;
            ctx.font = `800 50px ${FONT_SANS}`;
            ctx.textBaseline = 'top';
            const titleLines = wrapLines(ctx, state.title || 'THE SOLARIS RESIDENCES', W - pad * 2, 2);
            for (const line of titleLines) {
                ctx.fillText(line, pad, cy);
                cy += 58;
            }
            cy += 6;

            if (state.tagline) {
                ctx.fillStyle = theme.subtext;
                ctx.font = `600 24px ${FONT_SANS}`;
                const tagLines = wrapLines(ctx, state.tagline, leftColW + 10, 2);
                for (const line of tagLines) {
                    ctx.fillText(line, pad, cy);
                    cy += 32;
                }
                cy += 14;
            }

            if (state.priceBadge) {
                ctx.font = `800 28px ${FONT_SANS}`;
                const pw = Math.min(leftColW, ctx.measureText(state.priceBadge).width + 44);
                drawRoundedRect(ctx, pad, cy, pw, 54, 12);
                ctx.fillStyle = theme.accent;
                ctx.fill();
                ctx.fillStyle = theme.accentText;
                ctx.textBaseline = 'middle';
                ctx.fillText(state.priceBadge, pad + 22, cy + 27, leftColW - 28);
                cy += 70;
            }

            const bullets = String(state.highlights || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 2);
            ctx.font = `600 21px ${FONT_SANS}`;
            ctx.textBaseline = 'top';
            for (const b of bullets) {
                ctx.fillStyle = theme.accent;
                ctx.fillText('✦', pad, cy);
                ctx.fillStyle = theme.text;
                ctx.fillText(b, pad + 26, cy, leftColW - 28);
                cy += 30;
            }

            // Bottom-left Hotline & Consultant
            let fy = H - pad - 96;
            if (state.consultantName) {
                fy = H - pad - 126;
                ctx.fillStyle = theme.accent;
                ctx.font = `700 18px ${FONT_SANS}`;
                ctx.fillText('TƯ VẤN TRỰC TIẾP: ' + state.consultantName.toUpperCase(), pad, fy, leftColW);
                fy += 28;
            }
            ctx.fillStyle = theme.subtext;
            ctx.font = `700 17px ${FONT_SANS}`;
            ctx.fillText('HOTLINE / ZALO HỖ TRỢ 24/7', pad, fy);
            fy += 24;
            ctx.fillStyle = theme.accent;
            ctx.font = `800 38px ${FONT_SANS}`;
            ctx.fillText(state.hotline || (location.hostname.includes('shophongto') ? '0903 178 339' : '0819 005 040'), pad, fy, leftColW);
            fy += 46;
            ctx.fillStyle = theme.subtext;
            ctx.font = `600 18px ${FONT_SANS}`;
            ctx.fillText((state.displayUrl || state.qrUrl || '').replace(/^https?:\/\//i, ''), pad, fy, leftColW);

            drawQrCard(ctx, state.qrUrl, qrX, qrY, qrSize, state.qrCaption || 'QUÉT XEM BẢNG GIÁ', theme.accent);
        }
    }

    // =========================================================================
    // 3. INTERACTIVE STUDIO MODAL (Zero CSS Leaks, Works in Studio & Media Hub)
    // =========================================================================
    let modalEl = null;
    let currentState = null;
    let renderTimer = null;

    function injectStyles() {
        if (document.getElementById('bspqStyles')) return;
        const st = document.createElement('style');
        st.id = 'bspqStyles';
        st.textContent = `
            .bspq-overlay {
                position: fixed; inset: 0; z-index: 9999;
                background: rgba(15, 23, 42, 0.72); backdrop-filter: blur(6px);
                display: none; align-items: center; justify-content: center; padding: 16px;
                font-family: ${FONT_SANS};
            }
            .bspq-overlay.open { display: flex; }
            .bspq-modal {
                background: #ffffff; color: #0f172a; border-radius: 18px;
                max-width: 1120px; width: 100%; max-height: 92vh; overflow: hidden;
                display: flex; flex-direction: column;
                box-shadow: 0 28px 70px rgba(0, 0, 0, 0.35);
            }
            .bspq-head {
                display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
                padding: 14px 20px; border-bottom: 1px solid #e2e8f0; background: #f8fafc;
            }
            .bspq-body {
                display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 0;
                overflow-y: auto; flex: 1; min-height: 0;
            }
            .bspq-preview-col {
                background: #0f172a; padding: 20px; display: flex; flex-direction: column;
                align-items: center; justify-content: center; gap: 14px; min-width: 0;
            }
            .bspq-canvas-frame {
                width: 100%; display: flex; align-items: center; justify-content: center;
                min-height: 360px; max-height: 540px;
            }
            .bspq-canvas-frame canvas {
                max-width: 100%; max-height: 520px; width: auto; height: auto;
                border-radius: 12px; box-shadow: 0 18px 42px rgba(0, 0, 0, 0.45);
                background: #0b1b33;
            }
            .bspq-ctrl-col {
                padding: 18px 20px; display: flex; flex-direction: column; gap: 11px;
                overflow-y: auto; background: #ffffff; min-width: 0;
            }
            .bspq-chip-row { display: flex; gap: 6px; flex-wrap: wrap; }
            .bspq-chip {
                padding: 6px 11px; border-radius: 999px; border: 1px solid #cbd5e1;
                background: #ffffff; color: #334155; font-size: 0.76rem; font-weight: 700;
                cursor: pointer; transition: 0.15s;
            }
            .bspq-chip.active { background: #0f172a; border-color: #0f172a; color: #ffffff; }
            .bspq-label { display: block; font-size: 0.76rem; font-weight: 700; color: #334155; margin-bottom: 4px; }
            .bspq-input, .bspq-textarea, .bspq-select {
                width: 100%; box-sizing: border-box; padding: 8px 10px;
                border: 1px solid #cbd5e1; border-radius: 9px; font-size: 0.84rem;
                color: #0f172a; background: #ffffff; font-family: inherit;
            }
            .bspq-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
            .bspq-foot {
                padding: 12px 20px; border-top: 1px solid #e2e8f0; background: #f8fafc;
                display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;
            }
            .bspq-btn {
                display: inline-flex; align-items: center; gap: 7px; padding: 9px 14px;
                border-radius: 10px; border: 1px solid #cbd5e1; background: #ffffff;
                color: #0f172a; font-weight: 700; font-size: 0.82rem; cursor: pointer;
            }
            .bspq-btn-primary { background: #2563eb; border-color: #2563eb; color: #ffffff; }
            .bspq-btn-emerald { background: #059669; border-color: #059669; color: #ffffff; }
            .bspq-btn:disabled { opacity: 0.55; cursor: not-allowed; }
            .bspq-status { font-size: 0.78rem; color: #059669; font-weight: 700; }
            @media (max-width: 860px) {
                .bspq-body { grid-template-columns: 1fr; }
                .bspq-canvas-frame canvas { max-height: 360px; }
            }
        `;
        document.head.appendChild(st);
    }

    function esc(s) {
        return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    }

    function ensureModal() {
        injectStyles();
        if (modalEl) return modalEl;
        const div = document.createElement('div');
        div.id = 'bestsellPosterQrModal';
        div.className = 'bspq-overlay';
        div.innerHTML = `
            <div class="bspq-modal" role="dialog" aria-modal="true" aria-label="Tạo Poster quảng cáo kèm Mã QR">
                <div class="bspq-head">
                    <div>
                        <strong style="font-size:1rem;display:flex;align-items:center;gap:8px;">
                            <i class="fa-solid fa-qrcode" style="color:#2563eb;"></i>
                            <span>Tạo ảnh quảng cáo và mã QR</span>
                        </strong>
                        <div style="font-size:0.76rem;color:#64748b;margin-top:2px;">100% chạy trực tiếp trên trình duyệt • Mã QR chuẩn quốc tế quét ngay bằng Camera iPhone/Android</div>
                    </div>
                    <button type="button" class="bspq-btn" id="bspqCloseBtn"><i class="fa-solid fa-xmark"></i> Đóng</button>
                </div>
                <div class="bspq-body">
                    <div class="bspq-preview-col">
                        <div class="bspq-chip-row" id="bspqFormatChips"></div>
                        <div class="bspq-canvas-frame">
                            <canvas id="bspqCanvas" width="1080" height="1080"></canvas>
                        </div>
                        <div class="bspq-chip-row" id="bspqThemeChips"></div>
                    </div>
                    <div class="bspq-ctrl-col">
                        <div>
                            <label class="bspq-label" for="bspqImageSel">Ảnh nền Poster (chọn từ Kho 64 ảnh Pro hoặc giữ ảnh hiện tại)</label>
                            <select id="bspqImageSel" class="bspq-select"></select>
                        </div>
                        <div>
                            <label class="bspq-label" for="bspqEyebrow">Nhãn nổi bật trên cùng (Eyebrow)</label>
                            <input type="text" id="bspqEyebrow" class="bspq-input" maxlength="70">
                        </div>
                        <div>
                            <label class="bspq-label" for="bspqTitle">Tên dự án / Tiêu đề chính</label>
                            <input type="text" id="bspqTitle" class="bspq-input" maxlength="80">
                        </div>
                        <div>
                            <label class="bspq-label" for="bspqTagline">Câu định vị ngắn (Tagline)</label>
                            <input type="text" id="bspqTagline" class="bspq-input" maxlength="110">
                        </div>
                        <div class="bspq-grid-2">
                            <div>
                                <label class="bspq-label" for="bspqPrice">Nhãn Giá / Ưu đãi nổi bật</label>
                                <input type="text" id="bspqPrice" class="bspq-input" maxlength="55">
                            </div>
                            <div>
                                <label class="bspq-label" for="bspqHotline">Hotline / Zalo</label>
                                <input type="text" id="bspqHotline" class="bspq-input" maxlength="32">
                            </div>
                        </div>
                        <div>
                            <label class="bspq-label" for="bspqHighlights">Điểm nhấn bán hàng (mỗi dòng 1 ý, tối đa 3 dòng)</label>
                            <textarea id="bspqHighlights" class="bspq-textarea" rows="3"></textarea>
                        </div>
                        <div class="bspq-grid-2">
                            <div>
                                <label class="bspq-label" for="bspqConsultant">Chuyên viên tư vấn (tùy chọn)</label>
                                <input type="text" id="bspqConsultant" class="bspq-input" maxlength="50" placeholder="VD: Trần Gia Bảo (Sale)">
                            </div>
                            <div>
                                <label class="bspq-label" for="bspqQrCaption">Chữ dưới mã QR</label>
                                <input type="text" id="bspqQrCaption" class="bspq-input" maxlength="26" value="QUÉT XEM BẢNG GIÁ">
                            </div>
                        </div>
                        <div>
                            <label class="bspq-label" for="bspqQrUrl">Đường dẫn khách sẽ mở khi quét mã QR</label>
                            <input type="url" id="bspqQrUrl" class="bspq-input" maxlength="200">
                        </div>
                    </div>
                </div>
                <div class="bspq-foot">
                    <div class="bspq-status" id="bspqStatusMsg">Sẵn sàng xuất ảnh PNG độ phân giải cao.</div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button type="button" class="bspq-btn" id="bspqCopyLinkBtn"><i class="fa-solid fa-link"></i> Chép link QR</button>
                        <button type="button" class="bspq-btn bspq-btn-emerald" id="bspqSaveServerBtn"><i class="fa-solid fa-cloud-arrow-up"></i> Lưu vào Kho ảnh cửa hàng</button>
                        <button type="button" class="bspq-btn bspq-btn-primary" id="bspqDownloadBtn"><i class="fa-solid fa-download"></i> Tải Poster PNG sắc nét</button>
                    </div>
                </div>
            </div>
        `;
        div.addEventListener('click', (e) => {
            if (e.target === div) closePosterStudio();
        });
        document.body.appendChild(div);
        modalEl = div;

        div.querySelector('#bspqCloseBtn').onclick = closePosterStudio;
        div.querySelector('#bspqCopyLinkBtn').onclick = async () => {
            const url = currentState?.qrUrl || '';
            if (!validQrLink(url)) return setStatus('Hãy nhập đường dẫn HTTP hoặc HTTPS trước khi sao chép.', true);
            try { await navigator.clipboard.writeText(url); } catch { return setStatus('Bạn có thể sao chép trực tiếp từ ô đường dẫn.', true); }
            setStatus('Đã sao chép đường dẫn QR: ' + url);
        };
        div.querySelector('#bspqDownloadBtn').onclick = async () => {
            if (!validQrLink(currentState?.qrUrl)) return setStatus('Hãy nhập đường dẫn cửa hàng hợp lệ, tối đa 213 byte.', true);
            const canvas = document.createElement('canvas');
            await renderPosterToCanvas(canvas, { ...currentState });
            const slug = (currentState?.slug || 'bestsell-poster').replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
            const ratioTag = (currentState?.format || '1:1').replace(':', 'x');
            const a = document.createElement('a');
            a.download = `poster-${slug}-${ratioTag}.png`;
            a.href = canvas.toDataURL('image/png');
            a.click();
            setStatus('Đã tải xuống Poster PNG sắc nét (' + canvas.width + '×' + canvas.height + 'px)!');
        };
        div.querySelector('#bspqSaveServerBtn').onclick = savePosterToMediaHub;

        const fieldMap = [
            ['bspqEyebrow', 'eyebrow'],
            ['bspqTitle', 'title'],
            ['bspqTagline', 'tagline'],
            ['bspqPrice', 'priceBadge'],
            ['bspqHotline', 'hotline'],
            ['bspqHighlights', 'highlights'],
            ['bspqConsultant', 'consultantName'],
            ['bspqQrCaption', 'qrCaption'],
            ['bspqQrUrl', 'qrUrl'],
            ['bspqImageSel', 'imageUrl']
        ];
        fieldMap.forEach(([id, key]) => {
            const el = div.querySelector('#' + id);
            const ev = el.tagName === 'SELECT' ? 'change' : 'input';
            el.addEventListener(ev, () => {
                if (!currentState) return;
                currentState[key] = el.value;
                if (key === 'qrUrl') currentState.displayUrl = el.value;
                scheduleRender();
            });
        });

        return div;
    }

    function setStatus(msg, isWarn) {
        const el = document.getElementById('bspqStatusMsg');
        if (!el) return;
        el.textContent = msg;
        el.style.color = isWarn ? '#b45309' : '#059669';
    }

    function renderChips() {
        const fmtHost = document.getElementById('bspqFormatChips');
        fmtHost.innerHTML = Object.values(FORMATS).map(f =>
            `<button type="button" class="bspq-chip ${currentState.format === f.key ? 'active' : ''}" data-fmt="${esc(f.key)}">${esc(f.label)}</button>`
        ).join('');
        fmtHost.querySelectorAll('button').forEach(b => {
            b.onclick = () => {
                currentState.format = b.getAttribute('data-fmt');
                renderChips();
                scheduleRender();
            };
        });

        const thHost = document.getElementById('bspqThemeChips');
        thHost.innerHTML = Object.values(POSTER_THEMES).map(t =>
            `<button type="button" class="bspq-chip ${currentState.theme === t.key ? 'active' : ''}" data-th="${esc(t.key)}">${esc(t.label)}</button>`
        ).join('');
        thHost.querySelectorAll('button').forEach(b => {
            b.onclick = () => {
                currentState.theme = b.getAttribute('data-th');
                renderChips();
                scheduleRender();
            };
        });
    }

    function populateImageSelect(currentUrl) {
        const sel = document.getElementById('bspqImageSel');
        const lib = (global.ReMasterStore && global.ReMasterStore.IMAGE_LIBRARY) || [];
        let html = '';
        const hasCurrent = lib.some(it => it.path === currentUrl);
        if (currentUrl && !hasCurrent) {
            html += `<option value="${esc(currentUrl)}">Ảnh hiện tại (${esc(currentUrl.slice(0, 48))})</option>`;
        }
        html += lib.map(it =>
            `<option value="${esc(it.path)}" ${it.path === currentUrl ? 'selected' : ''}>${esc(it.label)}</option>`
        ).join('');
        sel.innerHTML = html;
        if (currentUrl) sel.value = currentUrl;
    }

    function scheduleRender() {
        clearTimeout(renderTimer);
        renderTimer = setTimeout(async () => {
            const canvas = document.getElementById('bspqCanvas');
            if (!canvas || !currentState) return;
            await renderPosterToCanvas(canvas, currentState);
        }, 40);
    }

    async function savePosterToMediaHub() {
        const btn = document.getElementById('bspqSaveServerBtn');
        const canvas = document.getElementById('bspqCanvas');
        if (!canvas || !currentState) return;
        if (!validQrLink(currentState.qrUrl)) return setStatus('Hãy nhập đường dẫn cửa hàng hợp lệ, tối đa 213 byte.', true);
        btn.disabled = true;
        setStatus('Đang nén & lưu Poster vào Kho ảnh cửa hàng…');
        try {
            const exportCanvas = document.createElement('canvas');
            await renderPosterToCanvas(exportCanvas, { ...currentState });
            const dataBase64 = exportCanvas.toDataURL('image/jpeg', 0.90);
            const title = `Poster ${currentState.format} — ${currentState.title || 'BestSell'}`.slice(0, 120);
            const res = await fetch('/api/media', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    altText: `${currentState.title || ''} — ${currentState.priceBadge || ''} — Hotline ${currentState.hotline || ''}`.slice(0, 220),
                    slot: 'gallery',
                    industry: currentState.industry || 're-condo',
                    projectId: currentState.projectId || null,
                    dataBase64
                })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
            setStatus('Đã lưu Poster vào Kho ảnh cửa hàng thành công!');
            if (typeof currentState.onSavedToLibrary === 'function') {
                currentState.onSavedToLibrary(data.item);
            }
        } catch (err) {
            setStatus('Chưa lưu được lên máy chủ (' + err.message + '). Bạn vẫn có thể tải ảnh PNG về máy!', true);
        } finally {
            btn.disabled = false;
        }
    }

    function closePosterStudio() {
        if (modalEl) modalEl.classList.remove('open');
    }

    async function openBestSellPosterStudio(opts) {
        const o = opts || {};
        ensureModal();
        const origin = (global.location && global.location.origin && /^https?:/i.test(global.location.origin))
            ? global.location.origin
            : 'https://bestsell.vn';
        const defaultUrl = o.qrUrl ?? (o.slug ? `${origin}/${o.slug}` : origin);

        currentState = {
            format: FORMATS[o.format] ? o.format : '1:1',
            theme: POSTER_THEMES[o.theme] ? o.theme : 'navy-gold',
            slug: o.slug || 'bestsell-project',
            projectId: o.projectId || null,
            industry: o.industry || 're-condo',
            imageUrl: o.imageUrl || 'assets/images/re_en_emerald_marina_hero.jpg',
            eyebrow: o.eyebrow ?? 'MỞ BÁN ĐỢT 1 • CHIẾT KHẤU ƯU ĐÃI',
            title: o.title || 'THE SOLARIS RESIDENCES',
            tagline: o.tagline ?? 'Căn hộ hạng sang chuẩn sống Nhật giữa trung tâm Khu Đông',
            priceBadge: o.priceBadge ?? 'CHỈ TỪ 3,85 TỶ • THANH TOÁN 20%',
            highlights: o.highlights ?? 'Hỗ trợ lãi suất 0% trong 24 tháng\nPháp lý sổ hồng lâu dài minh bạch',
            hotline: o.hotline ?? '0819 005 040',
            consultantName: o.consultantName || '',
            qrCaption: o.qrCaption || 'QUÉT XEM BẢNG GIÁ',
            qrUrl: defaultUrl,
            displayUrl: o.displayUrl || defaultUrl,
            onSavedToLibrary: o.onSavedToLibrary || null
        };

        populateImageSelect(currentState.imageUrl);
        document.getElementById('bspqEyebrow').value = currentState.eyebrow;
        document.getElementById('bspqTitle').value = currentState.title;
        document.getElementById('bspqTagline').value = currentState.tagline;
        document.getElementById('bspqPrice').value = currentState.priceBadge;
        document.getElementById('bspqHotline').value = currentState.hotline;
        document.getElementById('bspqHighlights').value = currentState.highlights;
        document.getElementById('bspqConsultant').value = currentState.consultantName;
        document.getElementById('bspqQrCaption').value = currentState.qrCaption;
        document.getElementById('bspqQrUrl').value = currentState.qrUrl;
        setStatus(defaultUrl ? 'Sẵn sàng xuất ảnh PNG.' : 'Nhập đường dẫn đặt hàng đã xuất bản để tạo mã QR.', !defaultUrl);
        renderChips();
        modalEl.classList.add('open');
        await renderPosterToCanvas(document.getElementById('bspqCanvas'), currentState);
    }

    async function openShop(opts = {}) {
        let user = opts.user;
        let qrUrl = '';
        try {
            if (!user) {
                const response = await fetch('/api/auth/me', { credentials: 'same-origin' });
                if (response.ok) user = (await response.json()).user;
            }
            if (/^[a-z0-9-]+$/.test(user?.storeId || '')) {
                // Ưu tiên Storefront chính thức của shop (hỗ trợ cả subdomain và path)
                if (location.hostname.endsWith('bestsell.vn')) {
                    qrUrl = `https://${user.storeId}.bestsell.vn/`;
                } else {
                    qrUrl = `${location.origin}/shop/${user.storeId}`;
                }
            }
        } catch { /* A shop without a published URL can supply its own ordering link. */ }
        return openBestSellPosterStudio({
            ...opts,
            title: opts.title || user?.storeName || 'Cửa hàng của bạn',
            imageUrl: opts.imageUrl || 'assets/images/prod_combo_hop_qua.jpg',
            eyebrow: opts.eyebrow || 'Sản phẩm của cửa hàng',
            tagline: 'Quét mã để xem sản phẩm và đặt hàng',
            priceBadge: opts.priceBadge || '',
            highlights: '', hotline: '', qrCaption: 'QUÉT ĐỂ ĐẶT HÀNG',
            industry: opts.industry || 'general', slug: user?.storeId || 'cua-hang', qrUrl
        });
    }

    global.openBestSellPosterStudio = openBestSellPosterStudio;
    global.closeBestSellPosterStudio = closePosterStudio;
    global.BestSellPosterStudio = { open: openBestSellPosterStudio, openShop, close: closePosterStudio, renderPosterToCanvas, FORMATS, POSTER_THEMES };
})(typeof window !== 'undefined' ? window : globalThis);
