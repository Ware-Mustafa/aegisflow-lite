# 🛡️ AegisFlow Lite #

**DeFi Risk Intelligence — Hackathon MVP**

Teminat, borç ve likidasyon riskinizi tek kokpitte analiz edin; ETH fiyat şoklarını simüle edin ve bütçenize göre en uygun koruma stratejisini keşfedin.

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5-black?logo=nextdotjs&logoColor=white" alt="Next.js 16.5">
  <img src="https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=black" alt="React 19.3">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript strict">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/Wagmi-3.7-7C3AED?logoColor=white" alt="Wagmi 3.7">
  <img src="https://img.shields.io/badge/Viem-2.58-7C3AED?logoColor=white" alt="Viem 2.58">
  <img src="https://img.shields.io/badge/tests-167_passing-brightgreen" alt="167 tests passing">
</p>

<p align="center">
  <strong>🌐 Canlı Demo: <a href="https://ware-mustafa.github.io/aegisflow-lite/">ware-mustafa.github.io/aegisflow-lite</a></strong>
</p>

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/desktop-dashboard.png" width="640" alt="AegisFlow Lite dashboard — masaüstü görünümü"></td>
    <td align="center"><img src="docs/screenshots/mobile-dashboard.png" width="185" alt="AegisFlow Lite dashboard — mobil görünümü"></td>
  </tr>
  <tr>
    <td align="center"><sub>Masaüstü</sub></td>
    <td align="center"><sub>Mobil</sub></td>
  </tr>
</table>

> **Durum:** Faz 5 tamamlandı — risk motoru ekrana bağlı, Monad Testnet cüzdan bağlantı hazırlığı hazır.
> **Canlı demo:** https://ware-mustafa.github.io/aegisflow-lite/ (GitHub Pages)
> Canlı zincir verisi kullanılmıyor; akıllı sözleşme henüz deploy edilmedi (aşağıya bakın).

---

## ✨ Öne Çıkanlar

| Ekran | Ne yapar? |
| --- | --- |
| **Dashboard** (`/`) | Demo portföy özeti: teminat, borç, Health Factor, risk bandı, likidasyon fiyatı ve fiyat tamponu |
| **Risk Simülatörü** (`/simulator`) | %0–%60 ETH düşüş slider'ı, presetler, anlık HF/fiyat/risk hesabı ve karşılaştırma grafikleri |
| **Strateji Optimizer** (`/optimizer`) | Hedef HF + risk bütçesi için borç geri ödeme, teminat ekleme ve kombinasyon stratejilerini maliyetle karşılaştırır |
| **İçgörüler** (`/insights`) | Önerilen stratejinin neden seçildiğini ve alternatiflerin neden elendiğini adım adım açıklar |
| **Cüzdan** (`/wallet`) | Viem + Wagmi ile Monad Testnet cüzdan bağlantısı, ağ doğrulaması ve sözleşme durumu |
| **AI Risk Analizi** (`/ai`) | Gemini yorumu: senaryo etkisi, strateji karşılaştırması, risk sürücüleri ve öneriler (sayılar engine'den, yorum AI'dan) |

- **Paylaşılabilir senaryolar:** Simülatör (`?drop=40`) ve optimizer (`?hf=1.5&budget=12000&maxDebt=0&tx=50`) durumu URL'de taşınır; “Bağlantıyı kopyala” butonu ile paylaşılabilir.
- **Gerçekçi uyarılar:** Bütçe aşımı, hedefe ulaşamama ve likidasyon bölgesi asla başarı gibi gösterilmez.
- **Responsive:** Masaüstünde sidebar, mobilde alt gezinme çubuğu; tüm sayfalar taşmasız, dokunma hedefleri mobil uyumlu.

<p align="center">
  <img src="docs/screenshots/desktop-simulator.png" width="860" alt="Risk simülatörü ekranı">
</p>
<p align="center"><sub>Risk Simülatörü — %20 ETH düşüşünde Health Factor 0.90 (likidasyon bölgesi)</sub></p>

---

## 🧮 Risk Motoru

