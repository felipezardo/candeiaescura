/**
 * Configuração do Firebase (Realtime Database).
 * Enquanto databaseURL estiver vazio, o app usa a conexão P2P (PeerJS) como reserva.
 * Estes valores identificam o projeto no navegador e não são segredo:
 * quem protege os dados são as regras do banco no console do Firebase.
 */
export const FIREBASE_CONFIG={
  apiKey:"AIzaSyBCiZn_rnvezGnnxcOWv4qFGsJq1iQQBwQ",
  authDomain:"candela-ccb6e.firebaseapp.com",
  databaseURL:"https://candela-ccb6e-default-rtdb.firebaseio.com",
  projectId:"candela-ccb6e",
  storageBucket:"candela-ccb6e.firebasestorage.app",
  messagingSenderId:"317430061799",
  appId:"1:317430061799:web:f6ec67a1f4be6abe37a042"
};
