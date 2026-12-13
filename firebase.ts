import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase only if config is present
const app = firebaseConfig.projectId ? initializeApp(firebaseConfig) : null;

// Initialize Firebase Cloud Messaging and get a reference to the service
export const messaging = app && typeof window !== 'undefined' ? getMessaging(app) : null;

export const requestNotificationPermission = async () => {
  if (!messaging) return null;
  
  try {
    // Safe request permission handling for both Promise and callback APIs
    const requestPermissionSafe = () => {
      return new Promise<NotificationPermission>((resolve) => {
        try {
          const permResult = Notification.requestPermission((result) => {
            resolve(result);
          });
          if (permResult && typeof permResult.then === 'function') {
            permResult.then(resolve).catch(() => resolve('denied'));
          }
        } catch (e) {
          resolve('denied');
        }
      });
    };

    const permission = await requestPermissionSafe();
    if (permission === 'granted') {
      const token = await getToken(messaging, {
        vapidKey: process.env.VITE_FIREBASE_VAPID_KEY
      });
      console.log('FCM Token:', token);
      return token;
    } else {
      console.log('Notification permission denied');
      return null;
    }
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return null;
  }
};

export const sendSafeNotification = async (title: string, options?: NotificationOptions) => {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  // Try via ServiceWorkerRegistration showNotification if available (required on Android Chrome, etc.)
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        await registration.showNotification(title, options);
        return;
      }
    } catch (swErr) {
      console.warn("ServiceWorker showNotification failed, trying fallback constructor:", swErr);
    }
  }

  // Fallback to standard constructor
  try {
    new Notification(title, options);
  } catch (err) {
    console.error("FCM fallback Notification constructor failed:", err);
  }
};

export const registerMessageListener = (callback: (payload: any) => void) => {
  if (!messaging) return () => {};
  return onMessage(messaging, (payload) => {
    callback(payload);
  });
};
