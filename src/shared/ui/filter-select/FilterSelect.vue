<script setup lang="ts">
import { computed } from 'vue'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

type Option = string | { value: string; label: string }

const props = defineProps<{
  /** `null` = sem filtro. */
  modelValue: string | null
  options: Option[]
  /** Rótulo da opção sem filtro (ex.: "Todas as filiais"). */
  allLabel: string
  /** Nome do filtro para leitor de tela. */
  label: string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>()

// O Select não aceita valor vazio: a opção "todos" usa um marcador interno.
const ALL = '__todos__'
const items = computed(() => props.options.map((option) => (typeof option === 'string' ? { value: option, label: option } : option)))
// Rótulo calculado aqui: com a lista fechada, o SelectValue ainda não conhece os itens.
const selectedLabel = computed(() => items.value.find((item) => item.value === props.modelValue)?.label ?? props.allLabel)
const selected = computed({
  get: () => props.modelValue ?? ALL,
  set: (value: string) => emit('update:modelValue', value === ALL ? null : value),
})
</script>

<template>
  <Select v-model="selected">
    <SelectTrigger
      :aria-label="label"
      class="w-56 rounded-full bg-card"
    >
      <SelectValue :placeholder="allLabel">
        {{ selectedLabel }}
      </SelectValue>
    </SelectTrigger>
    <SelectContent>
      <SelectItem :value="ALL">
        {{ allLabel }}
      </SelectItem>
      <SelectItem
        v-for="item in items"
        :key="item.value"
        :value="item.value"
      >
        {{ item.label }}
      </SelectItem>
    </SelectContent>
  </Select>
</template>
