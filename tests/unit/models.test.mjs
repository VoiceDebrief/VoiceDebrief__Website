/* The daily model check (issue 052): what it finds in the code, and what it calls
   a problem. The list itself is OpenRouter's and is only asked for by the check. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sourceFiles, modelsIn, verdicts, DAYS } from '../../scripts/check_models.mjs'

const makers = new Set(['google', 'openai', 'anthropic'])

test('it finds the models the site really asks for, in the files that name them', () => {
    const used = modelsIn(sourceFiles(), makers)
    const named = (id, file) => assert.ok(used.get(id)?.includes(file), `${id} in ${file}: ${JSON.stringify([...used])}`)
    named('google/gemini-3.5-flash', 'app/workflows/standard.json')
    named('google/gemini-3.1-flash-image', 'app/infographic.js')
    named('google/gemini-3.8-flash-tts', 'tools/text-to-speech/tts-tool.js')
    named('openai/gpt-5-mini', 'app/chat.js')
    assert.equal(used.has('openai/gpt-audio'), false, 'a name kept for old scripts is not one we send')
})

test('a comment, a file type and an old component version are not models in use', () => {
    const files = new Map([['a.js', "/* 'google/gone' */\n// 'google/gone-too'\nconst t = 'audio/ogg', u = 'https://openrouter.ai/x', m = \"google/here\""],
                           ['b.json', '{"model": "openai/there"}']])
    assert.deepEqual([...modelsIn(files, makers).keys()], ['google/here', 'openai/there'])
    assert.deepEqual([...sourceFiles().keys()].filter(f => /vd-workflow/.test(f)).length, 1, 'one version of the tool is live')
})

test('gone, ending soon and ended are problems; a distant end date is not', () => {
    const now = new Date('2026-12-29T12:00:00Z')
    const on = (days) => new Date(now.getTime() + days * 864e5).toISOString().slice(0, 10)
    const listed = new Map([['a/fine', {}], ['a/far', { expiration_date: on(DAYS + 5) }],
                            ['a/soon', { expiration_date: on(DAYS - 5) }], ['a/ended', { expiration_date: on(-3) }]])
    const used = new Map(['a/fine', 'a/far', 'a/soon', 'a/ended', 'a/gone'].map(id => [id, ['x.js']]))
    const ok = Object.fromEntries(verdicts(used, listed, now).map(v => [v.id, v.ok]))
    assert.ok(DAYS >= 30, 'a month is the least anybody needs to change a model and try it')
    assert.deepEqual(ok, { 'a/fine': true, 'a/far': true, 'a/soon': false, 'a/ended': false, 'a/gone': false })
})
