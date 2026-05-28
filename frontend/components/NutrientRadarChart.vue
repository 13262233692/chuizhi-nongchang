<script setup lang="ts">
import { computed, watch, ref, onMounted } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { RadarChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  RadarComponent,
  TimelineComponent
} from 'echarts/components'
import type { FormulaPoint } from '~/composables/useNutrientFormula'

use([
  CanvasRenderer,
  RadarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  RadarComponent,
  TimelineComponent
])

interface Props {
  trajectory: FormulaPoint[]
  plantId: string
}

const props = defineProps<Props>()

const currentIndex = ref(0)
const isPlaying = ref(true)
let playTimer: ReturnType<typeof setInterval> | null = null

const maxValues = computed(() => {
  const maxN = Math.max(...props.trajectory.map(p => p.nitrogen))
  const maxP = Math.max(...props.trajectory.map(p => p.phosphorus))
  const maxK = Math.max(...props.trajectory.map(p => p.potassium))
  const maxCa = Math.max(...props.trajectory.map(p => p.calcium))
  const maxMg = Math.max(...props.trajectory.map(p => p.magnesium))

  return {
    nitrogen: Math.ceil(maxN * 1.2),
    phosphorus: Math.ceil(maxP * 1.2),
    potassium: Math.ceil(maxK * 1.2),
    calcium: Math.ceil(maxCa * 1.2),
    magnesium: Math.ceil(maxMg * 1.2)
  }
})

const radarOption = computed(() => {
  const point = props.trajectory[currentIndex.value]
  if (!point) return {}

  return {
    title: {
      text: `${props.plantId} - ${point.timeLabel}`,
      subtext: `${point.phase} | T+${point.hourOffset}h`,
      left: 'center',
      top: 10,
      textStyle: {
        color: '#fff',
        fontSize: 16
      },
      subtextStyle: {
        color: '#9ca3af',
        fontSize: 12
      }
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 32, 39, 0.95)',
      borderColor: 'rgba(255, 255, 255, 0.1)',
      textStyle: {
        color: '#fff'
      },
      formatter: (params: any) => {
        const data = params.data.value
        return `
          <div style="padding: 8px;">
            <div style="font-weight: bold; margin-bottom: 8px;">${point.timeLabel} - ${point.phase}</div>
            <div>氮(N): ${data[0]} mg/L</div>
            <div>磷(P): ${data[1]} mg/L</div>
            <div>钾(K): ${data[2]} mg/L</div>
            <div>钙(Ca): ${data[3]} mg/L</div>
            <div>镁(Mg): ${data[4]} mg/L</div>
            <div style="margin-top: 8px; color: #9ca3af; font-size: 12px;">${point.rationale}</div>
          </div>
        `
      }
    },
    legend: {
      data: ['营养配方'],
      top: 50,
      textStyle: {
        color: '#9ca3af'
      }
    },
    radar: {
      indicator: [
        { name: '氮(N)', max: maxValues.value.nitrogen },
        { name: '磷(P)', max: maxValues.value.phosphorus },
        { name: '钾(K)', max: maxValues.value.potassium },
        { name: '钙(Ca)', max: maxValues.value.calcium },
        { name: '镁(Mg)', max: maxValues.value.magnesium }
      ],
      center: ['50%', '55%'],
      radius: '55%',
      axisName: {
        color: '#d1d5db',
        fontSize: 12
      },
      splitArea: {
        areaStyle: {
          color: ['rgba(34, 197, 94, 0.1)', 'rgba(34, 197, 94, 0.05)']
        }
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.15)'
        }
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.1)'
        }
      }
    },
    series: [{
      type: 'radar',
      data: [{
        value: [
          point.nitrogen,
          point.phosphorus,
          point.potassium,
          point.calcium,
          point.magnesium
        ],
        name: '营养配方',
        areaStyle: {
          color: 'rgba(34, 197, 94, 0.3)'
        },
        lineStyle: {
          color: '#22c55e',
          width: 2
        },
        itemStyle: {
          color: '#22c55e'
        }
      }]
    }]
  }
})

const startPlay = () => {
  if (playTimer) clearInterval(playTimer)
  isPlaying.value = true
  playTimer = setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % props.trajectory.length
  }, 1500)
}

const stopPlay = () => {
  isPlaying.value = false
  if (playTimer) {
    clearInterval(playTimer)
    playTimer = null
  }
}

const setIndex = (index: number) => {
  currentIndex.value = index
}

watch(() => props.trajectory, () => {
  currentIndex.value = 0
  if (isPlaying.value) {
    startPlay()
  }
}, { immediate: true })

onMounted(() => {
  startPlay()
})

onUnmounted(() => {
  if (playTimer) {
    clearInterval(playTimer)
  }
})
</script>

<template>
  <div class="w-full">
    <div class="h-80">
      <VChart :option="radarOption" autoresize style="height: 100%; width: 100%;" />
    </div>

    <div class="mt-4 px-4">
      <div class="flex items-center justify-between mb-2">
        <button
          @click="isPlaying ? stopPlay() : startPlay()"
          class="px-3 py-1 bg-primary-500/20 text-primary-400 rounded-lg text-sm hover:bg-primary-500/30 transition-colors"
        >
          {{ isPlaying ? '⏸ 暂停' : '▶ 播放' }}
        </button>
        <span class="text-gray-400 text-sm">
          {{ trajectory[currentIndex]?.timeLabel }} | {{ trajectory[currentIndex]?.phase }}
        </span>
      </div>

      <div class="flex gap-1 overflow-x-auto pb-2">
        <button
          v-for="(point, idx) in trajectory"
          :key="idx"
          @click="setIndex(idx)"
          class="flex-shrink-0 px-2 py-1 rounded text-xs transition-all"
          :class="idx === currentIndex 
            ? 'bg-primary-500 text-white' 
            : 'bg-white/5 text-gray-400 hover:bg-white/10'"
        >
          +{{ point.hourOffset }}h
        </button>
      </div>
    </div>
  </div>
</template>
