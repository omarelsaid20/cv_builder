/* gives a file to the person, through the downloads of the browser */
export function save(file: Blob, name: string): void {
  const link = document.createElement('a'), to = URL.createObjectURL(file);
  link.href = to; link.download = name;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(to), 60_000);
}
