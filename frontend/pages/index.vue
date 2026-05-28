<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useSensorData } from '~/composables/useSensorData'
import { useNutrientControl } from '~/composables/useNutrientControl'
import { useNutrientFormula } from '~/composables/useNutrientFormula'

const { sensorData, isConnected, connect, disconnect, fetchInitialData } = useSensorData()
const { zoneStatuses, commandHistory, connect: connectNutrient, issueCommand, fetchZoneStatus, fetchHistory } = useNutrientControl()
const { formulaData, isLoading, error, fetchFormulaForecast, clearFormulaData } = useNutrientFormula()

const sidebarOpen = ref(false)
const selectedPlantId = ref<string | null>(null)

const handleIssueCommand = async (zoneId: string, concentration: number, operator: string, remarks: string) => {
  await issueCommand(zoneId, concentration, operator, remarks)
}

const handleBubbleClick = async (plantId: string) => {
  selectedPlantId.value = plantId
  sidebarOpen.value = true
  clearFormulaData()
  try {
    await fetchFormulaForecast(plantId, 6)
  } catch (e) {
    console.error('Failed to fetch formula forecast:', e)
  }
}

const closeSidebar = () => {
  sidebarOpen.value = false
}

onMounted(async () => {
  await fetchInitialData()
  await fetchZoneStatus('ZONE-A')
  await fetchZoneStatus('ZONE-B')
  await fetchZoneStatus('ZONE-C')
  await fetchHistory()
  
  connect()
  connectNutrient()
})

onUnmounted(() => {
  disconnect()
})
</script>

<template>
  <div class="min-h-screen p-6">
    <header class="mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-white mb-2">
            🌿 垂直农场智能监控系统
          </h1>
          <p class="text-gray-400">植物叶片微传感器实时监控 · 营养液浓度智能调控</p>
        </div>
        
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2">
            <span 
              class="w-3 h-3 rounded-full"
              :class="isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'"
            ></span>
            <span class="text-gray-300 text-sm">
              {{ isConnected ? '实时连接中' : '连接断开' }}
            </span>
          </div>
          
          <div class="glass-card px-4 py-2 rounded-lg">
            <div class="text-gray-400 text-xs">在线植物</div>
            <div class="text-white font-bold text-xl">{{ sensorData.size }}</div>
          </div>
        </div>
      </div>
    </header>
    
    <main class="grid grid-cols-12 gap-6">
      <div class="col-span-8">
        <WaterPotentialBubbleChart 
          :sensor-data="sensorData"
          @bubble-click="handleBubbleClick"
        />
      </div>
      
      <div class="col-span-4">
        <NutrientControlPanel 
          :zone-statuses="zoneStatuses"
          :command-history="commandHistory"
          @issue-command="handleIssueCommand"
        />
      </div>
    </main>
    
    <footer class="mt-8 text-center text-gray-500 text-sm">
      <p>© 2024 垂直农场智能监控系统 · 数据每2秒自动更新 · 点击气泡查看营养配方推演</p>
    </footer>

    <NutrientFormulaSidebar
      :is-open="sidebarOpen"
      :formula-data="formulaData"
      :is-loading="isLoading"
      :error="error"
      @close="closeSidebar"
    />
  </div>
</template>
