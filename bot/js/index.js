import './message'

import {client} from './twitch'

import * as OAuth2 from '../../modules/twitch/oauth2'

import {default as authorize} from './authorize'

const response = OAuth2.response()

if (response && !client.token)
    localStorage.setItem('tts_twitch_token', client.token = response.token)

if (client.token)
    OAuth2.validate(client.token).then(response => {
        const error = response.status
        ?  `${response.status} - ${response.message}`
        : !OAuth2.compareScopes(client.scopes, response.scopes)
        ? 'Scopes changed, please reauthorize.'
        : client.connect(client.user_id = response.user_id)
        if (!error) return
        localStorage.removeItem('tts_twitch_token')
        authorize(client, error)
    })
else
    authorize(client, OAuth2.error())
