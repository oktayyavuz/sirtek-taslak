const bul = id => URUNLER.find(u => u.id === id);

// Mekân fotoğrafları: StockSnap, CC0. Yayında Sirtek'in kendi montaj fotoğraflarıyla değişecek.
// dolgu: arka plan silinirken delinen beyaz gövde parçaları [sol, üst, genişlik, yükseklik] yüzde.
const FOTO = 'https://cdn.stocksnap.io/img-thumbs/960w/';
const YERLER = [
  { id: 'tarla', ad: 'Tarla, bağ, ahır', alt: '4G ve güneş paneli', foto: FOTO + 'CM4WVU6WO0.jpg', urun: 'x24', neden: 'Elektrik ve internet olmayan yerde çalışır. Şarjını güneşten alır, SIM kartla telefonuna bağlanır.', dolgu: [[42, 32, 12.5, 13], [28.5, 50, 12, 8], [56, 50, 11.5, 8]] },
  { id: 'dukkan', ad: 'Dükkân, depo', alt: 'Wi‑Fi, üç lens', foto: FOTO + 'XPBFSRZRLM.jpg', urun: 'x113', neden: 'İki lens kapıyı ve kasayı tutar, üçüncüsü hareket edeni takip eder.', dolgu: [[42.4, 29, 12, 15], [40, 42, 18, 7], [25.8, 49, 12.6, 8], [60, 49, 12.6, 8], [37.9, 8, 1.5, 24], [59.8, 8, 1.3, 24]] },
  { id: 'ev', ad: 'Evin içi', alt: 'Wi‑Fi, oda için', foto: FOTO + 'NF6P1OX124.jpg', urun: 'x107', neden: 'Evdeki Wi‑Fi’a bağlanır. Odayı telefondan sağa sola çevirip gezersin.', dolgu: [[35.2, 53, 28.8, 28]] },
  { id: 'santiye', ad: 'Şantiye, otopark', alt: 'Lambalı, 4G', foto: FOTO + 'QDDPZH3YSO.jpg', urun: 'x18', neden: 'Lamba ve kamera tek gövdede. Gece aydınlatır, kablo çekmeden kaydeder.', dolgu: [] },
];
const SEPET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a1.8 1.8 0 0 1-1.8 1.6H8a1.8 1.8 0 0 1-1.8-1.6z"/><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"/></svg>';
const ARTI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13"/></svg>';
const TIK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.500 4.500L19 7.500"/></svg>';
const CARPI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const OK = '<svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>';
const WA = m => 'https://wa.me/905534698790?text=' + encodeURIComponent(m);
const katUrun = k => URUNLER.filter(u => u.kat === k && !u.gizli);
const grupBul = k => GRUPLAR.find(g => g.id === k || g.kat.includes(k));

const kayit = (() => { try { return JSON.parse(localStorage.sirtekTaslak || '{}'); } catch { return {}; } })();
const D = { rol: kayit.rol || 'musteri', para: kayit.para || 'tl', sepet: kayit.sepet || {}, siparis: {}, ara: '', suz: 'hepsi', yer: 0, bgrup: 'kamera', sira: '' };
const sakla = () => { try { localStorage.sirtekTaslak = JSON.stringify({ rol: D.rol, para: D.para, sepet: D.sepet }); } catch {} };

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const tl = n => Math.round(n).toLocaleString('tr-TR') + ' TL';
const usd = n => '$' + (n / KUR).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const bayiTl = u => Math.round(u.tl * (1 - ISKONTO) / 5) * 5;
const birim = u => D.rol === 'bayi' ? bayiTl(u) : u.tl;
const ikili = n => D.para === 'tl' ? [tl(n), usd(n)] : [usd(n), tl(n)];
const fiyat = n => { const [a, b] = ikili(n); return `<div class="fiyat"><strong>${a}</strong><span>${b}</span></div>`; };
const kar = u => D.rol === 'bayi' ? `<p class="kar">Perakende ${ikili(u.tl)[0]}, sana kalan ${ikili(u.tl - bayiTl(u))[0]}</p>` : '';
const kes = u => u.kes ? ` style="object-view-box:inset(${u.kes})"` : '';
const adet = (id, n, ne) => `<span class="adet"><button type="button" data-${ne}="${id}" data-d="-1" aria-label="Bir azalt">−</button><input type="number" min="0" value="${n}" data-${ne}-gir="${id}" aria-label="${bul(id).ad} adedi"><button type="button" data-${ne}="${id}" data-d="1" aria-label="Bir artır">+</button></span>`;

