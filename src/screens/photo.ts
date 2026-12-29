/* A photo from the device, as a small square for the CV. */
const LARGEST = 480;

/* Browsers turn a photo that lies on its side by themselves. Throws when this browser cannot read the file. */
export async function photoFrom(file: Blob): Promise<string> {
  const image = new Image(), url = URL.createObjectURL(file);
  try {
    await new Promise((done, fail) => { image.onload = done; image.onerror = fail; image.src = url; });
    const { naturalWidth: wide, naturalHeight: high } = image, side = Math.min(wide, high), size = Math.min(LARGEST, side), canvas = document.createElement('canvas');
    if (!size) throw new Error('This picture has no size');
    canvas.width = canvas.height = size;
    const paper = canvas.getContext('2d')!;
    paper.fillStyle = '#fff';                // a JPEG has no see-through parts
    paper.fillRect(0, 0, size, size);
    paper.drawImage(image, (wide - side) / 2, (high - side) / 3, side, side, 0, 0, size, size);      // a face is above the middle
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally { URL.revokeObjectURL(url); }
}
