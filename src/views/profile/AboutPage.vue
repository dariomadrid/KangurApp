<template>
  <AppLayout :show-back="true" back-route="/perfil" :fullscreen="false">
    <div class="about">
      <h2 class="titol">Sobre l'aplicació</h2>
      <img :src="kangurImg" alt="Logotip de KangurApp" class="logo-img" />
      <h1 class="app-title">KANGURAPP</h1>
      <p>Registra i monitoritza els moments de pell amb pell del teu nadó per fer un seguiment del seu desenvolupament i benestar.</p>
      <dl>
        <div>
          <dt>{{ isNative ? 'Versió' : 'Versió web' }}</dt>
          <dd>{{ version }}</dd>
        </div>
        <div>
          <dt>Data de compilació</dt>
          <dd><time :datetime="buildTime">{{ buildDate }}</time></dd>
        </div>
      </dl>
      <IcsLogo />
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { version as webVersion } from '../../../package.json'
import AppLayout from '@/components/AppLayout.vue'
import IcsLogo from '@/components/IcsLogo.vue'
import kangurImg from '@/assets/kangur_new.png'

const isNative = Capacitor.isNativePlatform()
const version = ref(isNative ? 'Carregant...' : webVersion)
const buildTime = __APP_BUILD_TIME__
const buildDate = new Intl.DateTimeFormat('ca-ES', { dateStyle: 'long' }).format(new Date(buildTime))

onMounted(async () => {
  if (!isNative) return
  try {
    version.value = (await App.getInfo()).version
  } catch (error) {
    console.error('No s’ha pogut obtenir la versió de l’aplicació', error)
    version.value = 'No disponible'
  }
})
</script>

<style scoped>
.about {
  box-sizing: border-box;
  min-height: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  text-align: center;
}

.about .titol,
.about p,
.about dl {
  margin: 0;
}

.about p {
  line-height: 1.5;
}

.about dl {
  width: 100%;
  max-width: 320px;
}

.about dl div {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 6px 0;
}

.about dt {
  font-weight: 700;
}

.about dd {
  margin: 0;
  text-align: right;
}
</style>
