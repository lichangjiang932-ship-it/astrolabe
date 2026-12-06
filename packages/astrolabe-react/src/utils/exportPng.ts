/**
 * 把 SVG 盘面导出为 PNG 图片。
 *
 * 做法：序列化当前 SVG → 交给 <img> 渲染 → 画到 canvas → 下载。
 * 盘面用的是呈现属性（presentation attributes）而非外部 CSS，
 * 因此脱离页面也能正确渲染。
 */
function serializeSvg(svg: SVGSVGElement, size?: number): Blob {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  if (size !== undefined) {
    clone.setAttribute('width', String(size));
    clone.setAttribute('height', String(size));
  }
  clone.style.removeProperty('max-width');
  return new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml;charset=utf-8' });
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function exportSvg(svg: SVGSVGElement, filename: string): void {
  downloadBlob(serializeSvg(svg), filename);
}

export async function exportSvgToPng(
  svg: SVGSVGElement,
  filename: string,
  size = 1600,
): Promise<void> {
  const url = URL.createObjectURL(serializeSvg(svg, size));

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('SVG 转换为图片失败'));
      img.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('当前浏览器不支持 Canvas');

    const background = getComputedStyle(svg).backgroundColor;
    if (background && background !== 'rgba(0, 0, 0, 0)') {
      context.fillStyle = background;
      context.fillRect(0, 0, size, size);
    }
    context.drawImage(image, 0, 0, size, size);

    const png = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error('PNG 生成失败'));
      }, 'image/png');
    });

    downloadBlob(png, filename);
  } finally {
    URL.revokeObjectURL(url);
  }
}
