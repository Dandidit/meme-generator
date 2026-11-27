const canvas = document.getElementById('memeCanvas');
const ctx = canvas.getContext('2d');
const templateGrid = document.getElementById('templateGrid');
const fileInput = document.getElementById('fileInput');
const controls = document.getElementById('controls');
const canvasHint = document.getElementById('canvasHint');
const topTextInput = document.getElementById('topText');
const bottomTextInput = document.getElementById('bottomText');
const fontSizeInput = document.getElementById('fontSize');
const textColorInput = document.getElementById('textColor');
const outlineColorInput = document.getElementById('outlineColor');
const downloadBtn = document.getElementById('downloadBtn');

let currentImage = null;

function drawMeme() {
  if (!currentImage) return;
  const img = currentImage;

  // Fit canvas to image aspect ratio, capped for performance/display
  const maxDim = 700;
  let w = img.naturalWidth || img.width;
  let h = img.naturalHeight || img.height;
  const scale = Math.min(maxDim / w, maxDim / h, 1);
  w = Math.round(w * scale) || maxDim;
  h = Math.round(h * scale) || maxDim;
  canvas.width = w;
  canvas.height = h;

  ctx.drawImage(img, 0, 0, w, h);

  const fontSize = parseInt(fontSizeInput.value, 10);
  ctx.font = `bold ${fontSize}px Impact, 'Arial Black', sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = Math.max(2, fontSize / 12);
  ctx.strokeStyle = outlineColorInput.value;
  ctx.fillStyle = textColorInput.value;

  const topText = topTextInput.value.toUpperCase();
  const bottomText = bottomTextInput.value.toUpperCase();

  if (topText) {
    drawWrappedText(topText, w / 2, fontSize + 10, w - 20, fontSize, 'top');
  }
  if (bottomText) {
    drawWrappedText(bottomText, w / 2, h - 20, w - 20, fontSize, 'bottom');
  }
}

function drawWrappedText(text, x, y, maxWidth, fontSize, anchor) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const lineHeight = fontSize * 1.1;
  if (anchor === 'top') {
    lines.forEach((l, i) => {
      const ly = y + i * lineHeight;
      ctx.strokeText(l, x, ly);
      ctx.fillText(l, x, ly);
    });
  } else {
    const startY = y - (lines.length - 1) * lineHeight;
    lines.forEach((l, i) => {
      const ly = startY + i * lineHeight;
      ctx.strokeText(l, x, ly);
      ctx.fillText(l, x, ly);
    });
  }
}

function loadImageFromUrl(url) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    currentImage = img;
    controls.hidden = false;
    canvasHint.style.display = 'none';
    drawMeme();
  };
  img.onerror = () => {
    canvasHint.textContent = 'Could not load that image. Try another.';
    canvasHint.style.display = 'block';
  };
  img.src = url;
}

function loadImageFromFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => loadImageFromUrl(e.target.result);
  reader.readAsDataURL(file);
}

async function loadTemplates() {
  try {
    const res = await fetch('/api/templates');
    if (!res.ok) throw new Error('bad response');
    const memes = await res.json();
    templateGrid.innerHTML = '';
    memes.forEach((meme) => {
      const img = document.createElement('img');
      img.src = meme.url;
      img.alt = meme.name;
      img.title = meme.name;
      img.loading = 'lazy';
      img.addEventListener('click', () => {
        document.querySelectorAll('.template-grid img').forEach((i) => i.classList.remove('selected'));
        img.classList.add('selected');
        loadImageFromUrl(meme.url);
      });
      templateGrid.appendChild(img);
    });
  } catch (e) {
    templateGrid.innerHTML = '<p class="error">Could not load templates. You can still upload your own image above.</p>';
  }
}

fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    document.querySelectorAll('.template-grid img').forEach((i) => i.classList.remove('selected'));
    loadImageFromFile(file);
  }
});

[topTextInput, bottomTextInput, fontSizeInput, textColorInput, outlineColorInput].forEach((el) => {
  el.addEventListener('input', drawMeme);
});

downloadBtn.addEventListener('click', () => {
  try {
    const link = document.createElement('a');
    link.download = 'meme.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (err) {
    alert('Could not export this image (cross-origin issue). Try a template image or your own upload.');
  }
});

loadTemplates();
