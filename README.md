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
   - Oyuncular gizli kelimeyi ve kategorisini görür.
   - Casus kelimeyi göremez, yalnızca kategoriyi görür. Ayarlardan "Casus kategoriyi görsün" kapatılırsa onu da göremez.
3. **Tur:** Geri sayım başlar. Sırayla birbirinize gizli kelimeyle ilgili sorular sorun.
4. **Sonuç:** Tur bitince kelime ve casus açıklanır, kazananı seçersiniz. Casus kazandıysa 1 puan alır
   (birden çok casus varsa her biri). Puan tablosu her tur sonunda gösterilir.

## Kelimeler

Oyunda 8 grupta 52 kategori ve tam **2000 kelime** var (`src/data/words.ts`): ülkeler, şehirler, ünlü yerler,
hayvanlar, yiyecekler, eşyalar, meslekler, sporcular, takımlar, oyuncular, şarkıcılar, filmler, diziler,
çizgi film karakterleri, markalar, uygulamalar... Hepsi herkesin bildiği şeylerden seçildi.
Aynı kelime, seçili kategorilerdeki kelimelerin hepsi çıkmadan tekrar gelmez (uygulama kapatılıp açılsa bile).

Yeni kelime eklemek için ilgili kategorinin listesine virgülle ayırarak yazman yeterli; `npm test`
tekrar eden ya da bozuk yazılmış kelimeleri yakalar.

## Geliştirme

```sh
npm install
npm test            # tüm testler
npm run typecheck
npm run android     # bağlı telefon/emülatörde debug sürümü (Android SDK gerekir)
```

APK'yı elle derlemek için: `cd android && ./gradlew assembleRelease`
(çıktı: `android/app/build/outputs/apk/release/app-release.apk`).

### Testler

| Dosya | Ne test eder |
| --- | --- |
| `__tests__/words.test.ts` | Kelime verisi: tam 2000, tekrar yok, temiz yazım, kategori/grup bütünlüğü |
| `__tests__/game.test.ts` | Oyun mantığı: casus seçimi, rastgele casus aralığı, kelime seçimi, puanlama, kayıt onarımı |
| `__tests__/storage.test.ts` | Kalıcı depo: yazma/okuma, bozuk veri, native modül hatası |
| `__tests__/ui.test.tsx` | Ortak bileşenler: düğme, sayaç düğmeleri, onay penceresi, yardımcılar |
| `__tests__/app.setup.test.tsx` | Kurulum ekranı: oyuncular, casus sayısı, süre, kategori ve grup seçimi |
| `__tests__/app.round.test.tsx` | Tur akışı: tek seferlik rol gösterme, geri sayım, sonuç, puan tablosu, iptal, Android geri tuşu |
| `__tests__/app.persistence.test.tsx` | Uygulama kapanıp açılınca isim/ayar/puan/kelime geçmişi; bozuk ve eski kayıtlar |
| `scripts/smoke_test.py` | CI'da gerçek Android emülatöründe APK'yı kurup bir turu baştan sona oynar |

### Yapı

| Yol | İçerik |
| --- | --- |
| `App.tsx` | Ekranlar arası akış ve kalıcı durum |
| `src/game.ts` | Oyun mantığı: casus seçimi, kelime seçimi, puanlama |
| `src/data/words.ts` | Gruplar, kategoriler ve kelimeler |
| `src/screens/` | Kurulum, rol gösterme, tur, sonuç ve puan tablosu ekranları |
| `src/ui.tsx` | Ortak arayüz bileşenleri ve renkler |
| `src/storage.ts`, `android/.../SpyStorageModule.kt` | İsim, ayar ve puanları telefonda saklayan küçük native modül |
| `testing/` | Test yardımcıları |

Çalışma zamanı bağımlılıkları yalnızca `react`, `react-native` ve ekran çentiği/gezinme çubuğu boşlukları için
`react-native-safe-area-context`.
