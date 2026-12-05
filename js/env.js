// Configuration publique du front. N'y mets aucun mot de passe ni jeton.
const frontendEnv = Object.freeze({
    apiBaseUrl: 'http://localhost:8000/',
    webSocketBaseUrl: '', // Vide pour reprendre l'adresse de l'API en ws:// ou wss://.
    avatarBaseUrl: 'https://api.dicebear.com/9.x/thumbs/svg'
})

function resolveEndpoint(baseUrl, path) {
    const base = new URL(baseUrl, window.location.href)
    if (!base.pathname.endsWith('/')) base.pathname += '/'
    return new URL(path.replace(/^\/+/, ''), base)
}

function apiUrl(path) {
    return resolveEndpoint(frontendEnv.apiBaseUrl, path).href
}

function apiWebSocketUrl(path) {
    const url = resolveEndpoint(frontendEnv.webSocketBaseUrl || frontendEnv.apiBaseUrl, path)
    if (url.protocol === 'https:') url.protocol = 'wss:'
    if (url.protocol === 'http:') url.protocol = 'ws:'
    return url.href
}

function avatarUrl(seed) {
    const url = new URL(frontendEnv.avatarBaseUrl)
    url.searchParams.set('seed', seed)
    return url.href
}
