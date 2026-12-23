<template>
  <AppLayout :show-back="true" confirm-leave back-route="/cangurs" content-class="ion-padding">
    <RegistrationProgress :current-step="4" />

    <IonGrid>
      <IonRow class="ion-justify-content-center">
        <IonCol size="12" size-md="6" size-lg="5">
          <IonText color="dark">
            <h2 class="titol">Sobre el moment del part</h2>
          </IonText>

          <IonCard class="mini-card ion-margin-top ion-no-margin">
            <IonCardContent>
              <IonLabel class="input-label ion-text-wrap">
                <strong>Vas poder fer pell amb pell immediatament després del part/cesària?</strong>
              </IonLabel>

              <IonRadioGroup v-model="fetImmediat">
                <IonItem lines="none">
                  <IonLabel>Sí</IonLabel>
                  <IonRadio slot="start" value="si" color="primary"/>
                </IonItem>
                <IonItem lines="none">
                  <IonLabel>No</IonLabel>
                  <IonRadio slot="start" value="no" />
                </IonItem>
              </IonRadioGroup>

              <div v-if="fetImmediat === 'si'" class="ion-margin-top">
                <IonLabel position="stacked" class="input-label"><strong>Quant de temps (minuts)?</strong></IonLabel>
                <IonInput 
                  v-model="tempsImmediat" 
                  type="number" 
                  placeholder="Ex: 60" 
                  fill="outline"
                  class="input-box auth-input" 
                />
              </div>
            </IonCardContent>
          </IonCard>

          <p v-if="!userSummary.cangurs.length" class="ion-text-center">Torna enrere i afegeix almenys un cangur per completar el registre.</p>
          <IonText v-if="error" color="danger"><p role="alert">{{ error }}</p></IonText>
          <IonButton expand="block" size="large" @click="finishRegister" class="ion-margin-top" :disabled="!isValid || loading || !userSummary.cangurs.length">
            <IonSpinner v-if="loading" name="crescent" />
            <span v-else>Finalitzar registre</span>
          </IonButton>
        </IonCol>
      </IonRow>
    </IonGrid>

    <IonModal :is-open="showSummaryModal" @didDismiss="showSummaryModal = false">
      <IonContent class="ion-padding summary-modal-content">
        <h2 class="summary-modal-title">Resum del registre</h2>
        <hr />
        <p><strong>Nom:</strong> {{ userSummary.name }}</p>
        <p><strong>Email:</strong> {{ userSummary.email }}</p>

        <h3>Nadons</h3>
        <ul v-if="userSummary.nadons.length">
          <li v-for="n in userSummary.nadons" :key="n.id">{{ n.name }}</li>
        </ul>
        <p v-else>-</p>

        <h3>Cangurs</h3>
        <ul v-if="userSummary.cangurs.length">
          <li v-for="c in userSummary.cangurs" :key="c.id">{{ c.nom }} ({{ c.parentesc }})</li>
        </ul>
        <p v-else>-</p>

        <IonText v-if="error" color="danger"><p role="alert">{{ error }}</p></IonText>
        <IonButton expand="block" class="ion-margin-top" @click="confirmFinish" :disabled="loading || !userSummary.cangurs.length">
          <IonSpinner v-if="loading" name="crescent" />
          <span v-else>Confirmar i finalitzar</span>
        </IonButton>
        
        <IonButton fill="clear" expand="block" @click="showSummaryModal = false" :disabled="loading">
          Tornar enrere
        </IonButton>
      </IonContent>
    </IonModal>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { 
  IonText, IonGrid, IonCol, IonRow, IonLabel, IonRadio, 
  IonRadioGroup, IonItem, IonInput, IonButton, IonCard, 
  IonCardContent, IonContent, IonModal, IonSpinner, onIonViewWillEnter
} from '@ionic/vue'
import AppLayout from '@/components/AppLayout.vue'
import RegistrationProgress from '@/components/RegistrationProgress.vue'
import { auth, db } from '@/services/firebase'
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { getIdToken } from 'firebase/auth'
import offlineService from '@/services/offline.service'
import authService from '@/services/auth.service'

const router = useRouter()
const fetImmediat = ref<string | null>(null)
const tempsImmediat = ref<number | null>(null)
const loading = ref(false)
const showSummaryModal = ref(false)
const error = ref('')

const userSummary = ref({
  name: '',
  email: '',
  nadons: [] as any[],
  cangurs: [] as any[]
})

onIonViewWillEnter(() => {
  error.value = ''
  userSummary.value.name = localStorage.getItem('name') || ''
  userSummary.value.email = localStorage.getItem('email') || ''
  userSummary.value.cangurs = []

  try {
    const nadonsRaw = localStorage.getItem('localnadons') || '[]'
    const cangursRaw = localStorage.getItem('localCangurs') || '[]'
    
    userSummary.value.nadons = JSON.parse(nadonsRaw)
    const cangurs = JSON.parse(cangursRaw)
    userSummary.value.cangurs = Array.isArray(cangurs)
      ? cangurs.filter(c => !c.eliminado && (c.nom || c.name))
      : []
  } catch (e) {
    console.warn("Error al parsejar dades del localStorage", e)
  }
})

function finishRegister() {
  if (!userSummary.value.cangurs.length) return
  showSummaryModal.value = true
}

async function confirmFinish() {
  if (loading.value || !userSummary.value.cangurs.length) return;
  
  if (!await finalitzar()) return
  showSummaryModal.value = false
  router.replace('/login')
}

const isValid = computed(() => {
    if (fetImmediat.value === 'no') return true
    if (fetImmediat.value === 'si' && tempsImmediat.value !== null && Number(tempsImmediat.value) > 0) return true
    return false
})

const finalitzar = async () => {
  loading.value = true
  error.value = ''
  
  const user = auth.currentUser
  if (!user || !user.emailVerified || !navigator.onLine) {
    error.value = !navigator.onLine
      ? 'Cal connexió a Internet per finalitzar el registre.'
      : 'Inicia sessió i verifica el correu abans de finalitzar el registre.'
    console.warn(error.value)
    loading.value = false
    return false
  }

  try {
    const dadesEnquesta = {
      pellAmbPellImmediat: fetImmediat.value,
      tempsPellAmbPellImmediat: fetImmediat.value === 'si' ? Number(tempsImmediat.value) : 0
    }

    await getIdToken(user, true)
    await offlineService.processQueue()
    await updateDoc(doc(db, 'users', user.uid), {
      ...dadesEnquesta,
      setupCompletat: true,
      dataRegistreFinalitzat: serverTimestamp()
    })
    await authService.logout()
    
    console.log("Registre finalitzat amb èxit")
    return true
    
  } catch (e: unknown) {
    console.error("Error guardant enquesta:", e)
    error.value = e instanceof Error ? e.message : 'No s\'ha pogut finalitzar el registre. Torna-ho a intentar.'
    return false
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
ion-radio {
  --size: 20px;
  --color: #ccc;
  --color-checked: var(--ion-color-primary);
  width: 20px;
  height: 20px;
}

ion-radio::part(container) {
  border: 2px solid var(--color);
  border-radius: 50%;
  width: 20px;
  height: 20px;
}

ion-radio.radio-checked::part(container) {
  border-color: var(--color-checked);
}

.summary-modal-content {
  background: #f8fffdf0;
}

.summary-modal-title {
  text-align: center;
  color: var(--ion-color-primary) !important;
  margin-top: 0;
  margin-bottom: 10px;
  font-size: 1.8rem;
  font-weight: 700;
}

.summary-modal-content p,
.summary-modal-content ul {
  color: #314444;
  line-height: 1.5;
}
</style>