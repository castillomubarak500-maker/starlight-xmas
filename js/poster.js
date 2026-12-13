(() => {
  'use strict';
  const S = (window.Starlight = window.Starlight || {});

  // One-click 1080x1440 HD Postcard Poster generator (pure client-side Canvas + embedded scannable QR)
  function wrapLines(ctx, text, maxWidth, maxLines = 3) {
    const out = [];
    for (const para of String(text || '').split('\n')) {
      let line = '';
      for (const ch of Array.from(para)) {
        if (line && ctx.measureText(line + ch).width > maxWidth) {
          out.push(line);
          line = ch;
          if (out.length >= maxLines) return out;
        } else {
          line += ch;
        }
      }
      if (line) out.push(line);
      if (out.length >= maxLines) return out.slice(0, maxLines);
    }
    return out;
  }

  S.renderPoster = function renderPoster(treeCanvas, state, shareUrl) {
    const W = 1080, H = 1440;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    const theme = S.THEMES[state.theme] || S.THEMES.aurora;

    // 1) Rich dark polar card background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, theme.sky[0]);
    bg.addColorStop(0.65, theme.sky[1]);
    bg.addColorStop(1, '#080b18');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2) Top live snapshot of the customized aurora Christmas tree (rounded frame)
    const pad = 48;
    const fx = pad, fy = 52, fw = W - pad * 2, fh = 910;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(fx, fy, fw, fh, 34);
    ctx.clip();

    // Crop-fit live tree canvas cleanly centered
    const sw = treeCanvas.width || 1, sh = treeCanvas.height || 1;
    const scale = Math.max(fw / sw, fh / sh);
    const dw = sw * scale, dh = sh * scale;
    ctx.drawImage(treeCanvas, fx + (fw - dw) / 2, fy + (fh - dh) / 2, dw, dh);

    // Subtle top/bottom vignette inside artwork frame for crisp text contrast
    const topFade = ctx.createLinearGradient(0, fy, 0, fy + 200);
    topFade.addColorStop(0, 'rgba(4, 8, 22, 0.72)');
    topFade.addColorStop(1, 'rgba(4, 8, 22, 0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(fx, fy, fw, 200);

    const botFade = ctx.createLinearGradient(0, fy + fh - 170, 0, fy + fh);
    botFade.addColorStop(0, 'rgba(4, 8, 22, 0)');
    botFade.addColorStop(1, 'rgba(4, 8, 22, 0.78)');
    ctx.fillStyle = botFade;
    ctx.fillRect(fx, fy + fh - 170, fw, 170);

    // Header badge + title overlaid cleanly at top of frame
    ctx.fillStyle = theme.accent;
    ctx.font = '700 24px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`✦  STARLIGHT XMAS · ${theme.name}  ✦`, W / 2, fy + 64);

    ctx.fillStyle = '#fff9ea';
    ctx.font = '800 54px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 16;
    ctx.fillText(state.title || '星光圣诞 · 冬日来信', W / 2, fy + 132);
    ctx.shadowBlur = 0;

    // Wish count + date chip at bottom of frame
    const wishCount = (state.wishes || []).length;
    ctx.fillStyle = 'rgba(255, 248, 230, 0.88)';
    ctx.font = '600 25px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(`树上已点亮 ${wishCount} 盏许愿星灯  ·  ${(state.date || '2026-12-25').replace(/-/g, '.')}`, W / 2, fy + fh - 38);
    ctx.restore();

    // Foil frame stroke around tree artwork
    ctx.strokeStyle = 'rgba(255, 232, 168, 0.38)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(fx, fy, fw, fh, 34);
    ctx.stroke();

    // 3) Bottom Cream-Glass Postcard Footer with Blessing + Scannable QR Code
    const cardY = fy + fh + 32;
    const cardH = H - cardY - 48;
    const cardGrad = ctx.createLinearGradient(fx, cardY, fx + fw, cardY + cardH);
    cardGrad.addColorStop(0, '#fffdf7');
    cardGrad.addColorStop(1, '#f8eedc');
    ctx.fillStyle = cardGrad;
    ctx.beginPath();
    ctx.roundRect(fx, cardY, fw, cardH, 30);
    ctx.fill();

    // Left text block: Recipient + Blessing + Sender
    const tx = fx + 46;
    const qrSize = 276;
    const qrX = fx + fw - qrSize - 42;
    const qrY = cardY + (cardH - qrSize) / 2 - 12;
    const textMaxW = qrX - tx - 32;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#8b6528';
    ctx.font = '700 26px "PingFang SC","Microsoft YaHei",sans-serif';
    const toText = state.recipient ? `TO ${state.recipient}` : 'A WINTER LETTER FOR YOU';
    ctx.fillText(toText, tx, cardY + 66);

    ctx.fillStyle = '#1f1b18';
    ctx.font = '600 32px "PingFang SC","Microsoft YaHei",sans-serif';
    const lines = wrapLines(ctx, state.message || '愿漫天星光与雪花，为你带来整个冬天的浪漫与好运。', textMaxW, 4);
    lines.forEach((line, i) => {
      ctx.fillText(line, tx, cardY + 124 + i * 48);
    });

    ctx.fillStyle = '#6c6258';
    ctx.font = '600 24px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(`—— ${state.sender || '星光邮差'}`, tx, cardY + cardH - 50);

    // Right QR card with generous white quiet zone for instant WeChat scan
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(30, 22, 16, 0.14)';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.roundRect(qrX - 12, qrY - 12, qrSize + 24, qrSize + 24, 20);
    ctx.fill();
    ctx.restore();

    S.drawQR(ctx, shareUrl, qrX, qrY, qrSize, '#14192b', '#ffffff');

    ctx.fillStyle = '#5c4b36';
    ctx.font = '700 22px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('微信扫码拆信 · 点亮你的树', qrX + qrSize / 2, qrY + qrSize + 40);

    return c;
  };
})();
