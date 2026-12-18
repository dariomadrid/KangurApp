<template>
  <AppLayout content-class="ion-padding">
    <IonGrid>
      <IonRow class="ion-justify-content-center">
        <IonCol size="12" size-md="6" size-lg="5" class="ion-text-center">
          <img :src="logo" class="action-logo" alt="KangurApp" />
          <h2 class="titol">{{ title }}</h2>

          <IonSpinner v-if="state === 'loading'" name="crescent" color="primary" />
          <p v-if="message" :role="state === 'error' ? 'alert' : 'status'" :class="{ 'action-error': state === 'error' }">{{ message }}</p>

          <template v-if="state === 'reset'">
            <IonInput v-model="password" type="password" placeholder="Nova contrasenya" fill="outline" class="input-box" />
            <IonInput v-model="passwordConfirm" type="password" placeholder="Confirma la nova contrasenya" fill="outline" class="input-box" />
            <IonButton expand="block" :disabled="busy" @click="submitReset">Canviar la contrasenya</IonButton>
          </template>

          <IonButton v-if="state === 'done' || state === 'error'" expand="block" @click="goNext">{{ nextLabel }}</IonButton>
        </IonCol>
      </IonRow>
    </IonGrid>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { IonGrid, IonRow, IonCol, IonButton, IonInput, IonSpinner, onIonViewWillEnter } from '@ionic/vue'
import { useRoute, useRouter } from 'vue-router'
import { applyActionCode, confirmPasswordReset, getIdToken, reload, verifyPasswordResetCode } from 'firebase/auth'
import AppLayout from '@/components/AppLayout.vue'
import { auth } from '@/services/firebase'
import authService from '@/services/auth.service'
import logo from '@/assets/kangur_new.png'

type ActionMode = 'verifyEmail' | 'resetPassword' | 'recoverEmail'
const MODES: ActionMode[] = ['verifyEmail', 'resetPassword', 'recoverEmail']

const route = useRoute()
const router = useRouter()
const state = ref<'loading' | 'reset' | 'done' | 'error'>('loading')
const mode = ref<ActionMode | ''>('')
const title = ref('KangurApp')
const message = ref('')
const password = ref('')
const passwordConfirm = ref('')
const busy = ref(false)
let actionCode = ''

const nextLabel = ref('Inicia sessió')

const describeError = (failure: unknown) => {
  const code = typeof failure === 'object' && failure !== null && 'code' in failure ? String(failure.code) : ''
  if (code === 'auth/expired-action-code') return 'Aquest enllaç ha caducat. Demana\'n un de nou des de l\'app.'
  if (code === 'auth/invalid-action-code') return 'Aquest enllaç no és vàlid o ja s\'ha utilitzat. Demana\'n un de nou des de l\'app.'
  if (code === 'auth/user-disabled') return 'Aquest compte ha estat desactivat.'
  if (code === 'auth/weak-password') return 'La contrasenya ha de tenir almenys 6 caràcters.'
  if (code === 'auth/network-request-failed') return 'No s\'ha pogut connectar. Comprova la connexió i torna-ho a provar.'
  return 'No s\'ha pogut completar l\'acció. Torna-ho a intentar.'
}

const fail = (failure: unknown) => {
  console.error('Error en l\'acció del correu', failure)
  state.value = 'error'
  message.value = typeof failure === 'string' ? failure : describeError(failure)
  nextLabel.value = 'Torna a l\'inici'
}

onIonViewWillEnter(async () => {
  state.value = 'loading'
  message.value = ''
  password.value = ''
  passwordConfirm.value = ''
  nextLabel.value = 'Inicia sessió'

  const requestedMode = String(route.query.mode ?? '') as ActionMode
  actionCode = String(route.query.oobCode ?? '')
  if (!actionCode || !MODES.includes(requestedMode)) {
    title.value = 'Enllaç no vàlid'
    return fail('Aquest enllaç no és vàlid. Demana\'n un de nou des de l\'app.')
  }
  mode.value = requestedMode

  try {
    if (requestedMode === 'verifyEmail') {
      title.value = 'Verificació del correu'
      await applyActionCode(auth, actionCode)
      if (auth.currentUser) {
        await reload(auth.currentUser)
        await getIdToken(auth.currentUser, true)
      }
      message.value = 'Correu verificat correctament. Ja pots continuar.'
      nextLabel.value = auth.currentUser ? 'Continua' : 'Inicia sessió'
      state.value = 'done'
    } else if (requestedMode === 'resetPassword') {
      title.value = 'Nova contrasenya'
      await verifyPasswordResetCode(auth, actionCode)
      message.value = 'Escriu la nova contrasenya per al teu compte.'
      state.value = 'reset'
    } else {
      title.value = 'Recuperació del correu'
      await applyActionCode(auth, actionCode)
      message.value = 'S\'ha restaurat el correu anterior del teu compte. Si no has estat tu, canvia la contrasenya.'
      state.value = 'done'
    }
  } catch (failure) {
    fail(failure)
  }
})

const submitReset = async () => {
  if (busy.value) return
  if (password.value.length < 6) {
    message.value = 'La contrasenya ha de tenir almenys 6 caràcters.'
    return
  }
  if (password.value !== passwordConfirm.value) {
    message.value = 'Les contrasenyes no coincideixen.'
    return
  }
  busy.value = true
  try {
    await confirmPasswordReset(auth, actionCode, password.value)
    password.value = ''
    passwordConfirm.value = ''
    message.value = 'Contrasenya canviada correctament. Ja pots iniciar sessió.'
    state.value = 'done'
  } catch (failure) {
    fail(failure)
  } finally {
    busy.value = false
  }
}

const goNext = async () => {
  if (mode.value === 'verifyEmail' && state.value === 'done' && auth.currentUser?.emailVerified) {
    try {
      await router.replace(await authService.getVerifiedDestination())
      return
    } catch (failure) {
      console.error('No s\'ha pogut carregar la sessió', failure)
    }
  }
  await router.replace(state.value === 'error' ? '/initialPage' : '/login')
}
</script>

<style scoped>
.action-logo {
  width: 120px;
  height: auto;
  margin: 8px auto 0;
}

.titol {
  text-align: center;
  margin: 16px 0 24px;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--ion-color-primary);
}

.input-box {
  --border-color: #26a69a;
  --highlight-color: #26a69a;
  --border-radius: 10px;
  margin-bottom: 16px;
}

.action-error {
  color: var(--ion-color-danger);
}
</style>
