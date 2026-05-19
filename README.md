# LoL Makro Mobile

Bu uygulama, LoL Makro'nun mobil tarafıdır. QR kod tarandığında otomatik olarak PC'ye bağlanır.

## Nasıl Çalışır?

1. PC'de QR kod gösterilir (`lolmakro.cagriyildirim.com.tr/qrcode?token=...&local=...&remote=...`)
2. Uygulama açıldığında önce local URL kontrol edilir
3. Local erişilebilir ise (aynı ağda) direct bağlanır
4. Değilse remote URL kontrol edilir (Cloudflare tunnel)
5. Başarılı olursa mobil panele yönlendirilir

## Kurulum

```bash
npm install
```

## Build (Android)

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

APK dosyası: `android/app/build/outputs/apk/release/app-release.apk`

## Deep Link

Uygulama şu URL'eri işler:
- `lolmakro.cagriyildirim.com.tr/qrcode?token=xxx&local=xxx&remote=xxx`

## Android Intent Filter

Uygulama, tarayıcıdan veya QR tarayıcıdan açılan `https://lolmakro.cagriyildirim.com.tr/qrcode...` linklerini otomatik yakalar.

## Özellikler

- Otomatik ağ kontrolü (local/remote)
- Token tabanlı güvenli bağlantı
- Karanlık tema
- Türkçe arayüz