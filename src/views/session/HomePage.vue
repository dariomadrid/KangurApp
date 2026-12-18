<template>
  <AppLayout :scroll-y="false">
    <template #actions>
      <IonButton @click="router.push('/perfil')">
        <IonIcon :icon="menuOutline"></IonIcon>
      </IonButton>
    </template>

    <div class="centered-wrapper">
      <div class="centered-content">
        <IonButton fill="outline" size="large" expand="block" @click="iniciar" :disabled="loadingCangurs || cangurs.length === 0" class="big-button green-button">
          <div class="button-content">
            <div class="button-icon">
              <img src="/src/assets/kangur_new_petit.png" />
            </div>
            <strong><IonLabel>Iniciar pell amb pell</IonLabel></strong>
          </div>
        </IonButton>
        <p v-if="!loadingCangurs && cangurs.length === 0" class="ion-text-center" role="status">
          Has d'afegir almenys un cangur a la configuració de la família.
        </p>

        <!--<IonButton fill="outline" size="large" expand="block" @click="registre" class="big-button green-button">
          <div class="button-content">
            <div class="button-icon">
              <IonIcon :icon="businessOutline" size="large" />
            </div>
            <strong><IonLabel>Registre entrada unitat</IonLabel></strong>
          </div>
        </IonButton>-->
      </div>
    </div>
    <template #footer>
      <IonFooter class="footer">
        <IonToolbar>
          <IonGrid>
            <IonRow class="ion-justify-content-center">
              <IonCol size="auto">
                <IonButton fill="outline" class="footer-button" @click="openUserGuide">
                  <IonLabel>Per saber-ne més</IonLabel>
                  <IonIcon :icon="documentTextOutline" size="large" slot="end"/>
                </IonButton>
              </IonCol>
            </IonRow>
          </IonGrid>
        </IonToolbar>
      </IonFooter>
    </template>
  </AppLayout>
</template>


<script setup lang="ts">
import { ref } from 'vue'
import { IonButton, IonIcon, IonFooter, IonToolbar, IonLabel, IonCol, IonRow, IonGrid, onIonViewWillEnter } from '@ionic/vue'
import AppLayout from '@/components/AppLayout.vue'
import { businessOutline, documentTextOutline, menuOutline } from 'ionicons/icons'
import { useRouter } from 'vue-router'
import { db, auth } from '@/services/firebase'
import { collection, getDocs } from 'firebase/firestore'


const router = useRouter()
const cangurs = ref<{ id: string; name: string }[]>([])
const loadingCangurs = ref(true)

const loadCangursFromCache = (): { id: string; name: string }[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem('localCangurs') || '[]')
    return Array.isArray(parsed) ? parsed.filter((c: any) => !c.eliminado && (c.name || c.nom)) : []
  } catch {
    return []
  }
}

const loadCangurs = async () => {
  const user = auth.currentUser
  if (!user) {
    cangurs.value = loadCangursFromCache()
    return
  }
  try {
    const snapshot = await getDocs(collection(db, 'users', user.uid, 'cangurs'))
    cangurs.value = snapshot.docs
      .filter(d => !d.data().eliminado && d.data().name)
      .map(d => ({ id: d.id, name: d.data().name }))
  } catch (e) {
    console.warn('Error loading cangurs, fallback cache:', e)
    cangurs.value = loadCangursFromCache()
  }
}

onIonViewWillEnter(async () => {
  loadingCangurs.value = true
  try {
    await loadCangurs()
  } finally {
    loadingCangurs.value = false
  }
})

const iniciar = () => {
router.push('/cronometre')
}

const registre = async () => {
router.push('/registerEntrada')
}

const openUserGuide = () => {
  router.push('/pdf-viewer')
}

</script>
