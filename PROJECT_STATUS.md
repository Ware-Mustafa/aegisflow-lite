# AegisFlow Lite — Proje Durumu

> **Son güncelleme:** 5 Aralık 2026
> **Aktif aşama:** Faz 5 — Monad Wallet entegrasyon hazırlığı
> **Durum:** ✅ TAMAMLANDI (cüzdan bağlantısı ve ağ yapılandırması)
> **Sonraki aşama:** Akıllı sözleşme deploy'u, canlı zincir verisi ve gerçek işlem akışı (ayrı onay/deploy bekliyor)

---

## 1. Genel Bakış

AegisFlow Lite, DeFi kullanıcılarının teminat, borç ve likidasyon risklerini analiz eden; fiyat şoklarını simüle eden ve en düşük maliyetli koruma stratejisini öneren bir risk yönetim kokpitidir.

Faz 1'de görsel iskelet, tasarım sistemi ve dashboard tamamlandı. Faz 2'de dashboard'u besleyen hesaplama çekirdeği; doğrulama, sıfır/sınır durumları, fiyat şoku etkisi ve kapsamlı birim testleriyle güçlendirildi. Faz 3'te borç geri ödeme, teminat ekleme ve kombinasyon stratejilerini karşılaştıran, bütçe ve işlem maliyetini hesaba katan **Strategy Optimizer Engine** eklendi. Faz 4'te ise engine; Risk Simülatörü, Strateji Optimizer ve İçgörüler ekranlarına bağlandı. Tüm finansal sonuçlar engine fonksiyonlarından üretiliyor; React state, Recharts grafikleri ve responsive yerleşim eklendi.

Faz 5'te Viem + Wagmi ile yalnızca cüzdan bağlantısı ve Monad Testnet ağ doğrulaması hazırlandı: `/wallet` ekranı, sidebar/header cüzdan durumu, reddedilen bağlantı ve desteklenmeyen ağ akışları eklendi. Canlı zincir verisi kullanılmıyor; AegisFlow akıllı sözleşmesi Monad Testnet'te henüz deploy edilmediği için gerçek pozisyon okuma veya işlem imzalama bilinçli olarak kapalıdır.

Mimari karar (ürünün iki aşaması da aynı temeli kullanır): **risk hesaplama motoru cüzdan/API katmanından bağımsızdır**. Wallet katmanı `lib/wallet/` altında izole tutuldu; bugün demo veriyle çalışan engine, yarın canlı veri bağlansa bile baştan yazılmayacak şekilde korunuyor.

---

## 2. Faz Durumu

| Faz | Kapsam | Durum |
| --- | --- | --- |
| 1 | Scaffold, layout, dashboard, tasarım sistemi | ✅ Tamamlandı |
| 2 | Risk Calculation Engine, veri doğrulama, Vitest | ✅ Tamamlandı |
| 3 | Strategy Optimizer Engine + testler + dokümantasyon | ✅ Tamamlandı |
| 4 | Engine → UI: Simülatör, Optimizer, Insights, responsive tasarım | ✅ Tamamlandı |
| 5 | Monad Wallet hazırlığı: Viem + Wagmi bağlantısı, ağ yapılandırması, sözleşme durumu | ✅ Tamamlandı |
| 6 | Akıllı sözleşme deploy'u, canlı zincir verisi ve gerçek işlem akışı | ⏳ Onay/deploy bekliyor |

---

## 3. Faz 2'de Tamamlananlar

### 3.1 Hesaplama fonksiyonları

- [x] `calculateCollateralValue` — teminat adedi × birim fiyat
- [x] `calculateHealthFactor` — `(Teminat USD × Likidasyon Eşiği) / Borç USD`
- [x] `calculateLiquidationPrice` — `Borç / (Eşik × Teminat Adedi)`
- [x] `calculatePriceChangeImpact` — ETH fiyat şokunun teminat değerine etkisi
- [x] `getRiskBand` / `getRiskLevel` / `getRiskLabel` — 5 seviyeli detaylı UI bandı
- [x] `getRiskSeverity` — 4 seviyeli operasyonel risk sınıfı (Güvenli / Orta / Yüksek / Kritik)

### 3.2 Veri doğrulama

- [x] Negatif teminat adedi, teminat değeri, borç ve fiyat değerleri reddediliyor
- [x] `NaN`, `Infinity` ve `-Infinity` girdileri reddediliyor
- [x] Likidasyon eşiği `0 < eşik ≤ 1` aralığında doğrulanıyor
- [x] Borç sıfır olduğunda sıfıra bölme yapılmıyor; `null` dönüyor
- [x] Teminat sıfır olduğunda HF `0` kabul ediliyor (anında likidasyon bölgesi)
- [x] Çarpma/bölme taşmaları sonuç aşamasında yakalanıyor
- [x] Hatalar `EngineValidationError` ile domain seviyesinde raporlanıyor
- [x] `getRiskBand(NaN)` hatası giderildi
- [x] Motor bilinçli olarak `Infinity` üretmiyor; borçsuz durum `null` ile temsil ediliyor

### 3.3 Risk sınıflandırması

- [x] 5 seviyeli UI bantları korundu (Güvenli / Sağlıklı / Uyarı / Yüksek Risk / Likidasyon)
- [x] 4 seviyeli operasyonel sınıf eklendi (Güvenli / Orta / Yüksek / Kritik)
- [x] Sınır değerleri netleştirildi:
  - `HF ≥ 2.00` → Güvenli bandı
  - `1.50 ≤ HF < 2.00` → Sağlıklı
  - `1.20 ≤ HF < 1.50` → Uyarı
  - `1.00 ≤ HF < 1.20` → Yüksek Risk
  - `HF < 1.00` → Likidasyon
  - 4 seviyeli sınıfta `1.50 → Güvenli`, `1.20 → Orta`, `1.00 → Yüksek`

### 3.4 Testler

- [x] Vitest 5 kuruldu (`vitest.config.mts`)
- [x] `npm test` ve `npm run test:watch` scriptleri eklendi
- [x] Faz 2 sonunda 4 test dosyası, **96 test**:
  - `lib/engine/health-factor.test.ts`
  - `lib/engine/price-change.test.ts`
  - `lib/engine/risk-level.test.ts`
  - `lib/portfolio.test.ts`
- [x] Normal değerler, sınır değerleri, sıfır borç/teminat, hatalı girdiler ve taşma durumları test edildi

### 3.5 UI uyumu ve dokümantasyon

- [x] `PortfolioMetrics.healthFactor` ve `liquidationPrice` alanları `number | null` olarak güncellendi
- [x] Health Factor gauge, borçsuz durumda ölçeğin güvenli ucunu gösteriyor
- [x] Health Factor kartı borçsuz durumda “likidasyon riski yok” bilgisini gösteriyor
- [x] `formatHf(null)` → `∞`, `formatUsd(null)` → `—` davranışı eklendi
- [x] README ve PROJECT_STATUS güncellendi

