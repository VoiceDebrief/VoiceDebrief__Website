/* A page as each design shows it (issue 052).

   The home page holds two sets of words. Signal shows the page's own, marked
   data-own; the designs on trial show the <template> after them instead,
   less any passage that data-in keeps for another design. website/vd-theme.js
   does that in the browser. This does the same to the text of the file, because
   a test that read it as it stands would find an address, or a promise, that is
   only there in some other design. */

/* The designs on trial, for every test that walks through them. That it is the list
   the site itself goes by is tested in designs.test.mjs. */
export const TRIAL = ['markedup', 'copies', 'reply', 'boil', 'scale', 'talk', 'machine']

/** Take out every element whose opening tag is one that `unwanted` accepts. */
function without (html, unwanted) {
    const open = /<([a-z][\w-]*)\b[^>]*>/g
    for (let m; (m = open.exec(html));) {
        if (!unwanted(m[0])) continue
        const tag = new RegExp(`<(/?)${m[1]}\\b[^>]*>`, 'g')
        tag.lastIndex = m.index
        let depth = 0, t
        do {
            t = tag.exec(html)
            if (!t) throw new Error(`${m[0]} is never closed`)
            depth += t[1] ? -1 : 1
        } while (depth)
        html = html.slice(0, m.index) + html.slice(tag.lastIndex)
        open.lastIndex = m.index
    }
    return html
}

/** { signal, markedup, copies … }: the page's HTML in each. */
export function versions (html) {
    html = html.replace(/<!--[\s\S]*?-->/g, '')
    const all = { signal: html.replace(/<template>[\s\S]*?<\/template>/g, '') }
    const shared = without(html.replace(/<\/?template>/g, ''), tag => /\sdata-own[\s>]/.test(tag))
        .replace(/\bid="[^"]*"(\s+)data-trial-id="([^"]*)"/g, 'id="$2"')
    for (const d of TRIAL) all[d] = without(shared, tag => {
        const only = /\sdata-in="([^"]*)"/.exec(tag)
        return !!only && !only[1].split(' ').includes(d)
    })
    return all
}

/** The footer they share. Its words and links are in the component, not in
    any page: { links: [[address, label], …], html }. */
export function sharedFooter (js) {
    const groups = /export const GROUPS = (\[[\s\S]*?\n\])\n/.exec(js)[1]
    return { links: [...groups.matchAll(/\[(?:'([^']+)'|CODE), '([^']+)'/g)].map(m => [m[1] ?? /const CODE = '([^']+)'/.exec(js)[1], m[2]]),
        html: /<footer[\s\S]*<\/footer>/.exec(js)[0] }
}

/** What a reader reads, on one line, with straight quotes. */
export const words = (html) => html.replace(/<(style|script)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim()
