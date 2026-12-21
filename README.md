# Günlük Yaprak

Her gün seçilen saatte yeni bir İngilizce kelimeyi örnek cümlesiyle bildiren iOS ve Android uygulaması (Expo SDK 58, React Native, TypeScript).

## Telefonda çalıştırma

1. Bilgisayara [Node.js](https://nodejs.org) LTS sürümünü kur.
2. Bu klasörde terminal aç: `npm install`, ardından `npx expo start`.
3. Telefona **Expo Go** uygulamasını kur ve ekrandaki QR kodunu okut. Expo Go'nun SDK 58'i desteklemesi gerekir.
4. Ayarlar > **Deneme bildirimi gönder** ile bildirimi sına.

## Mağazaya gönderme

1. `app.json` içindeki iki `com.ornek.gunlukyaprak` değerini kendine özgü bir kimlikle değiştir (örneğin `com.adin.gunlukyaprak`). Yayından sonra değiştirilemez.
2. expo.dev'de hesap aç, sonra: `npx eas-cli@latest login` ve `npx eas-cli@latest init`
3. Android deneme dosyası (APK): `npx eas-cli@latest build -p android --profile preview`
4. Mağaza sürümleri: `npx eas-cli@latest build -p all --profile production`
5. Gönderim: `npx eas-cli@latest submit -p ios` ve `npx eas-cli@latest submit -p android`

Mağazalar ayrıca gizlilik politikası adresi, ekran görüntüleri ve açıklama ister. Uygulama şu an hiçbir veriyi telefon dışına göndermez.

## Kelime ekleme

`src/words.ts` içindeki ilgili listenin **sonuna** satır ekle. Cümlede vurgulanacak ve testte boş bırakılacak kelimeyi süslü paranteze al: `'We {arrived} at noon.'`

## Bilinmesi gerekenler

- Bildirimler telefonda planlanır, sunucu gerekmez. Bir seferde 30 gün planlanır ve uygulama her açıldığında yenilenir. 30 gün hiç açılmazsa bildirimler durur.
- Android pil tasarrufu nedeniyle bildirimi birkaç dakika geciktirebilir.
- 365 kelime var (her seviyede 91-92). Dört seviye de seçiliyken kelimeler 365 günde bir, tek seviye seçiliyken yaklaşık üç ayda bir başa döner.
- Telaffuzu telefonun kendi sesi okur. iPhone sessizdeyse duyulmayabilir.

## Dosyalar

- `App.tsx`: sekmeler, karşılama ekranı, gün değişimi
- `src/words.ts`: kelimeler
- `src/logic.ts`: günün kelimesi, seri, test soruları
- `src/notifications.ts`: günlük bildirim (`.web.ts` yalnızca önizleme içindir)
- `src/screens/`: Bugün, Mini test, Ayarlar

## Ana ekrana eklenen web sürümü

- `docs/` GitHub Pages'te yayınlanır (Settings > Pages > Deploy from a branch > `main` / `docs`).
- `.github/workflows/gunluk-bildirim.yml` her gün 09.00'da `send/send.mjs` ile bildirimi gönderir. Telefonun kodu `BILDIRIM_KODU` adlı gizli alanda (Actions secret) durur.
- Actions > Günlük bildirim > Run workflow ile bildirim hemen gönderilir.
- Kod ya da kelime değişince `./build-web.sh` çalıştır, `docs/` ve `send/words.mjs` dosyalarını da gönder.
