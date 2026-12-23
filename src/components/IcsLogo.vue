<template>
  <div class="logo-footer">
    <img :src="logoIcsColor" alt="Institut Català de la Salut" class="logo-light" />
    <img :src="logoIcsBlanc" alt="Institut Català de la Salut" class="logo-dark" />
  </div>
</template>

<script setup lang="ts">
import logoIcsBlanc from '@/assets/Logo-ICS-blanc.png'
import logoIcsColor from '@/assets/logo-ICS-color.png'
</script>

<style scoped>
.logo-footer {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px 0;
}

.logo-footer img {
  height: 32px;
  width: auto;
  max-width: 100%;
}

.logo-dark {
  display: none;
}

:global(.ion-palette-dark .logo-footer .logo-light) {
  display: none;
}

:global(.ion-palette-dark .logo-footer .logo-dark) {
  display: block;
}
</style>
