<script setup lang="ts">
import { computed } from 'vue'
import type { NutrientFormulaData } from '~/composables/useNutrientFormula'

interface Props {
  isOpen: boolean
  formulaData: NutrientFormulaData | null
  isLoading: boolean
  error: string | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'close'): void
}>()

const sidebarClass = computed(() => {
  return props.isOpen
    ? 'translate-x-0'
    : 'translate-x-full'
})

const getStressColor = (level: string) => {
  switch (level) {
    case 'None': return 'text-green-400'
    case 'Mild': return 'text-yellow-400'
    case 'Moderate': return 'text-orange-400'
    case 'Severe': return 'text-red-400'
    default: return 'text-gray-400'
  }
}

const getStressLabel = (level: string) => {
  switch (level) {
    case 'None': return '无胁迫'
    case 'Mild': return '轻度胁迫'
    case 'Moderate': return '中度胁迫'
    case 'Severe': return '重度胁迫'
    default: return level
  }
}
</script>

<template>
  <div
    class="fixed inset-y-0 right-0 w-96 bg-gradient-to-b from-farm-dark to-farm-medium shadow-2xl transform transition-transform duration-300 ease-in-out z-50 flex flex-col"
    :class="sidebarClass"
  >
    <div class="flex items-center justify-between p-4 border-b border-white/10">
      <div>
        <h2 class="text-lg font-bold text-white">🧪 动态营养配方推演</h2>
        <p v-if="formulaData" class="text-sm text-gray-400">植物 {{ formulaData.plantId }} · 未来 {{ formulaData.forecastHours }} 小时</p>
      </div>
      <button
        @click="emit('close')"
        class="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white transition-colors"
      >
        ✕
      </button>
    </div>

    <div class="flex-1 overflow-y-auto">
      <div v-if="isLoading" class="flex items-center justify-center h-64">
        <div class="text-center">
          <div class="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mx-auto mb-4"></div>
          <div class="text-gray-400">正在分析植物生理数据...</div>
          <div class="text-gray-500 text-sm mt-1">生成 N-P-K 配比方案</div>
        </div>
      </div>

      <div v-else-if="error" class="p-6">
        <div class="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
          <div class="text-red-400 font-medium">推演失败</div>
          <div class="text-red-300/70 text-sm mt-1">{{ error }}</div>
        </div>
      </div>

      <div v-else-if="formulaData" class="p-4 space-y-6">
        <div class="bg-white/5 rounded-xl p-4">
          <h3 class="text-sm font-medium text-gray-300 mb-3">📊 植物状态分析</h3>
          <div class="grid grid-cols-2 gap-3">
            <div class="bg-white/5 rounded-lg p-3">
              <div class="text-gray-500 text-xs">植物类型</div>
              <div class="text-white font-medium">{{ formulaData.currentRecommendation.plantType }}</div>
            </div>
            <div class="bg-white/5 rounded-lg p-3">
              <div class="text-gray-500 text-xs">生长阶段</div>
              <div class="text-white font-medium">{{ formulaData.currentRecommendation.growthStage }}</div>
            </div>
            <div class="bg-white/5 rounded-lg p-3 col-span-2">
              <div class="text-gray-500 text-xs">胁迫程度</div>
              <div class="font-medium" :class="getStressColor(formulaData.currentRecommendation.stressLevel)">
                {{ getStressLabel(formulaData.currentRecommendation.stressLevel) }}
              </div>
            </div>
          </div>
          <div class="mt-3 text-gray-400 text-xs leading-relaxed">
            {{ formulaData.analysisSummary }}
          </div>
        </div>

        <div class="bg-white/5 rounded-xl p-4">
          <h3 class="text-sm font-medium text-gray-300 mb-3">📈 N-P-K 配比变化轨迹</h3>
          <ClientOnly>
            <NutrientRadarChart
              :trajectory="formulaData.formulaTrajectory"
              :plant-id="formulaData.plantId"
            />
          </ClientOnly>
        </div>

        <div class="bg-white/5 rounded-xl p-4">
          <h3 class="text-sm font-medium text-gray-300 mb-3">💡 推荐配方参数</h3>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-gray-400">氮 (N)</span>
              <div class="flex items-center gap-2">
                <div class="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div class="h-full bg-blue-400 rounded-full" :style="{ width: `${Math.min(formulaData.currentRecommendation.recommendedN / 3, 100)}%` }"></div>
                </div>
                <span class="text-white font-mono w-16 text-right">{{ formulaData.currentRecommendation.recommendedN }} mg/L</span>
              </div>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-gray-400">磷 (P)</span>
              <div class="flex items-center gap-2">
                <div class="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div class="h-full bg-purple-400 rounded-full" :style="{ width: `${Math.min(formulaData.currentRecommendation.recommendedP * 2, 100)}%` }"></div>
                </div>
                <span class="text-white font-mono w-16 text-right">{{ formulaData.currentRecommendation.recommendedP }} mg/L</span>
              </div>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-gray-400">钾 (K)</span>
              <div class="flex items-center gap-2">
                <div class="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div class="h-full bg-yellow-400 rounded-full" :style="{ width: `${Math.min(formulaData.currentRecommendation.recommendedK / 4, 100)}%` }"></div>
                </div>
                <span class="text-white font-mono w-16 text-right">{{ formulaData.currentRecommendation.recommendedK }} mg/L</span>
              </div>
            </div>
            <div class="border-t border-white/10 pt-3 mt-3">
              <div class="flex items-center justify-between text-sm">
                <span class="text-gray-400">pH 目标</span>
                <span class="text-white font-mono">{{ formulaData.currentRecommendation.phTarget }}</span>
              </div>
              <div class="flex items-center justify-between text-sm mt-2">
                <span class="text-gray-400">EC 目标</span>
                <span class="text-white font-mono">{{ formulaData.currentRecommendation.ecTarget }} mS/cm</span>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white/5 rounded-xl p-4">
          <h3 class="text-sm font-medium text-gray-300 mb-3">📋 推演阶段说明</h3>
          <div class="space-y-2 text-xs">
            <div class="flex items-start gap-2">
              <span class="w-2 h-2 rounded-full bg-blue-400 mt-1.5 flex-shrink-0"></span>
              <span class="text-gray-400"><span class="text-white">应激缓解期</span>：调整渗透压，快速恢复水分平衡</span>
            </div>
            <div class="flex items-start gap-2">
              <span class="w-2 h-2 rounded-full bg-green-400 mt-1.5 flex-shrink-0"></span>
              <span class="text-gray-400"><span class="text-white">营养恢复期</span>：补充关键元素，重建生理机能</span>
            </div>
            <div class="flex items-start gap-2">
              <span class="w-2 h-2 rounded-full bg-yellow-400 mt-1.5 flex-shrink-0"></span>
              <span class="text-gray-400"><span class="text-white">稳定生长期</span>：维持均衡配方，促进正常生长</span>
            </div>
            <div class="flex items-start gap-2">
              <span class="w-2 h-2 rounded-full bg-purple-400 mt-1.5 flex-shrink-0"></span>
              <span class="text-gray-400"><span class="text-white">优化维持期</span>：微调配比，优化生长效率</span>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="flex items-center justify-center h-64">
        <div class="text-center text-gray-500">
          <div class="text-4xl mb-2">🧬</div>
          <div>点击任意气泡查看营养配方推演</div>
        </div>
      </div>
    </div>
  </div>

  <div
    v-if="isOpen"
    class="fixed inset-0 bg-black/50 z-40"
    @click="emit('close')"
  ></div>
</template>
