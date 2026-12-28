const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const tl = n => Math.round(n).toLocaleString('tr-TR') + ' TL';
const usd = n => '$' + (n / KUR).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const bul = id => URUNLER.find(u => u.id === id);
const kes = u => u.kes ? ` style="object-view-box:inset(${u.kes})"` : '';
const ik = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const CARPI = ik('M6 6l12 12M18 6L6 18'), TIK = ik('M5 12.500l4.500 4.500L19 7.500'), ARTI = ik('M12 5.500v13M5.500 12h13'), ILERI = ik('M9.500 6l6 6-6 6');
const BOLUM = {
  ozet: ['Bugün', 'M4 11.500L12 4l8 7.500V20h-5.500v-5h-5v5H4z'],
  siparisler: ['Siparişler', 'M5 8h14l-1.200 12H6.200zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500'],
  urunler: ['Ürünler', 'M4 7.500L12 3.500l8 4v9l-8 4-8-4zM4 7.500l8 4 8-4M12 11.500v9'],
  bayiler: ['Bayiler', 'M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z'],
  ayarlar: ['Kur ve ödeme', 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z'],
};
const Y = { durum: 'hepsi', ara: '', kat: '', stok: false, bsek: 'basvuru', son: 40 };
let hz; const haber = m => { const h = $('#haber'); h.textContent = m; h.classList.add('ac'); clearTimeout(hz); hz = setTimeout(() => h.classList.remove('ac'), 2200); };
const kaydet = (m = 'Kaydedildi') => { veriSakla(); menuCiz(); haber(m); };
const urunYaz = (id, d) => { VERI.urun[id] = { ...VERI.urun[id], ...d }; const y = VERI.yeniUrun.find(u => u.id === id); if (y) Object.assign(y, d); };
const bekleyen = () => VERI.siparisler.filter(s => s.durum === 'yeni' || s.durum === 'havale');
const azStok = () => URUNLER.filter(u => !u.gizli && u.stok < 6).sort((a, b) => a.stok - b.stok);
const rozet = d => `<span class="rozet ${d}">${DURUM[d]}</span>`;
const kimden = s => esc(s.tip === 'bayi' ? s.firma || s.ad : s.ad);
const neler = s => { const [i, a] = s.kalem[0], k = s.kalem.length - 1; return `${esc(bul(i)?.ad || i)}${a > 1 ? ', ' + a + ' adet' : ''}${k ? ` ve ${k} ürün daha` : ''}`; };

function menuCiz() {
  const b = location.hash.slice(1) || 'ozet', say = { siparisler: bekleyen().length, bayiler: VERI.basvurular.length };
  $('#yonMenu').innerHTML = Object.entries(BOLUM).map(([k, [ad, d]]) => `<a href="#${k}"${k === b ? ' aria-current="page"' : ''}>${ik(d)}<span>${ad}</span>${say[k] ? `<b>${say[k]}</b>` : ''}</a>`).join('');
}
const bas = (ad, sag = '') => `<header class="p-bas"><h1>${ad}</h1>${sag}</header>`;
const sipSatir = s => `<li><button type="button" class="satir sip" data-sip="${s.no}"><span class="kim"><b>${kimden(s)}</b><small>${s.no}, ${tarihYaz(s.tarih)}</small></span><span class="nesi">${neler(s)}</span>${s.tip === 'bayi' ? '<span class="tur">Bayi</span>' : '<span class="tur bos-tur"></span>'}${rozet(s.durum)}<strong>${tl(siparisTutar(s))}</strong>${ILERI}</button></li>`;

const EKRAN = {
  ozet() {
    const bugun = VERI.siparisler.filter(s => new Date(s.tarih).toDateString() === new Date().toDateString() && s.durum !== 'iptal'), az = azStok(), b = bekleyen();
    return bas('Bugün', `<p>${new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}</p>`) + `
    <p class="gun-ozet">Bugün <b>${bugun.length} sipariş</b> geldi, toplam <b>${tl(bugun.reduce((t, s) => t + siparisTutar(s), 0))}</b>. Dolar kuru <b>${kurYaz()} TL</b>.</p>
    <section><div class="b-bas"><h2>Hazırlanacak siparişler</h2><a href="#siparisler">Hepsi</a></div>${b.length ? `<ul class="liste">${b.map(sipSatir).join('')}</ul>` : '<p class="bosluk">Bekleyen sipariş yok.</p>'}</section>
    <div class="iki"><section><div class="b-bas"><h2>Bayi başvuruları</h2><a href="#bayiler">Hepsi</a></div>${VERI.basvurular.length ? `<ul class="liste">${VERI.basvurular.map(a => `<li><button type="button" class="satir" data-basvuru="${a.id}"><span class="kim"><b>${esc(a.firma)}</b><small>${esc(a.il)}, ${tarihYaz(a.tarih)}</small></span><span class="rozet ${a.belge ? 'yeni' : 'iptal'}">${a.belge ? 'Belge var' : 'Belge eksik'}</span>${ILERI}</button></li>`).join('')}</ul>` : '<p class="bosluk">Bekleyen başvuru yok.</p>'}</section>
    <section><div class="b-bas"><h2>Stoğu azalanlar</h2><button type="button" class="metin" id="azGor">Hepsi, ${az.length}</button></div><ul class="liste">${az.slice(0, 5).map(u => `<li class="satir az-satir"><img src="${u.img}" alt=""${kes(u)}><span class="kim"><b>${esc(u.ad)}</b><small>${esc(u.kod)}</small></span><label class="kucuk-alan">Stok<input type="number" min="0" value="${u.stok}" data-stok="${u.id}"></label></li>`).join('')}</ul></section></div>`;
  },
  siparisler() {
    const a = Y.ara.toLocaleLowerCase('tr'), l = VERI.siparisler.filter(s => (Y.durum === 'hepsi' || s.durum === Y.durum) && (!a || (s.no + ' ' + s.ad + ' ' + (s.firma || '') + ' ' + s.tel).toLocaleLowerCase('tr').includes(a)));
    return bas('Siparişler', aramaKutu('Sipariş no, ad ya da telefon')) + `<div class="sekmeler" role="group" aria-label="Durum">${['hepsi', ...Object.keys(DURUM)].map(d => { const n = d === 'hepsi' ? VERI.siparisler.length : VERI.siparisler.filter(s => s.durum === d).length; return n || d === Y.durum ? `<button type="button" data-durum="${d}" aria-pressed="${d === Y.durum}">${d === 'hepsi' ? 'Hepsi' : DURUM[d]} <small>${n}</small></button>` : ''; }).join('')}</div>
      ${l.length ? `<ul class="liste">${l.map(sipSatir).join('')}</ul>` : '<p class="bosluk">Bu aramada sipariş yok.</p>'}`;
  },
  urunler() {
    const a = Y.ara.toLocaleLowerCase('tr'), l = URUNLER.filter(u => (!Y.kat || u.kat === Y.kat) && (!Y.stok || u.stok < 6) && (!a || (u.ad + ' ' + u.kod).toLocaleLowerCase('tr').includes(a)));
    return bas('Ürünler', aramaKutu('Ürün adı ya da kodu')) + `<div class="arac p-arac"><label class="sira">Kategori <select id="ykat"><option value="">Hepsi</option>${GRUPLAR.map(g => `<optgroup label="${g.ad}">${g.kat.map(k => `<option value="${k}"${k === Y.kat ? ' selected' : ''}>${KATLAR[k].ad}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label class="tikli"><input type="checkbox" id="yaz"${Y.stok ? ' checked' : ''}> Stoğu azalanlar</label><span class="p-sag"><button type="button" class="dugme cizgili kucuk-d" id="toplu">Toplu fiyat değiştir</button><button type="button" class="dugme kucuk-d" id="yeniUrun"><span>Ürün ekle</span><i>${ARTI}</i></button></span></div>
      <div class="u-bas" aria-hidden="true"><span>${l.length} ürün</span><span>Fiyat, TL</span><span>Bayi fiyatı</span><span>Stok</span><span>Sitede</span></div>
      <ul class="liste urun-liste">${l.slice(0, Y.son).map(u => `<li class="satir u-satir${u.gizli ? ' kapali' : ''}"><img src="${u.img}" alt="" loading="lazy"${kes(u)}><span class="kim"><b>${esc(u.ad)}</b><small>${esc(u.kod)}, ${KATLAR[u.kat].ad}</small></span>
        <label class="kucuk-alan"><span>Fiyat</span><input type="number" min="0" step="any" value="${u.tl}" data-fiyat="${u.id}" aria-label="${esc(u.ad)} fiyatı"></label><span class="bayi-f" data-bf="${u.id}">${bayiF(u)}</span>
        <label class="kucuk-alan"><span>Stok</span><input type="number" min="0" value="${u.stok}" data-stok="${u.id}" class="${u.stok < 6 ? 'dusuk' : ''}" aria-label="${esc(u.ad)} stoğu"></label>
        <label class="anahtar"><input type="checkbox" role="switch" data-goster="${u.id}"${u.gizli ? '' : ' checked'} aria-label="${esc(u.ad)} sitede görünsün"><i></i></label></li>`).join('')}</ul>
      ${!l.length ? '<p class="bosluk">Bu aramada ürün yok.</p>' : l.length > Y.son ? `<p class="hepsi"><button type="button" class="dugme cizgili" id="dahaFazla">Kalan ${l.length - Y.son} ürünü göster</button></p>` : ''}`;
  },
  bayiler() {
    const b = Y.bsek === 'basvuru';
    return bas('Bayiler') + `<div class="sekmeler" role="group" aria-label="Liste"><button type="button" data-bsek="basvuru" aria-pressed="${b}">Başvurular <small>${VERI.basvurular.length}</small></button><button type="button" data-bsek="bayi" aria-pressed="${!b}">Bayiler <small>${VERI.bayiler.length}</small></button></div>` + (b
      ? VERI.basvurular.length ? `<ul class="liste">${VERI.basvurular.map(a => `<li><button type="button" class="satir" data-basvuru="${a.id}"><span class="kim"><b>${esc(a.firma)}</b><small>${esc(a.ad)}, ${esc(a.tel)}</small></span><span class="nesi">${esc(a.il)}, ${tarihYaz(a.tarih)}</span><span class="rozet ${a.belge ? 'yeni' : 'iptal'}">${a.belge ? 'Belge var' : 'Belge eksik'}</span>${ILERI}</button></li>`).join('')}</ul>` : '<p class="bosluk">Bekleyen başvuru yok. Yeni başvuru gelince burada görünür.</p>'
      : `<ul class="liste">${VERI.bayiler.map(a => { const s = VERI.siparisler.filter(x => x.bayi === a.id); return `<li class="satir b-satir${a.acik ? '' : ' kapali'}"><span class="kim"><b>${esc(a.firma)}</b><small>${esc(a.ad)}, ${esc(a.tel)}</small></span><span class="nesi">${esc(a.il)}<small>${s.length ? `${s.length} sipariş, ${tl(s.reduce((t, x) => t + siparisTutar(x), 0))}` : 'Henüz siparişi yok'}</small></span>
        <label class="kucuk-alan"><span>İskonto, %</span><input type="number" min="0" max="90" value="${a.iskonto}" data-bisk="${a.id}"></label><label class="anahtar"><input type="checkbox" role="switch" data-bacik="${a.id}"${a.acik ? ' checked' : ''} aria-label="${esc(a.firma)} hesabı açık"><i></i></label></li>`; }).join('')}</ul><p class="kucuk-not">Anahtarı kapatınca bayi giriş yapamaz, eski siparişleri durur. Taslakta siteye giren bayi Örnek Elektronik’tir.</p>`);
  },
  ayarlar() {
    const P = { levha: 'Vergi levhası', imza: 'İmza sirküleri ya da beyannamesi', kimlik: 'Yetkilinin kimliği', iban: 'Şirket adına IBAN', sozlesme: 'Sitede sözleşme, iade ve KVKK sayfaları', etbis: 'ETBİS kaydı' }, n = Object.keys(P).filter(k => VERI.pos[k]).length;
    return bas('Kur ve ödeme') + `<div class="ayarlar"><section><h2>Dolar kuru</h2><p>Sitedeki dolar fiyatları bu kurla hesaplanır.</p><label class="tikli"><input type="checkbox" id="kurOto"${VERI.kurOto ? ' checked' : ''}> Her gün otomatik güncelle</label>
        <label class="ayar-alan">1 dolar kaç TL<input type="number" step="0.01" min="1" id="kur" value="${VERI.kur}"></label><p class="kucuk-not">${!VERI.kurOto ? 'Kuru sen değiştirene kadar bu kalır.' : VERI.kurHata ? 'Güncel kur alınamadı, son bilinen kur kullanılıyor.' : VERI.kurTarih ? new Date(VERI.kurTarih).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) + ' piyasa kuru. Elle yazarsan otomatik güncelleme kapanır.' : 'Güncel kur alınıyor.'} INOX-X113 şu an ${tl(bul('x113').tl)}, ${usd(bul('x113').tl)}.</p></section>
      <section><h2>Yeni bayi iskontosu</h2><p>Onayladığın bayi bu oranla başlar. Bayiye özel oranı Bayiler sayfasından verirsin.</p><label class="ayar-alan">İskonto, %<input type="number" min="0" max="90" id="iskonto" value="${VERI.iskonto}"></label></section>
      <section><h2>Havale hesabı</h2><p>Müşteri havale seçince bu IBAN’ı görür.</p><label class="ayar-alan genis-alan">IBAN<input id="iban" value="${esc(VERI.iban)}" placeholder="Müşteriden gelince yazılacak" autocomplete="off"></label></section>
      <section><h2>Sanal POS <span class="rozet iptal">Bağlı değil</span></h2><p>Kartla ödeme için başvuruda istenenler. Hazır olanı işaretle, ${n} / ${Object.keys(P).length} tamam.</p><ul class="belgeler">${Object.entries(P).map(([k, v]) => `<li><label class="tikli"><input type="checkbox" data-pos="${k}"${VERI.pos[k] ? ' checked' : ''}> ${v}</label></li>`).join('')}</ul></section>
      <section><h2>Taslağı sıfırla</h2><p>Denediğin siparişler, fiyatlar ve başvurular silinir, örnek veriler geri gelir. Yalnız bu tarayıcıyı etkiler.</p><button type="button" class="dugme cizgili kucuk-d" id="sifirla">Örnek verilere dön</button></section></div>`;
  },
};
const bayiF = u => tl(u.tl * (1 - VERI.iskonto / 100));
const aramaKutu = p => `<form class="ara p-ara" role="search">${ik('M11 17.500a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM16 16l4.500 4.500')}<label class="gizli" for="pq">${p}</label><input id="pq" type="search" placeholder="${p}" value="${esc(Y.ara)}" autocomplete="off"></form>`;
function ciz() { const b = location.hash.slice(1) || 'ozet'; menuCiz(); $('#panel').innerHTML = `<p class="p-taslak">Tasarım taslağı. Kişi, firma ve siparişler örnektir, değişiklikler yalnız bu tarayıcıda durur.</p>` + (EKRAN[b] || EKRAN.ozet)(); }

function siparisAc(no) {
  const s = VERI.siparisler.find(x => x.no === no), t = siparisTutar(s);
  const sonra = { havale: ['yeni', 'Havale geldi, onayla'], yeni: ['hazir', 'Hazırlamaya başla'], hazir: s.teslim === 'kargo' ? ['kargo', 'Kargoya verdim'] : ['teslim', 'Müşteri teslim aldı'], kargo: ['teslim', 'Teslim edildi'] }[s.durum];
  $('#detay').innerHTML = `<div class="s-ic"><div class="s-bas"><h2>${s.no}</h2><button type="button" class="kapat" data-kapat aria-label="Kapat">${CARPI}</button></div>
    <div class="d-govde"><p>${rozet(s.durum)} ${tarihYaz(s.tarih)}</p>
      <h3>${kimden(s)}${s.tip === 'bayi' ? '<span class="tur">Bayi</span>' : ''}</h3><p>${s.tip === 'bayi' ? esc(s.ad) + '<br>' : ''}<a href="tel:${esc(s.tel.replace(/[^\d+]/g, ''))}">${esc(s.tel)}</a></p>
      <h3>Teslimat</h3><p>${s.teslim === 'kargo' ? `Kargo ile<br>${esc(s.adres)}<br>${esc(s.ilce)}, ${esc(s.il)}` : 'Mağazadan alacak'}</p>
      ${s.vergi ? `<h3>Fatura</h3><p>${esc(s.firma)}<br>Vergi no ${esc(s.vergi)}</p>` : ''}
      <h3>Ürünler</h3><ul class="sip-liste">${s.kalem.map(([i, a, f]) => { const u = bul(i); return `<li>${u ? `<img src="${u.img}" alt=""${kes(u)}>` : '<span></span>'}<span>${esc(u?.ad || i)}<small>${a} adet, tanesi ${tl(f)}</small></span><b>${tl(a * f)}</b></li>`; }).join('')}</ul><p class="sip-top"><span>${s.odeme === 'kart' ? `Kartla${s.taksit > 1 ? ', ' + s.taksit + ' taksit' : ''}` : 'Havale'}</span><b>${tl(t)}</b></p>
      ${s.durum === 'hazir' && s.teslim === 'kargo' ? `<label class="ayar-alan genis-alan">Kargo takip numarası<input id="takipNo" value="${esc(s.takip)}" autocomplete="off"></label>` : s.takip ? `<p>Takip numarası <b>${esc(s.takip)}</b></p>` : ''}</div>
    <div class="d-alt">${sonra ? `<button type="button" class="dugme genis" data-ilerlet="${s.no}" data-yeni="${sonra[0]}"><span>${sonra[1]}</span><i>${TIK}</i></button>` : `<p class="kucuk-not">${s.durum === 'iptal' ? 'Bu sipariş iptal edildi.' : 'Bu sipariş tamamlandı.'}</p>`}${['havale', 'yeni', 'hazir'].includes(s.durum) ? `<button type="button" class="metin" data-iptal="${s.no}">Siparişi iptal et</button>` : ''}</div></div>`;
  if (!$('#detay').open) $('#detay').showModal();
}
function basvuruAc(id) {
  const a = VERI.basvurular.find(x => x.id === id);
  $('#detay').innerHTML = `<div class="s-ic"><div class="s-bas"><h2>Bayi başvurusu</h2><button type="button" class="kapat" data-kapat aria-label="Kapat">${CARPI}</button></div>
    <div class="d-govde"><h3>${esc(a.firma)}</h3><p>${esc(a.ad)}<br><a href="tel:${esc(a.tel.replace(/[^\d+]/g, ''))}">${esc(a.tel)}</a><br>${esc(a.il)}</p><h3>Vergi numarası</h3><p>${esc(a.vergi)}</p><h3>Vergi levhası</h3><p>${a.belge ? esc(a.belge) : 'Yüklenmemiş. Onaylamadan önce telefonla iste.'}</p><h3>Başvuru zamanı</h3><p>${tarihYaz(a.tarih)}</p>
      <label class="ayar-alan">Bu bayinin iskontosu, %<input type="number" min="0" max="90" id="bIsk" value="${VERI.iskonto}"></label><p class="kucuk-not" id="bOrnek"></p></div>
    <div class="d-alt"><button type="button" class="dugme genis" data-onayla="${a.id}"><span>Bayi yap</span><i>${TIK}</i></button><button type="button" class="metin" data-reddet="${a.id}">Reddet</button></div></div>`;
  bOrnek(); $('#detay').showModal();
}
const bOrnek = () => { const u = bul('x113'), o = +$('#bIsk').value || 0; $('#bOrnek').textContent = `${u.kod} perakende ${tl(u.tl)}, bu bayiye ${tl(u.tl * (1 - o / 100))}.`; };
const sor = (baslik, yazi, dugme, is) => { $('#kutucuk').innerHTML = `<h2>${baslik}</h2><p>${yazi}</p><div class="k-alt"><button type="button" class="dugme cizgili" data-kapat>Vazgeç</button><button type="button" class="dugme koyu" id="evet">${dugme}</button></div>`; $('#kutucuk').showModal(); $('#evet').onclick = () => { $('#kutucuk').close(); is(); }; };
function topluAc() {
  $('#kutucuk').innerHTML = `<form id="topluForm"><h2>Toplu fiyat değiştir</h2><label class="ayar-alan genis-alan">Hangi ürünler<select id="tKat"><option value="">Bütün ürünler</option>${Object.entries(KATLAR).map(([k, v]) => `<option value="${k}"${k === Y.kat ? ' selected' : ''}>${v.ad}</option>`).join('')}</select></label><label class="ayar-alan genis-alan">Yüzde kaç, indirim için eksi yaz<input type="number" id="tOran" value="5" min="-90" max="500" required></label><p class="not" id="tOn"></p><div class="k-alt"><button type="button" class="dugme cizgili" data-kapat>Vazgeç</button><button class="dugme koyu">Uygula</button></div></form>`;
  tOn(); $('#kutucuk').showModal();
}
const tList = () => URUNLER.filter(u => !$('#tKat').value || u.kat === $('#tKat').value), yeniF = (f, o) => Math.max(0, Math.round(f * (1 + o / 100) / 5) * 5);
const tOn = () => { const l = tList(), o = +$('#tOran').value || 0; $('#tOn').textContent = `${l.length} ürün değişecek. Örnek: ${l[0].ad} ${tl(l[0].tl)} yerine ${tl(yeniF(l[0].tl, o))}.`; };
function urunEkleAc() {
  $('#kutucuk').innerHTML = `<form id="urunForm"><h2>Ürün ekle</h2><div class="alanlar"><label class="tam">Ürün adı<input name="ad" required></label><label>Kod<input name="kod" required></label><label>Kategori<select name="kat">${Object.entries(KATLAR).map(([k, v]) => `<option value="${k}"${k === Y.kat ? ' selected' : ''}>${v.ad}</option>`).join('')}</select></label><label>Fiyat, TL<input name="tl" type="number" min="1" required></label><label>Stok<input name="stok" type="number" min="0" value="1" required></label><label class="tam">Kısa açıklama<input name="ne" maxlength="90"></label><label class="tam">Fotoğraf<input name="foto" type="file" accept="image/*"></label></div><div class="k-alt"><button type="button" class="dugme cizgili" data-kapat>Vazgeç</button><button class="dugme koyu">Ekle</button></div></form>`;
  $('#kutucuk').showModal();
}
// Fotoğrafı küçültüp taslağın hafızasına sığdırır
const kucult = f => new Promise(r => { if (!f?.size) return r(''); const i = new Image(); i.onload = () => { const k = Math.min(1, 480 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(i.src); r(c.toDataURL('image/jpeg', .8)); }; i.onerror = () => r(''); i.src = URL.createObjectURL(f); });
const BOS_FOTO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><rect width="300" height="200" fill="#f1f4f8"/><path d="M115 75h70v55h-70zM135 102a15 15 0 1 0 30 0 15 15 0 0 0-30 0z" fill="none" stroke="#94a5bd" stroke-width="5"/></svg>');

document.addEventListener('click', e => {
  const x = e.target; if (x.tagName === 'DIALOG') return x.close();
  const b = x.closest('button'); if (!b) return; const d = b.dataset;
  if ('kapat' in d) b.closest('dialog').close();
  else if (d.sip) siparisAc(d.sip);
  else if (d.basvuru) basvuruAc(d.basvuru);
  else if (d.durum) { Y.durum = d.durum; ciz(); $(`[data-durum="${d.durum}"]`).focus(); }
  else if (d.bsek) { Y.bsek = d.bsek; ciz(); $(`[data-bsek="${d.bsek}"]`).focus(); }
  else if (d.ilerlet) { const s = VERI.siparisler.find(z => z.no === d.ilerlet); if ($('#takipNo')) s.takip = $('#takipNo').value.trim(); s.durum = d.yeni; kaydet(`${s.no}: ${DURUM[s.durum]}`); ciz(); siparisAc(s.no); }
  else if (d.iptal) sor(`${d.iptal} iptal edilsin mi?`, 'Ürünler stoğa geri eklenir. Karttan çekilen para bankadan ayrıca iade edilir.', 'İptal et', () => { const s = VERI.siparisler.find(z => z.no === d.iptal); s.durum = 'iptal'; s.kalem.forEach(([i, a]) => { const u = bul(i); if (u) urunYaz(i, { stok: u.stok + a }); }); kaydet(`${s.no} iptal edildi`); ciz(); siparisAc(s.no); });
  else if (d.onayla) { const a = VERI.basvurular.find(z => z.id === d.onayla); VERI.bayiler.unshift({ id: 'b' + Date.now(), firma: a.firma, ad: a.ad, tel: a.tel, il: a.il, vergi: a.vergi, iskonto: Math.min(90, Math.max(0, +$('#bIsk').value || 0)), acik: true }); VERI.basvurular = VERI.basvurular.filter(z => z !== a); $('#detay').close(); kaydet(`${a.firma} artık bayi`); ciz(); }
  else if (d.reddet) { const a = VERI.basvurular.find(z => z.id === d.reddet); sor('Başvuru reddedilsin mi?', `${esc(a.firma)} listeden çıkar, isterse yeniden başvurabilir.`, 'Reddet', () => { VERI.basvurular = VERI.basvurular.filter(z => z !== a); $('#detay').close(); kaydet('Başvuru reddedildi'); ciz(); }); }
  else if (b.id === 'azGor') { Y.stok = true; Y.ara = Y.kat = ''; location.hash = 'urunler'; }
  else if (b.id === 'dahaFazla') { Y.son = 1e4; ciz(); }
  else if (b.id === 'toplu') topluAc();
  else if (b.id === 'yeniUrun') urunEkleAc();
  else if (b.id === 'sifirla') sor('Örnek verilere dönülsün mü?', 'Bu tarayıcıda yaptığın bütün denemeler silinir.', 'Sıfırla', () => { try { localStorage.removeItem(VERI_ADI); } catch {} location.reload(); });
});
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset, n = Math.max(0, +t.value || 0);
  if (d.fiyat) { urunYaz(d.fiyat, { tl: n }); kaydet(); $(`[data-bf="${d.fiyat}"]`).textContent = bayiF(bul(d.fiyat)); }
  else if (d.stok) { t.value = Math.floor(n); urunYaz(d.stok, { stok: Math.floor(n) }); t.classList.toggle('dusuk', n < 6); kaydet(); }
  else if (d.goster) { urunYaz(d.goster, { gizli: !t.checked }); t.closest('li').classList.toggle('kapali', !t.checked); kaydet(t.checked ? 'Sitede görünüyor' : 'Siteden kaldırıldı'); }
  else if (d.bisk) { VERI.bayiler.find(b => b.id === d.bisk).iskonto = t.value = Math.min(90, n); kaydet(); }
  else if (d.bacik) { VERI.bayiler.find(b => b.id === d.bacik).acik = t.checked; t.closest('li').classList.toggle('kapali', !t.checked); kaydet(t.checked ? 'Hesap açıldı' : 'Hesap kapatıldı'); }
  else if (d.pos) { VERI.pos[d.pos] = t.checked; kaydet(); ciz(); $(`[data-pos="${d.pos}"]`).focus(); }
  else if (t.id === 'ykat') { Y.kat = t.value; Y.son = 40; ciz(); $('#ykat').focus(); }
  else if (t.id === 'yaz') { Y.stok = t.checked; ciz(); $('#yaz').focus(); }
  else if (t.id === 'kurOto') { VERI.kurOto = t.checked; kaydet(); ciz(); kurCek(true); }
  else if (t.id === 'kur') { if (n >= 1) { VERI.kur = n; VERI.kurOto = false; } kaydet(); ciz(); }
  else if (t.id === 'iskonto') { VERI.iskonto = Math.min(90, n); kaydet(); ciz(); }
  else if (t.id === 'iban') { VERI.iban = t.value.trim(); kaydet(); }
  else if (t.id === 'tKat') tOn();
});
document.addEventListener('input', e => {
  if (e.target.id === 'pq') { const i = e.target.selectionStart; Y.ara = e.target.value.trim(); const v = e.target.value; ciz(); const q = $('#pq'); q.value = v; q.focus(); q.setSelectionRange(i, i); }
  else if (e.target.id === 'bIsk') bOrnek(); else if (e.target.id === 'tOran') tOn();
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  if (e.target.id === 'topluForm') { const o = +$('#tOran').value || 0, l = tList(); l.forEach(u => urunYaz(u.id, { tl: yeniF(u.tl, o) })); $('#kutucuk').close(); kaydet(`${l.length} ürünün fiyatı değişti`); ciz(); }
  else if (e.target.id === 'urunForm') { const f = new FormData(e.target); const u = { id: 'y' + Date.now(), ad: f.get('ad'), kod: f.get('kod'), kat: f.get('kat'), tl: +f.get('tl'), stok: +f.get('stok'), ne: f.get('ne') || '', img: await kucult(f.get('foto')) || BOS_FOTO }; VERI.yeniUrun.push(u); $('#kutucuk').close(); Y.kat = u.kat; Y.ara = ''; Y.stok = false; kaydet('Ürün eklendi'); ciz(); }
});
addEventListener('hashchange', () => { Y.ara = ''; Y.son = 40; if (location.hash !== '#urunler') Y.stok = false; ciz(); scrollTo(0, 0); $('#panel').focus({ preventScroll: true }); });
addEventListener('kurgeldi', () => { if (/^(#ozet|#ayarlar|)$/.test(location.hash) && document.activeElement.type !== 'number') ciz(); });
kurCek();
addEventListener('storage', e => { if (e.key === VERI_ADI) { veriOku(); ciz(); } });
ciz();
