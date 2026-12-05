const gifButton = document.getElementById('gifButton')
const gifPicker = document.getElementById('gifPicker')
const gifSearch = document.getElementById('gifSearch')
const gifStatus = document.getElementById('gifStatus')
const gifResults = document.getElementById('gifResults')
let gifTimer
let gifRequest
let giphyApiKey

function giphyMediaUrl(value) {
    if (typeof value !== 'string' || /\s/.test(value) || !value.startsWith('https://')) return null
    try {
        const url = new URL(value)
        if (!/^media\d*\.giphy\.com$/.test(url.hostname) || url.port || url.username || url.password) return null
        if (!/^\/media\/(?:[\w.-]+\/)+[\w-]+\.(?:gif|webp)$/.test(url.pathname)) return null
        return url.href
    } catch {
        return null
    }
}

function closeGifPicker() {
    clearTimeout(gifTimer)
    gifRequest?.abort()
    gifPicker.hidden = true
    gifButton.setAttribute('aria-expanded', 'false')
    gifResults.replaceChildren()
}

function queueGifSearch(delay) {
    clearTimeout(gifTimer)
    gifRequest?.abort()
    gifResults.replaceChildren()
    gifStatus.textContent = 'Chargement des GIF…'
    gifTimer = setTimeout(() => loadGifs(gifSearch.value.trim()), delay)
}

async function loadGifs(query) {
    const request = new AbortController()
    gifRequest = request
    const { signal } = request
    try {
        if (!giphyApiKey) {
            const config = await fetch(apiUrl('config/giphy'), { signal })
            if (!config.ok) throw new Error('Configuration GIPHY indisponible')
            const { apiKey } = await config.json()
            if (signal.aborted) return
            if (!apiKey) {
                gifStatus.textContent = 'Les GIF seront disponibles dès que la clé GIPHY sera configurée.'
                return
            }
            giphyApiKey = apiKey
        }

        const url = new URL(query ? 'https://api.giphy.com/v1/gifs/search' : 'https://api.giphy.com/v1/gifs/trending')
        url.search = new URLSearchParams({ api_key: giphyApiKey, limit: 18, rating: 'g' })
        if (query) {
            url.searchParams.set('q', query)
            url.searchParams.set('lang', 'fr')
        }
        const response = await fetch(url, { signal })
        if (signal.aborted) return
        if (response.status === 429) {
            gifStatus.textContent = 'Limite GIPHY atteinte. Réessaie plus tard.'
            return
        }
        if (!response.ok) throw new Error('Recherche GIPHY indisponible')
        const { data } = await response.json()
        if (signal.aborted) return

        for (const gif of data) {
            const images = gif.images
            const media = giphyMediaUrl(images?.original?.webp) || giphyMediaUrl(images?.downsized?.url) || giphyMediaUrl(images?.original?.url)
            if (!media) continue

            const preview = new Image()
            preview.src = giphyMediaUrl(images?.fixed_width?.webp) || giphyMediaUrl(images?.fixed_width?.url) || media
            preview.alt = ''
            preview.loading = 'lazy'

            const button = document.createElement('button')
            button.type = 'button'
            button.setAttribute('aria-label', gif.title?.trim() || 'Envoyer ce GIF')
            button.append(preview)
            button.addEventListener('click', () => {
                if (!sendChatContent(media)) return
                closeGifPicker()
                document.querySelector('.input-box').focus()
            })
            gifResults.append(button)
        }
        gifStatus.textContent = gifResults.childElementCount ? '' : 'Aucun GIF trouvé.'
    } catch {
        if (!signal.aborted) gifStatus.textContent = 'Impossible de charger les GIF. Réessaie dans un instant.'
    } finally {
        if (gifRequest === request) gifRequest = null
    }
}

gifButton.addEventListener('click', () => {
    if (!gifPicker.hidden) {
        closeGifPicker()
        return
    }
    gifPicker.hidden = false
    gifButton.setAttribute('aria-expanded', 'true')
    gifSearch.value = ''
    gifSearch.focus()
    queueGifSearch(0)
})

gifSearch.addEventListener('input', () => queueGifSearch(350))
gifPicker.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target === gifSearch) {
        if (!event.isComposing) {
            event.preventDefault()
            queueGifSearch(0)
        }
    } else if (event.key === 'Escape') {
        event.preventDefault()
        closeGifPicker()
        gifButton.focus()
    }
})