---

## 4. Faz 3'te Tamamlananlar

### 4.1 Optimizer modülü

- [x] `lib/optimizer/types.ts` — optimizer girdi, strateji değerlendirmesi ve sonuç tipleri
- [x] `lib/optimizer/strategy-engine.ts` — `optimizeStrategy(input)` motoru
- [x] `lib/optimizer/index.ts` — public barrel export
- [x] `lib/optimizer/strategy-engine.test.ts` — optimizer birim testleri

### 4.2 Karşılaştırılan stratejiler

- [x] **A) Borç Geri Ödeme:** Mevcut borcun bir kısmını USDC ile kapatır.
- [x] **B) Teminat Ekleme:** ETH teminat ekleyerek teminat değerini yükseltir.
- [x] **C) Kombinasyon:** Borç geri ödemesi + teminat eklemesini birlikte kullanır.

### 4.3 Girdiler

| Alan | Açıklama |
| --- | --- |
| `collateralAmount` | Mevcut teminat miktarı (ETH) |
| `ethPriceUsd` | ETH birim fiyatı (USD) |
| `debtUsd` | Mevcut borç (USDC ≈ USD) |
| `liquidationThreshold` | Likidasyon eşiği (0–1, örn. 0.825) |
| `targetHealthFactor` | Hedef Health Factor (> 1) |
| `maxBudgetUsd` | Toplam risk bütçesi (USD); işlem maliyeti dahil |
| `transactionCostUsd` | Tahmini toplam işlem maliyeti (USD) |
| `maxDebtRepaymentUsd` | Opsiyonel borç geri ödeme limiti; varsayılan mevcut borç |

### 4.4 Çıktılar

- [x] Seçilen strateji: `debt-repayment`, `collateral-addition`, `combined` veya `none`
- [x] Gerekli borç geri ödemesi (USD)
- [x] Gerekli ek teminat değeri (USD) ve miktarı (ETH)
- [x] Yeni borç, yeni teminat değeri ve yeni Health Factor
- [x] Sermaye maliyeti, işlem maliyeti ve toplam tahmini maliyet
- [x] Bütçeye uygunluk (`withinBudget`)
- [x] Hedefe ulaşma durumu (`targetReached`)
- [x] Üç stratejinin karşılaştırması (`alternatives`)
- [x] Okunabilir gerekçe (`rationale`)

### 4.5 Algoritma ve iş kuralları

- [x] Gerekli borç geri ödemesi:
  `R = Borç − (Teminat Değeri × Likidasyon Eşiği) / Hedef HF`
- [x] Gerekli ek teminat değeri:
  `A = (Hedef HF × Borç) / Likidasyon Eşiği − Teminat Değeri`
- [x] Gerekli ek teminat miktarı: `A / ETH fiyatı`
- [x] Negatif gerekli tutarlar `0` kabul edilir (hedef zaten karşılanıyor).
- [x] Hedef HF zaten karşılanıyorsa işlem önerilmez; maliyet `0`, `targetReached = true`.
- [x] Borç sıfırsa HF `null` döner ve işlem önerilmez.
- [x] Toplam maliyet = borç geri ödemesi + ek teminat değeri + işlem maliyeti.
- [x] İşlem maliyeti seçilen strateji başına **bir kez** uygulanır.
- [x] Bütçe aşımı asla başarılı sonuç olarak gösterilmez.
- [x] Uygun stratejiler önce, sonra toplam maliyete göre artan sıralanır.
- [x] Eşit maliyette deterministik öncelik: borç geri ödeme → teminat ekleme → kombinasyon.
- [x] Hiçbir strateji uygun değilse `selected = null`, `targetReached = false`, `withinBudget = false`.
- [x] Geçersiz girdiler `EngineValidationError` ile reddedilir.

### 4.6 `maxDebtRepaymentUsd` kısıtı

Doğrusal maliyet modelinde, borç geri ödeme limiti yoksa saf borç geri ödeme matematiksel olarak her zaman en ucuz stratejidir. Bu nedenle:

- Varsayılan değer mevcut borcun tamamıdır.
- `0` verilirse yalnızca teminat ekleme değerlendirilir.
- Hedefe yetmeyen bir limit verilirse önce limit kadar borç ödenir, kalan fark teminatla kapatılır; bu kombinasyon stratejisidir.
- Limit hedefe yetiyorsa kombinasyon, yalnızca karşılaştırma amacıyla yarı yarıya bir dağılımla değerlendirilir; saf borç geri ödeme daha ucuz olduğu için seçilmez.

Bu opsiyonel alan, gerçek dünyadaki likidite kısıtlarını modellemek için eklenmiştir.

### 4.7 Testler

