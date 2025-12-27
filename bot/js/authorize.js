import * as OAuth2 from '../../modules/twitch/oauth2'

function alternativeFlow(client, element) {
    const tokenDialog = element.querySelector('dialog.token')
    element.querySelector('a.twitch').addEventListener('click', event => {
        tokenDialog.showModal()
        window.invokeNative('openUrl',
            OAuth2.authorize(
                `${location.origin}${location.pathname}`, /** @todo external website */
                client.client_id,
                client.scopes
            )
        )
    })
    const errorElement = tokenDialog.querySelector('form div.error')
    tokenDialog.querySelector('form').addEventListener('submit', event => {
        event.preventDefault()
        const {target: [input, submit]} = event
        const {value: token} = input
        if (
            !token
            || token === 'Bearer '
            || !token.startsWith('Bearer ')
        ) return errorElement.innerText = 'Invalid authorization token'
        submit.disabled = true
        submit.value = 'Validating...'
        OAuth2.validate(token).then(response => {
            submit.value = 'Connect'
            input.addEventListener('input', () => submit.disabled = false, {once: true})
            if (response.status)
                return errorElement.innerText = `${response.status} - ${response.message}`
            localStorage.setItem('tts_twitch_token', token)
            location.reload()
        })
    })
}

export default function(client, error) {
    const element = document.importNode(
        document.head.querySelector('template#authorize').content,
        true
    )

    if (error)
        element.querySelector('div.error').innerText = error

    if (window.invokeNative)
        alternativeFlow(client, element)
    else
        element.querySelector('a.twitch').href =
            OAuth2.authorize(
                `${location.origin}${location.pathname}`,
                client.client_id,
                client.scopes
            )

    document.body.replaceChildren(element)
}