Tüm finansal değerler UI'da değil, saf TypeScript motorlarında hesaplanır:

```text
Teminat Değeri    = Teminat Adedi × Birim Fiyat
Health Factor     = (Teminat Değeri × Likidasyon Eşiği) / Borç
Likidasyon Fiyatı = Borç / (Likidasyon Eşiği × Teminat Adedi)
```

- **Engine (`lib/engine`):** HF, likidasyon fiyatı, fiyat şoku etkisi, 5 seviyeli risk bandı + 4 seviyeli operasyonel sınıf. Negatif değer, `NaN`/`Infinity`, sıfıra bölme ve taşma durumları guard'larla korunur; borç yoksa HF `null` döner, motor asla `Infinity` üretmez.
- **Optimizer (`lib/optimizer`):** Hedef HF için gereken borç geri ödemesi ve ek teminatı kapalı formüllerle hesaplar; işlem maliyetini strateji başına bir kez uygular, uygun stratejileri önce ve maliyete göre sıralar. Eşit maliyette deterministik öncelik: borç geri ödeme → teminat ekleme → kombinasyon.
- **Doğrulama:** Optimizer girdileri Zod şemasıyla (`lib/scenarios`), aralık kuralları engine guard'larıyla doğrulanır.

**Demo portföy:** 10 ETH × $3,000 = **$30,000** teminat · **$22,000** USDC borç · %82.5 likidasyon eşiği → **HF 1.13 (Yüksek Risk)**, likidasyon fiyatı **$2,666.67**.

Detaylı API, formüller ve faz geçmişi: [`PROJECT_STATUS.md`](PROJECT_STATUS.md)

---

## 🏗️ Mimari — İki Aşama, Tek Ürün

AegisFlow'u iki ayrı proje gibi değil, aynı ürünün iki aşaması olarak tasarladık:

1. **Hackathon demosu (bu repo):** Çalışan, etkileyici ve tamamen test edilmiş bir simülasyon.
2. **Canlı ürün (sonraki aşama):** Aynı temelde gerçek DeFi verisi, cüzdan ve Monad üzerinde akıllı sözleşmeler.

En önemli karar: **risk hesaplama motoru, arayüzden ve API/cüzdan sağlayıcılarından tamamen bağımsızdır.**

```mermaid
flowchart LR
    subgraph data["Veri Katmanı"]
        DEMO["Demo Portföy<br/>(bugün)"]
        LIVE["Canlı Zincir Verisi<br/>(gelecek)"]
    end
    subgraph core["Bağımsız Çekirdek"]
        ENGINE["Risk Engine<br/>lib/engine"]
        OPT["Optimizer Engine<br/>lib/optimizer"]
    end
    subgraph ui["Arayüz"]
        PAGES["Dashboard · Simülatör<br/>Optimizer · İçgörüler · AI Analiz"]
    end
    WALLET["Wallet Katmanı<br/>lib/wallet (Viem + Wagmi)<br/>yalnızca bağlantı + ağ doğrulama"]
    AI["Gemini (AI yorumu)<br/>lib/ai<br/>sayıları yalnızca yorumlar"]
    DEMO --> ENGINE
    LIVE -.-> ENGINE
    ENGINE --> OPT --> PAGES
    WALLET -.-> PAGES
    PAGES -.-> AI
```

Bugün sahte/test verisiyle çalışan sistem, yarın canlı veriye geçerken baştan yazılmayacak: engine arayüzü değişmeden veri kaynağı değiştirilebilir.

---

## 👛 Monad Wallet Hazırlığı

Viem + Wagmi ile yalnızca **cüzdan bağlantısı ve ağ doğrulaması** hazırlandı; gerçek işlem imzalanmaz.

| Alan | Değer |
| --- | --- |
| Network | Monad Testnet |
| Chain ID | `10143` |
| Currency | `MON` |
| RPC | `https://testnet-rpc.monad.xyz` |
| Explorer | `https://testnet.monadvision.com` |

Değerler resmî Monad dokümanlarından doğrulandı: <https://docs.monad.xyz/developer-essentials/testnet>

