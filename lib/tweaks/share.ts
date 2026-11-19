// Share links: the changed values as deflated JSON in base64url, in the URL hash after `#tw=`.

const toB64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const fromB64url = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream)
  return new Uint8Array(await new Response(out).arrayBuffer())
}

/** Encodes values for a `#tw=` hash. */
export async function encodeShare(values: Record<string, unknown>): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(values))
  return toB64url(await pipe(json, new CompressionStream('deflate-raw')))
}

/** Decodes a `#tw=` payload, or null when it is not one. */
export async function decodeShare(payload: string): Promise<Record<string, unknown> | null> {
  try {
    const bytes = await pipe(fromB64url(payload), new DecompressionStream('deflate-raw'))
    const data: unknown = JSON.parse(new TextDecoder().decode(bytes))
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : null
  } catch {
    return null
  }
}
