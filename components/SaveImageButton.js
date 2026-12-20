'use client';

import { useState } from 'react';

function copyStyles(source, target) {
  if (source.nodeType !== 1 || target.nodeType !== 1) return;
  const style = window.getComputedStyle(source);
  let css = '';
  for (let i = 0; i < style.length; i += 1) {
    const key = style[i];
    css += `${key}:${style.getPropertyValue(key)};`;
  }
  target.setAttribute('style', css);
  Array.from(source.children).forEach((child, i) => {
    if (target.children[i]) copyStyles(child, target.children[i]);
  });
}

async function inlineImages(root) {
  const images = Array.from(root.querySelectorAll('img'));
  await Promise.all(images.map(async (img) => {
    const src = img.getAttribute('src');
    if (!src || src.startsWith('data:')) return;
    try {
      const response = await fetch(img.src, { mode: 'cors', credentials: 'omit' });
      if (!response.ok) throw new Error('Image unavailable');
      const blob = await response.blob();
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      img.setAttribute('src', data);
    } catch {
      img.removeAttribute('src');
      img.alt = img.alt || 'Image unavailable in saved copy';
    }
  }));
}

export default function SaveImageButton({ targetId, filename = 'atha-inn-document' }) {
  const [busy, setBusy] = useState(false);

  async function save() {
    const source = document.getElementById(targetId);
    if (!source || busy) return;
    setBusy(true);
    let objectUrl = '';
    try {
      const clone = source.cloneNode(true);
      copyStyles(source, clone);
      clone.style.width = `${source.getBoundingClientRect().width}px`;
      clone.style.maxWidth = 'none';
      clone.style.margin = '0';
      await inlineImages(clone);

      const width = Math.ceil(source.scrollWidth || source.getBoundingClientRect().width);
      const height = Math.ceil(source.scrollHeight || source.getBoundingClientRect().height);
      const markup = new XMLSerializer().serializeToString(clone);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xhtml="http://www.w3.org/1999/xhtml" width="${width}" height="${height}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${width}px;min-height:${height}px;background:#fff;">${markup}</div></foreignObject></svg>`;
      objectUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
      const image = new Image();
      image.src = objectUrl;
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error('Could not render this document as an image on this browser.'));
      });
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image export is not supported by this browser.');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.scale(scale, scale);
      context.drawImage(image, 0, 0, width, height);
      const png = await new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not create PNG image.')), 'image/png'));
      const pngUrl = URL.createObjectURL(png);
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `${filename}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(pngUrl), 30000);
    } catch (error) {
      window.alert(error?.message || 'Could not save this document as an image. Try Print / PDF instead.');
    } finally {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setBusy(false);
    }
  }

  return <button type="button" className="btn" onClick={save} disabled={busy}>{busy ? 'Preparing image…' : 'Save as Image'}</button>;
}
