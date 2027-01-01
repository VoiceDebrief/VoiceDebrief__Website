/* The worked example, as a scripted model's answers (issue 052).

   The user guide's first pictures were of a recording that says "this is me
   recording a voice memo that we can use in our tests", which shows a reader
   nothing about what the tool is for. The designs on trial are illustrated
   with the example the home page uses: the same words, from the file the free
   sample plays (website/app/demo.js), so the guide, the home page and the sample
   can never tell three different stories.

   Only what the sample has no need for is written here: the drawing, a question
   and its answer, and the debrief in Portuguese. */

import { DEMO_TRANSCRIPT, DEMO_SUMMARY, DEMO_FACTS_RAW } from '../../website/app/demo.js'

/* The home page's illustration, with its colours written in: a drawing that comes
   back from a model carries its own. */
const box = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}"/>`
const say = (x, y, size, words, fill = '#1d1b2e', weight = 400) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}">${words}</text>`
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 330" font-family="Helvetica, Arial, sans-serif">' +
    box(0, 0, 480, 330, '#fff') + say(18, 36, 25, 'Thursday call: three items', '#1d1b2e', 700) +
    box(18, 54, 262, 118, '#ffe45c') + say(32, 80, 19, 'Notice period', '#1d1b2e', 700) +
    box(32, 91, 112, 28, '#fff') + say(41, 111, 18, '30 days') +
    box(32, 127, 224, 32, '#1d1b2e') + say(41, 150, 20, '60 days requested', '#fff', 700) +
    box(18, 184, 262, 128, '#a9dcff') + say(32, 210, 19, 'Migration, split in two', '#1d1b2e', 700) +
    box(32, 222, 112, 76, '#fff') + say(42, 248, 16, 'This weekend') + say(42, 278, 21, 'read-only', '#1d1b2e', 700) +
    box(152, 222, 114, 76, '#fff') + say(162, 248, 16, 'Next weekend') + say(162, 278, 21, 'writes', '#1d1b2e', 700) +
    box(292, 54, 170, 150, '#ffb8d2') + say(306, 82, 19, 'Q4 contractors', '#1d1b2e', 700) +
    say(305, 138, 37, '£11,000', '#1d1b2e', 700) + say(306, 170, 20, 'over, roughly') +
    box(292, 216, 170, 96, '#1d1b2e') + say(306, 246, 19, 'Reply before', '#fff') + say(305, 290, 38, 'Friday', '#fff', 700) +
    '</svg>'

const IN_PORTUGUESE =
`## Pontos principais

- **Contrato Nakamura:** os advogados aceitam a cláusula de indemnização. A outra parte quer 60 dias de pré-aviso, em vez de 30, e quem fala inclina-se a aceitar.
- **Migração:** a API de exportação atingiu o limite a cerca de 40%. A Priya propõe dividir: só leitura neste fim de semana, escritas no seguinte.
- **Orçamento do 4.º trimestre:** cerca de £11.000 acima nos contratados.

## Ações

- [tu] Combinar com o Marcus o texto para os clientes
- [tu] Rever os valores reais e responder antes de sexta-feira`

export const QUESTION = 'What do I need to do before Friday?'
export const TRANSLATE = 'Put the debrief into Portuguese.'

export const EXAMPLE = {
    /* As long as the home page says the call is. The file that stands in for it is twelve
       seconds long, and a page that says how long a thing takes to hear would say that
       every word of it takes longer to read. */
    seconds: 97,
    name: 'Thursday call.opus',
    // Dollars, and about what a real run of this length costs (demo.js has the same).
    costs: { transcript: 0.0032, summary: 0.0058, svg: 0.0140 },
    transcript: DEMO_TRANSCRIPT, summary: DEMO_SUMMARY, facts: DEMO_FACTS_RAW, svg: SVG,
    chat: (last) => /portuguese/i.test(last) ? '```tool\n' + JSON.stringify({ action: 'update_summary', params: { text: IN_PORTUGUESE } }) + '\n```'
        : /TOOL RESULT/.test(last) ? 'Done. The debrief is in Portuguese now, and the original is still there.'
        : 'Look at the Q4 contractor actuals and reply: the note says you’re about £11,000 over. '
          + 'You also need to agree the wording for customers with Marcus, but it gives no deadline for that.',
}