- Bağlı adres ve güncel ağ; desteklenmeyen ağda uyarı ve **Monad Testnet'e Geç** akışı
- Reddedilen bağlantı/ağ değiştirme için anlaşılır mesajlar; ham provider hatası basılmaz
- İzin politikası: yalnızca hesap adresi/ağ bilgisi okunur — imza, işlem veya token approval **istenmez**

<p align="center">
  <img src="docs/screenshots/desktop-wallet.png" width="860" alt="Cüzdan ve ağ ekranı">
</p>

> ⚠️ **Akıllı sözleşme entegrasyonu henüz deploy edilmedi.** AegisFlow kontratı Monad Testnet'te yayınlanmadı; bu nedenle kontrat adresi tanımlı değildir (uydurma adres gösterilmez) ve gerçek pozisyon okuma veya işlem gönderimi kapalıdır.

---

## 🤖 AI Risk Analizi

`/ai` ekranı (menüde **“AI Analiz”**, mobil alt çubukta **“AI”**), seçili fiyat şoku senaryosu ve optimizer parametreleriyle **motorun ürettiği sayıları** yapay zekâya yorumlatır — AI yeni sayı hesaplamaz, yalnızca verilen veriyi açıklar ve stratejileri karşılaştırır.

<p align="center">
  <img src="docs/screenshots/desktop-ai.png" width="860" alt="AI Risk Analizi ekranı — Gemini yorumu ve strateji karşılaştırması">
</p>
<p align="center"><sub>AI Risk Analizi — senaryo etkisi, risk sürücüleri ve strateji karşılaştırması canlı Gemini yorumu ile · <a href="https://ware-mustafa.github.io/aegisflow-lite/ai">Canlıda dene</a></sub></p>

AI analizi şunları üretir: başlık ve özet, risk sürücüleri, her strateji için hüküm + gerekçe (maliyet/HF ile), öneriler ve izlenecekler.

