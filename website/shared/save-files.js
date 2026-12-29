/* Saving what a run produced, as files (issue 052, the plan's fifth change).

   People pay for these results, and until now the home page let them copy one of
   the four. Everything here happens in the browser: a file is made from text the
   page already holds and handed to the browser's own download.

   ONE FILE PER PRESS. Several downloads in a row are what an iPhone refuses, so
   "save all" is a single .zip. The archive is stored, not compressed: the picture
   is already compressed and the rest is a few kilobytes of text, which makes the
   whole writer sixty lines instead of a library. */

/* What the files are called: the recording's own name, without its extension and
   without the characters a file system will not take. */
export function baseName (name) {
    const clean = String(name || '').replace(/\.[a-z0-9]{2,5}$/i, '')
        .replace(/[\u0000-\u001f\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+/, '')
    return clean.slice(0, 80).trim() || 'voice note'
}

/* The mark at the front tells a phone's file preview that this is UTF-8. Without
   it, some show the pound sign and the dashes as two or three odd characters. */
export const textFile = (text) => new Blob(['\ufeff' + String(text ?? '').trim() + '\n'], { type: 'text/plain;charset=utf-8' })

/* A picture arrives as a data: address, in whatever format its model chose. */
export function pictureFile ({ image, svg } = {}) {
    if (image) {
        const m = /^data:(image\/([a-z0-9.+-]+))(;base64)?,(.*)$/is.exec(image)
        if (!m) return null
        const raw = m[3] ? atob(m[4]) : decodeURIComponent(m[4])
        const bytes = Uint8Array.from(raw, c => c.charCodeAt(0))
        const kind = m[2].toLowerCase()
        return { blob: new Blob([bytes], { type: m[1] }), ext: { jpeg: 'jpg', 'svg+xml': 'svg' }[kind] || kind }
    }
    return svg ? { blob: new Blob([svg], { type: 'image/svg+xml' }), ext: 'svg' } : null
}

export function download (blob, name) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = name
    document.body.append(a)
    a.click()
    a.remove()
    // Not at once: Safari reads the address after the click has returned.
    setTimeout(() => URL.revokeObjectURL(a.href), 60000)
    return { name, size: blob.size }
}

/* ── the archive ───────────────────────────────────────────────────────── */

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1
    return n >>> 0
})
function crc32 (bytes) {
    let c = 0xffffffff
    for (let i = 0; i < bytes.length; i++) c = TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8)
    return (c ^ 0xffffffff) >>> 0
}

/** `files` is [{ name, blob }]. Names are written as UTF-8 and say so. */
export async function zip (files, now = new Date()) {
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()
    const parts = [], index = []
    let at = 0
    const record = (size, fill) => { const v = new DataView(new ArrayBuffer(size)); fill(v); return new Uint8Array(v.buffer) }
    for (const f of files) {
        const name = new TextEncoder().encode(f.name)
        const data = new Uint8Array(await f.blob.arrayBuffer())
        // The part both records share: version, flags (UTF-8), method (stored),
        // time, date, checksum, two sizes and the length of the name.
        const common = (v, o) => {
            v.setUint16(o, 20, true); v.setUint16(o + 2, 0x0800, true); v.setUint16(o + 4, 0, true)
            v.setUint16(o + 6, time, true); v.setUint16(o + 8, date, true); v.setUint32(o + 10, crc32(data), true)
            v.setUint32(o + 14, data.length, true); v.setUint32(o + 18, data.length, true); v.setUint16(o + 22, name.length, true)
        }
        const head = record(30, v => { v.setUint32(0, 0x04034b50, true); common(v, 4) })
        const entry = record(46, v => { v.setUint32(0, 0x02014b50, true); v.setUint16(4, 20, true); common(v, 6); v.setUint32(42, at, true) })
        parts.push(head, name, data)
        index.push(entry, name)
        at += head.length + name.length + data.length
    }
    const size = index.reduce((n, p) => n + p.length, 0)
    const end = record(22, v => {
        v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true)
        v.setUint32(12, size, true); v.setUint32(16, at, true)
    })
    return new Blob([...parts, ...index, end], { type: 'application/zip' })
}
