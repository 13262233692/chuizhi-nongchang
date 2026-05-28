export interface FormulaPoint {
  hourOffset: number
  timeLabel: string
  nitrogen: number
  phosphorus: number
  potassium: number
  calcium: number
  magnesium: number
  phase: string
  rationale: string
}

export interface FormulaRecommendation {
  plantType: string
  growthStage: string
  stressLevel: string
  recommendedN: number
  recommendedP: number
  recommendedK: number
  phTarget: number
  ecTarget: number
}

export interface NutrientFormulaData {
  plantId: string
  sensorId: string
  forecastHours: number
  formulaTrajectory: FormulaPoint[]
  currentRecommendation: FormulaRecommendation
  analysisSummary: string
}

export const useNutrientFormula = () => {
  const config = useRuntimeConfig()
  const formulaData = ref<NutrientFormulaData | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const fetchFormulaForecast = async (plantId: string, hours: number = 6) => {
    isLoading.value = true
    error.value = null

    try {
      const data = await $fetch<NutrientFormulaData>(
        `${config.public.apiBaseUrl}/nutrient/formula/forecast/${plantId}?hours=${hours}`
      )
      formulaData.value = data
      return data
    } catch (err: any) {
      error.value = err.message || '获取营养配方失败'
      console.error('Failed to fetch formula forecast:', err)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const clearFormulaData = () => {
    formulaData.value = null
    error.value = null
  }

  return {
    formulaData,
    isLoading,
    error,
    fetchFormulaForecast,
    clearFormulaData
  }
}
