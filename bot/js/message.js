import {client} from './twitch'
import {default as languageDetector} from '../../modules/languageDetector'
import {default as tts} from '../../modules/tts'

client.addEventListener('notification', ({data}) => {
    if (data.metadata.subscription_type !== 'channel.chat.message') return
    const {
        message,
        broadcaster_user_id,
        chatter_user_id,
        message_id
    } = data.payload.event
    const text = message.fragments.map(({type, text}) =>
        type === 'text' && text.trim()
    ).filter(text => text)
    .join(' ')
    .replace(/https?:\/\/[^\s]+/g, 'link pendejo')
    .replace(/[^A-zÀ-ú0-9\s.,:;¿?¡!$€]+/gi, '')
    .trim()
    || undefined
    if (broadcaster_user_id === chatter_user_id)
        return
    // client.sendChatMessage({message: 'puta', reply_parent_message_id: message_id})
    languageDetector(text).then(r => tts(text, r?.detectedLanguage))
})
