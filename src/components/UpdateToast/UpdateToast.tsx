import React, { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import styles from './UpdateToast.module.css';

export const UpdateToast: React.FC = () => {
  const res = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered:', r);
    },
    onRegisterError(error) {
      console.error('SW Register Error:', error);
    },
  });

  const needUpdate = res?.needUpdate?.[0] ?? false;
  const setNeedUpdate = res?.needUpdate?.[1] ?? (() => {});
  const offlineReady = res?.offlineReady?.[0] ?? false;
  const setOfflineReady = res?.offlineReady?.[1] ?? (() => {});
  const updateServiceWorker = res?.updateServiceWorker ?? (() => Promise.resolve());

  const handleClose = () => {
    setOfflineReady(false);
    setNeedUpdate(false);
  };

  const handleReload = () => {
    // skipWaiting then reload page safely preserving game stats
    updateServiceWorker(true);
  };

  // Automatically dismiss the offline ready notification after 4 seconds
  useEffect(() => {
    if (offlineReady) {
      const timer = setTimeout(() => {
        setOfflineReady(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [offlineReady, setOfflineReady]);

  if (!needUpdate && !offlineReady) {
    return null;
  }

  return (
    <div 
      className={styles.toast} 
      role="alert" 
      aria-live="polite"
      data-testid="pwa-toast"
    >
      <div className={styles.message}>
        {needUpdate 
          ? 'A new version is available.' 
          : 'Game is ready to play offline.'}
      </div>
      <div className={styles.actions}>
        {needUpdate ? (
          <>
            <button 
              className={`${styles.btn} ${styles.reload}`} 
              onClick={handleReload}
              data-testid="pwa-reload-btn"
            >
              Reload
            </button>
            <button 
              className={`${styles.btn} ${styles.later}`} 
              onClick={handleClose}
              data-testid="pwa-later-btn"
            >
              Later
            </button>
          </>
        ) : (
          <button 
            className={`${styles.btn} ${styles.later}`} 
            onClick={handleClose}
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
};

export default UpdateToast;
