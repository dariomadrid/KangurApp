<template>
  <AppLayout :show-back="true" back-route="/initialPage" :scroll-y="false">
      <div class="centered-wrapper">

        <div class="logo-section">
          <img src="/src/assets/kangur_new.png" alt="KangurApp Logo" class="logo-img" />
          <h1 class="app-title">KANGURAPP</h1>
        </div>

        <div class="form-section">

          <div class="input-group">                  
            <IonLabel position="stacked" class="input-label">Correu electrònic</IonLabel>            
            <IonInput v-model="email" type="email" placeholder="usuari@exemple.com" fill="outline" class="input-box auth-input ion-margin-top ion-margin-bottom" @keyup.enter="Login"/>
            <IonLabel position="stacked" class="input-label">Contrasenya</IonLabel>
            <IonInput v-model="password" :type="showPassword ? 'text' : 'password'" aria-label="Contrasenya" placeholder="Contrasenya" fill="outline" class="input-box auth-input ion-margin-top ion-margin-bottom" @keyup.enter="Login">
              <button
                slot="end"
                type="button"
                class="password-reveal"
                aria-label="Mantén premut per mostrar la contrasenya"
                @pointerdown="onRevealPointerDown"
                @pointerup="hidePassword"
                @pointercancel="hidePassword"
                @lostpointercapture="hidePassword"
                @keydown="onRevealKeyDown"
                @keyup="onRevealKeyUp"
                @blur="hidePassword"
                @contextmenu.prevent
              >
                <IonIcon :icon="eyeOutline" aria-hidden="true" />
              </button>
            </IonInput>
          </div>
          <br>
          <IonButton expand="block" size="large" fill="solid" color="primary" @click="Login">
            Inicia sessió
          </IonButton>
          
          
          <IonButton fill="outline" @click="router.push('/reset-password')" color="medium">He oblidat la contrasenya</IonButton>
          
        </div>

      </div>

      <IonLoading :is-open="loading" message="Validant credencials..." spinner="crescent"/>
      <IonToast :is-open="showToast" :message="toastMessage" duration="3000" color="danger" @didDismiss="showToast = false" />
    </AppLayout>
</template>

<script setup lang="ts">
import {IonLabel, IonInput, IonButton, IonIcon, IonLoading, IonToast, onIonViewWillEnter, onIonViewWillLeave} from '@ionic/vue';
import { ref, onMounted, onUnmounted } from 'vue'
import { eyeOutline } from 'ionicons/icons'
import { useRouter } from 'vue-router'
import authService from '@/services/auth.service'
import AppLayout from '@/components/AppLayout.vue'

const router = useRouter();

const email = ref('');
const password = ref('');
const showPassword = ref(false)
const loading = ref(false);
const error = ref('');
const showToast = ref(false)
const toastMessage = ref('')

function hidePassword() {
  showPassword.value = false
}

function onRevealPointerDown(event: PointerEvent) {
  if (event.button !== 0) return
  event.preventDefault()
  if (event.currentTarget instanceof HTMLElement) {
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  showPassword.value = true
}

function onRevealKeyDown(event: KeyboardEvent) {
  if (event.key !== ' ' && event.key !== 'Enter') return
  event.preventDefault()
  event.stopPropagation()
  showPassword.value = true
}

function onRevealKeyUp(event: KeyboardEvent) {
  if (event.key !== ' ' && event.key !== 'Enter') return
  event.preventDefault()
  event.stopPropagation()
  hidePassword()
}

function onVisibilityChange() {
  if (document.hidden) hidePassword()
}

onMounted(() => {
  window.addEventListener('blur', hidePassword)
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onUnmounted(() => {
  window.removeEventListener('blur', hidePassword)
  document.removeEventListener('visibilitychange', onVisibilityChange)
})

onIonViewWillLeave(hidePassword)

onIonViewWillEnter(async () => {
  // Es comprova si hi ha una sessió vàlida
  const isValid = await authService.isTokenValid()
  if (isValid) {
    // Si la sessió és vàlida es va a funcionalitats directament sense haver de fer login
    try {
      router.push(await authService.getVerifiedDestination())
    } catch (failure) {
      console.error('No s\'ha pogut carregar la sessió', failure)
      toastMessage.value = failure instanceof Error ? failure.message : 'No s\'ha pogut carregar la sessió.'
      showToast.value = true
    }
    return
  }
  
  // Si no, netejar els camps
  email.value = ''
  password.value = ''
})

const Login = async () => {
  error.value = ''

  if (!email.value || !password.value) {
    error.value = 'Omple tots els camps.'
    return
  }

  loading.value = true

  try {
    const result = await authService.login({email: email.value,password: password.value})
    router.push(result.nextRoute)
  } catch (err: any) {
    console.error(err)
    // Show actual error message from service or fallback to generic message
    error.value = err?.message || 'Credencials incorrectes.'
    toastMessage.value = error.value
    showToast.value = true
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.password-reveal {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  background: transparent;
  color: var(--ion-color-medium);
  cursor: pointer;
  font-size: 22px;
}
</style>