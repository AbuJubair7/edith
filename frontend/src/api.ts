const BASE_URL = '';

/**
 * Streams the chat response from the backend word-by-word.
 * The backend sends plain text via res.write() chunks.
 * We read those chunks using the Fetch ReadableStream API.
 *
 * @param onChunk - called with each piece of text as it arrives
 */
export async function streamChatMessage(
  name: string,
  message: string,
  onChunk: (chunk: string) => void
): Promise<void> {
  const response = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, message }),
  });

  if (!response.ok) {
    // Backend sent an error (e.g. 400/500 with JSON body)
    const text = await response.text().catch(() => '');
    throw new Error(text || `Server error: ${response.status}`);
  }

  if (!response.body) {
    throw new Error('No response body — streaming not supported.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  // Read chunks until the stream is done
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    // Decode the Uint8Array bytes into a string
    const chunk = decoder.decode(value, { stream: true });
    onChunk(chunk);
  }
}

/**
 * Uploads a file (PDF/Text) to the backend
 */
export async function uploadFile(file: File): Promise<{ chunkCount?: number; error?: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(errorText || `Server error: ${response.status}`);
  }

  return await response.json();
}
