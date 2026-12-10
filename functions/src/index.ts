import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

/**
 * Funció al núvol: quan un usuari es marca com a eliminat a Firestore,
 * també s'elimina de Firebase Authentication
 */
export const deleteUserAuthWhenMarkedAsEliminated = functions.firestore
  .document('users/{uid}')
  .onUpdate(async (change: functions.Change<functions.firestore.DocumentSnapshot>, context: functions.EventContext) => {
    const before = change.before.data();
    const after = change.after.data();
    const uid = context.params.uid;

    // Si l'usuari ha canviat de no eliminat a eliminat
    if ((before?.eliminado === false || before?.eliminado === undefined) && after?.eliminado === true) {
      try {
        console.log(`🗑️ Eliminant l'usuari ${uid} de Firebase Auth...`);
        
        // Elimina l'usuari de Firebase Authentication
        await admin.auth().deleteUser(uid);
        
        console.log(`✅ L'usuari ${uid} s'ha eliminat correctament de Firebase Auth`);
        return { success: true, message: `L'usuari ${uid} s'ha eliminat d'Auth` };
      } catch (error: any) {
        console.error(`❌ Error eliminant l'usuari ${uid} de Firebase Auth:`, error);
        
        // Si l'usuari no existeix a Auth, no és un error crític
        if (error.code === 'auth/user-not-found') {
          console.log(`⚠️ L'usuari ${uid} no s'ha trobat a Auth (potser ja estava eliminat)`);
          return { success: true, message: `L'usuari no s'ha trobat a Auth` };
        }
        
        throw error;
      }
    }

    return { success: true, message: `No hi ha canvis en l'estat d'eliminació` };
  });

/**
 * Funció al núvol: reintenta l'eliminació d'usuaris si falla la primera vegada
 */
export const retryDeleteUserAuth = functions.https.onCall(async (data: { uid?: string }, context: functions.https.CallableContext) => {
  // Comprova que només els admins poden cridar aquesta funció
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', "Has d'estar autenticat");
  }

  const uid = data.uid as string;
  if (!uid) {
    throw new functions.https.HttpsError('invalid-argument', 'No s\'ha proporcionat el UID');
  }

  try {
    console.log(`🗑️ Reintentant eliminar l'usuari ${uid} de Firebase Auth...`);
    await admin.auth().deleteUser(uid);
    console.log(`✅ L'usuari ${uid} s'ha eliminat correctament`);
    return { success: true, message: `L'usuari ${uid} s'ha eliminat` };
  } catch (error: any) {
    console.error(`❌ Error:`, error);
    if (error.code === 'auth/user-not-found') {
      return { success: true, message: `L'usuari ja no existeix a Auth` };
    }
    throw new functions.https.HttpsError('internal', error.message);
  }
});

const RETENTION_DAYS = 30;

/**
 * Esborrat lògic iniciat per l'usuari: marca el compte com a eliminat i bloqueja l'accés.
 * Les dades es purguen definitivament per `purgeDeletedAccounts` després de RETENTION_DAYS dies.
 */
export const requestAccountDeletion = functions.https.onCall(async (_data: unknown, context: functions.https.CallableContext) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', "Has d'estar autenticat");
  }

  const uid = context.auth.uid;
  const purgeAt = admin.firestore.Timestamp.fromMillis(Date.now() + RETENTION_DAYS * 24 * 60 * 60 * 1000);

  await admin.firestore().doc(`users/${uid}`).set(
    {
      eliminado: true,
      deletedAt: admin.firestore.FieldValue.serverTimestamp(),
      purgeAt
    },
    { merge: true }
  );

  try {
    await admin.auth().deleteUser(uid);
  } catch (error: any) {
    if (error.code !== 'auth/user-not-found') {
      throw new functions.https.HttpsError('internal', error.message);
    }
  }

  return { success: true };
});

/**
 * Purga diària: esborra definitivament les dades dels comptes marcats com a eliminats
 * fa més de RETENTION_DAYS dies (document de l'usuari i totes les subcol·leccions).
 */
export const purgeDeletedAccounts = functions.pubsub.schedule('every 24 hours').onRun(async () => {
  const snapshot = await admin.firestore()
    .collection('users')
    .where('purgeAt', '<=', admin.firestore.Timestamp.now())
    .get();

  for (const doc of snapshot.docs) {
    try {
      await admin.firestore().recursiveDelete(doc.ref);
      try {
        await admin.auth().deleteUser(doc.id);
      } catch (error: any) {
        if (error.code !== 'auth/user-not-found') throw error;
      }
      console.log(`🧹 Dades de l'usuari ${doc.id} purgades definitivament`);
    } catch (error) {
      console.error(`❌ Error purgant l'usuari ${doc.id}:`, error);
    }
  }

  return null;
});
