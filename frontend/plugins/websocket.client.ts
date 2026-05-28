import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  
  const createWebSocketClient = (onMessage: (data: any) => {
    const client = new Client({
      webSocketFactory: () => new SockJS(config.public.wsUrl),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log('WebSocket connected')
      },
      onDisconnect: () => {
        console.log('WebSocket disconnected')
      },
      onStompError: (frame) => {
        console.error('WebSocket error:', frame)
      }
    })

    return client
  }

  return {
    provide: {
      createWebSocketClient
    }
  }
})
