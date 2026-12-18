<template>
  <AppLayout content-class="ion-padding">
    <IonGrid>
      <IonRow class="ion-justify-content-center">
        <IonCol size="12" size-md="6" size-lg="5">
          <h2 class="titol ion-text-center">Verifica el teu correu</h2>
          <p>Per continuar, verifica <strong>{{ email }}</strong> amb l'enllaç que rebràs per correu. Revisa també el correu brossa.</p>
          <p>Si ja tenies un compte, les teves dades es conservaran.</p>
          <IonText v-if="error" color="danger"><p role="alert">{{ error }}</p></IonText>
          <IonText v-if="message" color="primary"><p role="status">{{ message }}</p></IonText>
          <IonButton expand="block" :disabled="busy" @click="checkVerification">
            Ja he verificat el correu
          </IonButton>
          <IonButton expand="block" fill="outline" :disabled="busy || retrySeconds > 0" @click="sendEmail">
            {{ retrySeconds > 0 ? `Torna a enviar en ${retrySeconds} s` : 'Enviar correu de verificació' }}
          </IonButton>
          <IonButton expand="block" fill="clear" :disabled="busy" @click="logout">
            Tancar sessió i utilitzar un altre compte
          </IonButton>
        </IonCol>
      </IonRow>
    </IonGrid>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { IonGrid, IonRow, IonCol, IonButton, IonText, onIonViewWillEnter, onIonViewDidLeave } from '@ionic/vue'
import { useRouter } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import { auth } from '@/services/firebase'
import authService from '@/services/auth.service'
import offlineService from '@/services/offline.service'

const router = useRouter()
const email = ref('')
const busy = ref(false)
const error = ref('')
const message = ref('')
const retrySeconds = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

const stopTimer = () => {
  if (timer) clearInterval(timer)
  timer = undefined
}

const updateCooldown = () => {
  const uid = auth.currentUser?.uid
  const sentAt = uid ? Number(localStorage.getItem(`verificationEmailSentAt:${uid}`)) : 0
  retrySeconds.value = Number.isFinite(sentAt) ? Math.max(0, Math.ceil((sentAt + 60000 - Date.now()) / 1000)) : 0
}

const showError = (failure: unknown) => {
  console.error('Error en la verificació de correu', failure)
  const code = typeof failure === 'object' && failure !== null && 'code' in failure ? failure.code : ''
  error.value = code === 'auth/too-many-requests'
    ? 'Massa intents. Espera uns minuts abans de tornar-ho a provar.'
    : code === 'auth/network-request-failed'
      ? 'No s\'ha pogut connectar. Comprova la connexió i torna-ho a provar.'
      : failure instanceof Error ? failure.message : 'No s\'ha pogut verificar el correu.'
}

const sendEmail = async () => {
  updateCooldown()
  if (busy.value || retrySeconds.value > 0) return
  busy.value = true
  error.value = ''
  message.value = ''
  try {
    await authService.sendVerificationEmail()
    const uid = auth.currentUser?.uid
    if (uid) localStorage.setItem(`verificationEmailSentAt:${uid}`, String(Date.now()))
    updateCooldown()
    message.value = 'Correu de verificació enviat.'
  } catch (failure) {
    showError(failure)
  } finally {
    busy.value = false
  }
}

const checkVerification = async () => {
  if (busy.value) return
  busy.value = true
  error.value = ''
  message.value = ''
  try {
    if (!await authService.refreshEmailVerification()) {
      message.value = 'El correu encara no està verificat. Obre l\'enllaç i torna-ho a comprovar.'
      return
    }
    await offlineService.processQueue()
    await router.replace(await authService.getVerifiedDestination())
  } catch (failure) {
    showError(failure)
  } finally {
    busy.value = false
  }
}

const logout = async () => {
  busy.value = true
  try {
    await authService.logout()
    await router.replace('/login')
  } catch (failure) {
    showError(failure)
  } finally {
    busy.value = false
  }
}

onIonViewWillEnter(async () => {
  email.value = auth.currentUser?.email || ''
  error.value = ''
  message.value = ''
  updateCooldown()
  stopTimer()
  timer = setInterval(updateCooldown, 1000)
  if (auth.currentUser && !auth.currentUser.emailVerified && !localStorage.getItem(`verificationEmailSentAt:${auth.currentUser.uid}`)) {
    await sendEmail()
  }
})
onIonViewDidLeave(stopTimer)
onUnmounted(stopTimer)
</script>