- [x] 5 test dosyası, toplam **136 test** (Faz 2'deki 96 test korundu, 40 yeni optimizer testi eklendi)
- [x] Kapsanan senaryolar:
  - Yalnızca borç geri ödemenin başarılı olması
  - Yalnızca teminat eklemenin başarılı olması (`maxDebtRepaymentUsd = 0`)
  - Kombinasyon stratejisinin seçilmesi (borç limiti bağlayıcı)
  - Bütçenin yetersiz olması
  - Hedef HF'nin zaten karşılanması
  - Borcun sıfır olması
  - Sıfır ve geçersiz bütçe
  - Geçersiz hedef HF (≤ 1, NaN, ±Infinity)
  - Çok yüksek hedef HF
  - İşlem maliyetinin bütçeye etkisi
  - Alternatiflerin doğru sıralanması
  - Yeni HF hesaplamasının doğruluğu
  - Sıfır teminat + borç durumu
  - Maksimum borç geri ödemesi sınırları

### 4.8 Dokümantasyon

- [x] README'ye optimizer algoritması, formüller, örnek ve varsayımlar eklendi
- [x] PROJECT_STATUS Faz 3 sonuçlarıyla güncellendi
- [x] Faz 4 kapsamı ve onay gereksinimi belirtildi

---

## 5. Faz 4'te Tamamlananlar

### 5.1 Sayfalar ve rotalar

| Rota | Ekran | İçerik |
| --- | --- | --- |
| `/` | Dashboard | Engine metrikleri, risk kartları, hızlı aksiyonlar |
| `/simulator` | Risk Simülatörü | ETH düşüş slider'ı, anlık metrikler, iki grafik |
| `/optimizer` | Strateji Optimizer | Hedef HF + bütçe formu, öneri ve tüm alternatifler |
| `/insights` | İçgörüler | Karar gerekçesi, alternatif eleme nedenleri, risk özeti |

### 5.2 Dashboard

- [x] Toplam teminat, borç, Health Factor ve risk seviyesi engine metriklerinden besleniyor.
- [x] Hızlı aksiyon kartları simülatör, optimizer ve içgörüler sayfalarına bağlandı.
- [x] Dashboard ortak `PageShell` yapısına taşındı; header başlığı ve açıklaması sayfaya göre değişiyor.
- [x] Sidebar aktif bağlantısı `usePathname` ile hesaplanıyor; “Yakında” rozetleri kaldırıldı.

### 5.3 Risk Simülatörü

- [x] `useState` ile `dropPercent` (0–60) tutuluyor; `%5`, `%10`, `%20`, `%30` presetleri var.
- [x] Senaryo her render'da `useMemo` içinde `calculatePriceChangeImpact` + `getPortfolioMetrics` ile yeniden hesaplanıyor.
- [x] Health Factor / ETH fiyatı alan grafiği (Recharts `AreaChart`) ve LTV / fiyat tamponu çubuk grafiği (`BarChart`) eklendi.
- [x] Güncel ve senaryo değerleri dört KPI kartında karşılaştırılıyor.
- [x] Likidasyon eşiği, fiyat tamponu, LTV ve senaryo uyarıları engine sonuçlarından üretiliyor.
- [x] `%20` düşüşte ETH `$2,400`, teminat `$24,000`, HF `0.90` ve risk bandı `Likidasyon` doğrulandı.
- [x] `%40` düşüşte ETH `$1,800`, teminat `$18,000`, HF `0.68` doğrulandı.
- [x] Mobil genişlikte (390 px) yatay taşma olmadığı kontrol edildi.

### 5.4 Strateji Optimizer

- [x] Hedef Health Factor, risk bütçesi, maksimum borç geri ödemesi ve işlem maliyeti girdileri eklendi.
- [x] `useOptimizerScenario` hook'u; string form değerlerini parse ediyor, `optimizeStrategy` çağrısını `useMemo` ile türetiyor ve `EngineValidationError` mesajlarını UI'da gösteriyor.
- [x] Önerilen strateji paneli; toplam maliyet, yeni HF, bütçe kullanımı ve gerekçeyi gösteriyor.
- [x] Üç alternatifin tamamı kart olarak listeleniyor; önerilen kart ring/glow ve “Önerilen” rozetiyle vurgulanıyor.
- [x] Her kartta borç geri ödemesi, ek teminat (USD + ETH), yeni HF, hedef durumu, işlem maliyeti ve bütçe kullanımı var.
- [x] Bütçe dışı, hedefe ulaşmayan ve uygulanamaz stratejiler başarı gibi gösterilmiyor.
- [x] Varsayılan demo: `$5,550.00` borç geri ödeme öneriliyor; teminat `$10,050.00`, kombinasyon `$7,800.00` ile bütçe dışı kalıyor.
- [x] `maxDebtRepaymentUsd = 3000`, bütçe `$8,000` → kombinasyon `$7,595.45` ile öneriliyor.
- [x] `maxDebtRepaymentUsd = 0`, bütçe `$12,000` → teminat ekleme `$10,050.00` ile öneriliyor.
- [x] Bütçe `$0` → “Uygun strateji bulunamadı”; hedef `1.05` → “Koruma gerekmiyor”.
- [x] Geçersiz hedef HF (`1.00`) → “Girdileri kontrol edin” hatası.
- [x] İşlem maliyeti `$500` → `$5,500 + $500 = $6,000` tam bütçe sınırında kabul; `$600` → bütçe dışı.

### 5.5 İçgörüler

- [x] Seçilen stratejinin neden seçildiği; hedef HF, bütçe, maliyet sıralaması ve strateji mekaniği faktörleriyle açıklanıyor.
- [x] Diğer alternatiflerin neden elendiği (bütçe dışı, hedefe ulaşmıyor, uygulanamaz veya daha pahalı) listeleniyor.
- [x] Uygun strateji yoksa `role="alert"` taşıyan belirgin kırmızı panel, en yakın hedefe ulaşan maliyet ve çözüm önerisi gösteriliyor.
- [x] Hedef zaten karşılanıyorsa “Koruma gerekmiyor” durumu gösteriliyor; gereksiz strateji karşılaştırması gizleniyor.
- [x] Mevcut risk görünümü; HF, teminat, borç, likidasyon fiyatı, LTV ve fiyat tamponu ile engine'den besleniyor.

### 5.6 Ortak layout ve bileşenler

- [x] `PageShell` ile sidebar, header, ana içerik ve footer tek yerden yönetiliyor.
- [x] `Header` başlık/açıklama prop'ları aldı; her sayfa kendi başlığını gösteriyor.
- [x] `SidebarContent` client component oldu; aktif rota `usePathname` ile belirleniyor.
- [x] `Input` UI bileşeni ve `formatUsdCompact` grafik ekseni formatlayıcısı eklendi.
- [x] Mobil menü ve responsive grid'ler korunarak yeni sayfalar eklendi.

### 5.7 Gerçek tarayıcı etkileşim testi

Chrome 158 (headless) + Chrome DevTools Protocol üzerinden gerçek sayfalarda **61 kontrol** çalıştırıldı; tamamı geçti.

| Alan | Doğrulanan senaryolar |
| --- | --- |
| Dashboard | `$30,000` teminat, `$22,000` borç, `1.13` HF, `Yüksek Risk`, üç hızlı aksiyon bağlantısı |
| Simülatör | `%0`, `%20`, `%40` slider; fiyat/HF/risk güncellemesi; iki grafik; likidasyon uyarısı |
| Optimizer | Varsayılan borç önerisi; kombinasyon; teminat-only; sıfır bütçe; hedef zaten karşılanmış; geçersiz HF; işlem maliyeti sınırı |
| İçgörüler | Öneri gerekçesi; alternatif eleme listesi; uygun strateji yok durumu; hedef zaten karşılanmışken risk özeti gösterimi ve karşılaştırmanın gizlenmesi |
| Responsive | Dört sayfada 390 px genişlikte yatay taşma yok |
| Konsol | Dört sayfada da runtime/console error yok |

> Not: Bu etkileşim testleri geçici bir CDP harness'i ile yürütüldü; harness repoya eklenmedi. Otomatik component/e2e test paketi henüz yok.

### 5.8 Faz 4 doğrulaması

- [x] `npm test` → 136 test / 5 dosya geçti
- [x] `npm run lint` → 0 error, 0 warning
- [x] `npm run build` → başarılı; `/`, `/simulator`, `/optimizer`, `/insights` statik prerender
- [x] TypeScript strict kontrolü hatasız
- [x] Dört sayfa desktop ve 390 px mobil genişlikte kontrol edildi

---

## 6. Faz 5'te Tamamlananlar — Monad Wallet Hazırlığı

### 6.1 Kapsam ve sınırlar

- [x] Yalnızca **cüzdan bağlantı hazırlığı** yapıldı; gerçek finansal işlem, imza veya token approval akışı eklenmedi.
- [x] Canlı zincir verisi okunmuyor; dashboard/simülatör/optimizer hâlâ demo portföy ve engine fonksiyonlarıyla çalışıyor.
- [x] **Hiçbir kontrat adresi uydurulmadı.** AegisFlow kontratı deploy edilmediği için arayüzde açıkça “deploy edilmedi” durumu gösteriliyor.

### 6.2 Resmî kaynak ve ağ yapılandırması

Monad Testnet bilgileri resmî Monad geliştirici dokümanlarından doğrulandı:
`https://docs.monad.xyz/developer-essentials/testnet` ve
`https://docs.monad.xyz/guides/add-monad-to-wallet/testnet`.

| Alan | Değer |
| --- | --- |
| Network | Monad Testnet |
| Chain ID | `10143` |
| Currency | `MON` |
| RPC | `https://testnet-rpc.monad.xyz` |
| Explorer | `https://testnet.monadvision.com` (MonadVision) |

- [x] `lib/wallet/monad.ts` — resmî değerlerle `defineChain` tabanlı `monadTestnet` tanımı ve `isSupportedMonadChain` yardımcısı.
- [x] `lib/wallet/config.ts` — Wagmi config: yalnızca Monad Testnet, yalnızca injected connector, `ssr: true`, resmî RPC transport'u. WalletConnect eklenmedi (proje kimliği/gereksiz bağımlılık yok).
- [x] `app/providers.tsx` — `WagmiProvider` + `QueryClientProvider`; config `useState` içinde tek seferlik oluşturuluyor ve root layout üzerinden tüm uygulama sarılıyor.
- [x] Sayfalar statik prerender edilmeye devam ediyor (`/wallet` dahil `○ Static`); cookie tabanlı hydration kullanılmadı.

### 6.3 Cüzdan arayüzü

| Rota / yer | Gösterilenler |
| --- | --- |
| `/wallet` | Bağlantı kartı (tam adres + kopyalama + bağlantıyı kes), ağ durumu kartı (mevcut ağ, Chain ID, hedef ağ, para birimi), ağ yapılandırma detayları (RPC/explorer), sözleşme durumu kartı, izin politikası kartı |
| Header | Bağlı adres (kısa), güncel ağ, “Cüzdan bağlı değil” veya “Desteklenmeyen ağ” rozeti; tıklanınca `/wallet` |
| Sidebar | Cüzdan kartı: durum rozeti, kısa adres, güncel ağ/Chain ID; bağlı değilse “Cüzdan Bağla”, desteklenmeyen ağdasa “Monad Testnet'e Geç”, bağlıysa “Cüzdanı Yönet” |

- [x] Bağlı adres ve güncel ağ hem `/wallet` ekranında hem header/sidebar'da dinamik olarak gösteriliyor.
- [x] Bağlantı kesme (`disconnect`) çalışıyor; demo portföy değerleri bağlantıdan etkilenmiyor.
- [x] EIP-6963 ile keşfedilen isimli cüzdanlar listeleniyor; jenerik “Injected” fallback'i, isimli cüzdan varken yinelenen buton üretmemek için gizleniyor (`selectVisibleConnectors`).

### 6.4 Hata ve ağ akışları

- [x] **Reddedilen bağlantı:** Provider `4001` (kullanıcı reddi), iç içe `cause` zinciri ve mesaj metni yakalanıyor; kullanıcıya kısa ve eyleme dönüştürülebilir Türkçe mesaj gösteriliyor (`lib/wallet/errors.ts`). Ham provider hatası arayüze basılmıyor.
- [x] **Desteklenmeyen ağ:** Bağlı ağ `10143` değilse kırmızı uyarı, mevcut ağ adı/Chain ID, “Monad Testnet'e Geç” butonu ve manuel ekleme için ağ bilgileri gösteriliyor.
- [x] **Reddedilen ağ değiştirme:** Switch isteği reddedilirse veya cüzdan ağı tanımlı değilse (`4902`) uygun mesaj gösteriliyor; otomatik `wallet_addEthereumChain` çağrısı yapılmıyor, manuel bilgiler sunuluyor.
- [x] **Cüzdan yoksa:** Injected provider bulunamadığında anlaşılır kurulum mesajı gösteriliyor; sayfa kırılmıyor.
- [x] **Gereksiz izin yok:** Bağlantı yalnızca hesap adresi erişimi ister; imza, işlem gönderimi veya token approval istenmez. Ağ değiştirme yalnızca kullanıcı butona tıkladığında denenir.

### 6.5 Sözleşme durumu

- [x] `lib/wallet/contracts.ts` — `AEGISFLOW_CONTRACT.status = "not-deployed"`, `address = null`.
- [x] `/wallet` ekranında “Akıllı sözleşme entegrasyonu henüz deploy edilmedi”, “Kontrat adresi: Tanımlı değil” ve “Deploy bekleniyor” açıkça gösteriliyor.
- [x] Sidebar ve dashboard network rozetleri güncellendi: wallet bağlantısı hazır, ancak veri hâlâ “Demo”.

### 6.6 Testler

- [x] `lib/wallet/wallet.test.ts` eklendi: resmî ağ değerleri, desteklenen ağ kontrolü, kontrat adresinin `null` olduğu, adres kısaltma, connector görünürlük seçimi ve hata mesajı eşlemeleri.
- [x] Gerçek tarayıcıda sahte (mock) EIP-1193 cüzdanla akışlar doğrulandı: başarılı bağlantı/bağlantı kesme, reddedilen bağlantı, desteklenmeyen ağ → başarılı geçiş, reddedilen geçiş, cüzdan yok durumu ve 390 px mobil taşma kontrolü (bkz. Bölüm 7 doğrulama tablosu).

### 6.7 Faz 5 sonrası kalan işler

1. AegisFlow kontratının Monad Testnet'te deploy edilmesi ve doğrulanmış adresin belgelenmesi (adres uydurulmayacak).
2. Kontrat ABI'si ve read katmanı ile gerçek pozisyon verisinin engine girdisine dönüştürülmesi (engine arayüzü değişmeden).
3. İşlem önizleme/onay akışı — Faz 5 kapsamı dışında; ayrıca onay gerektirir.
4. Otomatik component/e2e test paketi — opsiyonel iyileştirme (bkz. 6.8 notu).

### 6.8 Yapıyı bozmadan eklenen iyileştirmeler

- [x] **Senaryo kalıcılığı (URL):** Simülatör `?drop=` ve optimizer `?hf=&budget=&maxDebt=&tx=` parametreleriyle açılabiliyor; değişiklikler URL'e debounce ile senkronleniyor, varsayılan senaryoda parametreler gizleniyor. Saf yardımcılar `lib/scenarios/url-state.ts` altında ve birim testleriyle korunuyor. Sayfalar `Suspense` sınırı içinde `useSearchParams` kullanıyor; statik prerender korunuyor.
- [x] **Bağlantıyı kopyala:** Simülatör ve optimizer başlıklarında güncel senaryoyu paylaşılabilir URL olarak kopyalayan buton (`components/shared/share-link-button.tsx`).
- [x] **Zod form doğrulaması:** Optimizer girdileri `lib/scenarios/optimizer-form-schema.ts` ile parse ediliyor; mevcut Türkçe hata mesajları ve engine aralık kuralları aynen korundu.
- [x] **Sağlamlık ekranları:** Özel 404 (`app/not-found.tsx`), hata sınırı (`app/error.tsx` — ham hata basılmaz, “Tekrar Dene”), yükleme iskeleti (`app/loading.tsx` + `PageSkeleton`) ve PWA manifesti (`public/manifest.webmanifest`) eklendi.
- [x] **Meta / erişilebilirlik:** OpenGraph + Twitter meta verileri, “İçeriğe geç” atlama bağlantısı (`#main-content`) ve tema/viewport ayarları eklendi.
- [x] **AI Risk Analizi menüsü:** `/ai` ekranı; fiyat şoku senaryosu ve optimizer parametrelerinden engine snapshot'ı üretilir, yorum Gemini (`gemini-2.5-flash`, 503'te yeniden deneme + yedek model) ile üretilir. Sunucu deployment'ında çağrı `POST /api/ai-insights` üzerinden yapılır ve anahtar yalnızca sunucu ortam değişkeninden okunur; statik (GitHub Pages) deployment'ta ise tarayıcı doğrudan çağırır ve anahtar build sırasında GitHub Secrets'tan (`NEXT_PUBLIC_GOOGLE_AI_API_KEY`) gömülür — anahtar repoya/asla commit'e girmez. Sayılar engine'den, yorum AI'dan gelir; 503/429 ve geçersiz anahtar için anlaşılır Türkçe hatalar gösterilir.

