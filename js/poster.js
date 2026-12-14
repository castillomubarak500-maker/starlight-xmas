// Starlight Letter · 1080x1440 HD Museum-Editorial WeChat QR Postcard Composer
import { drawQR } from './qr.js';
import { getPreset } from './themes.js';

function wrapLines(ctx, text, maxWidth, maxLines = 4) {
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

export function renderPostcardPoster(treeCanvas, state, shareUrl) {
  const W = 1080, H = 1440;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const preset = getPreset(state.presetId);

  // 1) Deep obsidian luxury gallery surround
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, preset.bgTop || '#020409');
  bg.addColorStop(0.65, preset.bgBottom || '#081220');
  bg.addColorStop(1, '#04070e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2) Live HDR WebGL2 Christmas Tree framed artwork
  const pad = 44;
  const fx = pad, fy = 44, fw = W - pad * 2, fh = 928;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 28);
  ctx.clip();

  const sw = treeCanvas.width || 1;
  const sh = treeCanvas.height || 1;
  const scale = Math.max(fw / sw, fh / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  ctx.drawImage(treeCanvas, fx + (fw - dw) / 2, fy + (fh - dh) / 2, dw, dh);

  // Editorial vignette top & bottom for crisp calligraphy legibility
  const topV = ctx.createLinearGradient(0, fy, 0, fy + 210);
  topV.addColorStop(0, 'rgba(3, 6, 14, 0.72)');
  topV.addColorStop(1, 'rgba(3, 6, 14, 0)');
  ctx.fillStyle = topV;
  ctx.fillRect(fx, fy, fw, 210);

  const botV = ctx.createLinearGradient(0, fy + fh - 160, 0, fy + fh);
  botV.addColorStop(0, 'rgba(3, 6, 14, 0)');
  botV.addColorStop(1, 'rgba(3, 6, 14, 0.78)');
  ctx.fillStyle = botV;
  ctx.fillRect(fx, fy + fh - 160, fw, 160);

  // Calligraphy title
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(235, 214, 172, 0.92)';
  ctx.font = '400 78px "Pinyon Script", Georgia, cursive';
  ctx.fillText('Christmas Wishes', W / 2, fy + 104);

  ctx.fillStyle = 'rgba(244, 240, 232, 0.86)';
  ctx.font = '500 26px "Songti SC", "PingFang SC", serif';
  ctx.fillText(`${state.card.title || '冬日星光来信'}  ·  ${preset.name}`, W / 2, fy + 150);

  // Bottom whisper chip inside artwork
  const wishCount = (state.wishes || []).length;
  ctx.fillStyle = 'rgba(235, 224, 200, 0.78)';
  ctx.font = '400 22px "PingFang SC", sans-serif';
  ctx.fillText(`树上已挂 ${wishCount} 盏许愿星灯  ·  ${(state.card.date || '2026-12-25').replace(/-/g, '.')}`, W / 2, fy + fh - 34);
  ctx.restore();

  // Hairline gold border around HDR scene
  ctx.strokeStyle = 'rgba(233, 207, 160, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 28);
  ctx.stroke();

  // 3) Warm Ivory Cotton Postcard Footer with Letter Excerpt + Crisp Scannable QR
  const cardY = fy + fh + 28;
  const cardH = H - cardY - 44;
  const cardGrad = ctx.createLinearGradient(fx, cardY, fx + fw, cardY + cardH);
  cardGrad.addColorStop(0, '#f9f5ec');
  cardGrad.addColorStop(1, '#f2e8d7');
  ctx.fillStyle = cardGrad;
  ctx.beginPath();
  ctx.roundRect(fx, cardY, fw, cardH, 26);
  ctx.fill();

  const qrSize = 272;
  const qrX = fx + fw - qrSize - 42;
  const qrY = cardY + (cardH - qrSize) / 2 - 14;
  const tx = fx + 46;
  const textMaxW = qrX - tx - 36;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#8a6c3c';
  ctx.font = '600 24px "Songti SC", "PingFang SC", serif';
  ctx.fillText(`致 · ${state.card.recipient || '亲爱的你'}`, tx, cardY + 68);

  ctx.fillStyle = '#241e19';
  ctx.font = '500 30px "Songti SC", "PingFang SC", serif';
  const lines = wrapLines(ctx, state.card.message || '愿漫天星光与雪花，为你带来整个冬天的温柔与好运。', textMaxW, 4);
  lines.forEach((ln, i) => ctx.fillText(ln, tx, cardY + 124 + i * 48));

  ctx.fillStyle = '#746656';
  ctx.font = '500 23px "Songti SC", "PingFang SC", serif';
  ctx.fillText(`—— ${state.card.sender || '星光邮差'}`, tx, cardY + cardH - 46);

  // White quiet-zone card around QR for instant WeChat scan
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(26, 20, 14, 0.14)';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.roundRect(qrX - 12, qrY - 12, qrSize + 24, qrSize + 24, 18);
  ctx.fill();
  ctx.restore();

  drawQR(ctx, shareUrl, qrX, qrY, qrSize, '#121826', '#ffffff');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5c4b37';
  ctx.font = '600 21px "PingFang SC", sans-serif';
  ctx.fillText('微信扫码拆开火漆信封', qrX + qrSize / 2, qrY + qrSize + 38);

  return c;
}