// Sepette yoksa tek buton, varsa yerinde adet sayacı.
const kutuIc = u => !u.stok ? '<span class="tukendi">Tükendi</span>' : D.sepet[u.id] ? adet(u.id, D.sepet[u.id], 'sep') : `<button type="button" class="at" data-ekle="${u.id}" aria-label="${u.ad}, sepete ekle"><span>Sepete ekle</span><i>${ARTI}</i></button>`;
const kutu = u => `<div class="kutu" data-kutu="${u.id}">${kutuIc(u)}</div>`;
const al = (u, yazi = 'Sepete ekle', ek = '') => `<button type="button" class="dugme" data-ekle="${u.id}"${ek}><span>${yazi}</span><i>${SEPET}</i></button>`;
function kart(u) {
  return `<article class="kart"><div class="gor"><img src="${u.img}" alt="" loading="lazy"${kes(u)}></div>
    <h3><a href="#/urun/${u.id}">${u.ad}</a></h3><p class="kod">${u.kod}</p>
    <p class="ne">${u.ne}</p><div class="kart-al">${fiyat(birim(u))}${kar(u)}${kutu(u)}</div></article>`;
}
function araCiz() {
  const a = D.ara.toLocaleLowerCase('tr');
  const l = a ? URUNLER.filter(u => !u.gizli && (u.ad + ' ' + u.kod + ' ' + u.ne + ' ' + KATLAR[u.kat].ad).toLocaleLowerCase('tr').includes(a))
    : D.suz === 'hepsi' ? ['x24', 'x113', 'x107', 'x21', 'x18', 'x202', 'x109', 'x122', 'x205', 'x301'].map(bul).filter(u => !u.gizli) : katUrun(D.suz).slice(0, 10);
  $('#vitrin').classList.toggle('araniyor', !!a);
  $('#rafBaslik').textContent = a ? (l.length ? l.length + ' ürün bulundu' : 'Ürün bulunamadı') : 'Kameralar';
  $('#raf').innerHTML = l.length ? l.map(kart).join('') : '<p class="bos">Model kodunu yazmayı dene, örneğin X113.</p>';
  const h = $('#rafHepsi'); h.hidden = !!a; h.href = '#/kategori/' + (D.suz === 'hepsi' ? 'kamera' : D.suz); h.textContent = D.suz === 'hepsi' ? 'Bütün kameraları gör' : 'Bütün ' + KATLAR[D.suz].ad.replace('kameralar', 'kameraları') + ' gör';
  $$('[data-suz]').forEach(b => b.setAttribute('aria-pressed', !a && b.dataset.suz === D.suz));
}
function yerCiz(ilk) {
  const y = YERLER[D.yer], u = bul(y.urun);
  $$('.manzara img').forEach((g, i) => g.classList.toggle('ac', i === D.yer));
  $$('.duran').forEach((g, i) => g.classList.toggle('ac', i === D.yer));
  $$('[data-yerno]').forEach((b, i) => b.setAttribute('aria-pressed', i === D.yer));
  $('.sahne-bilgi').innerHTML = `<p class="neden">${y.neden}</p><p class="urun-ad"><a href="#/urun/${u.id}">${u.ad}</a></p>
    <div class="sahne-al">${fiyat(birim(u))}${al(u)}</div>${kar(u)}`;
}

