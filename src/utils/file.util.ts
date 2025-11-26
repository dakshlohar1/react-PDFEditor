export const copyArrayBuffer = (originalBuffer: ArrayBuffer) => {
  // Create a new ArrayBuffer with the same byte length as the original
  const newBuffer = new ArrayBuffer(originalBuffer.byteLength);

  // Create TypedArray views for both the original and new buffers
  const originalView = new Uint8Array(originalBuffer);
  const newView = new Uint8Array(newBuffer);

  // Copy the data from the original buffer to the new buffer
  newView.set(originalView);

  return newBuffer;
};
