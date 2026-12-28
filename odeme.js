// Sepet, ödeme adımları, sipariş sonucu ve takip.
const COP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7M10.500 10.500v5.500M13.500 10.500v5.500"/></svg>';
const KART_IK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 6h17v12h-17zM3.500 10h17M7 14.500h4"/></svg>';
const KAMYON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 6.500h11v10h-11zM13.500 10h4l3.500 3.500v3h-7.500M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg>';
const DUKKAN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM9.500 20v-5h5v5"/></svg>';
const BANKA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 9.500L12 4l8.500 5.500zM5.500 12.500v5M10 12.500v5M14 12.500v5M18.500 12.500v5M3.500 20h17"/></svg>';

const sepetList = () => Object.entries(D.sepet).filter(([i]) => bul(i)).map(([i, a]) => [bul(i), a]);
const sepetTop = () => sepetList().reduce((t, [u, a]) => t + birim(u) * a, 0);
// Stoktan fazlasını koymaz; konan adedi döndürür
function sepeteYaz(id, n) {
  const u = bul(id), son = Math.max(0, Math.min(n, u.stok));
  son ? D.sepet[id] = son : delete D.sepet[id];
  if (n > u.stok) haber(u.stok ? `${u.ad}: stokta ${u.stok} adet var` : `${u.ad} tükendi`);
  sakla(); sepetCiz(); return son;
}
let silinen = null;
function sepettenSil(id) { silinen = [id, D.sepet[id]]; delete D.sepet[id]; sakla(); sepetCiz(); $('#sepet .geri-al')?.focus(); }

function sepetCiz() {
  const l = sepetList(), n = l.reduce((a, [, x]) => a + x, 0);
  $('#sepetSayi').textContent = n;
  $('#sepetAc').setAttribute('aria-label', `Sepet, ${n} ürün`);
  // Kamera var ama kayıt için kart ya da disk yoksa hatırlat
  const eksik = ['sd', 'hdd'].filter(y => l.some(([u]) => u.yan === y) && !l.some(([u]) => u.kat === 'disk' && (y === 'hdd' ? u.id === 'hdd' : u.id.startsWith('sd')))).map(bul).filter(u => u.stok > 0);
  const perakende = l.reduce((t, [u, a]) => t + u.tl * a, 0);
  const kaydir = $('.s-liste')?.scrollTop || 0;
  $('#sepet').innerHTML = `<div class="s-ic"><div class="s-bas"><h2>Sepet${n ? `<small>${n} ürün</small>` : ''}</h2><button type="button" class="kapat" id="sepetKapat" aria-label="Sepeti kapat">${CARPI}</button></div>
    ${silinen ? `<p class="silindi" role="status">${esc(bul(silinen[0])?.ad)} çıkarıldı <button type="button" class="metin geri-al" id="geriAl">Geri al</button></p>` : ''}
    ${l.length ? `<div class="s-liste"><ul>${l.map(([u, a]) => `<li><a class="s-gor" href="#/urun/${u.id}" tabindex="-1" aria-hidden="true"><img src="${u.img}" alt=""${kes(u)}></a>
      <div class="s-orta"><h3><a href="#/urun/${u.id}">${esc(u.ad)}</a></h3><p>${esc(u.kod)}, tanesi ${ikili(birim(u))[0]}</p>
      <div class="s-alt-sira">${adet(u.id, a, 'sep')}<button type="button" class="cop" data-sil="${u.id}" aria-label="${esc(u.ad)}, sepetten çıkar">${COP}</button><strong>${ikili(birim(u) * a)[0]}</strong></div>
      ${a >= u.stok ? `<p class="az">Stoktaki son adetler sende</p>` : D.rol === 'bayi' && u.koli ? `<p>${a % u.koli ? `Koli ${u.koli} adet, tamamlamaya ${u.koli - a % u.koli} kaldı` : `${a / u.koli} koli`}</p>` : ''}</div></li>`).join('')}</ul>
      ${eksik.map(u => `<div class="s-oneri"><img src="${u.img}" alt=""${kes(u)}><p><b>${u.id === 'sd' ? 'Kayıt için hafıza kartı gerekir' : 'Kayıt için disk gerekir'}</b>${esc(u.ad)}, ${ikili(birim(u))[0]}</p><button type="button" class="dugme cizgili kucuk-d" data-oneri="${u.id}">Ekle</button></div>`).join('')}</div>
    <div class="s-alt"><dl><div><dt>Kargo</dt><dd>Ücretsiz</dd></div>${D.rol === 'bayi' ? `<div><dt>Perakendeye göre kazancın</dt><dd>${ikili(perakende - sepetTop())[0]}</dd></div>` : ''}<div class="top"><dt>Toplam</dt><dd>${fiyat(sepetTop())}</dd></div></dl>
      <a class="dugme" href="#/odeme" id="ode"><span>Ödemeye geç</span><i>${KART_IK}</i></a><p class="kucuk-not">Fiyatlara KDV dahil. Karttan TL olarak çekilir.</p></div>`
    : `<div class="s-bos">${SEPET}<h3>Sepetin boş</h3><p>Nereye kamera takacağını biliyorsan oradan başla.</p><a class="dugme cizgili" href="#/kategori/sim">SIM kartlı kameralar</a><a class="dugme cizgili" href="#/kategori/wifi">Wi‑Fi kameralar</a><a class="dugme cizgili" href="#/kategori/set">Hazır setler</a></div>`}</div>`;
  if ($('.s-liste')) $('.s-liste').scrollTop = kaydir;
  $$('[data-kutu]').forEach(k => { k.innerHTML = kutuIc(bul(k.dataset.kutu)); });
}

