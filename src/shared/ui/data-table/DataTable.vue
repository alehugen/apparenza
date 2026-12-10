<script setup lang="ts">
import type { TableModel } from '@/shared/lib/table'

defineProps<TableModel>()
</script>

<template>
  <table class="w-full text-sm">
    <thead class="text-left text-muted-foreground">
      <tr class="border-b">
        <th
          v-for="(title, index) in head"
          :key="title"
          class="py-2 pr-3 font-medium last:pr-0"
          :class="align?.[index] === 'right' && 'text-right'"
        >
          {{ title }}
        </th>
      </tr>
    </thead>
    <tbody class="tabular-nums">
      <tr
        v-for="(row, rowIndex) in body"
        :key="rowIndex"
        class="border-b last:border-0"
      >
        <td
          v-for="(cell, index) in row"
          :key="index"
          class="py-1.5 pr-3 last:pr-0"
          :class="align?.[index] === 'right' && 'text-right'"
        >
          {{ cell }}
        </td>
      </tr>
    </tbody>
  </table>
</template>
