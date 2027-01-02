(function () {
  // Tüm kayıtlar verified:false — yayından önce kullanıcı/hoca kontrol etmeli.
  // Meâller: © Diyanet İşleri Başkanlığı, Kur'an-ı Kerim Meâli (webdosya.diyanet.gov.tr, kuran_meal.pdf, 12. baskı 2011).
  // Arapça metin doğrulanmadı. himaye, emekleyerek ve melekler hadisleri Diyanet «Hadislerle İslam» c.1-2 metnindeki sözlerle yazıldı;
  // doğrulanamayan 5 hadis HELD listesinde bekler.
  const CONTENT = [
    { id: 'isra-78', type: 'ayet', verified: false, source: 'İsrâ Sûresi, 78 · Diyanet Meâli',
      ar: 'إِنَّ قُرْآنَ الْفَجْرِ كَانَ مَشْهُودًا',
      tr: 'Çünkü sabah namazı şahitlidir.' },
    { id: 'bakara-238', type: 'ayet', verified: false, source: 'Bakara Sûresi, 238 · Diyanet Meâli',
      ar: 'حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ وَقُومُوا لِلَّهِ قَانِتِينَ',
      tr: 'Namazlara ve orta namaza devam edin. Allah’a gönülden boyun eğerek namaza durun.' },
    { id: 'hud-114', type: 'ayet', verified: false, source: 'Hûd Sûresi, 114 · Diyanet Meâli',
      ar: 'وَأَقِمِ الصَّلَاةَ طَرَفَيِ النَّهَارِ وَزُلَفًا مِّنَ اللَّيْلِ ۚ إِنَّ الْحَسَنَاتِ يُذْهِبْنَ السَّيِّئَاتِ',
      tr: 'Gündüzün iki tarafında ve gecenin gündüze yakın vakitlerinde namaz kıl. Çünkü iyilikler kötülükleri giderir.' },
    { id: 'taha-130', type: 'ayet', verified: false, source: 'Tâhâ Sûresi, 130 · Diyanet Meâli',
      ar: 'وَسَبِّحْ بِحَمْدِ رَبِّكَ قَبْلَ طُلُوعِ الشَّمْسِ وَقَبْلَ غُرُوبِهَا',
      tr: '…güneşin doğuşundan ve batışından önce Rabbini hamd ile tespih et.' },
    { id: 'kaf-39', type: 'ayet', verified: false, source: 'Kâf Sûresi, 39 · Diyanet Meâli',
      ar: 'فَاصْبِرْ عَلَىٰ مَا يَقُولُونَ وَسَبِّحْ بِحَمْدِ رَبِّكَ قَبْلَ طُلُوعِ الشَّمْسِ وَقَبْلَ الْغُرُوبِ',
      tr: 'O hâlde onların söylediklerine sabret ve güneşin doğuşundan önce de, batışından önce de Rabbini hamd ederek tespih et.' },
    { id: 'rum-17', type: 'ayet', verified: false, source: 'Rûm Sûresi, 17 · Diyanet Meâli',
      ar: 'فَسُبْحَانَ اللَّهِ حِينَ تُمْسُونَ وَحِينَ تُصْبِحُونَ',
      tr: 'Öyle ise akşama girdiğinizde, sabaha kavuştuğunuzda, Allah’ı tespih edin.' },
    { id: 'nisa-103', type: 'ayet', verified: false, source: 'Nisâ Sûresi, 103 · Diyanet Meâli',
      ar: 'إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا',
      tr: 'Çünkü namaz, mü’minlere belirli vakitlere bağlı olarak farz kılınmıştır.' },

    { id: 'hadis-himaye', type: 'hadis', verified: false, source: 'Müslim, Mesâcid, 262',
      tr: 'Her kim sabah namazını kılarsa, o kimse Allah’ın koruması altındadır.' },
    { id: 'hadis-emekleyerek', type: 'hadis', verified: false, source: 'Buhârî, Ezân, 9; Müslim, Salât, 129',
      tr: 'Eğer (insanlar) yatsı ve sabah namazlarındaki fazileti bilselerdi, sürünerek de olsa o ikisini cemaatle kılmaya gelirlerdi.' },
    { id: 'hadis-melekler', type: 'hadis', verified: false, source: 'Buhârî, Tevhîd, 23',
      tr: 'Gece ve gündüz melekleri dönüşümlü olarak aranızda bulunurlar. Bu melekler sabah ve ikindi namazlarında buluşurlar.' }
  ];

  // Kaynağı doğrulanana kadar listede gösterilmez (sözü ya da kaynağı Diyanet «Hadislerle İslam»da aynen bulunamadı).
  // Doğrulanan kaydı yukarıdaki CONTENT listesine taşıyın.
  const HELD = [
    { id: 'hadis-nur', type: 'hadis', verified: false, source: 'Ebû Dâvûd, Salât 50; Tirmizî, Salât 51',
      tr: 'Karanlıklarda mescitlere yürüyenleri, kıyamet günü tam bir nur ile müjdele.' },
    { id: 'hadis-gece', type: 'hadis', verified: false, source: 'Müslim, Mesâcid',
      tr: 'Kim yatsı namazını cemaatle kılarsa gecenin yarısını ibadetle geçirmiş gibi olur. Kim de sabah namazını cemaatle kılarsa bütün geceyi ibadetle geçirmiş gibi olur.' },
    { id: 'hadis-sunnet', type: 'hadis', verified: false, source: 'Müslim, Müsâfirîn',
      tr: 'Sabah namazının iki rekât sünneti, dünya ve içindekilerin hepsinden daha hayırlıdır.' },
    { id: 'hadis-cehennem', type: 'hadis', verified: false, source: 'Müslim, Mesâcid',
      tr: 'Güneşin doğmasından ve batmasından önce namaz kılan (sabah ve ikindi namazlarını kılan) kimse Cehenneme girmeyecektir.' },
    { id: 'hadis-hac-umre', type: 'hadis', verified: false, source: 'Tirmizî, Cum’a',
      tr: 'Kim sabah namazını cemaatle kılar, sonra güneş doğuncaya kadar oturup Allah’ı zikreder, sonra iki rekât namaz kılarsa, kendisine tam bir hac ve umre sevabı verilir.' }
  ];

  function filterContent(list, opts) {
    const o = opts || {};
    const q = String(o.query || '').trim().toLocaleLowerCase('tr-TR');
    return list.filter((x) => {
      if (o.type && x.type !== o.type) return false;
      if (!q) return true;
      return (String(x.tr || '') + ' ' + String(x.source || '')).toLocaleLowerCase('tr-TR').includes(q);
    });
  }

  function mergeCustom(base, custom) {
    const ids = new Set((custom || []).map((x) => x.id));
    return base.filter((x) => !ids.has(x.id)).concat(custom || []);
  }

  const api = { CONTENT, HELD, filterContent, mergeCustom };
  if (typeof module !== 'undefined') module.exports = api;
  else (window.Poster = window.Poster || {}).content = api;
})();
