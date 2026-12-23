<template>
  <AppLayout :show-back="true" back-route="/HomePage" :scroll-y="false" :fullscreen="false">
    <div class="centered-wrapper">
      <h2 class="titol">Iniciar pell amb pell</h2>
      <div class="ion-text-center">
        <img :src="kangurImg" alt="KangurApp Logo"
              :class="{ 'imatge_pulse': estaActiu }"
              class="crono-img" />
      </div>

      <div class="ion-text-center">
        <h1 class="crono-time">{{ formatTime(temps) }}</h1>
      </div>

      <div class="ion-text-center crono-btn-row">     
        <IonButton expand="block"
          :fill="estaActiu ? 'outline' : 'solid'"
          :color="estaActiu ? 'danger' : 'primary'"
          size="large"
          :disabled="!estaActiu && (loadingCangurs || cangurs.length === 0)"
          @click="toggleCronometre">
          {{ estaActiu ? 'Aturar' : 'Iniciar' }}
        </IonButton>
        <p v-if="!loadingCangurs && !estaActiu && cangurs.length === 0" role="status">
          Has d'afegir almenys un cangur a la configuració de la família.
        </p>
      </div>
    </div>

    <template #footer>
      <IonFooter class="footer guide-footer">
        <IonToolbar>
          <div class="footer-content">
            <IonGrid :class="{ 'guide-hidden': estaActiu }" :aria-hidden="estaActiu">
              <IonRow class="ion-justify-content-center">
                <IonCol size="auto">
                  <IonButton fill="outline" class="footer-button" @click="openUserGuide">
                    <IonLabel>Per saber-ne més</IonLabel>
                    <IonIcon :icon="documentTextOutline" size="large" slot="end"/>
                  </IonButton>
                </IonCol>
              </IonRow>
            </IonGrid>
            <div v-if="estaActiu" ref="marquesinaSlot" class="marquesina-slot">
              <transition name="slide" mode="out-in" @enter="fitText">
                <IonCard class="marquesina-card" :key="messageKey">
                  <IonCardContent class="marquesina-content">
                    <strong class="marquesina-text">{{ currentMessage }}</strong>
                  </IonCardContent>
                </IonCard>
              </transition>
            </div>
          </div>
        </IonToolbar>
      </IonFooter>

      <IonToast :is-open="showErrorToast" :message="errorMessage" :duration="3000" position="bottom" @didDismiss="showErrorToast = false" color="danger" />
    </template>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { IonIcon, IonLabel, IonToolbar, IonButton, IonFooter, IonGrid, IonRow, IonCol, IonCard, IonCardContent, IonToast, onIonViewWillEnter } from '@ionic/vue'
import { documentTextOutline } from 'ionicons/icons'
import AppLayout from '@/components/AppLayout.vue'
import { useRouter } from 'vue-router'
import { setCronoTemp } from '@/stores/temps'
import kangurImg from '@/assets/kangur_new.png'

// Firebase
import { db, auth } from '@/services/firebase'
import { collection, getDocs } from 'firebase/firestore'

const router = useRouter()
const temps = ref(0)
const estaActiu = ref(false)
const cangurs = ref<{ id: string; name: string }[]>([])
const loadingCangurs = ref(true)
const showErrorToast = ref(false)
const errorMessage = ref('')
const marquesinaSlot = ref<HTMLElement | null>(null)

let cronoInterval: ReturnType<typeof setInterval> | null = null
let messageInterval: ReturnType<typeof setInterval> | null = null
let cronoStartedAt: number | null = null

const messages = ref<string[]>([])

const messageIndex = ref(0)
const currentMessage = ref('')
const messageKey = ref(`msg-${messageIndex.value}`)

// The marquee box has a fixed size, so the font is shrunk until the message fits inside it
const MAX_FONT_PX = 18
const MIN_FONT_PX = 10

function fitText(root?: Element | null) {
  const card = root || marquesinaSlot.value?.querySelector('.marquesina-card')
  const box = card?.querySelector<HTMLElement>('.marquesina-content')
  const text = card?.querySelector<HTMLElement>('.marquesina-text')
  if (!box || !text || box.clientHeight === 0) return

  const available = box.clientHeight - 12
  let size = MAX_FONT_PX
  text.style.fontSize = `${size}px`
  while (size > MIN_FONT_PX && text.offsetHeight > available) {
    size -= 0.5
    text.style.fontSize = `${size}px`
  }
}

watch(estaActiu, async (active) => {
  if (!active) return
  await nextTick()
  fitText()
})

watch(currentMessage, async () => {
  await nextTick()
  fitText()
})

const onResize = () => fitText()
const onVisibilityChange = () => {
  if (!document.hidden) updateCrono()
}
onMounted(() => {
  window.addEventListener('resize', onResize)
  window.addEventListener('focus', updateCrono)
  document.addEventListener('visibilitychange', onVisibilityChange)
})

const loadCangursFromCache = (): { id: string; name: string }[] => {
  const raw = localStorage.getItem('localCangurs')
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((c: any) => !c.eliminado)
      .map((c: any) => ({ id: c.id, name: c.name || c.nom || '' }))
      .filter(c => c.name)
  } catch {
    return []
  }
}

