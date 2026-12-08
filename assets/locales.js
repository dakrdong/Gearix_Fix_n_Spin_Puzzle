window.GearixLocales = (() => {
  'use strict';

  const keys = [
    'start resume levels settings home close previous next hint reset undo replay newPuzzle language music effects volume',
    'repaired jammed complete moves time stars jamHelp directionHelp noSpace returned hintHelp',
    'Plane Hammer Saw Spanner Infinite easy normal hard',
  ].map(group => group.split(' '));
  const locales = {};

  // Each block follows the key groups above, then the 24 campaign titles in level order.
  function add(code, name, block, dir = 'ltr') {
    const rows = block.trim().split('\n').map(row => row.trim().split('|'));
    const titles = rows[3];
    if (rows.length !== 4 || titles.length !== 24 || keys.some((group, i) => group.length !== rows[i].length)) {
      throw new Error(`Invalid locale table: ${code}`);
    }
    const text = Object.fromEntries(keys.flatMap((group, i) => group.map((key, j) => [key, rows[i][j]])));
    locales[code] = {name, dir, text, levels: titles};
  }

  add('ko', '한국어', `
    작업 시작|이어하기|레벨 선택|옵션|메인|닫기|이전|다음|힌트|다시 배치|되돌리기|다시 하기|새 퍼즐|언어|배경 음악|효과음|음량
    수리 완료|걸림!|완료!|배치 횟수|소요 시간|별 {n}개|걸린 기어를 빼세요|화살표 방향을 맞추세요|장착 공간 부족|기어 회수|힌트 한 번 더 누르면 장착
    대패|망치|톱|렌치|무한|쉬움|보통|어려움
    첫 번째 맞물림|크기를 맞춰라|쌍둥이 전구|공방 고양이|좁은 틈새|대패 작업대|거대한 톱니|중계축 연결|삼중 전구탑|숨은 경로|나비 태엽|망치 공방의 심장|철공 작업대|삼각 걸림 함정|사각 순환로|볼트 회랑|톱날 능선|톱니 제재소|회전 방향 맞추기|엇갈린 회전|쌍동력 동기화|독립 회로|시계탑 왕관|마스터 클락워크
  `);
  add('en', 'English', `
    Start|Continue|Levels|Settings|Home|Close|Previous|Next|Hint|Reset|Undo|Replay|New puzzle|Language|Music|Sound effects|Volume
    Repaired|Jam!|Fixed!|Moves|Time|Stars: {n}|Remove a jammed gear|Match the arrows|Too little space|Gear returned|Tap Hint again to fit
    Plane|Hammer|Saw|Wrench|Endless|Easy|Normal|Hard
    First mesh|Size match|Twin bulbs|Workshop cat|Narrow gap|Planing bench|Giant cog|Transfer shaft|Triple lamps|Hidden path|Butterfly spring|Hammerworks heart|Steel bench|Triangle trap|Square loop|Bolt passage|Sawtooth ridge|The sawmill|Match the spin|Crossed spins|Twin drive|Separate circuits|Clock tower crown|Master clockwork
  `);
  add('zh-Hans', '简体中文', `
    开始|继续|关卡|设置|主页|关闭|上一关|下一关|提示|重置|撤销|重玩|新谜题|语言|背景音乐|音效|音量
    已修复|卡住|完成|步数|用时|星数：{n}|取下卡住的齿轮|按箭头方向转动|空间不足|已取回齿轮|再点提示即可安装
    木刨|锤子|锯子|扳手|无尽|简单|普通|困难
    初次啮合|大小匹配|双灯泡|工坊猫咪|狭窄缝隙|刨木台|巨型齿轮|传动轴|三灯塔|隐藏路线|蝴蝶发条|铁锤工坊之心|铁工台|三角陷阱|方形回路|狭窄通道|锯齿山脊|锯木厂|匹配旋向|交错转动|双驱同步|独立回路|钟塔之冠|发条大师
  `);
  add('zh-Hant', '繁體中文', `
    開始|繼續|關卡|設定|首頁|關閉|上一關|下一關|提示|重設|復原|重玩|新謎題|語言|背景音樂|音效|音量
    已修復|卡住|完成|步數|用時|星數：{n}|取下卡住的齒輪|依箭頭方向轉動|空間不足|已取回齒輪|再點提示即可裝上
    木刨|錘子|鋸子|扳手|無盡|簡單|普通|困難
    初次嚙合|大小配對|雙燈泡|工坊貓咪|狹窄縫隙|刨木台|巨型齒輪|傳動軸|三燈塔|隱藏路線|蝴蝶發條|鐵錘工坊之心|鐵工台|三角陷阱|方形迴路|狹窄通道|鋸齒山脊|鋸木廠|配合轉向|交錯轉動|雙驅同步|獨立迴路|鐘塔之冠|發條大師
  `);
  add('ja', '日本語', `
    はじめる|つづきから|ステージ|設定|ホーム|閉じる|前へ|次へ|ヒント|リセット|元に戻す|もう一度|新しいパズル|言語|BGM|効果音|音量
    修理済み|詰まり|完了|手数|時間|星{n}個|詰まった歯車を外す|矢印の向きに合わせる|スペース不足|歯車を回収|もう一度ヒントで設置
    かんな|金づち|のこぎり|レンチ|無限|かんたん|ふつう|むずかしい
    初めてのかみ合わせ|サイズを合わせて|双子の電球|工房の猫|狭いすき間|かんな台|巨大歯車|伝達軸|三灯の塔|隠れた経路|蝶のぜんまい|金づち工房の心臓|鉄工の作業台|三角の罠|四角い回路|細い通路|のこぎりの尾根|製材所|回転方向を合わせて|交差する回転|二つの動力|独立回路|時計塔の冠|ぜんまい名人
  `);
  add('es', 'Español', `
    Empezar|Continuar|Niveles|Ajustes|Inicio|Cerrar|Anterior|Siguiente|Pista|Reiniciar|Deshacer|Repetir|Nuevo puzle|Idioma|Música|Efectos de sonido|Volumen
    Reparados|Atasco|Listo|Movimientos|Tiempo|Estrellas: {n}|Quita un engranaje atascado|Sigue las flechas|Falta espacio|Engranaje retirado|Toca Pista para colocarlo
    Cepillo|Martillo|Sierra|Llave|Sin fin|Fácil|Normal|Difícil
    Primer encaje|Ajuste de tamaños|Bombillas gemelas|Gato del taller|Hueco estrecho|Banco de cepillado|Engranaje gigante|Eje de transmisión|Torre de tres luces|Ruta oculta|Muelle mariposa|Corazón del taller|Banco de metal|Trampa triangular|Circuito cuadrado|Paso angosto|Cresta dentada|Aserradero|Sentido de giro|Giros cruzados|Doble motor|Circuitos separados|Corona del reloj|Maestro relojero
  `);
  add('fr', 'Français', `
    Jouer|Reprendre|Niveaux|Options|Accueil|Fermer|Précédent|Suivant|Indice|Réinitialiser|Annuler|Rejouer|Nouveau puzzle|Langue|Musique|Effets sonores|Volume
    Réparés|Bloqué|Réparé|Coups|Temps|Étoiles : {n}|Retirez un engrenage bloqué|Suivez le sens des flèches|Pas assez de place|Engrenage retiré|Retouchez Indice pour placer
    Rabot|Marteau|Scie|Clé|Infini|Facile|Normal|Difficile
    Premier engrènement|La bonne taille|Ampoules jumelles|Chat de l’atelier|Fente étroite|Établi à raboter|Roue géante|Arbre de transmission|Tour à trois lampes|Chemin caché|Ressort papillon|Cœur de l’atelier|Établi de métallier|Piège triangulaire|Boucle carrée|Passage étroit|Crête dentelée|Scierie|Sens de rotation|Rotations croisées|Deux moteurs|Circuits séparés|Couronne de l’horloge|Maître horloger
  `);
  add('de', 'Deutsch', `
    Start|Fortsetzen|Level|Optionen|Menü|Schließen|Zurück|Weiter|Hinweis|Zurücksetzen|Rückgängig|Wiederholen|Neues Rätsel|Sprache|Musik|Soundeffekte|Lautstärke
    Repariert|Klemmt|Fertig|Züge|Zeit|Sterne: {n}|Klemmendes Zahnrad entfernen|Pfeilrichtung beachten|Zu wenig Platz|Zahnrad entfernt|Hinweis erneut tippen
    Hobel|Hammer|Säge|Schlüssel|Endlos|Leicht|Normal|Schwer
    Erster Eingriff|Passende Größen|Zwillingslampen|Werkstattkatze|Schmale Lücke|Hobelbank|Riesenzahnrad|Antriebswelle|Drei Lampen|Verborgener Weg|Schmetterlingsfeder|Herz der Werkstatt|Metallwerkbank|Dreiecksfalle|Quadratischer Kreis|Enger Durchgang|Sägezahnrücken|Sägewerk|Drehrichtung|Gekreuzte Drehung|Doppelantrieb|Getrennte Kreise|Krone des Uhrturms|Meisteruhrwerk
  `);
  add('it', 'Italiano', `
    Inizia|Continua|Livelli|Opzioni|Home|Chiudi|Indietro|Avanti|Indizio|Ripristina|Annulla|Rigioca|Nuovo puzzle|Lingua|Musica|Effetti sonori|Volume
    Riparati|Blocco|Fatto|Mosse|Tempo|Stelle: {n}|Togli un ingranaggio bloccato|Segui le frecce|Spazio insufficiente|Ingranaggio rimosso|Tocca di nuovo Indizio
    Pialla|Martello|Sega|Chiave|Infinito|Facile|Normale|Difficile
    Primo incastro|La misura giusta|Lampadine gemelle|Gatto di bottega|Fessura stretta|Banco da pialla|Ingranaggio gigante|Albero di trasmissione|Torre a tre luci|Percorso nascosto|Molla a farfalla|Cuore della bottega|Banco del fabbro|Trappola triangolare|Circuito quadrato|Passaggio stretto|Cresta dentata|Segheria|Verso di rotazione|Rotazioni incrociate|Doppio motore|Circuiti separati|Corona del campanile|Maestro orologiaio
  `);
  add('pt-BR', 'Português (Brasil)', `
    Jogar|Continuar|Fases|Opções|Início|Fechar|Anterior|Próxima|Dica|Reiniciar|Desfazer|Jogar de novo|Novo puzzle|Idioma|Música|Efeitos sonoros|Volume
    Consertados|Travou|Pronto|Jogadas|Tempo|Estrelas: {n}|Remova uma engrenagem travada|Siga o sentido das setas|Falta espaço|Engrenagem recolhida|Toque em Dica novamente
    Plaina|Martelo|Serra|Chave|Sem fim|Fácil|Normal|Difícil
    Primeiro encaixe|Tamanho certo|Lâmpadas gêmeas|Gato da oficina|Espaço estreito|Bancada da plaina|Engrenagem gigante|Eixo de transmissão|Torre de três luzes|Caminho oculto|Mola borboleta|Coração da oficina|Bancada de metal|Armadilha triangular|Circuito quadrado|Passagem estreita|Crista dentada|Serraria|Sentido de rotação|Giros cruzados|Motor duplo|Circuitos separados|Coroa da torre|Mestre relojoeiro
  `);
  add('ru', 'Русский', `
    Играть|Продолжить|Уровни|Настройки|Главная|Закрыть|Назад|Далее|Подсказка|Сбросить|Отменить|Ещё раз|Новая задача|Язык|Музыка|Звуки|Громкость
    Починено|Затор|Готово|Ходы|Время|Звёзды: {n}|Уберите заклинившую шестерню|Сверьтесь со стрелками|Мало места|Шестерня снята|Нажмите подсказку ещё раз
    Рубанок|Молоток|Пила|Ключ|Без конца|Легко|Обычно|Трудно
    Первое зацепление|Подбор размера|Две лампочки|Кот в мастерской|Узкая щель|Верстак|Гигантская шестерня|Передаточный вал|Башня с тремя лампами|Скрытый путь|Пружина-бабочка|Сердце мастерской|Стальной верстак|Треугольный капкан|Квадратный контур|Тесный проход|Зубчатый гребень|Лесопилка|Направление вращения|Встречные обороты|Двойной привод|Раздельные цепи|Корона часовой башни|Мастер часов
  `);
  add('uk', 'Українська', `
    Грати|Продовжити|Рівні|Налаштування|Головна|Закрити|Назад|Далі|Підказка|Скинути|Скасувати|Ще раз|Нова головоломка|Мова|Музика|Звукові ефекти|Гучність
    Полагоджено|Затор|Готово|Ходи|Час|Зірки: {n}|Зніміть заклинену шестерню|Звірте напрямок стрілок|Замало місця|Шестерню знято|Торкніться підказки ще раз
    Рубанок|Молоток|Пилка|Ключ|Без кінця|Легко|Звичайно|Важко
    Перше зчеплення|Добір розміру|Лампочки-близнюки|Кіт у майстерні|Вузька щілина|Верстак|Гігантська шестерня|Передавальний вал|Вежа з трьома лампами|Прихований шлях|Пружина-метелик|Серце майстерні|Сталевий верстак|Трикутна пастка|Квадратний контур|Тісний прохід|Зубчастий гребінь|Лісопильня|Напрямок обертання|Зустрічне обертання|Подвійний привід|Окремі контури|Корона годинникової вежі|Майстер годинників
  `);
  add('tr', 'Türkçe', `
    Başla|Devam et|Bölümler|Ayarlar|Ana menü|Kapat|Önceki|Sonraki|İpucu|Sıfırla|Geri al|Tekrar oyna|Yeni bulmaca|Dil|Müzik|Ses efektleri|Ses düzeyi
    Onarılan|Sıkıştı|Tamam|Hamle|Süre|Yıldız: {n}|Sıkışan dişliyi çıkar|Ok yönünü eşleştir|Yer yetersiz|Dişli çıkarıldı|Yerleştirmek için tekrar dokun
    Rende|Çekiç|Testere|Anahtar|Sonsuz|Kolay|Normal|Zor
    İlk kavrama|Doğru boyut|İkiz ampuller|Atölye kedisi|Dar boşluk|Rende tezgâhı|Dev dişli|Aktarma mili|Üç ışıklı kule|Gizli yol|Kelebek yayı|Atölyenin kalbi|Metal tezgâhı|Üçgen tuzak|Kare döngü|Dar geçit|Testere dişli sırt|Kereste atölyesi|Dönüş yönü|Çapraz dönüş|Çift motor|Ayrı devreler|Saat kulesinin tacı|Saat ustası
  `);
  add('ar', 'العربية', `
    ابدأ|تابع|المراحل|الإعدادات|الرئيسية|إغلاق|السابق|التالي|تلميح|إعادة الضبط|تراجع|أعد اللعب|لغز جديد|اللغة|الموسيقى|المؤثرات الصوتية|مستوى الصوت
    تم الإصلاح|عالق|تم|الحركات|الوقت|النجوم: {n}|انزع ترسًا عالقًا|طابق اتجاه الأسهم|المساحة ضيقة|تمت إزالة الترس|اضغط التلميح مجددًا للتركيب
    مسحاج|مطرقة|منشار|مفتاح|بلا نهاية|سهل|عادي|صعب
    أول تعشيق|الحجم المناسب|مصباحان توأمان|قط الورشة|فجوة ضيقة|منضدة النجارة|الترس العملاق|عمود النقل|برج المصابيح الثلاثة|المسار الخفي|نابض الفراشة|قلب الورشة|منضدة الحدادة|فخ المثلث|حلقة مربعة|ممر ضيق|حافة مسننة|منشرة الخشب|اتجاه الدوران|دوران متقاطع|محركان|دوائر مستقلة|تاج برج الساعة|صانع الساعات
  `, 'rtl');
  add('hi', 'हिन्दी', `
    शुरू करें|जारी रखें|स्तर|सेटिंग|मुख्य पृष्ठ|बंद करें|पिछला|अगला|संकेत|रीसेट|पूर्ववत|फिर खेलें|नई पहेली|भाषा|संगीत|ध्वनि प्रभाव|आवाज़
    ठीक किए|अटका|पूरा|चालें|समय|सितारे: {n}|अटका गियर हटाएँ|तीरों की दिशा मिलाएँ|जगह कम है|गियर हटा दिया|लगाने के लिए संकेत फिर दबाएँ
    रंदा|हथौड़ा|आरी|पाना|अंतहीन|आसान|सामान्य|कठिन
    पहला जोड़|सही आकार|जुड़वाँ बल्ब|कार्यशाला की बिल्ली|संकरी जगह|बढ़ई की मेज़|विशाल गियर|संचरण शाफ़्ट|तीन बत्तियों का मीनार|छिपा रास्ता|तितली स्प्रिंग|कार्यशाला का दिल|लोहार की मेज़|त्रिकोण जाल|चौकोर चक्र|संकरी राह|आरी की धार|आरा मिल|घुमाव की दिशा|उलटे घुमाव|दोहरा मोटर|अलग चक्र|घंटाघर का मुकुट|घड़ी का उस्ताद
  `);
  add('th', 'ไทย', `
    เริ่มเล่น|เล่นต่อ|ด่าน|ตั้งค่า|หน้าหลัก|ปิด|ก่อนหน้า|ถัดไป|คำใบ้|เริ่มใหม่|ย้อนกลับ|เล่นซ้ำ|ปริศนาใหม่|ภาษา|เพลง|เสียงเอฟเฟกต์|ระดับเสียง
    ซ่อมแล้ว|ติดขัด|สำเร็จ|จำนวนครั้ง|เวลา|ดาว: {n}|ถอดเฟืองที่ติดออก|หมุนให้ตรงตามลูกศร|พื้นที่ไม่พอ|เก็บเฟืองแล้ว|แตะคำใบ้อีกครั้งเพื่อติดตั้ง
    กบไสไม้|ค้อน|เลื่อย|ประแจ|ไม่สิ้นสุด|ง่าย|ปกติ|ยาก
    เฟืองคู่แรก|ขนาดพอดี|หลอดไฟแฝด|แมวในโรงงาน|ช่องแคบ|โต๊ะไสไม้|เฟืองยักษ์|เพลาส่งกำลัง|หอไฟสามดวง|เส้นทางลับ|สปริงผีเสื้อ|หัวใจโรงงาน|โต๊ะช่างเหล็ก|กับดักสามเหลี่ยม|วงจรสี่เหลี่ยม|ทางแคบ|สันฟันเลื่อย|โรงเลื่อย|ทิศการหมุน|หมุนสวนทาง|มอเตอร์คู่|วงจรแยก|ยอดหอนาฬิกา|ช่างนาฬิกามือเอก
  `);
  add('vi', 'Tiếng Việt', `
    Bắt đầu|Tiếp tục|Màn chơi|Cài đặt|Trang chủ|Đóng|Trước|Tiếp|Gợi ý|Đặt lại|Hoàn tác|Chơi lại|Câu đố mới|Ngôn ngữ|Nhạc nền|Hiệu ứng âm thanh|Âm lượng
    Đã sửa|Bị kẹt|Xong|Lượt đi|Thời gian|Sao: {n}|Tháo bánh răng bị kẹt|Khớp hướng mũi tên|Thiếu chỗ|Đã thu bánh răng|Chạm Gợi ý lần nữa để lắp
    Bào|Búa|Cưa|Cờ lê|Vô tận|Dễ|Vừa|Khó
    Khớp đầu tiên|Đúng kích cỡ|Đèn sinh đôi|Mèo xưởng mộc|Khe hẹp|Bàn thợ mộc|Bánh răng khổng lồ|Trục truyền động|Tháp ba đèn|Lối đi ẩn|Lò xo cánh bướm|Trái tim xưởng|Bàn thợ sắt|Bẫy tam giác|Vòng vuông|Lối hẹp|Sống răng cưa|Xưởng cưa|Chiều quay|Quay nghịch chiều|Động cơ đôi|Mạch riêng|Vương miện tháp đồng hồ|Bậc thầy đồng hồ
  `);
  add('id', 'Bahasa Indonesia', `
    Mulai|Lanjutkan|Level|Pengaturan|Beranda|Tutup|Sebelumnya|Berikutnya|Petunjuk|Atur ulang|Urungkan|Main lagi|Teka-teki baru|Bahasa|Musik|Efek suara|Volume
    Diperbaiki|Macet|Selesai|Langkah|Waktu|Bintang: {n}|Lepas roda gigi yang macet|Ikuti arah panah|Ruang kurang|Roda gigi dikembalikan|Ketuk Petunjuk lagi untuk pasang
    Ketam|Palu|Gergaji|Kunci|Tanpa akhir|Mudah|Normal|Sulit
    Kait pertama|Ukuran pas|Lampu kembar|Kucing bengkel|Celah sempit|Meja ketam|Roda gigi raksasa|Poros penggerak|Menara tiga lampu|Jalur tersembunyi|Pegas kupu-kupu|Jantung bengkel|Meja pandai besi|Jebakan segitiga|Putaran persegi|Lorong sempit|Punggung gergaji|Kilang kayu|Arah putaran|Putaran silang|Penggerak ganda|Sirkuit terpisah|Mahkota menara jam|Ahli pembuat jam
  `);
  add('ms', 'Bahasa Melayu', `
    Mula|Sambung|Peringkat|Tetapan|Laman utama|Tutup|Sebelum|Seterusnya|Petunjuk|Tetap semula|Buat asal|Main lagi|Teka-teki baharu|Bahasa|Muzik|Kesan bunyi|Kelantangan
    Dibaiki|Tersekat|Siap|Langkah|Masa|Bintang: {n}|Keluarkan gear yang tersekat|Padankan arah anak panah|Ruang tidak cukup|Gear dikembalikan|Ketik Petunjuk sekali lagi
    Ketam|Tukul|Gergaji|Sepana|Tanpa tamat|Mudah|Biasa|Sukar
    Cantuman pertama|Saiz sepadan|Mentol kembar|Kucing bengkel|Celah sempit|Bangku ketam|Gear gergasi|Aci pemacu|Menara tiga lampu|Laluan tersembunyi|Pegas rama-rama|Nadi bengkel|Bangku tukang besi|Perangkap segi tiga|Gelung segi empat|Laluan sempit|Rabung gigi gergaji|Kilang papan|Arah putaran|Putaran bersilang|Pemacu kembar|Litar berasingan|Mahkota menara jam|Tukang jam mahir
  `);
  add('nl', 'Nederlands', `
    Start|Verder|Levels|Instellingen|Startmenu|Sluiten|Vorige|Volgende|Hint|Herstellen|Ongedaan maken|Opnieuw|Nieuwe puzzel|Taal|Muziek|Geluidseffecten|Volume
    Gerepareerd|Vast|Klaar|Zetten|Tijd|Sterren: {n}|Haal een vast tandwiel weg|Volg de pijlen|Te weinig ruimte|Tandwiel teruggelegd|Tik nogmaals op Hint
    Schaaf|Hamer|Zaag|Sleutel|Eindeloos|Makkelijk|Normaal|Moeilijk
    Eerste koppeling|De juiste maat|Tweelinglampjes|Werkplaatskat|Smalle kier|Schaafbank|Reuzentandwiel|Aandrijfas|Toren met drie lichten|Verborgen route|Vlinderveer|Hart van de werkplaats|Metalen werkbank|Driehoeksval|Vierkante lus|Nauwe doorgang|Zaagtandkam|Houtzagerij|Draairichting|Gekruiste draaiingen|Dubbele aandrijving|Aparte circuits|Kroon van de klokkentoren|Meesterklokkenmaker
  `);
  add('pl', 'Polski', `
    Graj|Kontynuuj|Poziomy|Ustawienia|Menu|Zamknij|Wstecz|Dalej|Podpowiedź|Zresetuj|Cofnij|Zagraj ponownie|Nowa łamigłówka|Język|Muzyka|Efekty dźwiękowe|Głośność
    Naprawione|Zacięcie|Gotowe|Ruchy|Czas|Gwiazdki: {n}|Zdejmij zablokowaną zębatkę|Dopasuj kierunek strzałek|Brak miejsca|Zębatka odłożona|Dotknij podpowiedzi ponownie
    Strug|Młotek|Piła|Klucz|Bez końca|Łatwy|Normalny|Trudny
    Pierwsze zazębienie|Właściwy rozmiar|Bliźniacze żarówki|Kot w warsztacie|Wąska szczelina|Stół stolarski|Olbrzymia zębatka|Wał napędowy|Wieża z trzema lampami|Ukryta ścieżka|Sprężyna motylka|Serce warsztatu|Stalowy warsztat|Trójkątna pułapka|Kwadratowa pętla|Wąskie przejście|Ząbkowana grań|Tartak|Kierunek obrotu|Przeciwne obroty|Podwójny napęd|Oddzielne obwody|Korona wieży zegarowej|Mistrz zegarmistrz
  `);
  add('sv', 'Svenska', `
    Spela|Fortsätt|Nivåer|Inställningar|Hem|Stäng|Föregående|Nästa|Tips|Nollställ|Ångra|Spela igen|Nytt pussel|Språk|Musik|Ljudeffekter|Volym
    Lagade|Fast|Klart|Drag|Tid|Stjärnor: {n}|Ta bort ett fastnat kugghjul|Följ pilarnas riktning|För lite plats|Kugghjulet återlagt|Tryck på Tips igen
    Hyvel|Hammare|Såg|Nyckel|Oändligt|Lätt|Normal|Svårt
    Första ingreppet|Rätt storlek|Tvillinglampor|Verkstadskatten|Trång springa|Hyvelbänk|Jättekugghjul|Drivaxel|Torn med tre lampor|Dold väg|Fjärilsfjäder|Verkstadens hjärta|Metallbänk|Triangelfälla|Fyrkantig slinga|Smal passage|Sågtandad kam|Sågverket|Rotationsriktning|Korsad rotation|Dubbeldrift|Separata kretsar|Klocktornets krona|Urmakarmästare
  `);

  const workshopKeys = "workshop createLevel shareCode importLevel copy edit levelName tool size direction redo test save gear motor target fixed peg erase untitled needsMotor needsTarget needsGear pieceLimit alreadySolved connectTarget ready storageUnavailable badCode imported copied saved heart hearted discardEdits guideSnap horizontalGuide verticalGuide randomPins randomPinsSpace randomGears".split(" ");
  const workshopRows = {
    "ko": "레벨 공방|레벨 만들기|공유 코드|가져오기|복사|레벨 편집|레벨 이름|도구|크기|회전|다시 실행|시험 플레이|저장|이동 기어|동력|목표 전구|고정 기어|빈 핀|지우개|이름 없는 레벨|동력을 놓으세요|전구를 놓으세요|이동 기어를 놓으세요|기어 8개·전구 4개까지|처음엔 전구가 꺼져야 해요|모든 전구를 연결하세요|플레이 가능|브라우저 저장 차단|공유 코드 확인 필요|레벨을 가져왔어요|코드를 복사했어요|레벨을 저장했어요|하트|하트 취소|저장하지 않은 변경을 버릴까요?|가이드 스냅|가로 가이드|세로 가이드|무작위 빈 핀|빈 핀 공간 부족|무작위 기어",
    "en": "Level workshop|Create level|Share code|Import|Copy|Edit level|Level name|Tool|Size|Spin|Redo|Playtest|Save|Movable gear|Motor|Target bulb|Fixed gear|Empty peg|Erase|Untitled level|Add a motor|Add a bulb|Add a movable gear|Up to 8 gears and 4 bulbs|Bulbs must start off|Connect every bulb|Ready to play|Browser storage unavailable|Check the share code|Level imported|Code copied|Level saved|Like|Unlike|Discard unsaved changes?|Guide snapping|Horizontal guide|Vertical guide|Random empty pins|Not enough space for pins|Random gears",
    "zh-Hans": "关卡工坊|创建关卡|分享码|导入|复制|编辑关卡|关卡名称|工具|大小|转向|重做|试玩|保存|可移动齿轮|电机|目标灯泡|固定齿轮|空轴|擦除|未命名关卡|添加电机|添加灯泡|添加可移动齿轮|最多8个齿轮和4个灯泡|灯泡初始应熄灭|接通所有灯泡|可以试玩|浏览器存储不可用|请检查分享码|已导入关卡|已复制分享码|关卡已保存|点赞|取消点赞|放弃未保存的更改吗？|吸附参考线|水平参考线|垂直参考线|随机空轴|空轴空间不足|随机齿轮",
    "zh-Hant": "關卡工坊|建立關卡|分享碼|匯入|複製|編輯關卡|關卡名稱|工具|大小|轉向|重做|試玩|儲存|可移動齒輪|馬達|目標燈泡|固定齒輪|空軸|清除|未命名關卡|加入馬達|加入燈泡|加入可移動齒輪|最多8個齒輪和4個燈泡|燈泡起初需熄滅|接通所有燈泡|可以試玩|瀏覽器儲存無法使用|請檢查分享碼|已匯入關卡|已複製分享碼|關卡已儲存|按讚|取消按讚|要捨棄未儲存的變更嗎？|吸附參考線|水平參考線|垂直參考線|隨機空軸|空軸空間不足|隨機齒輪",
    "ja": "ステージ工房|ステージを作る|共有コード|取り込む|コピー|ステージ編集|ステージ名|ツール|サイズ|回転|やり直す|試遊|保存|動く歯車|モーター|目標電球|固定歯車|空き軸|消す|無題のステージ|モーターを置く|電球を置く|動く歯車を置く|歯車8個・電球4個まで|開始時は電球を消す|すべての電球をつなぐ|試遊可能|ブラウザに保存できません|共有コードを確認|取り込みました|コピーしました|保存しました|いいね|いいねを取り消す|保存していない変更を破棄しますか？|ガイドに吸着|水平ガイド|垂直ガイド|ランダム空き軸|空き軸の場所が足りません|ランダム歯車",
    "es": "Taller de niveles|Crear nivel|Código para compartir|Importar|Copiar|Editar nivel|Nombre del nivel|Herramienta|Tamaño|Giro|Rehacer|Probar|Guardar|Engranaje móvil|Motor|Bombilla objetivo|Engranaje fijo|Eje vacío|Borrar|Nivel sin nombre|Añade un motor|Añade una bombilla|Añade un engranaje móvil|Hasta 8 engranajes y 4 bombillas|Las bombillas deben empezar apagadas|Conecta todas las bombillas|Listo para jugar|Almacenamiento no disponible|Revisa el código|Nivel importado|Código copiado|Nivel guardado|Me gusta|Quitar me gusta|¿Descartar los cambios sin guardar?|Ajuste a guías|Guía horizontal|Guía vertical|Ejes libres al azar|Falta espacio para los ejes|Engranajes al azar",
    "fr": "Atelier de niveaux|Créer un niveau|Code de partage|Importer|Copier|Modifier le niveau|Nom du niveau|Outil|Taille|Rotation|Rétablir|Tester|Enregistrer|Engrenage mobile|Moteur|Ampoule cible|Engrenage fixe|Axe libre|Effacer|Niveau sans titre|Ajoutez un moteur|Ajoutez une ampoule|Ajoutez un engrenage mobile|8 engrenages et 4 ampoules au plus|Les ampoules doivent être éteintes au départ|Reliez toutes les ampoules|Prêt à jouer|Stockage indisponible|Vérifiez le code de partage|Niveau importé|Code copié|Niveau enregistré|J’aime|Retirer le j’aime|Ignorer les modifications non enregistrées ?|Accrochage aux guides|Guide horizontal|Guide vertical|Axes libres aléatoires|Pas assez de place pour les axes|Engrenages aléatoires",
    "de": "Levelwerkstatt|Level erstellen|Teilcode|Importieren|Kopieren|Level bearbeiten|Levelname|Werkzeug|Größe|Drehrichtung|Wiederherstellen|Testspielen|Speichern|Bewegliches Zahnrad|Motor|Ziellampe|Festes Zahnrad|Freie Achse|Löschen|Unbenanntes Level|Motor hinzufügen|Lampe hinzufügen|Bewegliches Zahnrad hinzufügen|Bis zu 8 Zahnräder und 4 Lampen|Lampen müssen anfangs aus sein|Alle Lampen verbinden|Spielbereit|Browserspeicher nicht verfügbar|Teilcode prüfen|Level importiert|Code kopiert|Level gespeichert|Gefällt mir|Gefällt mir entfernen|Ungespeicherte Änderungen verwerfen?|An Hilfslinien einrasten|Waagerechte Hilfslinie|Senkrechte Hilfslinie|Zufällige freie Achsen|Zu wenig Platz für freie Achsen|Zufällige Zahnräder",
    "it": "Officina livelli|Crea livello|Codice di condivisione|Importa|Copia|Modifica livello|Nome del livello|Strumento|Misura|Rotazione|Ripristina|Prova|Salva|Ingranaggio mobile|Motore|Lampadina obiettivo|Ingranaggio fisso|Perno libero|Cancella|Livello senza nome|Aggiungi un motore|Aggiungi una lampadina|Aggiungi un ingranaggio mobile|Fino a 8 ingranaggi e 4 lampadine|Le lampadine devono partire spente|Collega tutte le lampadine|Pronto per giocare|Memoria del browser non disponibile|Controlla il codice|Livello importato|Codice copiato|Livello salvato|Mi piace|Rimuovi mi piace|Scartare le modifiche non salvate?|Aggancio alle guide|Guida orizzontale|Guida verticale|Perni liberi casuali|Spazio insufficiente per i perni|Ingranaggi casuali",
    "pt-BR": "Oficina de fases|Criar fase|Código de compartilhamento|Importar|Copiar|Editar fase|Nome da fase|Ferramenta|Tamanho|Rotação|Refazer|Testar|Salvar|Engrenagem móvel|Motor|Lâmpada-alvo|Engrenagem fixa|Eixo livre|Apagar|Fase sem título|Adicione um motor|Adicione uma lâmpada|Adicione uma engrenagem móvel|Até 8 engrenagens e 4 lâmpadas|As lâmpadas devem começar apagadas|Conecte todas as lâmpadas|Pronta para jogar|Armazenamento indisponível|Confira o código|Fase importada|Código copiado|Fase salva|Curtir|Descurtir|Descartar as alterações não salvas?|Encaixe nas guias|Guia horizontal|Guia vertical|Eixos livres aleatórios|Falta espaço para os eixos|Engrenagens aleatórias",
    "ru": "Мастерская уровней|Создать уровень|Код обмена|Импортировать|Копировать|Править уровень|Название|Инструмент|Размер|Вращение|Повторить|Тест|Сохранить|Подвижная шестерня|Мотор|Целевая лампа|Фиксированная шестерня|Свободная ось|Стереть|Уровень без имени|Добавьте мотор|Добавьте лампу|Добавьте подвижную шестерню|До 8 шестерён и 4 ламп|В начале лампы должны быть выключены|Подключите все лампы|Готово к игре|Хранилище недоступно|Проверьте код|Уровень импортирован|Код скопирован|Уровень сохранён|Нравится|Убрать отметку|Отменить несохранённые изменения?|Привязка к направляющим|Горизонтальная направляющая|Вертикальная направляющая|Случайные свободные оси|Недостаточно места для осей|Случайные шестерни",
    "uk": "Майстерня рівнів|Створити рівень|Код поширення|Імпортувати|Копіювати|Редагувати рівень|Назва рівня|Інструмент|Розмір|Обертання|Повторити|Тестувати|Зберегти|Рухома шестерня|Мотор|Цільова лампа|Нерухома шестерня|Вільна вісь|Стерти|Рівень без назви|Додайте мотор|Додайте лампу|Додайте рухому шестерню|До 8 шестерень і 4 ламп|Спочатку лампи мають бути вимкнені|Під’єднайте всі лампи|Можна грати|Сховище недоступне|Перевірте код|Рівень імпортовано|Код скопійовано|Рівень збережено|Подобається|Скасувати вподобання|Відкинути незбережені зміни?|Прив’язка до напрямних|Горизонтальна напрямна|Вертикальна напрямна|Випадкові вільні осі|Замало місця для осей|Випадкові шестерні",
    "tr": "Bölüm atölyesi|Bölüm oluştur|Paylaşım kodu|İçe aktar|Kopyala|Bölümü düzenle|Bölüm adı|Araç|Boyut|Dönüş|Yinele|Dene|Kaydet|Hareketli dişli|Motor|Hedef ampul|Sabit dişli|Boş mil|Sil|Adsız bölüm|Motor ekle|Ampul ekle|Hareketli dişli ekle|En fazla 8 dişli ve 4 ampul|Ampuller başta sönük olmalı|Tüm ampulleri bağla|Oynamaya hazır|Tarayıcı depolaması yok|Paylaşım kodunu denetle|Bölüm içe aktarıldı|Kod kopyalandı|Bölüm kaydedildi|Beğen|Beğeniyi kaldır|Kaydedilmemiş değişiklikler silinsin mi?|Kılavuza yapışma|Yatay kılavuz|Dikey kılavuz|Rastgele boş miller|Boş miller için yer yok|Rastgele dişliler",
    "ar": "ورشة المراحل|أنشئ مرحلة|رمز المشاركة|استيراد|نسخ|تحرير المرحلة|اسم المرحلة|أداة|الحجم|الدوران|إعادة|جرّب|حفظ|ترس متحرك|محرك|مصباح الهدف|ترس ثابت|محور فارغ|مسح|مرحلة بلا اسم|أضف محركًا|أضف مصباحًا|أضف ترسًا متحركًا|حتى 8 تروس و4 مصابيح|يجب أن تكون المصابيح مطفأة في البداية|صِل كل المصابيح|جاهزة للعب|تخزين المتصفح غير متاح|تحقق من رمز المشاركة|تم استيراد المرحلة|تم نسخ الرمز|تم حفظ المرحلة|أعجبني|إلغاء الإعجاب|هل تريد تجاهل التغييرات غير المحفوظة؟|الالتقاط إلى الأدلة|دليل أفقي|دليل عمودي|محاور فارغة عشوائية|لا مساحة كافية للمحاور|تروس عشوائية",
    "hi": "स्तर कार्यशाला|स्तर बनाएँ|शेयर कोड|आयात करें|कॉपी|स्तर बदलें|स्तर का नाम|औज़ार|आकार|दिशा|फिर करें|आजमाएँ|सहेजें|चल गियर|मोटर|लक्ष्य बल्ब|स्थिर गियर|खाली धुरी|मिटाएँ|बेनाम स्तर|मोटर जोड़ें|बल्ब जोड़ें|चल गियर जोड़ें|अधिकतम 8 गियर और 4 बल्ब|बल्ब शुरू में बंद होने चाहिए|सभी बल्ब जोड़ें|खेलने के लिए तैयार|ब्राउज़र स्टोरेज उपलब्ध नहीं|शेयर कोड जाँचें|स्तर आयात किया|कोड कॉपी हुआ|स्तर सहेजा|पसंद|पसंद हटाएँ|बिना सहेजे बदलाव छोड़ दें?|गाइड से चिपकाएँ|क्षैतिज गाइड|ऊर्ध्वाधर गाइड|यादृच्छिक खाली धुरियाँ|धुरियों के लिए जगह कम है|यादृच्छिक गियर",
    "th": "โรงงานสร้างด่าน|สร้างด่าน|รหัสแชร์|นำเข้า|คัดลอก|แก้ไขด่าน|ชื่อด่าน|เครื่องมือ|ขนาด|ทิศหมุน|ทำซ้ำ|ทดลองเล่น|บันทึก|เฟืองย้ายได้|มอเตอร์|หลอดเป้าหมาย|เฟืองคงที่|แกนว่าง|ลบ|ด่านไม่มีชื่อ|เพิ่มมอเตอร์|เพิ่มหลอดไฟ|เพิ่มเฟืองย้ายได้|สูงสุด 8 เฟืองและ 4 หลอด|หลอดไฟต้องดับตอนเริ่ม|เชื่อมหลอดไฟทุกดวง|พร้อมเล่น|พื้นที่เก็บข้อมูลไม่พร้อมใช้|ตรวจสอบรหัสแชร์|นำเข้าด่านแล้ว|คัดลอกรหัสแล้ว|บันทึกด่านแล้ว|ถูกใจ|เลิกถูกใจ|ละทิ้งการเปลี่ยนแปลงที่ยังไม่ได้บันทึกไหม|ยึดกับเส้นไกด์|เส้นไกด์แนวนอน|เส้นไกด์แนวตั้ง|สุ่มแกนว่าง|พื้นที่สำหรับแกนไม่พอ|สุ่มเฟือง",
    "vi": "Xưởng tạo màn|Tạo màn|Mã chia sẻ|Nhập|Sao chép|Sửa màn|Tên màn|Công cụ|Cỡ|Chiều quay|Làm lại|Chơi thử|Lưu|Bánh răng di động|Động cơ|Đèn mục tiêu|Bánh răng cố định|Trục trống|Xóa|Màn chưa đặt tên|Thêm động cơ|Thêm bóng đèn|Thêm bánh răng di động|Tối đa 8 bánh răng và 4 đèn|Đèn phải tắt lúc đầu|Nối tất cả đèn|Sẵn sàng chơi|Không lưu được trên trình duyệt|Kiểm tra mã chia sẻ|Đã nhập màn|Đã sao chép mã|Đã lưu màn|Thích|Bỏ thích|Bỏ các thay đổi chưa lưu?|Bám đường căn|Đường căn ngang|Đường căn dọc|Trục trống ngẫu nhiên|Không đủ chỗ cho trục|Bánh răng ngẫu nhiên",
    "id": "Bengkel level|Buat level|Kode berbagi|Impor|Salin|Edit level|Nama level|Alat|Ukuran|Arah putar|Ulangi|Uji main|Simpan|Roda gigi lepas|Motor|Lampu sasaran|Roda gigi tetap|Poros kosong|Hapus|Level tanpa judul|Tambahkan motor|Tambahkan lampu|Tambahkan roda gigi lepas|Maks. 8 roda gigi dan 4 lampu|Lampu harus mati di awal|Sambungkan semua lampu|Siap dimainkan|Penyimpanan tidak tersedia|Periksa kode berbagi|Level diimpor|Kode disalin|Level disimpan|Suka|Batal suka|Buang perubahan yang belum disimpan?|Lekatkan ke garis bantu|Garis bantu horizontal|Garis bantu vertikal|Poros kosong acak|Ruang untuk poros kurang|Roda gigi acak",
    "ms": "Bengkel peringkat|Cipta peringkat|Kod kongsi|Import|Salin|Edit peringkat|Nama peringkat|Alat|Saiz|Arah putaran|Buat semula|Uji main|Simpan|Gear boleh alih|Motor|Mentol sasaran|Gear tetap|Aci kosong|Padam|Peringkat tanpa tajuk|Tambah motor|Tambah mentol|Tambah gear boleh alih|Maks. 8 gear dan 4 mentol|Mentol mesti padam pada awalnya|Sambungkan semua mentol|Sedia dimainkan|Storan tidak tersedia|Semak kod kongsi|Peringkat diimport|Kod disalin|Peringkat disimpan|Suka|Batal suka|Buang perubahan yang belum disimpan?|Lekap pada panduan|Panduan mendatar|Panduan menegak|Aci kosong rawak|Ruang untuk aci tidak cukup|Gear rawak",
    "nl": "Levelwerkplaats|Level maken|Deelcode|Importeren|Kopiëren|Level bewerken|Levelnaam|Gereedschap|Maat|Draairichting|Opnieuw toepassen|Testen|Opslaan|Los tandwiel|Motor|Doellamp|Vast tandwiel|Vrije as|Wissen|Naamloos level|Voeg een motor toe|Voeg een lamp toe|Voeg een los tandwiel toe|Max. 8 tandwielen en 4 lampen|Lampen moeten uit beginnen|Verbind alle lampen|Klaar om te spelen|Browseropslag niet beschikbaar|Controleer de deelcode|Level geïmporteerd|Code gekopieerd|Level opgeslagen|Vind ik leuk|Vind ik niet meer leuk|Niet-opgeslagen wijzigingen verwerpen?|Uitlijnen op hulplijnen|Horizontale hulplijn|Verticale hulplijn|Willekeurige vrije assen|Te weinig ruimte voor assen|Willekeurige tandwielen",
    "pl": "Warsztat poziomów|Utwórz poziom|Kod udostępniania|Importuj|Kopiuj|Edytuj poziom|Nazwa poziomu|Narzędzie|Rozmiar|Kierunek obrotu|Ponów|Testuj|Zapisz|Ruchoma zębatka|Silnik|Żarówka docelowa|Stała zębatka|Wolna oś|Usuń|Poziom bez nazwy|Dodaj silnik|Dodaj żarówkę|Dodaj ruchomą zębatkę|Do 8 zębatek i 4 żarówek|Żarówki powinny zaczynać zgaszone|Połącz wszystkie żarówki|Można grać|Zapis w przeglądarce niedostępny|Sprawdź kod|Zaimportowano poziom|Skopiowano kod|Zapisano poziom|Polub|Usuń polubienie|Odrzucić niezapisane zmiany?|Przyciąganie do prowadnic|Prowadnica pozioma|Prowadnica pionowa|Losowe wolne osie|Brak miejsca na osie|Losowe zębatki",
    "sv": "Nivåverkstad|Skapa nivå|Delningskod|Importera|Kopiera|Redigera nivå|Nivånamn|Verktyg|Storlek|Rotationsriktning|Gör om|Testspela|Spara|Flyttbart kugghjul|Motor|Mållampa|Fast kugghjul|Tom axel|Sudd|Namnlös nivå|Lägg till en motor|Lägg till en lampa|Lägg till ett flyttbart kugghjul|Högst 8 kugghjul och 4 lampor|Lamporna måste vara släckta från början|Anslut alla lampor|Redo att spela|Lagring inte tillgänglig|Kontrollera delningskoden|Nivån importerades|Koden kopierades|Nivån sparades|Gilla|Sluta gilla|Ignorera ändringar som inte sparats?|Fäst vid stödlinjer|Vågrät stödlinje|Lodrät stödlinje|Slumpade tomma axlar|För lite plats för axlar|Slumpade kugghjul",
  };
  for (const [code, locale] of Object.entries(locales)) {
    const values = workshopRows[code].split('|');
    if (values.length !== workshopKeys.length) throw new Error(`Invalid workshop locale: ${code}`);
    for (const [index, key] of workshopKeys.entries()) locale.text[key] = values[index];
  }

  return locales;
})();
