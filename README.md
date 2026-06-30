# 2048 Nova

**2048 Nova**, modern, premium estetiğe sahip, tam erişilebilir (WCAG AA), kurulabilir (PWA) ve performansı yüksek bir web tabanlı 2048 bulmaca oyunudur. Mobil öncelikli (mobile-first) tasarım anlayışı ve Apple/Linear tarzı minimal loş tasarım diliyle geliştirilmiştir.

---

## Özellikler

- 🎮 **Eksiksiz Oyun Mekanikleri:** Çift birleşme (double merge) engelleme kuralları, kayma yönü önceliği ve deterministik tile üretimi.
- 📱 **Responsive & Mobil Standalone:** `touch-action: none` ile çakışmasız swipe, safe-area padding desteği, dinamik dvh viewport yerleşimi.
- 🎨 **Premium UI/UX:** Glassmorphic efektler, HSL tabanlı dark/light temalar ve donanım ivmeli (hardware accelerated) CSS transform animasyonları.
- ♿ **WCAG AA Erişilebilirlik:** Modal focus trap kilitlemesi, aria-live region ile anlık skor güncellemeleri, klavye yön ve WASD kısayolları.
- 🔄 **Undo (Geri Al):** Derin kopyalama ile referans mutasyonu riski taşımayan tek adımlı güvenli geri alma sistemi.
- 💾 **Geri Dönüşümlü Kalıcılık:** LocalStorage validation şema doğrulayıcısı ile bozuk veya hatalı oyun kayıtlarından etkilenmeden fallback yapma özelliği.
- 🧪 **Kapsamlı Test Altyapısı:** 31 adet Vitest Birim/Bileşen/PWA testi ve 6 adet Playwright Uçtan Uca (E2E) entegrasyon testi.
- 🔌 **PWA & Çevrimdışı (Offline) Desteği:** Sürümlenmiş statik asset precaching, offline navigation fallback, kullanıcı onaylı minimal sürüm güncelleme toast bildirimi.

---

## Teknoloji Yığını (Tech Stack)

- **Core:** React 19, TypeScript
- **Styling:** CSS Modules, Vanilla CSS Design Tokens (HSL variables)
- **Dev Sunucu & Build:** Vite 8, vite-plugin-pwa (Workbox)
- **Linting:** Oxlint (Rust tabanlı ultra hızlı linter)
- **Unit & Component Testing:** Vitest + React Testing Library (JSDom)
- **E2E Testing:** Playwright (Chromium)

---

## Kurulum ve Başlangıç

Projeyi yerel ortamınızda kurmak ve çalıştırmak için:

```bash
# 1. Bağımlılıkları yükleyin
npm install

# 2. Yerel geliştirme sunucusunu başlatın
npm run dev

# 3. Tarayıcınızda açın
# http://localhost:5175
```

---

## Geliştirme ve Test Komutları

```bash
# Geliştirme sunucusu
npm run dev

# Statik derleme (personal site path)
npm run build:games

# Statik derleme (dedicated subdomain)
npm run build:subdomain

# TypeScript Tip Kontrolü
npm run typecheck

# Kod kalitesi kontrolü (Lint)
npm run lint

# Vitest Unit ve PWA Testleri
npm run test

# Playwright E2E Entegrasyon Testleri
npm run test:e2e
```

---

## PWA & Deployment Matrisi

Farklı yayın hedefleri için build-time base path yapılandırmaları:

| Hedef | Base Path | Build Komutu | Scope / Start URL |
| :--- | :--- | :--- | :--- |
| **Personal Site Path** | `/games/2048nova/` | `npm run build:games` | `/games/2048nova/` |
| **Dedicated Subdomain** | `/` | `npm run build:subdomain` | `/` |

### Environment Değişkenleri
- **`VITE_APP_BASE`:** Derleme sırasında base path yolunu set eder. Vite PWA manifest start_url, scope ve script referanslarını bu yol ile senkronize eder.

---

## Mimari Özeti

Proje mimarisi **Saf Oyun Mantığı (Pure Game Logic)** ve **UI Sunum Katmanı (UI Presentation Layer)** olarak ikiye ayrılmıştır.

- `src/game/`: Tamamen saf fonksiyonlar içeren, UI'dan arındırılmış oyun durum, hareket ve saklama modülleri.
- `src/hooks/`: React state'i ile oyun döngüsünü senkronize eden custom hook yapısı (`useGame`, `useSwipe`).
- `src/components/`: Bileşen bazlı mimari (Header, ScoreBoard, Controls, Board, Tile, Modal, UpdateToast) ile CSS Modules stil izolasyonu.
- `src/audio/`: Web Audio API singleton sentezleyici ve envelope ADSR yönetimi.

---

## LocalStorage Davranışı

Uygulama aktif oyun durumunu `2048-nova:game-state:v1` ve kullanıcı tercihlerini `2048-nova:preferences:v1` altında tutar. Okuma esnasında `validateGameState` şema validator'ü çalıştırılarak eksik veya hatalı değerler (corrupt JSON, negatif skorlar vb.) algılanırsa veri temizlenip sessizce güvenli başlangıç durumuna dönülür. PWA güncellemeleri veya cache temizliği kullanıcı oyun verilerini kesinlikle silmez.
