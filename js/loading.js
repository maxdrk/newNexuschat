function waitForData() {
    const idUser = Number(localStorage.getItem('idUser'))

    if (!Number.isInteger(idUser) || idUser <= 0) {
        window.location.replace('../index.html')
        return
    }

    const duration = 2000
    document.querySelector('.progress-fill').style.setProperty('--loading-duration', `${duration}ms`)
    setTimeout(() => window.location.replace('dashboard.html'), duration)
}

waitForData()
