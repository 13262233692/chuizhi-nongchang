import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

export interface NutrientCommand {
  id: number
  zoneId: string
  targetConcentration: number
  currentConcentration: number
  operator: string
  status: string
  remarks?: string
  createdAt: string
  executedAt?: string
}

export interface ZoneStatus {
  zoneId: string
  currentConcentration: number
  lastUpdate: string
  lastOperator: string
}

export const useNutrientControl = () => {
  const config = useRuntimeConfig()
  const commandHistory = ref<NutrientCommand[]>([])
  const zoneStatuses = ref<Map<string, ZoneStatus>>(new Map())
  let stompClient: Client | null = null

  const connect = () => {
    if (stompClient?.connected) return

    stompClient = new Client({
      webSocketFactory: () => new SockJS(config.public.wsUrl),
      reconnectDelay: 3000,
      onConnect: () => {
        stompClient?.subscribe('/topic/nutrient-commands', (message) => {
          const command = JSON.parse(message.body) as NutrientCommand
          commandHistory.value.unshift(command)
          
          zoneStatuses.value.set(command.zoneId, {
            zoneId: command.zoneId,
            currentConcentration: command.targetConcentration,
            lastUpdate: command.executedAt || command.createdAt,
            lastOperator: command.operator
          })
        })
      }
    })

    stompClient.activate()
  }

  const issueCommand = async (zoneId: string, targetConcentration: number, operator: string, remarks?: string) => {
    try {
      return await $fetch<NutrientCommand>(
        `${config.public.apiBaseUrl}/nutrient/command`,
        {
          method: 'POST',
          body: {
            zoneId,
            targetConcentration,
            operator,
            remarks
          }
        }
      )
    } catch (error: any) {
      if (error.data?.code === 'RATE_LIMIT_EXCEEDED') {
        throw new Error(error.data.error)
      }
      throw error
    }
  }

  const fetchZoneStatus = async (zoneId: string) => {
    try {
      const status = await $fetch<ZoneStatus>(
        `${config.public.apiBaseUrl}/nutrient/zone/${zoneId}/status`
      )
      zoneStatuses.value.set(zoneId, status)
      return status
    } catch (error) {
      console.error('Failed to fetch zone status:', error)
    }
  }

  const fetchHistory = async (zoneId?: string) => {
    try {
      const history = await $fetch<NutrientCommand[]>(
        `${config.public.apiBaseUrl}/nutrient/history${zoneId ? `?zoneId=${zoneId}` : ''}`
      )
      commandHistory.value = history
      return history
    } catch (error) {
      console.error('Failed to fetch history:', error)
    }
  }

  return {
    commandHistory,
    zoneStatuses,
    connect,
    issueCommand,
    fetchZoneStatus,
    fetchHistory
  }
}
