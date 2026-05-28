<script setup lang="ts">
import { type SensorData } from '~/composables/useSensorData'

interface Props {
  sensorData: Map<string, SensorData>
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'bubble-click', plantId: string): void
}>()

const handleBubbleClick = (plantId: string) => {
  emit('bubble-click', plantId)
}

const getBubbleSize = (stomatalConductance: number) => {
  const minSize = 60
  const maxSize = 120
  const normalized = (stomatalConductance - 200) / 300
  return minSize + normalized * (maxSize - minSize)
}

const getWaterPotentialStatus = (value: number) => {
  if (value > -0.5) return { class: 'status-good', label: '良好' }
  if (value > -1.0) return { class: 'status-warning', label: '注意' }
  return { class: 'status-critical', label: '警告' }
}

const getBubbleColor = (value: number) => {
  if (value > -0.5) return 'from-green-400 to-emerald-500'
  if (value > -1.0) return 'from-yellow-400 to-amber-500'
  return 'from-red-400 to-rose-500'
}

const bubbles = computed(() => {
  return Array.from(props.sensorData.entries()).map(([plantId, data], index) => {
    const size = getBubbleSize(data.stomatalConductance)
    const status = getWaterPotentialStatus(data.leafWaterPotential)
    const color = getBubbleColor(data.leafWaterPotential)
    const row = Math.floor(index / 3)
    const col = index % 3
    
    return {
      ...data,
      plantId,
      size,
      status,
      color,
      position: {
        x: 10 + col * 32,
        y: 10 + row * 40
      }
    }
  })
})
</script>

<template>
  <div class="glass-card rounded-2xl p-6 h-full">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-bold text-white">叶片水势实时监控</h2>
      <div class="flex items-center gap-4 text-sm">
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full bg-green-400"></span>
          <span class="text-gray-300">良好 (>-0.5)</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full bg-yellow-400"></span>
          <span class="text-gray-300">注意 (>-1.0)</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full bg-red-400"></span>
          <span class="text-gray-300">警告 (≤-1.0)</span>
        </div>
      </div>
    </div>
    
    <div class="relative h-80">
      <div
        v-for="bubble in bubbles"
        :key="bubble.plantId"
        class="absolute bubble cursor-pointer transition-all duration-500 hover:scale-110"
        :style="{
          left: bubble.position.x + '%',
          top: bubble.position.y + '%',
          width: bubble.size + 'px',
          height: bubble.size + 'px'
        }"
        @click="handleBubbleClick(bubble.plantId)"
      >
        <div 
          class="w-full h-full rounded-full bg-gradient-to-br shadow-lg flex flex-col items-center justify-center"
          :class="bubble.color"
        >
          <span class="text-white font-bold text-sm">{{ bubble.plantId }}</span>
          <span class="text-white/90 text-xs">{{ bubble.leafWaterPotential.toFixed(2) }} MPa</span>
          <span class="text-white/70 text-xs">{{ bubble.status.label }}</span>
        </div>
        
        <div class="absolute -bottom-8 left-1/2 -translate-x-1/2 text-center whitespace-nowrap">
          <div class="text-gray-400 text-xs">气孔导度: {{ bubble.stomatalConductance.toFixed(0) }} mmol/m²s</div>
          <div class="text-gray-500 text-xs">{{ new Date(bubble.timestamp).toLocaleTimeString() }}</div>
        </div>
      </div>
      
      <div v-if="bubbles.length === 0" class="absolute inset-0 flex items-center justify-center">
        <div class="text-gray-400 text-center">
          <div class="text-4xl mb-2">🌱</div>
          <div>等待传感器数据...</div>
        </div>
      </div>
    </div>
    
    <div class="mt-12 grid grid-cols-3 gap-4">
      <div 
        v-for="bubble in bubbles" 
        :key="'detail-' + bubble.plantId"
        class="bg-white/5 rounded-lg p-3"
      >
        <div class="flex items-center justify-between mb-2">
          <span class="text-white font-medium">{{ bubble.plantId }}</span>
          <span :class="bubble.status.class" class="text-xs font-medium">{{ bubble.status.label }}</span>
        </div>
        <div class="grid grid-cols-2 gap-2 text-xs">
          <div>
            <div class="text-gray-500">温度</div>
            <div class="text-white">{{ bubble.temperature.toFixed(1) }}°C</div>
          </div>
          <div>
            <div class="text-gray-500">湿度</div>
            <div class="text-white">{{ bubble.humidity.toFixed(1) }}%</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
