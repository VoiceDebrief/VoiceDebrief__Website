/* Unit tests — shared/save-files.js (issue 052): what a person takes away from a
   run. The archive is written by hand, so it is opened here by somebody else's
   reader: Python's, which checks every record and every checksum. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { baseName, textFile, pictureFile, zip } from '../../website/shared/save-files.js'

const bytes = async (blob) => Buffer.from(await blob.arrayBuffer())

test('files are named after the recording, without what a file system refuses', () => {
    assert.equal(baseName('Thursday call.opus'), 'Thursday call')
    assert.equal(baseName('PTT-20261229-WA0004.ogg'), 'PTT-20261229-WA0004')
    assert.equal(baseName('a/b\\c:d*e?"f<g>h|i.m4a'), 'a b c d e f g h i')
    assert.equal(baseName('...hidden.mp3'), 'hidden')
    assert.equal(baseName(''), 'voice note')
    assert.equal(baseName(undefined), 'voice note')
    assert.equal(baseName('Reunião com a Inês.m4a'), 'Reunião com a Inês', 'accents are fine')
    assert.ok(baseName('x'.repeat(300) + '.wav').length <= 80)
})

test('text says that it is UTF-8, so a phone shows a pound sign as one', async () => {
    const b = await bytes(textFile('  £20 — não\n\n'))
    assert.deepEqual([...b.subarray(0, 3)], [0xef, 0xbb, 0xbf])
    assert.equal(b.subarray(3).toString('utf8'), '£20 — não\n')
})

test('a picture keeps the format its model chose', async () => {
    const png = pictureFile({ image: 'data:image/png;base64,' + Buffer.from('PNGBYTES').toString('base64') })
    assert.equal(png.ext, 'png')
    assert.equal(png.blob.type, 'image/png')
    assert.equal((await bytes(png.blob)).toString(), 'PNGBYTES')
    assert.equal(pictureFile({ image: 'data:image/jpeg;base64,AAAA' }).ext, 'jpg')
    assert.equal(pictureFile({ image: 'data:image/svg+xml,%3Csvg%3E' }).ext, 'svg')
    assert.equal(pictureFile({ svg: '<svg/>' }).ext, 'svg')
    assert.equal(pictureFile({ image: 'https://example.com/a.png' }), null, 'an address is not a picture')
    assert.equal(pictureFile({}), null)
    assert.equal(pictureFile(), null)
})

test('another program can open the archive and finds every file whole', async () => {
    const big = Buffer.alloc(70000, 0x5a)
    const made = await zip([
        { name: 'Reunião - debrief.txt', blob: textFile('Contract: 60 days') },
        { name: 'Reunião - infographic.png', blob: new Blob([big]) },
        { name: 'empty.txt', blob: new Blob([]) },
    ], new Date(2026, 11, 29, 14, 30, 10))
    assert.equal(made.type, 'application/zip')
    const dir = mkdtempSync(path.join(tmpdir(), 'vd-zip-'))
    try {
        const file = path.join(dir, 'a.zip')
        writeFileSync(file, await bytes(made))
        const read = JSON.parse(execFileSync('python3', ['-I', '-c', `
import json, sys, zipfile
z = zipfile.ZipFile(sys.argv[1])
print(json.dumps({'bad': z.testzip(), 'files': [[i.filename, i.file_size, list(i.date_time)] for i in z.infolist()],
                  'text': z.read(z.infolist()[0]).decode('utf-8-sig')}))`, file], { encoding: 'utf8' }))
        assert.equal(read.bad, null, 'no checksum is wrong')
        assert.deepEqual(read.files.map(f => f[0]), ['Reunião - debrief.txt', 'Reunião - infographic.png', 'empty.txt'])
        assert.deepEqual(read.files.map(f => f[1]), [21, 70000, 0])
        assert.deepEqual(read.files[0][2], [2026, 12, 29, 14, 30, 10])
        assert.equal(read.text, 'Contract: 60 days\n')
    } finally { rmSync(dir, { recursive: true, force: true }) }
})
