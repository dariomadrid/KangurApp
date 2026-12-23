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
          </div>
        </div>
        <div class="logo-footer">
          <img :src="logoIcsNegre" alt="Institut Català de la Salut" class="footer-logo logo-light" />
          <img :src="logoIcsBlanc" alt="Institut Català de la Salut" class="footer-logo logo-dark" />
        </div>     
      </div>
    </IonContent>
  </IonPage>
</template>

<script setup lang="ts">
import { IonButton, IonPage, IonContent } from '@ionic/vue'
import { useRouter } from 'vue-router'
import logoIcsBlanc from '@/assets/Logo-ICS-blanc.png'
import logoIcsNegre from '@/assets/Logo-ICS-color.png'

const router = useRouter()
</script>

<style scoped>

.app-description {
  text-align: center;
  font-size: 14px;
  color: #666;
  margin: 12px 0 0 0;
  max-width: 280px;
  line-height: 1.4;
  padding: 0 16px;
}

.logo-footer {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px 0;
}

.logo-footer img {
  height: 32px;
  width: auto;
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