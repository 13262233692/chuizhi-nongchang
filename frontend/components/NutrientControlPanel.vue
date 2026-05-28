<script setup lang="ts">
import { ref, watch } from 'vue'
import { type ZoneStatus, type NutrientCommand } from '~/composables/useNutrientControl'

interface Props {
  zoneStatuses: Map<string, ZoneStatus>
  commandHistory: NutrientCommand[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'issue-command', zoneId: string, concentration: number, operator: string, remarks: string): void
}>()

const selectedZone = ref('ZONE-A')
const targetConcentration = ref(50)
const operator = ref('')
const remarks = ref('')
const isSubmitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const zones = ['ZONE-A', 'ZONE-B', 'ZONE-C']

const currentZoneStatus = computed(() => {
  return props.zoneStatuses.get(selectedZone.value)
})

watch(selectedZone, (newZone) => {
  const status = props.zoneStatuses.get(newZone)
  if (status) {
    targetConcentration.value = status.currentConcentration
  }
})

const handleSubmit = async () => {
  if (!operator.value.trim()) {
    errorMessage.value = '请输入操作员姓名'
    return
  }
  
  isSubmitting.value = true
  errorMessage.value = ''
  successMessage.value = ''
  
  try {
    emit('issue-command', selectedZone.value, targetConcentration.value, operator.value.trim(), remarks.value.trim())
    successMessage.value = '指令已成功下发'
    setTimeout(() => successMessage.value = '', 3000)
  } catch (error: any) {
    errorMessage.value = error.message || '下发失败，请稍后重试'
  } finally {
    isSubmitting.value = false
  }
}

const getConcentrationColor = (value: number) => {
  if (value < 30) return 'text-blue-400'
  if (value < 60) return 'text-green-400'
  if (value < 80) return 'text-yellow-400'
  return 'text-red-400'
}
</script>

<template>
  <div class="glass-card rounded-2xl p-6">
    <h2 class="text-xl font-bold text-white mb-6">雾化营养液浓度控制</h2>
    
    <div class="space-y-6">
      <div class="grid grid-cols-3 gap-3">
        <button
          v-for="zone in zones"
          :key="zone"
          @click="selectedZone = zone"
          class="p-4 rounded-lg transition-all duration-300"
          :class="selectedZone === zone 
            ? 'bg-primary-500 text-white shadow-lg' 
            : 'bg-white/5 text-gray-300 hover:bg-white/10'"
        >
          <div class="font-medium">{{ zone }}</div>
          <div class="text-sm opacity-80">
            <span :class="getConcentrationColor(props.zoneStatuses.get(zone)?.currentConcentration || 50)">
              {{ props.zoneStatuses.get(zone)?.currentConcentration || 50 }}%
            </span>
          </div>
        </button>
      </div>
      
      <div class="bg-white/5 rounded-lg p-4">
        <div class="flex justify-between items-center mb-4">
          <span class="text-gray-300">目标浓度</span>
          <span class="text-3xl font-bold" :class="getConcentrationColor(targetConcentration)">
            {{ targetConcentration }}%
          </span>
        </div>
        
        <input
          v-model.number="targetConcentration"
          type="range"
          min="0"
          max="100"
          step="5"
          class="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
        />
        
        <div class="flex justify-between text-xs text-gray-500 mt-2">
          <span>0% 低浓度</span>
          <span>50% 标准</span>
          <span>100% 高浓度</span>
        </div>
      </div>
      
      <div class="space-y-3">
        <div>
          <label class="block text-gray-300 text-sm mb-1">操作员</label>
          <input
            v-model="operator"
            type="text"
            placeholder="请输入您的姓名"
            class="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
          />
        </div>
        
        <div>
          <label class="block text-gray-300 text-sm mb-1">备注（可选）</label>
          <textarea
            v-model="remarks"
            placeholder="请输入调整原因..."
            rows="2"
            class="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 resize-none"
          />
        </div>
      </div>
      
      <div v-if="errorMessage" class="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-red-400 text-sm">
        {{ errorMessage }}
      </div>
      
      <div v-if="successMessage" class="bg-green-500/20 border border-green-500/50 rounded-lg p-3 text-green-400 text-sm">
        {{ successMessage }}
      </div>
      
      <button
        @click="handleSubmit"
        :disabled="isSubmitting"
        class="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium py-3 rounded-lg transition-colors duration-300"
      >
        {{ isSubmitting ? '下发中...' : '下发浓度调整指令' }}
      </button>
      
      <div class="text-xs text-gray-500 text-center">
        ⚡ 节流保护：同一区域指令间隔不少于 5 秒
      </div>
    </div>
    
    <div v-if="commandHistory.length > 0" class="mt-8">
      <h3 class="text-lg font-semibold text-white mb-4">操作历史</h3>
      <div class="space-y-2 max-h-48 overflow-y-auto">
        <div 
          v-for="cmd in commandHistory.slice(0, 5)" 
          :key="cmd.id"
          class="bg-white/5 rounded-lg p-3 text-sm"
        >
          <div class="flex justify-between items-center">
            <span class="text-white font-medium">{{ cmd.zoneId }}</span>
            <span class="text-gray-500">{{ new Date(cmd.executedAt || cmd.createdAt).toLocaleTimeString() }}</span>
          </div>
          <div class="flex items-center gap-2 mt-1">
            <span class="text-gray-400">{{ cmd.operator }}</span>
            <span class="text-gray-600">→</span>
            <span :class="getConcentrationColor(cmd.targetConcentration)">{{ cmd.targetConcentration }}%</span>
          </div>
          <div v-if="cmd.remarks" class="text-gray-500 text-xs mt-1">{{ cmd.remarks }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
