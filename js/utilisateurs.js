let searchTimeout = null

function renderContacts(contacts) {
    const container = document.getElementById('contactList')
    if (!container) return

    container.replaceChildren()
    if (!contacts?.length) {
        const empty = document.createElement('p')
        empty.className = 'contact-empty'
        empty.textContent = 'Aucun contact pour le moment.'
        container.appendChild(empty)
        return
    }

    for (const contact of contacts) {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'contact-item'
        button.dataset.contactId = contact.idContact
        button.addEventListener('click', () => openConversation(contact.idContact, contact.contact))

        const avatar = document.createElement('span')
        avatar.className = 'c-avatar'
        const image = new Image()
        image.src = getAvatar(contact.contact)
        image.alt = ''
        avatar.appendChild(image)

        const name = document.createElement('span')
        name.className = 'c-name'
        name.textContent = contact.contact
        button.append(avatar, name)
        container.appendChild(button)
    }
}

function searchDebounce(query) {
    clearTimeout(searchTimeout)
    if (query.trim() === '') {
        document.getElementById('searchResults').innerHTML = ''
        return
    }
    searchTimeout = setTimeout(() => selectUser(query), 400)
}

function loadForm() {
    const panel = document.getElementById('selectUser')
    if (panel.style.display === 'block') {
        panel.style.display = 'none'
        panel.innerHTML = ''
        return
    }
    panel.innerHTML = `
        <div class="search-contact-panel">
            <div class="search-contact-title">
                <i class="ti ti-user-search"></i> Rechercher un utilisateur
                <button type="button" class="icon-button search-close" aria-label="Fermer la recherche" onclick="loadForm()">✕</button>
            </div>
            <div class="search-contact-body">
                <input
                    class="input-win98"
                    type="text"
                    id="searchInput"
                    placeholder="Pseudo..."
                    oninput="searchDebounce(this.value)"
                />
                <div id="searchResults" class="search-results"></div>
            </div>
        </div>
    `
    panel.style.display = 'block'
    document.getElementById('searchInput').focus()
}

function renderSearchResults(users) {
    const container = document.getElementById('searchResults')
    if (!container) return

    if (!users || users.length === 0 || users[0] === false || users[0] === null) {
        container.innerHTML = '<div class="search-empty">Aucun utilisateur trouvé</div>'
        return
    }

    const currentUser = localStorage.getItem('username')

    container.innerHTML = users
        .filter(u => u.pseudo !== currentUser)
        .map(u => `
            <div class="search-result-row">
                <div class="c-avatar" style="overflow:hidden;"><img src="${getAvatar(u.pseudo)}" style="width:100%;height:100%;object-fit:cover;" alt="${u.pseudo}"></div>
                <span class="search-result-name">${u.pseudo}</span>
                <button class="btn-win98 btn-add" onclick="createDemande(${u.id}, this)">
                    <i class="ti ti-user-plus"></i> Ajouter
                </button>
            </div>
        `).join('')
}

function loadNotifications() {
    const panel = document.getElementById('notifications')
    if (panel.style.display === 'block') {
        panel.style.display = 'none'
        panel.innerHTML = ''
        return
    }

    panel.innerHTML = `
        <div class="search-contact-panel">
            <div class="search-contact-title">
                <i class="ti ti-bell"></i> Notifications
                <button type="button" class="icon-button search-close" aria-label="Fermer les notifications" onclick="loadNotifications()">✕</button>
            </div>
            <div id="notifList" class="search-results">
                <div class="search-empty">Chargement...</div>
            </div>
        </div>
    `
    panel.style.display = 'block'

    getDemandes(renderNotifications)
}

function renderNotifications(demandes) {
    const container = document.getElementById('notifList')
    if (!container) return

    if (!demandes || demandes.length === 0 || demandes[0] === false || demandes[0] === null) {
        container.innerHTML = '<div class="search-empty">Aucune notification</div>'
        return
    }

    container.innerHTML = demandes.map(d => {
                const isReceived = d.idTo === Number(localStorage.getItem('idUser'))
                const isPending = d.status === 'pending'
                return `
            <div class="notif-row">
                <div class="notif-text">
                    ${isReceived
                        ? `<b>${d.expediteur}</b> souhaite vous ajouter`
                        : `Demande envoyée à <b>${d.destinataire}</b>`}
                </div>
                ${isReceived && isPending ? `
                <div class="notif-actions">
                    <button class="btn-win98" onclick="acceptDemande(${d.idDemande})">✓</button>
                    <button class="btn-win98 btn-danger" onclick="refuserDemande(${d.idDemande})">✕</button>
                </div>` : `<span class="notif-pending">${d.status === 'accepted' ? 'Acceptée' : d.status === 'refused' ? 'Refusée' : 'En attente'}</span>`}
            </div>
        `
    }).join('')
}

function acceptDemande(idDemande) {
    updateStatusDemande(idDemande, 'accepted', () => {
        getContacts()
        getDemandes(renderNotifications)
    })
}

function refuserDemande(idDemande) {
    updateStatusDemande(idDemande, 'refused', () => {
        getDemandes(renderNotifications)
    })
}