/* ödeme */
const O = { adim: 1, teslim: 'kargo', fatura: 'bireysel', odeme: 'kart', taksit: 1, form: {}, hata: '' };
const alan = (ad, yazi, ek = '', sinif = '') => `<label class="${sinif}">${yazi}<input name="${ad}" id="o-${ad}" value="${esc(O.form[ad])}" ${ek}></label>`;
const secim = (grup, deger, ikon, ad, alt) => `<label class="secenek"><input type="radio" name="${grup}" value="${deger}"${O[grup] === deger ? ' checked' : ''}>${ikon}<span><b>${ad}</b>${alt}</span></label>`;

function odemeSayfasi() {
  const l = sepetList();
  if (!l.length) { $('#sayfa').innerHTML = `<div class="kap sayfa-ic bos-sayfa"><h1>Ödenecek ürün yok</h1><p class="giris">Sepetin boş. Önce bir ürün ekle.</p><a class="dugme" href="#/kategori/kamera">Kameralara bak</a></div>`; return; }
  if (D.rol === 'bayi' && !O.form.ad) { const b = VERI.bayiler[0]; O.form = { ad: b.ad, tel: b.tel, eposta: 'ornek@ornek.com', il: b.il, ilce: 'Merkez', adres: 'Örnek Cad. No 5', firma: b.firma, vd: 'Adıyaman', vergi: b.vergi }; O.fatura = 'kurumsal'; }
  const t = sepetTop(), n = l.reduce((a, [, x]) => a + x, 0), f = O.form;
  const adimlar = ['Teslimat', 'Ödeme', 'Onay'];
  const ozet = `<ul>${l.map(([u, a]) => `<li><img src="${u.img}" alt=""${kes(u)}><span>${esc(u.ad)}<small>${a} adet</small></span><b>${ikili(birim(u) * a)[0]}</b></li>`).join('')}</ul>
    <dl><div><dt>Ara toplam</dt><dd>${ikili(t)[0]}</dd></div><div><dt>${O.teslim === 'kargo' ? 'Kargo' : 'Mağazadan teslim'}</dt><dd>Ücretsiz</dd></div><div class="top"><dt>Toplam</dt><dd>${fiyat(t)}</dd></div></dl><p class="kucuk-not">KDV dahil. Kartından ${tl(t)} çekilir.</p>`;
  const bir = `<form id="adim1" class="o-form"><h2>Nasıl teslim alacaksın?</h2><div class="secenekler">${secim('teslim', 'kargo', KAMYON, 'Kargo ile', 'Adresine gelir, ücretsiz')}${secim('teslim', 'magaza', DUKKAN, 'Mağazadan', 'Kahta’daki mağazadan alırsın')}</div>
    <h2>İletişim ve adres</h2><div class="alanlar">${alan('ad', 'Ad soyad', 'required autocomplete="name"', 'tam')}${alan('tel', 'Telefon', 'required type="tel" autocomplete="tel" placeholder="05xx xxx xx xx"')}${alan('eposta', 'E-posta', 'required type="email" autocomplete="email"')}
    ${O.teslim === 'kargo' ? alan('il', 'İl', 'required autocomplete="address-level1"') + alan('ilce', 'İlçe', 'required autocomplete="address-level2"') + alan('adres', 'Mahalle, sokak, kapı no', 'required autocomplete="street-address"', 'tam') : `<p class="tam adres-kutu"><b>Sirtek Teknoloji</b>Atatürk Mah. 2001. Sok. Kahta, Adıyaman<br>Hazır olunca telefonuna haber veririz.</p>`}</div>
    <h2>Fatura</h2><div class="secenekler">${secim('fatura', 'bireysel', '', 'Bireysel', 'Adına kesilir')}${secim('fatura', 'kurumsal', '', 'Şirket', 'Vergi numarasıyla kesilir')}</div>
    ${O.fatura === 'kurumsal' ? `<div class="alanlar">${alan('firma', 'Firma adı', 'required autocomplete="organization"', 'tam')}${alan('vd', 'Vergi dairesi', 'required')}${alan('vergi', 'Vergi numarası', 'required inputmode="numeric" pattern="[0-9]{10,11}" title="10 ya da 11 rakam"')}</div>` : ''}
    <button class="dugme genis"><span>Ödemeye devam et</span><i>${KART_IK}</i></button></form>`;
  const iki = `<form id="adim2" class="o-form">${O.hata ? `<div class="hata" role="alert"><b>Ödeme tamamlanmadı</b>${O.hata}</div>` : ''}
    <div class="o-adres"><div><b>${esc(f.ad)}</b>${O.teslim === 'kargo' ? `${esc(f.adres)}, ${esc(f.ilce)}, ${esc(f.il)}` : 'Mağazadan teslim, Kahta'}<br>${esc(f.tel)}</div><button type="button" class="metin" data-adim="1">Değiştir</button></div>
    <h2>Nasıl ödeyeceksin?</h2><div class="secenekler">${secim('odeme', 'kart', KART_IK, 'Kartla', 'Kredi ya da banka kartı')}${secim('odeme', 'havale', BANKA, 'Havale, EFT', 'Ödeme görününce hazırlarız')}</div>
    ${O.odeme === 'kart' ? `<div class="kart-alan"><div class="alanlar"><label class="tam">Kart numarası<input readonly value="4111 1111 1111 1111"></label><label class="tam">Kart üzerindeki ad<input readonly value="ÖRNEK KART"></label><label>Son kullanma<input readonly value="12 / 30"></label><label>Güvenlik kodu<input readonly value="123"></label></div>
      <p class="not">Taslak notu: Kart alanı örnek doldurulmuştur, yazılamaz. Gerçekte bu kutuyu sanal POS firması güvenli şekilde açar.</p>
      <h3>Taksit</h3><div class="taksitler">${[1, 3, 6, 9].map(x => `<label><input type="radio" name="taksit" value="${x}"${O.taksit === x ? ' checked' : ''}><span><b>${x === 1 ? 'Tek çekim' : x + ' taksit'}</b>${x === 1 ? tl(t) : `ayda ${tl(t / x)}`}</span></label>`).join('')}</div></div>`
      : `<div class="adres-kutu"><b>Sirtek Teknoloji</b>${VERI.iban ? esc(VERI.iban) : 'IBAN müşteriden gelince buraya yazılacak'}<br>Açıklamaya sipariş numaranı yaz. Numarayı siparişi verince göstereceğiz.</div>`}
    <label class="onay"><input type="checkbox" required> <span>Ön bilgilendirme formunu ve mesafeli satış sözleşmesini okudum, kabul ediyorum.</span></label>
    <button class="dugme genis"><span>${O.odeme === 'kart' ? tl(t) + ' öde' : 'Siparişi ver'}</span><i>${O.odeme === 'kart' ? KART_IK : TIK}</i></button></form>`;
  $('#sayfa').innerHTML = `<div class="kap odeme"><h1 class="gizli">Ödeme</h1><ol class="adimlar">${adimlar.map((a, i) => `<li${i + 1 === O.adim ? ' aria-current="step"' : i + 1 < O.adim ? ' class="bitti"' : ''}><i>${i + 1 < O.adim ? TIK : i + 1}</i>${a}</li>`).join('')}</ol>
    <details class="o-ozet mobil"><summary><span>Sipariş özeti, ${n} ürün</span><b>${ikili(t)[0]}</b>${OK}</summary>${ozet}</details>
    <div class="o-ic">${O.adim === 1 ? bir : iki}<aside class="o-ozet" aria-label="Sipariş özeti"><div class="o-ozet-bas"><h2>Siparişin</h2><button type="button" class="metin" id="ozetSepet">Sepeti düzenle</button></div>${ozet}</aside></div></div>`;
}
function bankaOnayi() {
  $('#banka').innerHTML = `<form id="bankaForm"><p class="banka-ust">Bankanın onay ekranı, örnek</p><h2>Telefonuna gelen kodu gir</h2><p>${tl(sepetTop())} tutarındaki ödeme için ${esc(O.form.tel).slice(0, -5)}** ** numarasına kod gönderildi.</p>
    <label>Onay kodu<input id="kod" inputmode="numeric" maxlength="6" value="123456" readonly></label><button class="dugme genis"><span>Onayla</span><i>${TIK}</i></button><button type="button" class="metin" id="bankaVazgec">Vazgeç</button></form>`;
  $('#banka').showModal();
}
function siparisVer() {
  const no = 'S-' + (Math.max(...VERI.siparisler.map(s => +s.no.slice(2))) + 1), f = O.form, b = D.rol === 'bayi';
  VERI.siparisler.unshift({ no, tarih: new Date().toISOString(), tip: D.rol, bayi: b ? 'b1' : undefined, firma: O.fatura === 'kurumsal' ? f.firma : '', vergi: O.fatura === 'kurumsal' ? f.vergi : '', ad: f.ad, tel: f.tel, il: f.il || 'Adıyaman', ilce: f.ilce || 'Kahta', adres: O.teslim === 'kargo' ? f.adres : '', kalem: sepetList().map(([u, a]) => [u.id, a, birim(u)]), odeme: O.odeme, taksit: O.taksit, teslim: O.teslim, durum: O.odeme === 'havale' ? 'havale' : 'yeni' });
  sepetList().forEach(([u, a]) => { VERI.urun[u.id] = { ...VERI.urun[u.id], stok: Math.max(0, u.stok - a) }; });
  veriSakla(); D.sepet = {}; silinen = null; sakla(); O.adim = 1; O.hata = '';
  location.hash = '#/siparis/' + no;
}
function siparisSayfasi(no) {
  const s = VERI.siparisler.find(x => x.no === no);
  if (!s) return takipSayfasi('Bu numarayla sipariş bulamadık. Numarayı kontrol et.');
  const yol = [...(s.odeme === 'havale' ? ['havale'] : []), 'yeni', 'hazir', s.teslim === 'kargo' ? 'kargo' : 'magaza', 'teslim'];
  const ad = { havale: 'Ödemen bekleniyor', yeni: 'Siparişin alındı', hazir: 'Hazırlanıyor', kargo: 'Kargoda', magaza: 'Mağazada hazır', teslim: 'Teslim edildi' };
  const sira = Math.max(0, yol.indexOf(s.durum === 'kargo' && s.teslim === 'magaza' ? 'magaza' : s.durum));
  const taze = Date.now() - new Date(s.tarih) < 6e5;
  $('#sayfa').innerHTML = `<div class="kap sayfa-ic siparis"><div class="sip-bas"><span class="sip-tik">${s.durum === 'havale' ? BANKA : TIK}</span><div><h1>${s.durum === 'iptal' ? 'Sipariş iptal edildi' : taze ? (s.durum === 'havale' ? 'Siparişin havaleni bekliyor' : 'Siparişin alındı, teşekkürler') : ad[yol[sira]]}</h1><p>Sipariş numaran <b>${s.no}</b>, ${tarihYaz(s.tarih)}</p></div></div>
    ${s.durum === 'havale' ? `<p class="not">${tl(siparisTutar(s))} tutarını gönderirken açıklamaya <b>${s.no}</b> yaz. Ödeme hesabımıza geçince hazırlamaya başlarız.</p>` : ''}
    ${s.durum !== 'iptal' ? `<ol class="yolda">${yol.map((y, i) => `<li${i < sira ? ' class="bitti"' : i === sira ? ' aria-current="step"' : ''}><i>${i < sira ? TIK : ''}</i>${ad[y]}</li>`).join('')}</ol>` : ''}
    ${s.takip ? `<p class="giris">Kargo takip numarası <b>${esc(s.takip)}</b></p>` : ''}
    <div class="sip-iki"><section><h2>Ürünler</h2><ul class="sip-liste">${s.kalem.map(([i, a, f]) => { const u = bul(i); return `<li>${u ? `<img src="${u.img}" alt=""${kes(u)}>` : '<span></span>'}<span>${esc(u?.ad || i)}<small>${a} adet</small></span><b>${tl(a * f)}</b></li>`; }).join('')}</ul><p class="sip-top"><span>Toplam</span><b>${tl(siparisTutar(s))}</b></p></section>
    <section><h2>Teslimat</h2><p class="adres-kutu"><b>${esc(s.ad)}</b>${s.teslim === 'kargo' ? `${esc(s.adres)}<br>${esc(s.ilce)}, ${esc(s.il)}` : 'Mağazadan alınacak<br>Atatürk Mah. 2001. Sok. Kahta'}<br>${esc(s.tel)}</p><a class="dugme cizgili" target="_blank" rel="noopener" href="${WA(s.no + ' numaralı siparişim hakkında yazıyorum.')}">WhatsApp’tan sor</a></section></div></div>`;
}
function takipSayfasi(hata = '') {
  $('#sayfa').innerHTML = `<div class="kap sayfa-ic bos-sayfa"><h1>Siparişim nerede?</h1><p class="giris">Sipariş numaranı yaz, durumunu göster.</p><form id="takip" class="takip"><label for="takipNo">Sipariş numarası</label><div><input id="takipNo" required placeholder="S-1044" autocapitalize="characters"><button class="dugme">Göster</button></div>${hata ? `<p class="az" role="alert">${hata}</p>` : ''}</form></div>`;
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.sil) sepettenSil(b.dataset.sil);
  else if (b.dataset.oneri) { silinen = null; sepeteYaz(b.dataset.oneri, (D.sepet[b.dataset.oneri] || 0) + 1); }
  else if (b.id === 'geriAl') { const [i, n] = silinen; silinen = null; sepeteYaz(i, n); $(`#sepet [data-sil="${i}"]`)?.focus(); }
  else if (b.dataset.adim) { O.adim = +b.dataset.adim; O.hata = ''; odemeSayfasi(); scrollTo({ top: 0, behavior: 'instant' }); }
  else if (b.id === 'ozetSepet') $('#sepet').showModal();
  else if (b.id === 'bankaVazgec') { $('#banka').close(); O.hata = 'Banka onayı verilmedi, kartından para çekilmedi. Tekrar deneyebilir ya da havale seçebilirsin.'; odemeSayfasi(); scrollTo({ top: 0, behavior: 'instant' }); }
});
document.addEventListener('input', e => { if (e.target.closest('#adim1') && e.target.type !== 'radio') O.form[e.target.name] = e.target.value; });
document.addEventListener('change', e => { const t = e.target; if (t.type !== 'radio' || !t.closest('.o-form')) return;
  O[t.name] = t.name === 'taksit' ? +t.value : t.value; odemeSayfasi(); $(`.o-form [name="${t.name}"][value="${t.value}"]`).focus(); });
document.addEventListener('submit', e => {
  if (e.target.id === 'adim1') { O.adim = 2; odemeSayfasi(); scrollTo({ top: 0, behavior: 'instant' }); }
  else if (e.target.id === 'adim2') O.odeme === 'kart' ? bankaOnayi() : siparisVer();
  else if (e.target.id === 'bankaForm') { $('#banka').close(); siparisVer(); }
  else if (e.target.id === 'takip') { const n = $('#takipNo').value.trim().toUpperCase(); location.hash === '#/siparis/' + n ? siparisSayfasi(n) : location.hash = '#/siparis/' + n; }
});
