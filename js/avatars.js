function getAvatar(seed) {
    return avatarUrl(seed)
}

function setAvatar(elementId, seed) {
    const el = document.getElementById(elementId)
    if (!el) return

    const cached = localStorage.getItem('avatar')
    if (cached) {
        el.innerHTML = `<img src="${cached}" style="width:100%;height:100%;object-fit:cover;" alt="${seed}">`
        return
    }

    fetch(getAvatar(seed))
        .then(r => r.blob())
        .then(blob => {
            const reader = new FileReader()
            reader.onloadend = () => {
                const base64 = reader.result
                localStorage.setItem('avatar', base64)
                el.innerHTML = `<img src="${base64}" style="width:100%;height:100%;object-fit:cover;" alt="${seed}">`
                saveAvatarToDB(base64)
            }
            reader.readAsDataURL(blob)
        })
}

function saveAvatarToDB(base64) {
    const idUser = parseInt(localStorage.getItem('idUser'))
    if (!idUser) return
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', apiUrl('avatar/setAvatar'))
    xhr.setRequestHeader('content-type', 'application/json')
    xhr.send(JSON.stringify({ idUser: idUser, avatar: base64 }))
}