---

## 7. Doğrulama Sonuçları

| Kontrol | Sonuç |
| --- | --- |
| `npm test` | ✅ **167 test geçti** (9 dosya) |
| `npm run build` | ✅ Başarılı (Next.js 16.5.0, Turbopack) |
| TypeScript | ✅ Hatasız |
| `npm run lint` | ✅ 0 error, 0 warning |
| Route çıktısı | ✅ `/`, `/simulator`, `/optimizer`, `/insights`, `/wallet` statik prerender (`○ Static`) |
| Tarayıcı etkileşim testi (Faz 4) | ✅ 61/61 kontrol; Chrome 158 + CDP; konsol temiz |
| Tarayıcı cüzdan testi (Faz 5) | ✅ Mock EIP-1193 cüzdanla başarılı bağlantı, reddedilme, desteklenmeyen ağ/geçiş, reddedilen geçiş, cüzdansız durum ve 390 px taşma kontrolü |
| Tarayıcı URL/UX testi | ✅ `?drop=40` hidratasyonu, slider değişiminde URL senkronu, optimizer parametre hidratasyonu, paylaş butonu, özel 404, manifest ve atlama bağlantısı |

### Kurulu Sürümler

| Paket | Sürüm |
| --- | --- |
| Next.js | 16.5.0 |
| React / React DOM | 19.3.1 |
| Tailwind CSS | 4.3.3 |
| shadcn CLI | 4.24.1 |
| Recharts | 3.11.3 |
| Zod | 4.6.7 |
| Vitest | 5.1.2 |
| Wagmi | 3.7.12 |
| Viem | 2.58.10 |
| TanStack Query | 5.108.4 |
| Lucide React | 1.88.0 |
| Node.js (runtime) | 24.x |