- Model: **Gemini 2.5 Flash** (`GOOGLE_AI_MODEL` ile değiştirilebilir)
- Sunucu deployment'ında çağrı `POST /api/ai-insights` üzerinden yapılır ve anahtar yalnızca sunucuda kalır
- GitHub Pages gibi statik sürümlerde tarayıcı Gemini'yi doğrudan çağırır; anahtar build anında GitHub Secrets'tan (`NEXT_PUBLIC_GOOGLE_AI_API_KEY`) gömülür ve repoya asla girmez
- Kurulum: `.env.example` dosyasını `.env.local` olarak kopyalayıp `GOOGLE_AI_API_KEY` değerini kendi anahtarınızla doldurun (`.env.local` gitignore'dadır, commit edilmez)
- Model yoğunluğunda (503) otomatik yeniden deneme + yedek model; limit (429) ve geçersiz anahtar için anlaşılır Türkçe mesajlar

---

## 🧰 Teknoloji Stacki

| Katman | Teknoloji |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, TypeScript (strict) |
| Stil | Tailwind CSS v4, shadcn/ui |
| Grafikler | Recharts |
| Wallet | Wagmi 3, Viem 2 (injected connector, Monad Testnet) |
| AI | Google Gemini 2.5 Flash (tarayıcı + sunucu route) |
| Validasyon | Zod + engine guard'ları |
| Test | Vitest 5 (167 test) |
| İkonlar | Lucide React |

---

## 🚀 Hızlı Başlangıç

**Gereksinimler:** Node.js 20.9+ ve npm

```bash
npm install
npm run dev
```

Uygulama [http://localhost:3000](http://localhost:3000) adresinde açılır.

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Geliştirme sunucusu (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Production sunucusu |
| `npm run lint` | ESLint |
| `npm test` | Vitest (tek seferlik) |
| `npm run test:watch` | Vitest (watch) |

### Örnek senaryolar

- Simülatör, %40 düşüş: [`/simulator?drop=40`](http://localhost:3000/simulator?drop=40) → HF 0.68
- Optimizer, teminat-only: [`/optimizer?hf=1.5&budget=12000&maxDebt=0&tx=50`](http://localhost:3000/optimizer?hf=1.5&budget=12000&maxDebt=0&tx=50) → $10,050 teminat ekleme önerisi

---

## 📁 Proje Yapısı

```text
app/                  Rotalar: dashboard, simulator, optimizer, insights, ai, wallet
  api/ai-insights/    Sunucu tarafı Gemini route'u (yerel/Vercel)
  not-found.tsx       Özel 404
  error.tsx           Hata sınırı
components/
  dashboard/          KPI / Health Factor / pozisyon kartları
  simulator/          Slider, senaryo metrikleri ve grafikler
  optimizer/          Form, öneri paneli ve strateji kartları
  insights/           Karar gerekçesi ve eleme açıklamaları
  ai/                 AI senaryo girdileri ve Gemini analiz sonucu
  wallet/             Cüzdan bağlantısı, ağ durumu, sözleşme durumu
  layout/             Sidebar, header, mobil gezinme, PageShell
  shared/             Paylaşılabilir senaryo butonu
  ui/                 shadcn/ui temel bileşenler
lib/
  engine/             Saf risk hesaplama motoru + testler
  optimizer/          Strateji optimizasyon motoru + testler
  scenarios/          URL senaryo durumu + Zod form şeması
  ai/                 Gemini istemcisi, prompt ve şemalar
  wallet/             Monad chain tanımı, Wagmi config, hata eşleme
docs/screenshots/     README ekran görüntüleri
public/               Statik dosyalar (PWA manifesti, .nojekyll)
```

---

## 🌐 Canlı Demo / Deployment

Uygulama **GitHub Pages** üzerinden canlıda: **https://ware-mustafa.github.io/aegisflow-lite/**

- Yayınlama: GitHub Actions (`.github/workflows/deploy-pages.yml`) — `main`e her push'ta statik export build alınır
- Normal build değişmez; statik export yalnızca ortam değişkenleriyle açılır (`NEXT_STATIC_EXPORT=1`, `NEXT_BASE_PATH=/aegisflow-lite`)
- `NEXT_PUBLIC_GOOGLE_AI_API_KEY` build anında GitHub Secrets'tan okunur; anahtar repoda/commit geçmişinde yer almaz
- Yeniden yayınlama adımları [`PROJECT_STATUS.md`](PROJECT_STATUS.md) içindeki deployment notunda yer alır

---

## ✅ Doğrulama

| Kontrol | Sonuç |
| --- | --- |
| `npm test` | ✅ **167 test** (9 dosya) |
| `npm run lint` | ✅ 0 error, 0 warning |
| `npm run build` | ✅ Başarılı; tüm rotalar statik (`○ Static`) |
| Tarayıcı testleri | ✅ Chrome + CDP ile etkileşim, cüzdan (mock EIP-1193) ve URL senaryo akışları; 390 px ve 1440 px genişlikte taşma yok |

---

## 🗺️ Yol Haritası

| Faz | Kapsam | Durum |
| --- | --- | --- |
| 1 | Scaffold, layout, dashboard, tasarım sistemi | ✅ Tamamlandı |
| 2 | Risk Calculation Engine, doğrulama, Vitest | ✅ Tamamlandı |
| 3 | Strategy Optimizer Engine | ✅ Tamamlandı |
| 4 | Engine → UI entegrasyonu | ✅ Tamamlandı |
| 5 | Monad Wallet hazırlığı (Viem + Wagmi) | ✅ Tamamlandı |
| 6 | Kontrat deploy'u, canlı zincir verisi ve gerçek işlem akışı | ⏳ Onay bekliyor |

---

## ⚠️ Sorumluluk Reddi

Bu uygulama hackathon demosudur ve **yatırım tavsiyesi değildir**. Gösterilen portföy ve protokol parametreleri temsilî verilerdir; hesaplamalar basitleştirilmiş varsayımlara dayanır (faiz tahakkuku, slippage, gas ve oracle gecikmesi modellenmez). Hiçbir gerçek işlem imzalanmaz veya gönderilmez.
