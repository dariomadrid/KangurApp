<template>
  <IonPage>
    <IonHeader class="header">
      <IonToolbar class="capçalera">
        <IonButtons v-if="showBack" slot="start">
          <IonButton @click="handleBack">
            <IonIcon :icon="arrowBackOutline" />
          </IonButton>
        </IonButtons>

        <IonTitle>
          <img src="/src/assets/kangur_new_petit.png" class="header-logo" alt="logo" />
          <strong>KANGURAPP</strong>
        </IonTitle>

        <IonButtons v-if="$slots.actions" slot="end">
          <slot name="actions" />
        </IonButtons>
      </IonToolbar>
    </IonHeader>

    <IonContent :class="contentClass" :fullscreen="fullscreen" :scroll-y="scrollY">
      <slot />
    </IonContent>

    <slot name="footer" />
  </IonPage>
</template>

<script setup lang="ts">
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonButton, IonIcon, alertController
} from '@ionic/vue'
import { arrowBackOutline } from 'ionicons/icons'
import { useRouter } from 'vue-router'

const props = withDefaults(defineProps<{
  showBack?: boolean
  backRoute?: string
  confirmLeave?: boolean
  contentClass?: string
  scrollY?: boolean
  fullscreen?: boolean
}>(), {
  showBack: false,
  backRoute: '',
  confirmLeave: false,
  contentClass: '',
  scrollY: true,
  fullscreen: true
})

const router = useRouter()

const goBack = () => {
  if (props.backRoute) {
    router.push(props.backRoute)
  } else {
    router.back()
  }
}

const handleBack = async () => {
  if (!props.confirmLeave) {
    goBack()
    return
  }
  const alert = await alertController.create({
    header: 'Registre sense finalitzar',
    message: 'Si surts ara, el registre quedarà incomplet. Et recomanem no abandonar el procés sense finalitzar-lo. Vols sortir igualment?',
    buttons: [
      { text: 'Continuar el registre', role: 'cancel' },
      { text: 'Sortir', role: 'confirm', handler: goBack }
    ]
  })
  await alert.present()
}
</script>

<style scoped>
.capçalera {
  color: #26a69a;
  --min-height: 70px;
  height: 70px;
}

.header-logo {
  vertical-align: middle;
}

hr {
  border: none;
  height: 8px;
  background-color: #b3e5fc;
  border-radius: 4px;
  margin: 16px auto;
  width: 90%;
  max-width: 300px;
}

@media (max-width: 768px) {
  .header-logo {
    width: 30px;
    height: 30px;
  }

  .capçalera {
    --min-height: 70px;
    height: auto;
  }
}
</style>