---

## 8. Engine API ve Davranış

| Fonksiyon | Girdi | Çıktı | Özel davranış |
| --- | --- | --- | --- |
| `calculateCollateralValue` | `collateralAmount`, `priceUsd` | `number` | Negatif ve sonlu olmayan girdileri reddeder |
| `calculateHealthFactor` | `collateralUsd`, `debtUsd`, `liquidationThreshold` | `number \| null` | Borç 0 → `null`; teminat 0 + borç > 0 → `0` |
| `calculateLiquidationPrice` | `debtUsd`, `liquidationThreshold`, `collateralAmount` | `number \| null` | Borç 0 veya teminat 0 → `null` |
| `calculatePriceChangeImpact` | `collateralAmount`, `currentPriceUsd`, `priceChangeRatio` | `{ newPriceUsd, collateralValueUsd, changeUsd }` | `-0.2` = %20 düşüş; `≤ -1` reddedilir |
| `getRiskBand` | `number \| null` | `RiskBand` | `null` → güvenli; `NaN`/negatif → hata |
| `getRiskSeverity` | `number \| null` | `RiskSeverity` | 4 seviyeli sınıf |

### Formüller

```text
Teminat Değeri    = Teminat Adedi × Birim Fiyat
Health Factor     = (Teminat Değeri × Likidasyon Eşiği) / Borç
Likidasyon Fiyatı = Borç / (Likidasyon Eşiği × Teminat Adedi)
```

### Fiyat şoku örneği

```ts
const impact = calculatePriceChangeImpact({
  collateralAmount: 10,
  currentPriceUsd: 3000,
  priceChangeRatio: -0.2,
});

// newPriceUsd        → 2400
// collateralValueUsd → 24000
// changeUsd          → -6000

const hf = calculateHealthFactor({
  collateralUsd: impact.collateralValueUsd,
  debtUsd: 22000,
  liquidationThreshold: 0.825,
});
// hf → 0.90 (likidasyon bölgesi)
```

---

## 9. Optimizer Engine API ve Algoritma

### 9.1 Public API

```ts
import { optimizeStrategy } from "@/lib/optimizer";

const result = optimizeStrategy({
  collateralAmount: 10,
  ethPriceUsd: 3000,
  debtUsd: 22000,
  liquidationThreshold: 0.825,
  targetHealthFactor: 1.5,
  maxBudgetUsd: 6000,
  transactionCostUsd: 50,
});
```

### 9.2 Algoritma adımları

1. **Girdi doğrulama:** Tüm sayısal alanlar sonlu, negatif olmayan ve mantıklı aralıkta olmalıdır. Hedef HF `> 1` olmalıdır.
2. **Mevcut durum:** Teminat değeri ve mevcut HF hesaplanır.
3. **Hedef zaten karşılanıyorsa:** İşlem önerilmez; `selectedStrategy = "none"`, maliyet `0`, `targetReached = true`.
4. **Gerekli tutarlar:** Hedefe tek başına ulaşmak için gereken borç geri ödemesi ve ek teminat değeri kapalı formüllerle hesaplanır.
5. **Strateji değerlendirmesi:**
   - **Borç Geri Ödeme:** Limite kadar borç ödenir; yeni borç ve HF hesaplanır.
   - **Teminat Ekleme:** Gereken ek teminat değeri ve ETH miktarı hesaplanır.
   - **Kombinasyon:** Borç limiti hedefe yetmiyorsa limit kadar borç ödenir, kalan fark teminatla kapatılır. Limit yetiyorsa karşılaştırma için yarı yarıya bir dağılım değerlendirilir.
