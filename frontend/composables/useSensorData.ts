import { Client from '@stomp/stompjs'
import SockJS from 'sockjs-client'

export interface SensorData {
  id: number
  sensorId: string
  plantId: string
  stomatalConductance: number
  leafWaterPotential: number
  temperature: number
  humidity: number
  timestamp: string
}

export const useSensorData = () => {
  const config = useRuntimeConfig()
  const sensorData = ref<Map<string, SensorData>>(new Map())
  const isConnected = ref(false)
  let stompClient: Client | null = null

  const connect = () => {
    if (stompClient?.connected) return

    stompClient = new Client({
      webSocketFactory: () => new SockJS(config.public.wsUrl),
      reconnectDelay: 3000,
      onConnect: () => {
        isConnected.value = true
        console.log('Connected to sensor data stream')
        
        stompClient?.subscribe('/topic/sensor-data', (message) => {
          const data = JSON.parse(message.body) as SensorData
          sensorData.value.set(data.plantId, data)
        })
      },
      onDisconnect: () => {
        isConnected.value = false
      }
    })

    stompClient.activate()
  }

  const disconnect = () => {
    stompClient?.deactivate()
    isConnected.value = false
  }

  const fetchInitialData = async () => {
    try {
      const data = await $fetch<Record<string, SensorData[]>>(
        `${config.public.apiBaseUrl}/sensors/bubble-chart?minutes=60`
      )
      Object.entries(data).forEach(([plantId, readings]) => {
        if (readings.length > 0) {
          sensorData.value.set(plantId, readings[0])
        }
      })
    } catch (error) {
        console.error('Failed to fetch initial data:', error)
      }
  }

  return {
    sensorData,
    isConnected,
    connect,
    disconnect,
    fetchInitialData
  }
}
