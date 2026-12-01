# Spy

Tek telefonla oynanan, Türkçe bir "casus kim?" parti oyunu. Android için React Native ile yazıldı.
Sunucu yok, internet izni yok; her şey telefonda çalışır.

## Telefona kurma (Play Store olmadan)

1. Android telefonun tarayıcısında şu adresi aç:
   **https://github.com/yigitozcelep/spy/releases/latest/download/spy.apk**
2. İnen `spy.apk` dosyasına dokun.
3. Android "bilinmeyen kaynak" uyarısı gösterirse tarayıcı için **Bu kaynaktan izin ver** seçeneğini aç ve kurulumu onayla.

Her push'ta GitHub Actions yeni bir APK derleyip aynı adrese koyar. Yeni sürümü indirip açmak,
eskisinin üzerine kurar; isimler ve puanlar silinmez.

## Nasıl oynanır

1. **Kurulum:** Oyuncu sayısını ve isimleri gir, casus sayısını seç (ya da **Rastgele** aç), oynanacak kategorileri işaretle.
2. **Roller:** Telefon elden ele dolaşır. Herkes kendi ismine dokunup rolüne bakar. Her isim yalnızca **bir kez** açılır;
   böylece kimse gizlice başkasının rolüne bakamaz.
   - Oyuncular mekânı ve kategorisini görür.
   - Casus mekânı göremez, yalnızca kategoriyi görür. Ayarlardan "Casus kategoriyi görsün" kapatılırsa onu da göremez.
3. **Tur:** Geri sayım başlar. Sırayla birbirinize mekânla ilgili sorular sorun.
4. **Sonuç:** Tur bitince mekân ve casus açıklanır, kazananı seçersiniz. Casus kazandıysa 1 puan alır
   (birden çok casus varsa her biri). Puan tablosu her tur sonunda gösterilir.

Oyunda 16 kategoride 400 mekân var (`src/data/locations.ts`). Aynı mekân, seçili kategorilerdeki mekânların hepsi çıkmadan tekrar gelmez.

## Geliştirme

```sh
npm install
npm test            # oyun mantığı testleri
npm run typecheck
npm run android     # bağlı telefon/emülatörde debug sürümü (Android SDK gerekir)
```

APK'yı elle derlemek için: `cd android && ./gradlew assembleRelease`
(çıktı: `android/app/build/outputs/apk/release/app-release.apk`).

### Yapı

| Yol | İçerik |
| --- | --- |
| `App.tsx` | Ekranlar arası akış ve kalıcı durum |
| `src/game.ts` | Oyun mantığı: casus seçimi, mekân seçimi, puanlama |
| `src/data/locations.ts` | Kategoriler ve mekânlar |
| `src/screens/` | Kurulum, rol gösterme, tur, sonuç ve puan tablosu ekranları |
| `src/storage.ts`, `android/.../SpyStorageModule.kt` | İsim, ayar ve puanları telefonda saklayan küçük native modül |
| `scripts/smoke_test.py` | CI'da emülatörde bir turu baştan sona oynayan test |

Çalışma zamanı bağımlılıkları yalnızca `react`, `react-native` ve ekran çentiği/gezinme çubuğu boşlukları için
`react-native-safe-area-context`.