6. **Maliyet ve bütçe:** `toplam maliyet = borç geri ödemesi + ek teminat değeri + işlem maliyeti`. Toplam maliyet bütçeyi aşıyorsa strateji uygun değildir.
7. **Sıralama:** Uygun stratejiler önce, sonra toplam maliyete göre artan sıralanır. Eşit maliyette deterministik öncelik: borç geri ödeme → teminat ekleme → kombinasyon.
8. **Seçim:** İlk uygun strateji seçilir. Hiçbiri uygun değilse `selectedStrategy = "none"`, `selected = null`, `targetReached = false` ve açıklayıcı gerekçe döner. Bütçe aşımı başarılı sonuç olarak gösterilmez.

### 9.3 Demo örnek

Demo portföy (10 ETH × $3,000, $22,000 borç, %82.5 eşik) ve hedef HF `1.50` için:

| Strateji | Gerekli işlem | Yeni HF | Maliyet (tx hariç) |
| --- | --- | --- | --- |
| Borç Geri Ödeme | $5,500 borç ödemesi | 1.50 | $5,500 |
| Teminat Ekleme | $10,000 / 3.3333 ETH teminat | 1.50 | $10,000 |
| Kombinasyon (örnek) | $2,750 borç + $5,000 teminat | 1.50 | $7,750 |

$6,000 bütçe ve $50 işlem maliyetiyle borç geri ödeme toplam **$5,550** ile seçilir. Teminat ekleme **$10,050** ile bütçeyi aşar.

### 9.4 Sonuç semantiği

| Durum | `selectedStrategy` | `selected` | `totalEstimatedCostUsd` | `targetReached` | `withinBudget` |
| --- | --- | --- | --- | --- | --- |
| Uygun strateji bulundu | İlgili strateji | Dolu | Seçilen maliyet | `true` | `true` |
| Hedef zaten karşılandı | `none` | `null` | `0` | `true` | `true` |
| Hiçbir strateji uygun değil | `none` | `null` | `null` | `false` | `false` |

---

## 10. Demo Portföy

| Parametre | Değer |
| --- | --- |
| Teminat | 10 ETH × $3,000 = **$30,000.00** |
| Borç | **$22,000.00 USDC** |
| Likidasyon eşiği | **%82.5** |
| Maks. LTV | %80 |
| Likidasyon cezası | %5 |
| LTV | **%73.3** |
| Health Factor | **1.125** → *Yüksek Risk* (1.00 – 1.20) |
| Likidasyon fiyatı | **$2,666.67** |
| Fiyat tamponu | **%11.1** |
| LTV tamponu | %9.2 puan |

---

## 11. Varsayımlar ve Kapsam Dışı

### Genel

- Bu uygulama **demo simülasyonudur**; gerçek bir DeFi protokolü, akıllı sözleşme veya canlı oracle değildir.
- Tek teminat (ETH) ve tek borç (USDC) varsayılır; USDC 1:1 USD kabul edilir.
- Likidasyon eşiği sabittir (%82.5); protokol parametre değişiklikleri modellenmez.
- Health Factor hesabında faiz tahakkuku, borçlanma ücreti, gas, slippage, likidasyon cezası ve oracle gecikmesi dikkate alınmaz.
- Fiyat şoku anlık ve tek seferliktir; kısmi likidasyon veya sonraki fiyat hareketleri modellenmez.
- Tüm portföy verileri yerel ve statiktir. Cüzdan bağlantısı (Faz 5) yalnızca adres/ağ doğrulaması yapar; canlı zincir verisi kullanılmaz ve risk hesaplarını değiştirmez.
- AegisFlow akıllı sözleşmesi Monad Testnet'te henüz deploy edilmediği için kontrat adresi tanımlı değildir; gerçek pozisyon okuma veya işlem gönderimi yoktur.
- `maxLtv` ve `liquidationPenalty` şu an yalnızca gösterim amaçlıdır; risk hesabına dahil edilmez.
- Teminat yoksa ve borç varsa LTV, sonsuz değer üretmemek için %100 kabul edilir.

### Optimizer

- İşlem maliyeti, seçilen strateji başına bir kez uygulanır; kombinasyonun iki ayağı için ayrı ayrı eklenmez.
- Borç geri ödemesi ve teminat eklemesi 1:1 USD maliyetlidir; slippage, spread ve gas ayrıca modellenmez.
- Teminat ekleme ETH olarak yapılır; ETH fiyatı işlem boyunca sabit kabul edilir.
- Borç USDC kabul edilir ve 1 USDC = 1 USD'dir.
- Kısmi likidasyon, faiz tahakkuku, protokol ücretleri ve oracle gecikmesi modellenmez.
- `maxDebtRepaymentUsd` verilmezse mevcut borcun tamamı kullanılabilir kabul edilir.
- Doğrusal maliyet modelinde, borç geri ödeme limiti yoksa saf borç geri ödeme her zaman en ucuz stratejidir; bu nedenle kombinasyon/teminat seçimleri için limit kısıtı gerekir.
- Optimizer gerçek işlem göndermez; yalnızca demo simülasyonu üretir.

---

## 12. Dosya Haritası

### Yapılandırma

| Dosya | Açıklama |
| --- | --- |
| `package.json` | Bağımlılıklar ve `test` / `test:watch` scriptleri |
| `next.config.ts` | Turbopack + Tailwind loader + `turbopack.root` |
| `components.json` | shadcn yapılandırması (radix-nova) |
| `tsconfig.json` | Strict TypeScript + `@/*` alias |
| `vitest.config.mts` | Vitest node ortamı + `@` alias |
| `app/globals.css` | Tema tokenları, risk renkleri, grid arka plan |

### Uygulama