const programlar = () => `<ul class="programlar">${PROGRAMLAR.map(p => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p.ikon}"/></svg><div><h3>${p.ad}</h3><p>${p.ne}</p></div><a class="dugme cizgili kucuk-d" target="_blank" rel="noopener" href="${WA(p.ad + ' programının fiyatını öğrenmek istiyorum.')}">Fiyat sor</a></li>`).join('')}</ul>`;

function yazilimSayfasi() {
  $('#sayfa').innerHTML = `<div class="kap sayfa-ic"><h1>Yazılım</h1><p class="giris">Dükkânın kasasından personel girişine kadar. Fiyat işletmene göre değişir, yazman yeter.</p>
    <p class="not">Taslak notu: Bu üç program örnek. Sirtek’in sattığı programların listesi gelince değişecek.</p>
    ${programlar()}
    <section class="ucretsiz"><h2>Kameran için ücretsiz programlar</h2><p>Görüntüyü bilgisayardan izlemek, kaydı açmak ve cihazı güncellemek için.</p>
    <ul>${UCRETSIZ.map(([a, b]) => `<li><span>${a}</span><small>${b}</small></li>`).join('')}</ul>
    <a class="dugme cizgili" target="_blank" rel="noopener" href="https://bayi.inox.com.tr/icerik/yazilimlar">İndirme sayfasını aç</a></section></div>`;
}

function kategoriSayfasi(id, alt) {
  const g = grupBul(id), k = KATLAR[id];
  let l = URUNLER.filter(u => !u.gizli && (k ? u.kat === id && (!alt || u.alt === alt) : g.kat.includes(u.kat)));
  if (D.sira) l = [...l].sort((a, b) => D.sira === 'az' ? a.tl - b.tl : b.tl - a.tl);
  $('#sayfa').innerHTML = `<div class="kap sayfa-ic katalog"><nav class="yan-menu" aria-label="${g.ad}"><a href="#/kategori/${g.id}"${k ? '' : ' aria-current="page"'}>Bütün ${g.ad.toLocaleLowerCase('tr')}</a>${g.kat.map(x => `<a href="#/kategori/${x}"${x === id ? ' aria-current="page"' : ''}>${KATLAR[x].ad}</a>`).join('')}</nav>
    <div><h1>${k ? k.ad : g.ad}</h1>${k ? `<p class="giris">${k.ne}</p>` : ''}
    <div class="arac">${k?.alt ? `<div class="sekmeler" role="group" aria-label="${id === 'sim' ? 'Telefon uygulaması' : 'Kasa tipi'}"><a href="#/kategori/${id}"${alt ? '' : ' aria-current="true"'}>Hepsi</a>${Object.entries(k.alt).map(([a, b]) => `<a href="#/kategori/${id}/${a}"${a === alt ? ' aria-current="true"' : ''}>${b}</a>`).join('')}</div>` : `<span>${l.length} ürün</span>`}
      <label class="sira">Sırala <select id="sira"><option value="">Önerilen</option><option value="az"${D.sira === 'az' ? ' selected' : ''}>Önce ucuz</option><option value="cok"${D.sira === 'cok' ? ' selected' : ''}>Önce pahalı</option></select></label></div>
    <div class="urunler dort">${l.map(kart).join('')}</div></div></div>`;
}

/* açılır menüler */
function menuCiz() {
  const satir = (g, k) => { const c = KATLAR[k];
    const alt = g.sade ? '' : `<ul>${c.alt ? Object.entries(c.alt).map(([a, b]) => `<li><a href="#/kategori/${k}/${a}">${b}${k === 'sim' ? ' uygulamalı' : ''}</a></li>`).join('') : katUrun(k).slice(0, 4).map(u => `<li><a href="#/urun/${u.id}">${u.ad}</a></li>`).join('')}</ul>`;
    return `<div class="mega-kat"><a class="mega-bas" href="#/kategori/${k}"><span class="mega-gor"><img src="${bul(c.yuz).img}" alt="" loading="lazy"${kes(bul(c.yuz))}></span>${c.ad}</a>${alt}</div>`; };
  $('#menu').innerHTML = GRUPLAR.map(g => `<button type="button" data-mega="${g.id}" aria-expanded="false" aria-controls="m-${g.id}">${g.ad}${OK}</button>`).join('')
    + `<button type="button" data-mega="yazilim" aria-expanded="false" aria-controls="m-yazilim">Yazılım${OK}</button><a href="#/bayi">Bayilik</a><a href="#/" data-bolum="iletisim">İletişim</a>`;
  $('#mega').innerHTML = GRUPLAR.map(g => `<div class="kap mega-ic${g.sade ? ' sade' : ''}" id="m-${g.id}" hidden style="--n:${g.sade ? 5 : g.kat.length}">${g.kat.map(k => satir(g, k)).join('')}<a class="mega-hepsi" href="#/kategori/${g.id}">Bu bölümdeki bütün ürünler</a></div>`).join('')
    + `<div class="kap mega-ic yazi" id="m-yazilim" hidden style="--n:2"><div class="mega-kat"><a class="mega-bas" href="#/yazilim">İşletme programları</a><ul>${PROGRAMLAR.map(p => `<li><a href="#/yazilim">${p.ad}</a></li>`).join('')}</ul></div><div class="mega-kat"><a class="mega-bas" href="#/yazilim">Ücretsiz kamera programları</a><ul>${UCRETSIZ.slice(0, 4).map(p => `<li><a href="#/yazilim">${p[0]}</a></li>`).join('')}</ul></div></div>`;
  $('#cekmece').innerHTML = `<div class="s-ic"><div class="s-bas"><h2>Menü</h2><button type="button" class="kapat" id="cekmeceKapat" aria-label="Menüyü kapat">${CARPI}</button></div><div class="cek-liste">${GRUPLAR.map(g => `<details name="cek"><summary>${g.ad}${OK}</summary><ul>${g.kat.map(k => `<li><a href="#/kategori/${k}"><img src="${bul(KATLAR[k].yuz).img}" alt="" loading="lazy"${kes(bul(KATLAR[k].yuz))}>${KATLAR[k].ad}</a></li>`).join('')}</ul></details>`).join('')}<a href="#/yazilim">Yazılım</a><a href="#/bayi">Bayilik</a><a href="tel:+905534698790">0553 469 87 90</a></div></div>`;
}
let megaAcik = '', megaTik = false, megaSaat;
function mega(id = '', tik = false) {
  clearTimeout(megaSaat); megaAcik = id; megaTik = tik;
  $('#mega').hidden = !id;
  $$('.mega-ic').forEach(m => { m.hidden = m.id !== 'm-' + id; });
  $$('[data-mega]').forEach(b => b.setAttribute('aria-expanded', b.dataset.mega === id));
}

function anaSayfa() {
  const set = bul('set'), orn = bul('x113');
  $('#sayfa').innerHTML = `<div id="vitrin">
  <section class="sahne">
    <div class="manzara" aria-hidden="true">${YERLER.map(y => `<img src="${y.foto}" alt="">`).join('')}</div>
    <div class="kap sahne-ic">
      <div class="sahne-yazi"><h1>Tarlanı, dükkânını, evini telefonundan izle</h1><div class="sahne-bilgi" aria-live="polite"></div></div>
      <div class="durak" aria-hidden="true">${YERLER.map(y => `<div class="duran ${y.id}"><i class="destek"></i>${y.dolgu.map(([a, b, c, d]) => `<b style="left:${a}%;top:${b}%;width:${c}%;height:${d}%"></b>`).join('')}<img src="${bul(y.urun).img}" alt=""></div>`).join('')}</div>
    </div>
  </section>
  <div class="kap yer-kap"><div class="yerler" role="group" aria-label="Kullanacağın yer">${YERLER.map((y, i) => `<button type="button" data-yerno="${i}"><img src="${y.foto}" alt=""><span>${y.ad}<small>${y.alt}</small></span></button>`).join('')}</div></div>
  <section class="kap bolumler ara-gizle"><h2>Bölümler</h2><ul>${['sim', 'ip', 'arackamera', 'nvr', 'alarm', 'gecis', 'akilli', 'monitor', 'switch', 'router', 'cat6'].map(k => `<li><a href="#/kategori/${k}"><img src="${bul(KATLAR[k].yuz).img}" alt="" loading="lazy"${kes(bul(KATLAR[k].yuz))}><span>${KATLAR[k].ad}</span></a></li>`).join('')}<li><a class="yaz" href="#/yazilim"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 5h17v11h-17zM9 20h6M12 16v4M9 9l-2 1.700L9 12.400M15 9l2 1.700-2 1.700"/></svg><span>Yazılım</span></a></li></ul></section>
  <section class="kap raf" id="kameralar"><div class="raf-bas"><h2 id="rafBaslik">Kameralar</h2>
    <div class="sekmeler" role="group" aria-label="Kamera türü"><button type="button" data-suz="hepsi">Seçtiklerimiz</button>${['sim', 'wifi', 'ip', 'ahd'].map(k => `<button type="button" data-suz="${k}">${KATLAR[k].kisa}</button>`).join('')}</div></div>
    <div class="urunler" id="raf"></div><p class="hepsi"><a class="dugme cizgili" id="rafHepsi" href="#/kategori/kamera"></a></p></section>
  <section class="kap ara-gizle" id="set"><div class="set"><div><h2>Dört kameralı hazır set</h2>
    <ul><li>4 gece renkli kamera, 1080p</li><li>4 kanal kayıt cihazı</li><li>Kayıt diski</li><li>Güç kaynağı</li><li>100 metre kablo</li><li>Fişler ve 4 buat</li></ul>
    <div class="set-al">${fiyat(birim(set))}${al(set)}</div>${kar(set)}</div>
    <div class="set-gor"><img src="${set.img}" alt="Kayıt cihazı, disk, güç kaynağı, kablo, fişler ve buatlar"></div></div></section>
  <section class="kap ara-gizle"><div class="yazilim"><div class="yazilim-foto"><img src="${YERLER[1].foto}" alt="" loading="lazy"><div><h2>Kasa, stok ve personel için yazılım</h2><p>Kurulumu ve eğitimi için bize yaz.</p><a class="dugme beyaz" href="#/yazilim">Yazılımlara bak</a></div></div>${programlar()}</div></section>
  <section class="kap ara-gizle"><div class="cagri"><div>${D.rol === 'bayi'
    ? '<h2>Koliyi tek ekrandan doldur</h2><p>Bütün modeller stok ve koli adediyle tek listede.</p><a class="dugme beyaz" href="#/bayi">Hızlı siparişi aç</a>'
    : '<h2>Kamera takıyorsan bayi fiyatından al</h2><p>Vergi levhanla başvur. Onaylandığında aynı siteye kendi fiyatınla girersin.</p><a class="dugme beyaz" href="#/bayi">Bayilik başvurusu yap</a>'}</div>
    <dl class="etiketler"><div><dt>${orn.kod}, müşteri fiyatı</dt><dd>${fiyat(orn.tl)}</dd></div><div><dt>${orn.kod}, bayi fiyatı</dt><dd>${fiyat(bayiTl(orn))}</dd></div></dl></div></section>
  </div>`;
  yerCiz(); araCiz();
}

function urunSayfasi(u) {
  const y = u.yan && bul(u.yan);
  const oz = u.oz || [['Model', u.kod], ['Bölüm', KATLAR[u.kat].ad]];
  $('#sayfa').innerHTML = `<div class="kap"><nav class="yol" aria-label="Neredeyim"><a href="#/kategori/${grupBul(u.kat).id}">${grupBul(u.kat).ad}</a><span aria-hidden="true">/</span><a href="#/kategori/${u.kat}">${KATLAR[u.kat].ad}</a></nav>
  <div class="urun"><div class="gor"><img src="${u.img}" alt="${u.ad}"${kes(u)}></div>
  <div><h1>${u.ad}</h1><p class="kod">${u.kod}${u.puan ? `<br>${u.puan}` : ''}</p><p class="ne">${u.uzun || u.ne}</p>
    ${fiyat(birim(u))}${kar(u)}
    <div class="al">${adet(u.id, 1, 'sec')}${al(u, 'Sepete ekle', ' data-secili')}</div>
    ${D.rol === 'bayi' && u.koli ? `<button type="button" class="metin" data-kolisec="${u.koli}">Bir koli al, ${u.koli} adet</button>` : ''}
    <p class="${u.stok < 6 ? 'az' : ''}">${!u.stok ? 'Tükendi, gelince haber vermemiz için WhatsApp’tan yaz' : u.stok < 6 ? `Son ${u.stok} adet` : 'Stokta var'}</p>
    ${y ? `<div class="yan"><div class="kucuk"><img src="${y.img}" alt=""${kes(y)}></div><p><b>${y.id === 'sd' ? 'Kameranın içine kayıt için hafıza kartı' : 'Kayıt için disk'} gerekir.</b><br>${y.ad}, ${ikili(birim(y))[0]}</p>${kutu(y)}</div>` : ''}
    <section class="ozellik"><h2>Teknik bilgiler</h2><dl>${oz.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
  </div></div></div>`;
}

function bayiSayfasi() {
  if (D.rol !== 'bayi') {
    $('#sayfa').innerHTML = `<div class="kap basvuru"><div><h1>Bayilik başvurusu</h1><p class="giris">Kamera satıyor ya da takıyorsan başvur. Belgene bakıp hesabını açarız, fiyatlar girişten sonra kendi iskontonla görünür.</p>
      <button type="button" class="metin" data-rol="bayi">Zaten bayiyim, giriş yap</button></div>
      <form id="basvuru"><label class="tam">Firma adı<input required name="firma" autocomplete="organization"></label><label>Yetkili kişi<input required name="ad" autocomplete="name"></label><label>Telefon<input required type="tel" name="tel" autocomplete="tel"></label><label>Vergi numarası<input required inputmode="numeric" name="vergi" pattern="[0-9]{10,11}" title="10 ya da 11 rakam"></label><label>İl<input required name="il"></label><label class="tam">Vergi levhası<input type="file" accept=".pdf,image/*"></label><button class="dugme tam">Başvuruyu gönder</button></form></div>`;
    return;
  }
  $('#sayfa').innerHTML = `<section class="bayi-bas"><div class="kap"><div><h1 style="font-size:clamp(1.6rem,2.7vw,2.2rem)">Hızlı sipariş</h1><p>Örnek Elektronik, bayi hesabı</p></div>
    <dl><div><dt>İskonton</dt><dd>%${Math.round(ISKONTO * 100)}</dd></div><div><dt>Dolar kuru</dt><dd>${kurYaz()} TL</dd></div></dl></div></section>
    <div class="kap"><div class="sekmeler bayi-sek" role="group" aria-label="Bölüm">${GRUPLAR.map(g => `<button type="button" data-bgrup="${g.id}" aria-pressed="${g.id === D.bgrup}">${g.ad}</button>`).join('')}</div><table class="tablo"><thead><tr><th>Ürün</th><th>Stok</th><th>Bayi fiyatın</th><th>Adet</th><th class="sag">Tutar</th></tr></thead><tbody>${URUNLER.filter(u => !u.gizli && grupBul(u.kat).id === D.bgrup).map(u => `
      <tr><td><div class="ad"><img src="${u.img}" alt="" loading="lazy"${kes(u)}><span>${u.ad}<small>${u.kod}</small></span></div></td>
      <td class="${u.stok < 6 ? 'az' : ''}">${u.stok < 6 ? 'Son ' + u.stok : u.stok + ' adet'}</td><td>${fiyat(bayiTl(u))}</td>
      <td>${adet(u.id, D.siparis[u.id] || 0, 'sip')}${u.koli ? `<button type="button" class="metin" data-koli="${u.id}">Koli ekle, ${u.koli} adet</button>` : ''}</td><td class="sag" data-tutar="${u.id}"></td></tr>`).join('')}</tbody></table></div>
    <div class="toplam"><div class="kap"><span id="sipAdet"></span><div id="sipToplam"></div><button type="button" class="dugme koyu" id="sipEkle">Sepete aktar</button></div></div>`;
  siparisCiz();
}
function siparisCiz() {
  let t = 0, n = 0;
  URUNLER.forEach(u => { const a = D.siparis[u.id] || 0; n += a; t += a * bayiTl(u);
    const h = $(`[data-tutar="${u.id}"]`); if (!h) return;
    h.innerHTML = a ? fiyat(a * bayiTl(u)) : ''; $(`[data-sip-gir="${u.id}"]`).value = a; });
  $('#sipAdet').textContent = n ? `${n} ürün seçtin` : 'Adet yazdıkça toplam burada görünür';
  $('#sipToplam').innerHTML = fiyat(t); $('#sipEkle').disabled = !n; $('#sipEkle').style.opacity = n ? 1 : .5;
}

let hz; var haber = m => { const h = $('#haber'); h.textContent = m; h.classList.add('ac'); clearTimeout(hz); hz = setTimeout(() => h.classList.remove('ac'), 2200); };

function ustCiz() {
  $$('.gorunum [data-rol]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rol === D.rol));
  $$('[data-para]').forEach(b => b.setAttribute('aria-pressed', b.dataset.para === D.para));
  $('#hesap span').textContent = D.rol === 'bayi' ? 'Hızlı sipariş' : 'Bayi girişi';
}
function ciz() {
  const [, s, id, alt] = location.hash.split('/');
  mega(); if ($('#cekmece').open) $('#cekmece').close();
  ustCiz(); sepetCiz();
  if (s === 'urun' && bul(id)) urunSayfasi(bul(id)); else if (s === 'bayi') bayiSayfasi(); else if (s === 'odeme') odemeSayfasi(); else if (s === 'siparis') siparisSayfasi(id); else if (s === 'takip') takipSayfasi(); else if (s === 'yazilim') yazilimSayfasi(); else if (s === 'kategori' && grupBul(id)) kategoriSayfasi(id, alt); else anaSayfa();
}
const anaysa = f => { if (!$('#vitrin')) { location.hash = '#/'; setTimeout(f, 60); } else f(); };
addEventListener('hashchange', () => { ciz(); scrollTo({ top: 0, behavior: 'instant' }); $('#sayfa').focus({ preventScroll: true }); });

document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
  if (d.rol) { D.rol = d.rol; sakla(); ciz(); }
  else if (d.para) { D.para = d.para; sakla(); ciz(); }
  else if (d.yerno) { D.yer = +d.yerno; yerCiz(); }
  else if (d.suz) { D.suz = d.suz; D.ara = $('#q').value = ''; araCiz(); }
  else if (d.mega) { megaAcik === d.mega && megaTik ? mega() : mega(d.mega, true); }
  else if (d.bgrup) { D.bgrup = d.bgrup; bayiSayfasi(); $(`[data-bgrup="${d.bgrup}"]`).focus(); }
  else if (d.bolum) { e.preventDefault(); D.ara = $('#q').value = ''; anaysa(() => { araCiz(); $('#' + d.bolum).scrollIntoView(); }); mega(); }
  else if (d.ekle) { const n = 'secili' in d ? Math.max(1, +$('[data-sec-gir]').value || 1) : 1; silinen = null; const eski = D.sepet[d.ekle] || 0; if (sepeteYaz(d.ekle, eski + n) === eski) return; const k = $(`[data-kutu="${d.ekle}"] [data-d="1"]`); if (b.classList.contains('at')) k?.focus(); else { if (eski + n <= bul(d.ekle).stok) haber(`Sepete eklendi: ${bul(d.ekle).ad}`); clearTimeout(b.saat); b.classList.add('oldu'); $('span', b).textContent = 'Eklendi'; $('i', b).innerHTML = TIK; b.saat = setTimeout(() => { b.classList.remove('oldu'); $('span', b).textContent = 'Sepete ekle'; $('i', b).innerHTML = SEPET; }, 1500); } }
  else if (d.sec) { const i = $('[data-sec-gir]'); i.value = Math.max(1, +i.value + +d.d); }
  else if (d.kolisec) $('[data-sec-gir]').value = d.kolisec;
  else if (d.sip) { D.siparis[d.sip] = Math.max(0, (D.siparis[d.sip] || 0) + +d.d); siparisCiz(); }
  else if (d.koli) { D.siparis[d.koli] = (D.siparis[d.koli] || 0) + bul(d.koli).koli; siparisCiz(); }
  else if (d.sep) { const kk = b.closest('#sepet') ? '#sepet ' : `[data-kutu="${d.sep}"] `; const n = (D.sepet[d.sep] || 0) + +d.d; if (n > 0) { silinen = null; sepeteYaz(d.sep, n); } else if (b.closest('#sepet')) return sepettenSil(d.sep); else sepeteYaz(d.sep, 0); ($(`${kk}[data-sep="${d.sep}"][data-d="${d.d}"]`) || $(`${kk}button`))?.focus(); }
  else if (b.id === 'sipEkle') { Object.entries(D.siparis).forEach(([i, n]) => { if (n) sepeteYaz(i, (D.sepet[i] || 0) + n); }); D.siparis = {}; sakla(); siparisCiz(); sepetCiz(); $('#sepet').showModal(); }
  else if (b.id === 'sepetAc') $('#sepet').showModal();
  else if (b.id === 'sepetKapat') $('#sepet').close();
  else if (b.id === 'cekmeceAc') $('#cekmece').showModal();
  else if (b.id === 'cekmeceKapat') $('#cekmece').close();
  else if (b.closest('#mega') || b.closest('#cekmece')) { mega(); if ($('#cekmece').open) $('#cekmece').close(); }
  else if (b.id === 'ode' || (b.closest('#sepet') && b.tagName === 'A')) $('#sepet').close();
});
document.addEventListener('change', e => { if (e.target.id === 'sira') { D.sira = e.target.value; ciz(); $('#sira').focus(); return; } const d = e.target.dataset, n = Math.max(0, Math.floor(+e.target.value) || 0);
  if (d.sipGir) { D.siparis[d.sipGir] = n; siparisCiz(); }
  if (d.sepGir) { silinen = null; sepeteYaz(d.sepGir, n); } });
$$('dialog').forEach(x => x.addEventListener('click', e => { if (e.target === x) x.close(); }));
$('#q').addEventListener('input', e => { D.ara = e.target.value.trim(); anaysa(araCiz); });
document.addEventListener('submit', e => { e.preventDefault();
  if (e.target.id === 'basvuru') { const f = new FormData(e.target), v = k => String(f.get(k) || ''); VERI.basvurular.unshift({ id: 'a' + Date.now(), firma: v('firma'), ad: v('ad'), tel: v('tel'), il: v('il'), vergi: v('vergi'), belge: e.target.querySelector('[type=file]').files[0]?.name || '', tarih: new Date().toISOString() }); veriSakla(); e.target.outerHTML = `<div class="tamam" role="status"><h2>Başvurun ulaştı</h2><p>Belgeni inceleyince yazdığın telefondan haber vereceğiz. Onaydan sonra bayi fiyatların açılır.</p></div>`; }
  else if (e.target.classList.contains('ara')) anaysa(araCiz); });
// Panelde değişen kur, fiyat ve stok açık sayfaya da yansır
addEventListener('kurgeldi', () => { if (!location.hash.startsWith('#/odeme') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) ciz(); });
kurCek();
addEventListener('storage', e => { if (e.key !== VERI_ADI) return; veriOku(); if (!location.hash.startsWith('#/odeme')) ciz(); });
// Fareyle üstüne gelince açılır, tıklayınca sabit kalır; Esc ya da dışarı tıklamak kapatır.
menuCiz();
$$('[data-mega]').forEach(b => b.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(megaSaat); megaSaat = setTimeout(() => { if (megaAcik !== b.dataset.mega) mega(b.dataset.mega); }, megaAcik ? 60 : 140); }));
$('.ust').addEventListener('pointerleave', () => { clearTimeout(megaSaat); if (megaAcik && !megaTik) megaSaat = setTimeout(() => mega(), 260); });
$('#mega').addEventListener('pointerenter', () => clearTimeout(megaSaat));
document.addEventListener('pointerdown', e => { if (megaAcik && !e.target.closest('.menu-sar')) mega(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && megaAcik) { const b = $(`[data-mega="${megaAcik}"]`); mega(); b.focus(); } });
ciz();
