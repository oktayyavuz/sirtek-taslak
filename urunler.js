const INOX = 'https://bayi.inox.com.tr/Resim/Minik/750x500_thumb_';
const TY = 'https://cdn.dsmcdn.com/';
let KUR = 51.65;       // servise ulaşılamazsa kullanılan kur (28.12.2026)
let ISKONTO = 0.22;    // örnek bayi iskontosu

// gercek:true olan fiyatlar Sirtek'in Trendyol mağazasından; diğerleri yer tutucu.
const URUNLER = [
  {id:'x24',ad:'Dört lensli güneş panelli kamera',kod:'INOX-X24',img:INOX+'inox-x24.jpg',tl:7500,gercek:true,tip:'sim',koli:8,stok:14,
   ne:'SIM kartla çalışır, şarjını güneşten alır. Tarla, bağ ve şantiye için.',
   uzun:'Elektriğin ve internetin olmadığı yer için. Biri sabit, üçü dönen dört lensle geniş alanı tek direkten izler, gece renkli gösterir.',
   oz:[['Lens','4 adet 2 MP, 1 sabit ve 3 hareketli'],['Bağlantı','4G, SIM kart ya da eSIM'],['Güneş paneli','2 x 8 W'],['Batarya','16.000 mAh'],['Gece görüşü','Renkli, kızılötesi 40 metre'],['Kayıt','Micro SD, 32 ile 256 GB arası'],['Uygulama','HiEasy, Android ve iPhone']],yan:'sd'},
  {id:'x113',ad:'Üç lensli dış mekân kamerası',kod:'INOX-X113',img:INOX+'inox-x113.jpg',tl:4500,gercek:true,tip:'wifi',koli:16,stok:32,puan:'Trendyol mağazamızda 13 yorumla 4,9 puan',
   ne:'İki sabit, bir dönen lens. Dükkân önü ve depo için.',
   uzun:'İki sabit lens kapıyı ve kasayı tutar, dönen lens hareket edeni takip eder. Üç görüntü tek ekranda.',
   oz:[['Lens','3 adet 3 MP, 2 sabit ve 1 hareketli'],['Bağlantı','Wi‑Fi ya da ağ kablosu'],['Gece görüşü','Warm LED ile renkli'],['Algılama','İnsan algılama ve otomatik takip'],['Ses','Çift yönlü'],['Koruma','IP66, toza ve suya dayanıklı'],['Kayıt','Micro SD, 32 ile 128 GB arası, bulut'],['Kayıt cihazı','HiEasy NVR ile uyumlu'],['Uygulama','HiEasy, Android ve iPhone']],yan:'sd'},
  {id:'x107',ad:'Oda ve bebek kamerası',kod:'INOX-X107',img:INOX+'inox-x107.jpg',tl:2500,gercek:true,tip:'wifi',stok:21,ne:'3 MP, Wi‑Fi. Telefondan sağa sola çevrilir.',yan:'sd'},
  {id:'x21',ad:'Tek lensli güneş panelli kamera',kod:'INOX-X21',img:INOX+'inox-x21.jpg',tl:5200,tip:'sim',koli:8,stok:9,ne:'3 MP, eSIM. Tek kapı ya da tek yön için yeter.',yan:'sd'},
  {id:'x22',ad:'Çift lensli güneş panelli kamera',kod:'INOX-X22',img:INOX+'inox-x22.jpg',tl:5900,tip:'sim',koli:12,stok:10,ne:'4G, eSIM, çift lens. Güneş paneli üstünde.',yan:'sd'},
  {id:'x18',ad:'Kameralı güneş panelli sokak lambası',kod:'INOX-X18',img:INOX+'inox-x18.jpeg',tl:8900,tip:'sim',koli:6,stok:5,ne:'Çift lens, 4G. Hem aydınlatır hem kaydeder.',yan:'sd'},
  {id:'x109',ad:'Çift lensli oda kamerası',kod:'INOX-X109',img:INOX+'inox-x109.png',tl:2900,tip:'wifi',stok:18,ne:'Wi‑Fi, çift lens. Ev ve ofis içi için.',yan:'sd'},
  {id:'x102',ad:'Çift lensli dış mekân kamerası',kod:'INOX-X102',img:INOX+'inox-x102.jpg',tl:3400,tip:'wifi',koli:24,stok:12,ne:'İki adet 3 MP lens, Wi‑Fi. Bahçe ve giriş için.',yan:'sd'},
  {id:'x122',ad:'Wi‑Fi dış mekân kamerası',kod:'INOX-X122',img:INOX+'inox-x122.jpg',tl:2400,tip:'wifi',koli:45,stok:60,ne:'Sabit bakış, SD karta kayıt. Kapı ve garaj için.',yan:'sd'},
  {id:'i222',ad:'Kamuflajlı fotokapan',kod:'INOX-222',img:INOX+'inox-222.jpg',tl:6800,tip:'sim',stok:4,ne:'4G, GPS ve güneş paneli. Arazide göze batmaz.'},
  {id:'dvr',ad:'4 kanal kayıt cihazı',kod:'DVR-4',img:TY+'ty448/product/media/images/20220606/22/122326939/495753018/1/1_org_zoom.jpg',kes:'27% 0 27% 0',tl:3500,gercek:true,tip:'kablo',stok:11,puan:'Trendyol mağazamızda 65 yorumla 4,0 puan',ne:'AHD, Full HD. Dört kablolu kamerayı tek yerde kaydeder.',yan:'hdd'},
  {id:'set',ad:'Dört kameralı hazır set',kod:'SET-4',img:TY+'ty1770/prod/QC_PREP/20251010/21/2b0da3ad-6e88-3d95-bf6f-a5d330c118cf/1_org_zoom.jpg',kes:'48.5% 0 9% 0',tl:13000,gercek:true,tip:'kablo',stok:2,ne:'Kamera, kayıt cihazı, disk ve kablo bir arada.',oz:[['Kamera','4 adet, AHD 2 MP, 1080p'],['Gece görüşü','Renkli'],['Kayıt cihazı','4 kanal DVR'],['Disk','Sete dahil'],['Güç','Güç kaynağı sete dahil'],['Kablo','100 metre CCTV'],['Montaj','Fişler ve 4 buat'],['Garanti','2 yıl']]},
  {id:'sd',ad:'64 GB hafıza kartı',kod:'SD-64',grup:'malzeme',img:TY+'ty1783/prod/QC_PREP/20251103/23/3b1d3b19-0bea-32c0-8f29-db582f965af5/1_org_zoom.jpg',kes:'32% 6% 10% 6%',tl:1800,gercek:true,stok:40,ne:'10 ile 15 gün arası kayıt tutar.'},
  {id:'hdd',ad:'1 TB kayıt diski',kod:'HDD-1TB',grup:'malzeme',img:TY+'ty1767/prod/QC_PREP/20251007/00/32ac548c-bebd-3332-96b9-2146f2308fe2/1_org_zoom.jpg',kes:'17% 0 17% 0',tl:6000,gercek:true,stok:7,ne:'Western Digital, kayıt cihazları için.'},
  {id:'kablo',ad:'15 metre CAT6 dış mekân kablosu',kod:'CAT6-15',grup:'malzeme',img:TY+'ty1786/prod/QC_PREP/20251108/00/be82a22c-0c89-3a7c-a6b1-45d49357cbbf/1_org_zoom.jpg',kes:'28% 0 28% 0',tl:449,gercek:true,stok:55,ne:'Çift katman. 10, 20 ve 25 metresi de var.'},
  {id:'adaptor',ad:'12 V 3 A adaptör',kod:'ADP-12',grup:'malzeme',img:TY+'ty1772/prod/QC_PREP/20251011/00/8a83b53c-3606-35df-95db-15a23c7c8b26/1_org_zoom.jpg',kes:'8% 10% 42% 10%',tl:850,gercek:true,stok:23,ne:'Kayıt cihazı ve monitör için.'},
];
