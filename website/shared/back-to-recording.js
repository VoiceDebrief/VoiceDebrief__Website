/* "Go back to your recording", at the end of the key guide (issue 052).

   The tool opens the guide in a tab of its own, because the recording lives in
   the page that holds it and leaving that page loses it. So the way back is to
   close this tab, not to open the tool a second time without the recording.

   A browser lets a page close its own tab only when nothing else has been opened
   in it. When it will not, or when the guide was reached some other way, the
   link does what it says it does: it goes to the tool. */

document.addEventListener('click', (e) => {
    const link = e.target.closest?.('[data-back]')
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return
    let from = null
    try { from = new URL(document.referrer) } catch { /* typed in, or opened from a bookmark */ }
    if (history.length !== 1 || from?.origin !== location.origin || !/^\/($|app\/)/.test(from.pathname)) return
    e.preventDefault()
    window.close()
    setTimeout(() => {
        if (document.querySelector('.back-note')) return
        const note = Object.assign(document.createElement('p'), { className: 'back-note', textContent: 'Your recording is still open in the other tab. You can close this one.' })
        note.setAttribute('role', 'status')
        link.parentElement.append(note)
    }, 200)
})