| Dosya | Açıklama |
| --- | --- |
| `app/layout.tsx` | Inter/Geist Mono, metadata, global arka plan |
| `app/page.tsx` | Dashboard kompozisyonu, hızlı aksiyonlar ve demo veri bağlantısı |
| `app/simulator/page.tsx` | Risk Simülatörü sayfası ve metadata |
| `app/optimizer/page.tsx` | Strateji Optimizer sayfası ve metadata |
| `app/insights/page.tsx` | İçgörüler sayfası ve metadata |
| `app/wallet/page.tsx` | Cüzdan sayfası ve metadata |
| `app/ai/page.tsx` | AI Risk Analizi sayfası ve metadata |
| `app/not-found.tsx` | Özel 404 sayfası |
| `app/error.tsx` | İstemci hata sınırı ve tekrar deneme ekranı |
| `app/loading.tsx` | Yükleme iskeleti (route geçişlerinde) |
| `public/manifest.webmanifest` | PWA manifesti |
| `app/providers.tsx` | Wagmi + React Query provider'ları |
| `components/layout/page-shell.tsx` | Sidebar + header + main + footer ortak kabuğu |
| `components/layout/sidebar.tsx` | Masaüstü sabit sidebar |
| `components/layout/sidebar-content.tsx` | Aktif rotalı navigasyon + ağ/cüzdan bölümü |
| `components/layout/mobile-nav.tsx` | Mobil Sheet menü |
| `components/layout/mobile-tab-bar.tsx` | Mobil alt gezinme çubuğu (safe-area uyumlu, aktif rota vurgulu) |
| `components/layout/header.tsx` | Dinamik başlık/açıklamalı sticky header |
| `components/layout/brand.tsx` | Logo ve marka bloğu |
| `components/dashboard/kpi-card.tsx` | Tekrar kullanılabilir KPI kartı |
| `components/dashboard/health-factor-card.tsx` | HF özeti, gauge, borçsuz durum bilgisi |
| `components/dashboard/health-factor-gauge.tsx` | Renkli HF ölçeği ve işaretçi |
| `components/dashboard/risk-badge.tsx` | Risk seviyesi rozeti |
| `components/dashboard/position-details-card.tsx` | Teminat/borç/LTV detayları |
| `components/dashboard/risk-bands-card.tsx` | 5 seviyeli risk tablosu |
| `components/dashboard/protocol-params-card.tsx` | Protokol parametreleri |
| `components/simulator/simulator-workspace.tsx` | Slider, senaryo metrikleri ve engine entegrasyonu |
| `components/simulator/health-factor-chart.tsx` | HF / ETH fiyatı alan grafiği |
| `components/simulator/risk-ratio-chart.tsx` | LTV / fiyat tamponu çubuk grafiği |
| `components/optimizer/optimizer-workspace.tsx` | Optimizer sayfa kompozisyonu |
| `components/optimizer/optimizer-controls.tsx` | HF, bütçe, borç limiti ve işlem maliyeti formu |
| `components/optimizer/use-optimizer-scenario.ts` | Form state'i + `optimizeStrategy` türetimi |
| `components/optimizer/recommendation-panel.tsx` | Öneri, no-action ve no-feasible panelleri |
| `components/optimizer/required-amounts-card.tsx` | Hedefe tek başına ulaşma tutarları |
| `components/optimizer/strategy-card.tsx` | Strateji kartı, bütçe barı ve vurgulama |
| `components/insights/insights-workspace.tsx` | Gerekçe, alternatif eleme ve risk özeti |
| `components/wallet/wallet-workspace.tsx` | Cüzdan bağlantısı, ağ durumu, sözleşme durumu ve izin politikası |
| `components/ai/ai-workspace.tsx` | AI senaryo girdileri, engine bağlamı ve Gemini analiz sonucu |
| `components/wallet/wallet-header-status.tsx` | Header'da dinamik cüzdan/ağ rozeti |
| `components/wallet/wallet-sidebar-card.tsx` | Sidebar'da bağlantı, ağ uyarısı ve hızlı bağlantı kontrolleri |
| `components/ui/input.tsx` | Ortak sayı/metin input bileşeni |
| `components/shared/share-link-button.tsx` | Güncel senaryo URL'sini kopyalama butonu |
| `components/layout/page-skeleton.tsx` | Suspense/loading iskeleti |

### Domain ve Testler

