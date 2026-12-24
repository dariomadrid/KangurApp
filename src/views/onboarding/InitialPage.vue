<template>
  <IonPage>
    <IonContent fullscreen>
      <div class="centered-wrapper">
        <div class="centered-wrapper">
          <div class="logo-section">
            <img src="/src/assets/kangur_new.png" alt="KangurApp Logo" class="logo-img" />
            <h1 class="app-title">KANGURAPP</h1>
            <p class="app-description">
              Registra i monitoritza els moments de pell amb pell del teu nadó per fer un seguiment del seu desenvolupament i benestar.
            </p>
          </div>
          <div class="form-section">            
            <IonButton expand="block" size="large" size-md="5" fill="solid" color="primary" router-link="/login">
              Iniciar sessió
            </IonButton>
            <IonButton expand="block" size="large" size-md="5" fill="outline" color="primary" router-link="/register">
              Registrar-se
            </IonButton>
            <p class="help-links">
              <a href="/pdf-viewer" @click.prevent="router.push('/pdf-viewer')">Guia d'ús</a>
              <a href="/suport.html" target="_blank" rel="noopener">Suport</a>
            </p>
            <p v-if="version" class="app-version">Versió {{ version }}</p>
          </div>
        </div>
        <IcsLogo />
      </div>
    </IonContent>
  </IonPage>
</template>

<script setup lang="ts">
import { IonButton, IonPage, IonContent } from '@ionic/vue'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { version as webVersion } from '../../../package.json'
import IcsLogo from '@/components/IcsLogo.vue'

const router = useRouter()
const isNative = Capacitor.isNativePlatform()
const version = ref(isNative ? '' : webVersion)

onMounted(async () => {
  if (!isNative) return
  try {
    version.value = (await App.getInfo()).version
  } catch (error) {
    console.error('No s’ha pogut obtenir la versió de l’aplicació', error)
  }
})
</script>

<style scoped>

.app-version {
  text-align: center;
  font-size: 12px;
  color: #666;
  margin: 8px 0 0 0;
}

.app-description {
  text-align: center;
  font-size: 14px;
  color: #666;
  margin: 12px 0 0 0;
  max-width: 280px;
  line-height: 1.4;
  padding: 0 16px;
}

</style>