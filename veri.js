// Taslağın ortak verisi: site ve yönetim paneli aynı kaydı okur, tarayıcının kendi hafızasında durur.
// Buradaki kişi, firma ve siparişlerin tamamı ÖRNEKTİR.
const VERI_ADI = 'sirtekVeri1';
const once = saat => new Date(Date.now() - saat * 36e5).toISOString();
const ornekVeri = () => ({
  kur: 51.65, kurTarih: '', kurZaman: 0, kurOto: true, iskonto: 22, iban: '', pos: {}, urun: {}, yeniUrun: [],
  bayiler: [
    { id: 'b1', firma: 'Örnek Elektronik', ad: 'Örnek Yetkili', tel: '0500 000 00 01', il: 'Adıyaman', vergi: '1111111111', iskonto: 22, acik: true },
    { id: 'b2', firma: 'Deneme Güvenlik', ad: 'Deneme Yetkili', tel: '0500 000 00 02', il: 'Malatya', vergi: '2222222222', iskonto: 18, acik: true },
    { id: 'b3', firma: 'Numune Bilişim', ad: 'Numune Yetkili', tel: '0500 000 00 03', il: 'Şanlıurfa', vergi: '3333333333', iskonto: 25, acik: false },
  ],
  basvurular: [
    { id: 'a1', firma: 'Taslak Kamera Sistemleri', ad: 'Taslak Yetkili', tel: '0500 000 00 04', il: 'Diyarbakır', vergi: '4444444444', belge: 'vergi-levhasi.pdf', tarih: once(5) },
    { id: 'a2', firma: 'Misal Elektrik', ad: 'Misal Yetkili', tel: '0500 000 00 05', il: 'Gaziantep', vergi: '5555555555', belge: '', tarih: once(29) },
  ],
  siparisler: [
    { no: 'S-1048', tarih: once(1), tip: 'musteri', ad: 'Örnek Müşteri A', tel: '0500 000 00 11', il: 'Adıyaman', ilce: 'Kahta', adres: 'Örnek Mah. 1. Sok. No 1', kalem: [['x24', 1, 7500], ['sd', 1, 1800]], odeme: 'kart', teslim: 'kargo', durum: 'yeni' },
    { no: 'S-1047', tarih: once(3), tip: 'bayi', bayi: 'b1', firma: 'Örnek Elektronik', ad: 'Örnek Yetkili', tel: '0500 000 00 01', il: 'Adıyaman', ilce: 'Merkez', adres: 'Örnek Cad. No 5', kalem: [['x113', 16, 3510], ['x122', 45, 1870]], odeme: 'kart', teslim: 'kargo', durum: 'yeni' },
    { no: 'S-1046', tarih: once(8), tip: 'musteri', ad: 'Örnek Müşteri B', tel: '0500 000 00 12', il: 'Malatya', ilce: 'Battalgazi', adres: 'Örnek Mah. 7. Sok. No 3', kalem: [['set', 1, 13000]], odeme: 'havale', teslim: 'kargo', durum: 'havale' },
    { no: 'S-1045', tarih: once(22), tip: 'musteri', ad: 'Örnek Müşteri C', tel: '0500 000 00 13', il: 'Adıyaman', ilce: 'Kahta', adres: '', kalem: [['dvr', 1, 3500], ['hdd', 1, 6000]], odeme: 'kart', teslim: 'magaza', durum: 'hazir' },
    { no: 'S-1044', tarih: once(30), tip: 'bayi', bayi: 'b2', firma: 'Deneme Güvenlik', ad: 'Deneme Yetkili', tel: '0500 000 00 02', il: 'Malatya', ilce: 'Yeşilyurt', adres: 'Örnek Cad. No 9', kalem: [['x202', 12, 1925], ['f0821', 2, 2380]], odeme: 'kart', teslim: 'kargo', durum: 'kargo', takip: 'ORNEK123456' },
    { no: 'S-1043', tarih: once(75), tip: 'musteri', ad: 'Örnek Müşteri D', tel: '0500 000 00 14', il: 'Şanlıurfa', ilce: 'Siverek', adres: 'Örnek Mah. 2. Sok. No 8', kalem: [['x107', 2, 2500]], odeme: 'kart', teslim: 'kargo', durum: 'teslim', takip: 'ORNEK123455' },
  ],
});
let VERI = ornekVeri();
function veriOku() { try { const v = JSON.parse(localStorage[VERI_ADI] || 'null'); if (v) VERI = { ...ornekVeri(), ...v }; } catch {} veriUygula(); }
function veriSakla() { try { localStorage[VERI_ADI] = JSON.stringify(VERI); } catch {} veriUygula(); }
function veriUygula() {
  KUR = VERI.kur;
  ISKONTO = (VERI.bayiler.find(b => b.id === 'b1')?.iskonto ?? VERI.iskonto) / 100;
  VERI.yeniUrun.forEach(y => { if (!URUNLER.some(u => u.id === y.id)) URUNLER.push({ ...y }); });
  URUNLER.forEach(u => Object.assign(u, VERI.urun[u.id]));
}
// Günlük piyasa kuru. Üç saatte bir sorulur, ulaşılamazsa eldeki son kur kalır.
async function kurCek(zorla) {
  if (!VERI.kurOto || (!zorla && Date.now() - VERI.kurZaman < 108e5)) return;
  try {
    const c = await fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY', { signal: AbortSignal.timeout(8000) });
    const v = await c.json(), k = +v.rates?.TRY;
    if (!c.ok || !(k > 1) || !VERI.kurOto) throw 0;
    Object.assign(VERI, { kur: Math.round(k * 1e4) / 1e4, kurTarih: v.date, kurZaman: Date.now(), kurHata: false });
  } catch { VERI.kurHata = true; }
  veriSakla(); dispatchEvent(new Event('kurgeldi'));
}
const kurYaz = () => KUR.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const DURUM = { havale: 'Havale bekleniyor', yeni: 'Yeni', hazir: 'Hazırlanıyor', kargo: 'Kargoda', teslim: 'Teslim edildi', iptal: 'İptal' };
const siparisTutar = s => s.kalem.reduce((t, [, a, f]) => t + a * f, 0);
const tarihYaz = t => new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
// Kameraya kart, kayıt cihazına disk önerilir
URUNLER.forEach(u => { if (!u.yan) u.yan = ['sim', 'wifi'].includes(u.kat) ? 'sd' : ['dvr', 'nvr'].includes(u.kat) ? 'hdd' : undefined; });
veriOku();
