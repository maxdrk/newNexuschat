let ws = null
let conversationRequest = 0
let currentToUser = null

function openConversation(idContact, usernameContact) {
    const idUser = Number(localStorage.getItem('idUser'))
    idContact = Number(idContact)
    if (!Number.isInteger(idUser) || !Number.isInteger(idContact) || idUser <= 0 || idContact <= 0) {
        console.error('Identifiants invalides pour créer la conversation:', { idUser, idContact })
        alert('Impossible d’ouvrir la conversation : identifiant utilisateur invalide. Reconnecte-toi puis réessaie.')
        return
    }
    const request = ++conversationRequest
    if (ws) {
        ws.close()
        ws = null
    }

    currentToUser = idContact
    setChatStatus('Connexion…')

    const xhr = new XMLHttpRequest()
    xhr.open('POST', apiUrl('conversations/create'))
    xhr.setRequestHeader('content-type', 'application/json')
    xhr.onload = function() {
        if (request !== conversationRequest) return
        if (xhr.status === 200) {
            const result = JSON.parse(xhr.responseText)
            updatePartnerBar(usernameContact, idContact)
            loadHistory(result.convId, request)
            connectWebSocket(result.convId, idUser)
        } else {
            console.error('Création de conversation échouée:', xhr.status, xhr.responseText)
            let detail = 'Erreur inconnue'
            try {
                detail = JSON.parse(xhr.responseText).detail || detail
            } catch (_) {}
            setChatStatus('Conversation indisponible.')
            alert(`Impossible d’ouvrir la conversation (${xhr.status}) : ${detail}`)
        }
    }
    xhr.onerror = function() {
        if (request !== conversationRequest) return
        setChatStatus('API indisponible.')
        console.error('API inaccessible pendant la création de conversation')
        alert('Impossible de joindre l’API. Vérifie la configuration et que le serveur Python est démarré.')
    }
    xhr.send(JSON.stringify({ idUser1: idUser, idUser2: idContact }))
}

function connectWebSocket(convId, idUser) {
    const pseudo = localStorage.getItem('username')
    const socket = new WebSocket(apiWebSocketUrl(`conversations/ws/${convId}/${idUser}/${encodeURIComponent(pseudo)}`))
    ws = socket

    socket.onopen = () => {
        if (ws === socket) setChatStatus('', true)
    }
    socket.onmessage = event => {
        if (ws === socket) appendMessage(JSON.parse(event.data))
    }
    socket.onclose = socket.onerror = () => {
        if (ws === socket) setChatStatus('Connexion interrompue. Rouvre la conversation pour réessayer.')
    }
}

function loadHistory(convId, request) {
    const xhr = new XMLHttpRequest()
    xhr.open('GET', apiUrl(`conversations/history/${convId}`))
    xhr.onload = function() {
        if (request !== conversationRequest || xhr.status !== 200) return
        const container = document.getElementById('messages')
        const history = document.createDocumentFragment()
        JSON.parse(xhr.responseText).forEach(message => history.appendChild(renderMessage(message)))
        container.prepend(history)
        container.scrollTop = container.scrollHeight
    }
    xhr.send()
}

function sendMessage() {
    const input = document.querySelector('.input-box')
    const contenu = input.value.trim()
    if (sendChatContent(contenu)) input.value = ''
}

function sendChatContent(contenu) {
    if (!contenu || ws?.readyState !== WebSocket.OPEN) return false

    const now = new Date()
    const heure = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

    ws.send(JSON.stringify({
        contenu: contenu,
        toUser: currentToUser,
        heure: heure
    }))

    return true
}

function appendMessage(msg) {
    const container = document.getElementById('messages')
    container.appendChild(renderMessage(msg))
    container.scrollTop = container.scrollHeight
}

function renderMessage(msg) {
    const row = document.createElement('article')
    row.className = 'msg-row'
    row.classList.toggle('outgoing', msg.auteur === localStorage.getItem('username'))

    const header = document.createElement('div')
    header.className = 'msg-header'
    const author = document.createElement('span')
    author.className = 'msg-author'
    author.textContent = msg.auteur
    const time = document.createElement('span')
    time.textContent = msg.heure
    header.append(author, time)

    const content = document.createElement('div')
    content.className = 'msg-text'
    const gif = giphyMediaUrl(msg.contenu)
    if (gif) {
        const image = new Image()
        image.className = 'message-gif'
        image.alt = 'GIF GIPHY'
        image.addEventListener('error', () => {
            content.textContent = 'GIF indisponible'
        }, { once: true })
        image.src = gif
        image.addEventListener('load', () => {
            const container = row.parentElement
            if (container && container.scrollHeight - container.scrollTop - container.clientHeight <= image.offsetHeight + 20) {
                container.scrollTop = container.scrollHeight
            }
        }, { once: true })
        content.append(image)
    } else {
        content.textContent = msg.contenu
    }
    row.append(header, content)
    return row
}

function setChatStatus(message, canSend = false) {
    const status = document.getElementById('chatStatus')
    status.textContent = message
    status.hidden = !message
    document.querySelector('.send-button').disabled = !canSend
    document.getElementById('gifButton').disabled = !canSend
    if (!canSend) closeGifPicker()
}

function updatePartnerBar(username, idContact) {
    document.getElementById('welcomeScreen').hidden = true
    document.getElementById('messages').replaceChildren()
    for (const id of ['messages', 'partnerBar', 'composer']) {
        document.getElementById(id).hidden = false
    }
    document.getElementById('partnerName').textContent = username
    const image = new Image()
    image.src = getAvatar(username)
    image.alt = ''
    document.getElementById('partnerAvatar').replaceChildren(image)
    document.querySelectorAll('.contact-item').forEach(button => {
        const active = Number(button.dataset.contactId) === idContact
        button.classList.toggle('active', active)
        if (active) button.setAttribute('aria-current', 'true')
        else button.removeAttribute('aria-current')
    })
    document.body.classList.add('conversation-open')
}

function showContactList() {
    closeGifPicker()
    document.body.classList.remove('conversation-open')
    document.querySelector('.contact-item.active')?.focus()
}

const composer = document.getElementById('composer')
composer.addEventListener('submit', event => {
    event.preventDefault()
    sendMessage()
})
composer.querySelector('textarea').addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault()
        sendMessage()
    }
})
