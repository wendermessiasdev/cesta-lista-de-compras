import { firebaseConfig } from './firebase-config.js';
import { itemUnit } from './shopping.js';

// O Firestore só carrega após o login.
const sdk = 'https://www.gstatic.com/firebasejs/13.5.1/';
let auth, authSdk, db, store;
export async function initializeFirebase(onUser, onError) {
  try {
    const [appSdk, authentication] = await Promise.all([
      import(sdk + 'firebase-app.js'),
      import(sdk + 'firebase-auth.js')
    ]);
    authSdk = authentication;
    const app = appSdk.initializeApp(firebaseConfig);
    auth = authSdk.getAuth(app);
    auth.useDeviceLanguage();
    // O módulo Firestore é inicializado sob demanda.
    getStore = async () => {
      if (!store) {
        store = await import(sdk + 'firebase-firestore.js');
        db = store.getFirestore(app);
      }
      return {store, db};
    };
    authSdk.onAuthStateChanged(auth, onUser, onError);
  } catch (error) { onError(error); }
}
let getStore = async () => { throw new Error('Firebase ainda está carregando.'); };
export function signInGoogle() {
  if (!auth) throw new Error('Firebase ainda está carregando.');
  return authSdk.signInWithPopup(auth, new authSdk.GoogleAuthProvider());
}
export function signOutGoogle() {
  return authSdk.signOut(auth);
}
async function collectionRef(uid) {
  const {store, db} = await getStore();
  return store.collection(db, 'users', uid, 'items');
}
function fields(item) {
  const {name,quantity,price_cents,checked} = item;
  return {name,unit:itemUnit(item),quantity,price_cents,checked};
}
export async function loadItems(uid) {
  const {store} = await getStore();
  const snapshot = await store.getDocs(await collectionRef(uid));
  return snapshot.docs.map(doc => ({...doc.data(),id:doc.id}))
    .sort((a,b) => (a.createdAt?.toMillis() || 0) - (b.createdAt?.toMillis() || 0) || a.id.localeCompare(b.id));
}
export async function saveItem(uid, item, exists) {
  const {store} = await getStore();
  const ref = store.doc(await collectionRef(uid), item.id);
  if (exists) await store.updateDoc(ref, fields(item));
  else await store.setDoc(ref, {...fields(item),createdAt:store.serverTimestamp()});
}
export async function deleteItem(uid, id) {
  const {store} = await getStore();
  await store.deleteDoc(store.doc(await collectionRef(uid),id));
}
export async function importItems(uid, items) {
  const {store, db} = await getStore();
  const collection = await collectionRef(uid);
  for (let start = 0; start < items.length; start += 450) {
    const batch = store.writeBatch(db);
    for (const item of items.slice(start,start + 450)) {
      batch.set(store.doc(collection,item.id), {...fields(item),createdAt:store.serverTimestamp()});
    }
    await batch.commit();
  }
}