const loadViewData = async () => {
  const user = auth.currentUser
  if (!user) {
    cangurs.value = loadCangursFromCache()
    return
  }

  try {
    const snapshot = await getDocs(collection(db, 'users', user.uid, 'cangurs'))
    const fetchedCangurs = snapshot.docs
      .filter(d => !d.data().eliminado)
      .map(d => ({ id: d.id, name: d.data().name }))
      .filter(c => c.name)

    cangurs.value = fetchedCangurs
    localStorage.setItem('localCangurs', JSON.stringify(fetchedCangurs))
  } catch (e) {
    console.warn('Error loading cangurs, fallback cache:', e)
    cangurs.value = loadCangursFromCache()
  }

  try {
    const marquesinesSnapshot = await getDocs(collection(db, 'marquesines'))
    messages.value = marquesinesSnapshot.docs.map(d => d.data().missatge)

    if (messages.value.length > 0) {
      currentMessage.value = messages.value[0]
      messageKey.value = `msg-0`
    }
  } catch (e) {
    console.warn('Error loading marquesines:', e)
  }
}

onIonViewWillEnter(async () => {
  loadingCangurs.value = true
  try {
    await loadViewData()
  } finally {
    loadingCangurs.value = false
  }
  if (cangurs.value.length === 0 && !estaActiu.value) {
    errorMessage.value = 'Has de definir almenys un cangur a la configuració'
    showErrorToast.value = true
  }
})

const openUserGuide = () => {
  router.push('/pdf-viewer')
}

function startCrono() {
  if(messages.value.length === 0) return

  cronoStartedAt = Date.now() - temps.value * 1000
  estaActiu.value = true
  cronoInterval = setInterval(updateCrono, 1000)

  messageIndex.value = 0
  currentMessage.value = messages.value[0]
  messageKey.value = `msg-0`

  messageInterval = setInterval(() => {
    messageIndex.value = (messageIndex.value + 1) % messages.value.length
    currentMessage.value = messages.value[messageIndex.value]
    messageKey.value = `msg-${messageIndex.value}`
  }, 8000)
}

function updateCrono() {
  if (cronoStartedAt !== null) {
    temps.value = Math.max(0, Math.floor((Date.now() - cronoStartedAt) / 1000))
  }
}

function stopCrono() {
  updateCrono()
  cronoStartedAt = null
  estaActiu.value = false
  if (cronoInterval) clearInterval(cronoInterval)
  if (messageInterval) clearInterval(messageInterval)
  cronoInterval = null
  messageInterval = null
}

const toggleCronometre = () => {
  if (estaActiu.value) {
    stopCrono()
    setCronoTemp(temps.value)
    router.push({ path: '/guardarCrono', query: { temps: String(temps.value) } })
    temps.value = 0
  } else {
    // Check if any cangurs are defined
    if (cangurs.value.length === 0) {
      errorMessage.value = 'Has de definir almenys un cangur a la configuració'
      showErrorToast.value = true
      return
    }
    startCrono()
  }
}

const formatTime = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return `${hours.toString().padStart(2,'0')}:${minutes.toString().padStart(2,'0')}:${seconds.toString().padStart(2,'0')}`
}

onUnmounted(() => {
  stopCrono()
  window.removeEventListener('resize', onResize)
  window.removeEventListener('focus', updateCrono)
  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<style scoped>

.crono-img {
  width: min(220px, max(0px, calc(100vh - 432px)));
  max-width: 100%;
}

.crono-time {
  font-size: 2.8rem;
  font-weight: 700;
  letter-spacing: 2px;
  margin: 0;
}

.crono-btn-row {
  width: 100%;
  max-width: 260px;
}

.centered-wrapper {
  box-sizing: border-box;
  padding: 16px;
  gap: 12px;
}

.centered-wrapper .titol {
  margin: 0;
}

.guide-footer .footer-button {
  font-size: 12px;
}

@media (max-height: 700px) {
  .centered-wrapper {
    padding: 8px;
    gap: 6px;
  }

  .crono-time {
    font-size: 2.2rem;
  }

  .crono-btn-row p {
    margin: 0;
  }
}

.footer-content {
  position: relative;
}

.guide-hidden {
  visibility: hidden;
}

.marquesina-slot {
  position: absolute;
  inset: 0;
  box-sizing: border-box;
  padding: 8px 12px;
  display: flex;
  justify-content: center;
  overflow: hidden;
}

.marquesina-card {
  border: 2px solid var(--ion-color-primary, #26a69a);
  border-radius: 12px;
  margin: 0;
  width: 100%;
  max-width: 600px;
  height: 100%;
  overflow: hidden;
  z-index: 1;
}

.marquesina-content {
  height: 100%;
  box-sizing: border-box;
  padding: 6px 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.marquesina-text {
  display: block;
  width: 100%;
  font-size: 18px;
  line-height: 1.25;
  text-align: center;
  overflow-wrap: anywhere;
}

.imatge_pulse {
  animation: pulse 2s infinite;
}
@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.15); opacity: 1; }
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.6s ease;
}
.slide-enter-from {
  transform: translateX(-100%);
  opacity: 0;
}
.slide-enter-to {
  transform: translateX(0);
  opacity: 1;
}
.slide-leave-from {
  transform: translateX(0);
  opacity: 1;
}
.slide-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

.footer{
   z-index: 10;
}
</style>