| Dosya | Açıklama |
| --- | --- |
| `lib/engine/errors.ts` | `EngineValidationError` domain hatası |
| `lib/engine/validation.ts` | Sonlu sayı, negatiflik, eşik ve taşma guard'ları |
| `lib/engine/health-factor.ts` | Teminat değeri, HF ve likidasyon fiyatı |
| `lib/engine/price-change.ts` | Fiyat şoku → teminat değeri etkisi |
| `lib/engine/risk-level.ts` | 5 bant + 4 seviyeli risk sınıflandırması |
| `lib/engine/index.ts` | Public engine export'ları |
| `lib/engine/health-factor.test.ts` | HF, teminat değeri, likidasyon fiyatı testleri |
| `lib/engine/price-change.test.ts` | Fiyat şoku ve HF entegrasyon testleri |
| `lib/engine/risk-level.test.ts` | Bant/sınıf sınır ve hata testleri |
| `lib/optimizer/types.ts` | Optimizer girdi/çıktı tipleri |
| `lib/optimizer/strategy-engine.ts` | Strateji optimizasyon motoru |
| `lib/optimizer/index.ts` | Public optimizer export'ları |
| `lib/optimizer/strategy-engine.test.ts` | Optimizer birim testleri |
| `lib/portfolio.test.ts` | Demo, borçsuz ve teminatsız portföy testleri |
| `lib/wallet/monad.ts` | Resmî Monad Testnet chain tanımı (Chain ID 10143) ve destek kontrolü |
| `lib/wallet/config.ts` | Wagmi config: injected connector, Monad Testnet, resmî RPC |
| `lib/wallet/contracts.ts` | Kontrat durumu: `not-deployed`, adres `null` (uydurma adres yok) |
| `lib/wallet/errors.ts` | Reddedilen bağlantı/değiştirme ve provider hatası mesajları |
| `lib/wallet/connectors.ts` | EIP-6963 isimli cüzdan görünürlük seçimi |
| `lib/wallet/format.ts` | Cüzdan adresi kısaltma |
| `lib/wallet/wallet.test.ts` | Ağ yapılandırması, kontrat durumu, connector seçimi ve hata eşleme testleri |
| `lib/scenarios/url-state.ts` | Simülatör/optimizer URL parametreleri: parse, senkron ve paylaşım URL'leri |
| `lib/scenarios/optimizer-form-schema.ts` | Optimizer form girdileri için Zod şeması (aralık kuralları engine'de kalır) |
| `lib/scenarios/scenarios.test.ts` | URL durumu ve form şeması testleri |
| `lib/ai/schema.ts` | AI snapshot/analiz Zod şemaları |
| `lib/ai/prompt.ts` | Engine verilerinden Gemini prompt üretimi |
| `lib/ai/ai.test.ts` | AI şema ve prompt testleri |
| `app/api/ai-insights/route.ts` | Sunucu tarafı Gemini proxy (anahtar yalnızca sunucuda) |
| `lib/constants.ts` | Risk bantları, severity meta, renk sınıfları |
| `lib/portfolio.ts` | Portföy tipleri, demo verisi, türetilmiş metrikler |
| `lib/format.ts` | USD / yüzde / HF / kompakt grafik ekseni formatlayıcıları |
| `lib/utils.ts` | shadcn `cn` yardımcısı |

---

## 13. Tespit Edilen Eksikler ve Giderilenler

| Önceki durum | Çözüm |
| --- | --- |
| Girdi doğrulaması yoktu; negatif değerler sessizce hesaplanıyordu | `validation.ts` guard'ları ve `EngineValidationError` eklendi |
| Borç yokken `Infinity` dönüyordu | `null` semantiği getirildi; UI `∞` gösteriyor, motor Infinity üretmiyor |
| `getRiskBand(NaN)` yanlışlıkla “güvenli” dönüyordu | `NaN` ve negatif HF artık hata fırlatıyor |
| Teminat değeri `portfolio.ts` içinde doğrudan çarpılıyordu | `calculateCollateralValue` üzerinden hesaplanıyor |
| Fiyat değişiminin teminat değerine etkisi yoktu | `calculatePriceChangeImpact` eklendi |
| 4 seviyeli operasyonel risk sınıfı yoktu | `getRiskSeverity` + `RISK_SEVERITY_META` eklendi |
| Test altyapısı yoktu | Vitest 5 + 136 test eklendi |
| Sıfır borç/teminat senaryoları tanımsızdı | Açık davranış ve testler tanımlandı |
| Koruma stratejisi karşılaştırması yoktu | `optimizeStrategy` ile üç strateji, bütçe ve maliyet analizi eklendi |
| Bütçe aşımı / hedefe ulaşamama belirsizdi | `withinBudget`, `targetReached`, `feasible` ve `selected = null` semantiği netleştirildi |
| Engine sonuçları yalnızca dashboard'da gösteriliyordu | Simülatör, optimizer ve insights ekranları engine'e bağlandı |
| Optimizer formu ve strateji kartları yoktu | HF/bütçe/borç limiti/maliyet formu, öneri paneli ve üç strateji kartı eklendi |
| Senaryo karşılaştırma grafiği yoktu | Recharts HF/fiyat ve LTV/fiyat tamponu grafikleri eklendi |
| Sidebar bağlantıları pasifti | `usePathname` ile aktif rotalı navigasyon ve sayfa başlıkları eklendi |
| Cüzdan bağlantısı yoktu; “Cüzdan Bağla” devre dışıydı | Viem + Wagmi ile `/wallet` ekranı, header/sidebar durumu, ağ doğrulaması ve hata akışları eklendi |
| Kontrat durumu belirsizdi | Kontrat adresi uydurulmadan “deploy edilmedi” durumu arayüzde açıkça gösteriliyor |

### Devam eden eksikler

- Canlı zincir verisi, kontrat deploy'u/entegrasyonu ve gerçek işlem gönderimi yok; akıllı sözleşme henüz deploy edilmedi.
- Bileşen/e2e test paketi repoda yok; Faz 4, Faz 5 ve URL senaryo etkileşimleri geçici CDP harness'leri ile doğrulandı.
- Çoklu teminat/borç, faiz, ücret, slippage ve oracle modellemesi yok.
- `maxLtv` ve `liquidationPenalty` hesaba katılmıyor (gösterim amaçlı).

---

## 14. Sonraki Aşama — Faz 6 (Onay Bekliyor)

1. **Kontrat deploy'u:** AegisFlow kontratının Monad Testnet'te yayınlanması ve doğrulanmış adresin belgelenmesi (uydurma adres kullanılmayacak).
2. **Canlı zincir verisi:** Kontrat/API read katmanından teminat, borç ve protokol parametrelerinin engine girdilerine dönüştürülmesi (engine bağımsızlığı korunarak).
3. **İşlem önizleme/onay:** Gerçek işlem öncesi simülasyon, onay ekranı ve hata yönetimi (ayrı onay gerektirir).
4. **Otomatik UI testleri:** Component testleri + Playwright/e2e ile slider, form, no-feasible ve cüzdan akışları
5. **Gerçekçi modelleme:** Faiz, slippage, gas ve çoklu varlık desteği (opsiyonel)

> Faz 6; kontrat deploy'u ve gerçek işlemlere geçiş için kullanıcı onayı gerektirir. Faz 5 yalnızca bağlantı hazırlığıdır.

---

## 15. Notlar

- `AGENTS.md` Next.js 16.5 tarafından otomatik oluşturuldu; sürümle uyumlu dokümanlara işaret eder.
- Proje kökünde git deposu create-next-app tarafından başlatıldı.
- Tüm bileşenler modülerdir; dashboard bileşenleri `components/dashboard/`, layout bileşenleri `components/layout/` altında ayrıştırılmıştır.
- `vitest.config.mts`, ESM config uyarısını önlemek için `.mts` uzantısıyla tutulur.
- Sandbox ortamında dev sunucusu bir kez bellek yetersizliği nedeniyle kapandı; production build ve statik çıktı bundan etkilenmedi.
- Faz 4 kapsamı engine → UI entegrasyonudur. Faz 5 kapsamı cüzdan bağlantı hazırlığıdır; canlı veri ve gerçek işlemler bilinçli olarak sonraki aşamaya bırakılmıştır.
- Tüm finansal değerler `lib/engine` ve `lib/optimizer` fonksiyonlarından türetilir; cüzdan katmanı (`lib/wallet`) hesaplara dahil değildir ve engine'den bağımsızdır.
- Geçici CDP test harness'leri (Faz 4 + Faz 5 mock-wallet) ve ekran görüntüleri repoya dahil edilmemiştir.
- Arayüz; mobil alt gezinme çubuğu, kompakt 2 sütunlu KPI/ağ ızgaraları, degrade kart ve buton stilleri, slider başlığı ve safe-area desteğiyle PC ve mobilde uyumlu ve taşmasız olacak şekilde iyileştirildi (390 px ve 1440 px ekran görüntülerinde doğrulandı).
- **Canlı demo:** https://ware-mustafa.github.io/aegisflow-lite/ (GitHub Pages, GitHub Actions ile yayınlanır). Statik export `next.config.ts` içinde yalnızca `NEXT_STATIC_EXPORT=1` ve `NEXT_BASE_PATH=/aegisflow-lite` ayarlandığında etkinleşir; varsayılan Node/Vercel build'i değişmez.
- **Yeniden yayınlama:** `main` dalına push yapmak yeterlidir (`.github/workflows/deploy-pages.yml` otomatik build + deploy eder). Manuel statik build için: `NEXT_STATIC_EXPORT=1 NEXT_BASE_PATH=/aegisflow-lite npm run build`, `NEXT_PUBLIC_GOOGLE_AI_API_KEY` ortam değişkeni build anında tanımlı olmalıdır.
