# Documentació: Estructura i arxius clau (services + views)

Aquest document descriu l'estructura de carpetes principal i explica breument les funcions dels arxius dins `src/services` i `src/views`.

**Estructura de carpetes (rellevant)**
- `src/`
  - `services/` - Lògica d'accés a Firebase i sincronització offline
  - `views/` - Vistes (components de pàgina) de l'aplicació
  - `stores/`, `components/`, `utils/`, `assets/`, ... (altres carpetes de suport)

---

## Protecció del registre i verificació del correu

### Canvis locals

- `retryDeleteUserAuth` exigeix que el compte autenticat estigui actiu i tingui el custom claim `admin: true` a Firebase Authentication, comprovat al servidor. Els rols de Firestore no concedeixen aquest permís. Abans d'utilitzar el reintent, un administrador autoritzat ha d'assignar aquest claim amb l'Admin SDK, preservant els altres claims existents; no es configura automàticament. La funció d'eliminació del propi compte és independent.
- El registre crea el perfil amb `setupCompletat: false` i obre `VerifyEmail.vue` abans de les dades del nadó.
- Tots els comptes, també els existents, han de verificar el correu per accedir a les pantalles protegides. No s'esborren ni es marquen com a sospitoses les dades existents.
- La pantalla envia el primer correu, permet reenviar-lo amb una espera de 60 segons i comprova la verificació amb `reload()` i un ID token actualitzat. L'espera és una ajuda d'UX, no una protecció contra bots; Firebase aplica les seves quotes.
- Si no arriba el correu, cal revisar el correu brossa, reenviar-lo o tancar sessió i iniciar-la amb el compte correcte. La recuperació de contrasenya continua disponible a Login. Un intent de registre amb un compte existent no envia automàticament correus de recuperació.
- La verificació inicial i la finalització del registre requereixen connexió. Els usuaris ja verificats mantenen l'ús offline i la cua pendent no se sincronitza amb una identitat sense verificar.
- La finalització del registre es fa al client amb una escriptura a `users/{uid}`, validada per les regles finals: cal ser el propietari amb correu verificat, que el perfil no estigui ja finalitzat, que només canviïn `setupCompletat`, les dues respostes de l'enquesta i `dataRegistreFinalitzat`, i que aquesta darrera sigui l'hora del servidor. Les regles no poden comprovar que existeixi un cangur; ho garanteix la interfície. El resum es manté obert si l'escriptura falla.
- `completeRegistration` continua al repositori però no s'utilitza: Cloud Functions no es pot desplegar al pla Spark. Si es passa a Blaze, es pot recuperar la validació al servidor.
- Les funcions es compilen amb `npm --prefix functions run build`; el desplegament apunta a `lib/index.js` amb Node.js 22.
- Els correus de Firebase surten en català (`auth.languageCode = 'ca'`) i l'enllaç apunta a la pàgina pròpia `/auth-action` ([AuthAction.vue](src/views/auth/AuthAction.vue)), que mostra el logo i gestiona `verifyEmail`, `resetPassword` i `recoverEmail`. Per activar-ho cal, un cop publicada l'app a `https://kangur.netlify.app`: a **Authentication > Plantilles**, editar una plantilla > **Personalitza l'URL d'acció** > `https://kangur.netlify.app/auth-action` (s'aplica a totes), i comprovar que `kangur.netlify.app` és als dominis autoritzats d'Authentication. Les plantilles de Firebase no admeten HTML ni imatges: el logo només surt a la pàgina, no dins del correu. Un remitent amb domini propi exigeix controlar-ne el DNS, cosa que `netlify.app` no permet.

### Pendent: investigació i configuració de producció

Les regles anteriors permetien l'accés públic a `mail` i als usuaris modificar el propi rol de staff. L'usuari ha confirmat que els rols privilegiats actuals són legítims. S'han publicat les regles transitòries i s'ha comprovat que coincideixen amb `firestore.transition.rules`. `firestore.rules` conté una proposta final local que no està desplegada. No s'ha activat reCAPTCHA ni s'han desplegat els canvis de client o de funcions.

Les proves de la proposta s'executen amb `npm run test:rules`, amb Java 25 o posterior al `PATH`. `firebase.rules-test.json` està destinat exclusivament a l'emulador i al projecte fictici `demo-kangur`. Les regles noves només permeten la finalització del registre amb l'escriptura descrita més amunt; els clients antics (que escriuen `setupCompletat` directament) deixaran de poder finalitzar-lo, així que cal publicar el nou client abans d'aplicar-les. El projecte de producció figura al pla Spark: no es poden desplegar funcions i no s'ha autoritzat cap canvi de facturació.

`firestore.transition.rules` és una mesura temporal desplegada que manté el flux antic de registre mentre restringeix `mail` i impedeix que usuaris i gestors es concedeixin rols privilegiats. No exigeix verificació del correu ni impedeix que els clients antics escriguin la finalització del registre. Les proves de l'emulador han passat. L'enviament del CSV per correu s'ha retirat: l'extensió *Trigger Email* no s'executa al pla Spark ("billing is disabled"). L'exportació usa ara el menú de compartir del dispositiu (`@capacitor/share`) i, a l'escriptori, la descàrrega estàndard. Les regles locals ja no inclouen `mail`, de manera que queda denegat per a tots els clients. Cal publicar-les, desinstal·lar l'extensió, esborrar la col·lecció `mail` i revocar la credencial SMTP.

1. **Investigar i netejar sense risc:** comparar les altes d'Authentication amb els documents `users`, les dates de creació, la verificació i els registres completats. Les altes incompletes no demostren per si soles que siguin bots. Per detectar-ne, `npm run cleanup:unverified -- --days=7` fa una simulació i no esborra res; només hi afegeix `--apply` després de revisar la llista. Cal `gcloud auth application-default login` (cap clau al repositori) i només proposa comptes sense verificar, sense registre completat, sense dades de família, sense rol especial ni claims i més antics que el llindar. No imprimeix correus ni noms. Revisar proveïdors habilitats, dominis autoritzats i quotes.
2. **reCAPTCHA a Authentication:** la consola indica que cal actualitzar Authentication amb Identity Platform i que l'API reCAPTCHA Enterprise encara no està habilitada. La Identity Toolkit API ja està habilitada i l'Admin SDK instal·lat és compatible. Google documenta Identity Platform també al pla Spark, amb un límit de 3.000 usuaris actius diaris; les avaluacions gratuïtes de reCAPTCHA tenen una quota compartida de 10.000 al mes per organització. Cal confirmar els permisos, el compte de servei i els requisits al projecte abans d'activar res. Configurar la protecció del proveïdor email/password en `AUDIT`. El SDK JavaScript compatible incorpora la integració configurada al projecte; un checkbox només al formulari no protegeix l'API directa de signup. No activar `ENFORCE` fins a provar tots els clients, especialment els WebViews de Capacitor i les versions antigues.
3. **Regles de Firestore:** contrastar la proposta local amb les regles reals i els clients desplegats, sense perdre els permisos administratius legítims. Cal:
   - permetre la creació del perfil mínim propi amb el correu del token, rol d'usuari i `setupCompletat: false`;
   - limitar les lectures/escriptures de dades de família i sessions a propietaris verificats i administradors autoritzats al servidor;
   - comprovar `request.auth.token.email_verified == true`, no una marca escrita pel client;
   - impedir que el client alteri el rol, els permisos o `setupCompletat` fora de l'escriptura de finalització validada per les regles;
   - preservar i revisar les regles del flux d'eliminació existent.
   Sense aquestes regles, un client modificat podria evitar els controls de la interfície o escriure directament la marca de finalització.
4. **Provar les regles a l'emulador:** intents sense autenticació, sense verificació, accés a dades d'altres usuaris, escalada de rol, escriptura directa de finalització, usuari verificat propietari i administració legítima. El client mínim ha de poder crear el perfil i arribar a la verificació sense accedir a dades de família.
5. **Desplegament gradual:** publicar primer el client nou i després les regles finals, i observar `AUDIT` abans de bloquejar si es pot activar reCAPTCHA. Avisar els usuaris existents que se'ls demanarà verificar el correu; no marcar-los com a verificats des d'Admin SDK per evitar el pas.
6. **Monitorització:** observar altes per hora, proporció de correus verificats, registres completats, errors d'enviament i quotes, i les mètriques de reCAPTCHA. Configurar alertes de pics d'altes. No aplicar límits d'IP estrictes sense considerar xarxes hospitalàries compartides.
7. **Matriu manual abans d'ENFORCE:** web, Android i iOS; clients antics; correu correcte/caducat, reenviament, token pendent d'actualitzar, verificació en un altre navegador, pèrdua de connexió, reinici de l'app i sincronització offline posterior. Si hi ha falsos positius, mantenir o tornar a `AUDIT` i ajustar abans de bloquejar.

Referències:
- [Protecció reCAPTCHA d'Identity Platform](https://docs.cloud.google.com/identity-platform/docs/recaptcha-enterprise)
- [Quotes de Firebase Authentication](https://firebase.google.com/docs/auth/limits)
- [Regles i autenticació de Firestore](https://firebase.google.com/docs/firestore/security/rules-conditions)

---

## Serveis (src/services)

### 1. Configuració de Firebase a l'arxiu src/services/firebase.ts

Arxiu de configuració per inicialitzar Firebase.

**Funcions:**
- Exporta `db` (instància de Firestore) i `auth` (instància d'Authentication).
- Habilita `persistentLocalCache()` perquè Firestore guardi dades localment en offline.

**Propòsit:** Centralitzar la configuració de Firebase en un arxiu separar, evitant duplicacions.

---

### 2. Authentication Service a l'arxiu src/services/auth.service.ts

Gestiona l'autenticació d'usuaris i l'emmagatzematge local de dades de sessió.

Funcions amb l'autenticació de Firebase Auth:

**`register({name, email, password})`**
- Crea nou usuari a Firebase Auth amb email/contrasenya.
- Actualitza `displayName` a `name`.
- Crea document `users/{uid}` a Firestore amb `{name, email, createdAt}`.
- Desa nom i email a `localStorage` per accés ràpid.
- Obre el pas de verificació de correu abans de continuar el registre.

**`login({email, password})`**
- Fa sign-in amb Firebase Auth.
- Guarda `uid`, `displayName`, email a `localStorage` per poder utilitzar les dades de forma offline.
- Intenta carregar llista de `nadons` (bebes) de l'usuari i la guarda a `localStorage`.
- Si hi ha únic nadó, el marca automàticament com `selectedNado`.
- Retorna `{expires_in, nextRoute}`: verificació, dades del nadó si el registre està pendent, o pantalla principal.

**`me()`**
- Llegeix usuari autenticat actual (`auth.currentUser`).
- Obté document `users/{uid}` de Firestore.
- Retorna `{uid, email, name, extra: {...}}`.

**`logout()`**
- Tanca sessió amb Firebase (`signOut(auth)`).
- Esborra token de `localStorage`.

**`saveToken(token)` / `removeToken()` / `getToken()`**
- Utilitats per gestionar tokens a `localStorage`.

**Relació amb offline:** Els camps a `localStorage` permeten fallback a dades en cache.

---

### 3. Offline Synchronization Service a l'arxiu src/services/offline.service.ts

Implementa sistema de cua per encolar operacions offline i sincronitzar-les amb connexió.

**Estructura interna:**
- **`PendingItem`** : `{id, userId, collection, data, createdAt}`
- **`offlineQueue`** : clau de `localStorage` que desa la cua
- **`isProcessing`** : flag per evitar processament simultani

**`addPending(collectionName, data, userId)`**
- Crea element amb id temporal: `${Date.now()}-${random}`
- Afegeix informació de col·lecció, dades i usuari
- Si `data` conté `__tempId`, es marca per processar en ordre (dependències)
- Desa a `localStorage`

**`processQueue()`**
- Només executa si hi ha connexió, és a dir, que `navigator.onLine === true` i hi ha usuari.
- Per a cada element en cua:
  - Si és un `nado` amb `__tempId`: crea a Firestore i mapeja ID temporal → ID real.
  - Si és `cronometre` amb `nadoId` local: busca/crea el nadó placeholder.
  - Crea document a Firestore amb IDs normalitzats.
- Guarda elements que fallen per reintentar-los més tard.
- **Lògica de dependències:** assegura que nadons es crein ABANS que cronometres/estades que els referencien.

**`getPendingCount()`**
- Retorna nombre d'elements en cua (útil per indicadors UI).

---

## Vistes (src/views)

### Flux d'aplicació i estructura de vistes

L'aplicació segueix aquest flux:
1. **Inici** → Pàgina inicial per entrar a Login o Register
2. **Register** → Pàgina per regitrar-se
3. **VerifyEmail** → Verificació del correu amb reenviament i comprovació
4. **Nado → Cangurs → PregFinals** → Dades de família i finalització del registre al servidor
5. **Funcionalitats** → Funcionalitats (menú principal)
6. **Cronòmetre** → Cronometre (pell amb pell) 
7. **RegisterEntrada** → Guarda el registre d'entrada i sortida de l'unitat
6. **Historial** → Veure gràfics de sessions

---

### Vistes detallades

#### AboutPage.vue - Sobre l'aplicació

Accessible des del perfil. Mostra la versió nativa instal·lada (o la versió web
del `package.json`) i la data generada en compilar el projecte web. Aquesta data
no és necessàriament la data d'instal·lació ni la de publicació de l'aplicació.

---

#### 1. HomePage.vue - Pantalla inicial
**Propòsit:** Portada amb botons de Login/Register.
- Mostra logo de KangurApp.
- Dos botons: `Registrar-se` i `Iniciar sessió`.
- Sense lògica personalitzada.

---

#### 2. Login.vue - Autenticació
**Camps:** Email, Contrasenya.

**`onIonViewWillEnter()`:** Reinicia camps quan la vista apareix (evita mostrar dades anteriors).

**`Login()`:** Valida, crida `authService.login()` i redirigeix a `/funcionalitats` en èxit. Mostra toast d'error si falla.

**Enllaç addicional:** "He oblidat la contrasenya" → `/reset-password`.

---

#### 3. Register.vue - Registre d'usuari
**Camps:** Nom, Email, Contrasenya, Confirmar contrasenya.

**`Register()`:** 
- Valida camps no buits i que les contrasenyes coincideixin.
- Crida `authService.register()`.
- Desa `uid`, `name`, `email` a `localStorage`.
- Redirigeix a `/verify-email` i, després de verificar el correu, a `/nado`.

---

#### 4. ResetPassword.vue - Recuperació de contrasenya
**Camp:** Email.

**`sendReset()`:** 
- Envia email de recuperació amb `sendPasswordResetEmail()`.
- Mostra toast de confirmació.
- Redirigeix enrere després de 1.2s.

---

#### 5. Cangurs.vue - Gestionar educadors
**Estructura:** Cada cangur és `{id, nom}` (id real o temporal local).

**`onMounted()`:** 
- Carrega cangurs de Firestore (online) o `localStorage` (offline).
- Aplica prioritat: mou nom del registrador al principi si existeix.
- Crea automàticament primer cangur amb nom del registrador.
- Desa a `localStorage` per offline.

**`afegirCangur()`:** 
- Si online: crea a Firestore.
- Si offline: genera id temporal i encola amb `offlineService.addPending()`.

**`eliminarCangur(index)`:** Elimina tots excepte el primer. Esborra de Firestore si id real.

**`guardarCangurs()`:** Sincronitza pendents (Firestore o cua offline) i redirigeix a `/nado`.

---

#### 6. Nado.vue - Registre del bebè
**Camps:** Nom del nadó, Setmanes (gestació), Dies.

**`Registre()`:**
- Crea document `nadons` a Firestore (online) o encola amb `__tempId` (offline).
- El `__tempId` permet que `processQueue()` mapegi l'id temporal → id real de Firestore.
- Guarda `selectedNado` i `selectedNadoName` a `localStorage`.
- Redirigeix a `/funcionalitats`.

---

#### 7. ConfiguracioFamilia.vue - Editar cangurs (accés menú)
**Estructura i funcions:** Idèntiques a `Cangurs.vue` (permet modificar educadors en qualsevol moment).

---

#### 8. Funcionalitats.vue - Menú principal
**Opcions:**
- **`iniciar()`:** Redirigeix a `/cronometre` per registrar pell amb pell.
- **`registre()`:** Redirigeix a `/registerEntrada` per registrar entrada a unitat.

---

#### 9. Cronometre.vue - Cronòmetre pell amb pell
**Estructura:** `temps` (segons), `estaActiu` (bool), `messages` (marquesina rotatiu).

**`startCrono()`:** Inicia interval (+1s cada segon) i rotació de la marquesina cada 8s.

**`stopCrono()`:** Atura intervals i neteja timers.

**`toggleCronometre()`:** 
- Si actiu: para, guarda temps amb `setCronoTemp()`, redirigeix a `/guardarCrono`.
- Si inactiu: comença.

**`formatTime(totalSeconds)`:** Retorna format "MM:SS".

**`onUnmounted()`:** Neteja timers per evitar que es repetiexin les sessions.

---

#### 10. GuardarCrono.vue - Desar sessió pell amb pell
**Estructura:** `temps` (cronòmetre), `cangurs` (educadors), `cangurSeleccionat`.

**`onMounted()`:** 
- Carrega cangurs (Firestore online / cache offline).
- Aplica prioritat al nom amb el que s'ha fet el registre.
- Carrega nadons per validació.

**`guardarSessio()`:**
- Valida el cangur seleccionat.
- Obté dades del nadó (Firestore o cache).
- Prepara payload: `{cangurId, cangurNom, nadoId, nadoNom, temps, dia, hora, createdAt}`.
- Si online: crea `cronometres` a Firestore.
- Si offline: es guarda a la cua amb `offlineService.addPending()`.
- Mostra toast i redirigeix a `/funcionalitats`.

---

#### 11. RegisterEntrada.vue - Registrar entrada/sortida unitat
**Camps:** Hora entrada (time picker), Hora sortida (time picker).

**`onEntryChange()` / `onExitChange()`:** Actualitzen refs amb valors seleccionats.

**`registrar()`:**
- Valida que el temps compleixi que: sortida > entrada.
- Obté ID nadó (Firestore o cache).
- Prepara payload: `{nadoId, dia, horaEntrada, horaSortida, createdAt}`.
- Si online: crea `estades` a Firestore.
- Si offline: guarda a la cua amb `offlineService.addPending()`.
- Mostra toast i redirigeix a `/funcionalitats`.

---

#### 12. Historial.vue - Gràfics de sessions
**Estructura:** `sessions` (filtrada setmana), `allSessions` (totes de Firestore), `barData`/`pieData` (gràfics), `currentWeekStart`.

**`logout()`:** Tanca sessió i redirigeix a Login.

**Utilitats:**
- **`convertirsegonsAMinuts(temps)`:** Converteix segons a minuts (decimal).
- **`obtenirDiaSetmanaCat(dataStr)`:** Retorna dia abreviat en català ("Di", "Dt", etc.).
- **`formatSessioDate(dataStr, horaStr)`:** Formata data/hora llegible en català.
- **`getMonday(d)` / `addDays(date, days)`:** Utilitats de data per setmanes.

**Navegació setmanal:**
- **`previousWeek()` / `nextWeek()`:** Mouen ±7 dies.
- **`weekLabel`** (computed): Retorna "{data_inici} - {data_final}".

**Filtratge i recàlcul:**
- **`filterDataByWeek()`:** Filtra `allSessions` per setmana i crida `recalcCharts()`.
- **`recalcCharts()`:** 
  - Agrupa sessions per cangur i dia.
  - Calcula minuts per cangur/dia → `barData` (gràfic barres).
  - Suma minuts per cangur → `pieData` (gràfic circular).

**Carregament:**
- **`carregarHistorial()`** (a `onMounted`):
  - Llegeix col·lecció `cronometres` de Firestore.
  - Normalitza timestamps (extreu dia/hora si no hi ha `createdAt`).
  - Ordena per data descendent (més recent primer).
  - Crida `filterDataByWeek()`.

---

#### 13. GrafBarres.vue - Gràfic de barres
**Props:** `labels` (dies), `datasets` (cangurs amb dades).

**Plugin:** `dashedGridPlugin` dibuixa línies discontínues en el gràfics de barres.

**Configuració:** Escales apilades per comparar educadors.

---

#### 14. GrafCercle.vue - Gràfic doughnut
**Props:** `data` (objecte `{educador: minuts}`).

**Plugin:** `centerTextPlugin` posa el temps total al centre.

**Configuració:** Llegenda a la dreta, tooltips amb "X min".

---

#### 15. Inici.vue - Plantilla inicial
**Propòsit:** És la pàgina d'inici a on es pot entrar al Login o al Registre.

---

## Resum de patrons d'ús

### 1. Sincronització Offline
**Com funciona:**
- Les vistes detecten `navigator.onLine` per decidir si crear a Firestore o encolar.
- Els elements guardats a la cua es desen a `localStorage` (clau `offlineQueue`).
- Quan hi ha connexió, `processQueue()` (del servei offline) intenta crear els documents.
- Els elements que fallen romanen a la cua per reintentar-los més tard.

**Exemple:** Quando es guarda una sessió de manera offline:
```
1. S'agafen els noms dels cangur i del nadó que hi ha guardats al cache i que prèviament es van descarregar el registrar-se o al fer login.
2. Es guarda la sessió a localStorage
3. Quan connexió retorna:
   - guardarCrono() guarda la sessió a la cua
   - processQueue() en el moment que veu que hi ha connexió crea el document i el puja a Firestore
   - si es guarda una altra sessió es fa el mateix de nou des del punt 1.
```

### 2. Cache Local (localStorage)
**Dades guardades:**
- `token` : token de sessió.
- `uid` : ID de l'usuari.
- `name` : nom complet de l'usuari.
- `email` : correu de l'usuari.
- `selectedNado` : ID del nadó seleccionat (fallback si no hi ha connexió).
- `selectedNadoName` : nom del nadó seleccionat.
- `localCangurs` : JSON array de `{id, name}` dels educadors.
- `localnadons` : JSON array de `{id, name}` dels nadós.
- `offlineQueue` : JSON array de `PendingItem` per sincronitzar.

**Per què:** Garantir que la UI es pot carregar sense connexió a internet.

### 3. Flux d'autenticació
1. **Register** (Inici → Register):
   - L'usuari crea compte amb email/contrasenya.
   - Es crea usuari a Firebase Auth i document Firestore.
   - Es guarda uid/name/email a localStorage.
   - Redirigeix a VerifyEmail i, després de verificar, a Nado.

2. **Login** (Inici → Login):
   - L'usuari introdueix email/contrasenya.
   - Firebase Auth verifica credencials.
   - Si el correu no està verificat, redirigeix a VerifyEmail sense llegir dades de família.
   - Si està verificat, carrega les dades a localStorage i la cache de nadons.
   - Redirigeix a Nado si el registre està pendent, o a HomePage.

3. **Logout** (des de Historial):
   - Es crida `signOut(auth)`.
   - Es neteja localStorage.
   - Redirigeix a Login.

### 4. Estructura de Firestore
```
users/
  {uid}/
    (document principal amb name, email, createdAt)
    cangurs/ (subcollecció)
      {docId}: { name, createdAt }
    nadons/ (subcollecció)
      {docId}: { name, setmanes, dies, createdAt }
    cronometres/ (subcollecció)
      {docId}: { cangurId, cangurNom, nadoId, nadoNom, temps, dia, hora, createdAt }
    estades/ (subcollecció)
      {docId}: { nadoId, horaEntrada, horaSortida, createdAt }
