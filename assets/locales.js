window.GearixLocales = (() => {
  'use strict';

  const keys = [
    'start resume levels settings home close previous next hint reset undo replay newPuzzle language music effects volume',
    'repaired jammed complete moves time stars jamHelp directionHelp noSpace returned hintHelp',
    'Plane Hammer Saw Spanner Infinite easy normal hard',
  ].map(group => group.split(' '));
  const locales = {};

  // Each block follows the key groups above, then the 25 campaign titles in level order.
  function add(code, name, block, dir = 'ltr') {
    const rows = block.trim().split('\n').map(row => row.trim().split('|'));
    const titles = rows[3];
    if (rows.length !== 4 || titles.length !== 25 || keys.some((group, i) => group.length !== rows[i].length)) {
      throw new Error(`Invalid locale table: ${code}`);
    }
    const text = Object.fromEntries(keys.flatMap((group, i) => group.map((key, j) => [key, rows[i][j]])));
    locales[code] = {name, dir, text, levels: titles};
  }

  add('ko', '한국어', `
    작업 시작|이어하기|레벨 선택|옵션|메인|닫기|이전|다음|힌트|다시 배치|되돌리기|다시 하기|새 퍼즐|언어|배경 음악|효과음|음량
    수리 완료|걸림!|완료!|배치 횟수|소요 시간|별 {n}개|걸린 기어를 빼세요|화살표 방향을 맞추세요|장착 공간 부족|기어 회수|힌트 한 번 더 누르면 장착
    대패|망치|톱|렌치|무한|쉬움|보통|어려움
    첫 번째 맞물림|크기를 맞춰라|쌍둥이 전구|공방 고양이|좁은 틈새|대패 작업대|변신 톱니|거대한 톱니|중계축 연결|삼중 전구탑|숨은 경로|나비 태엽|망치 공방의 심장|철공 작업대|삼각 걸림 함정|사각 순환로|볼트 회랑|톱날 능선|톱니 제재소|회전 방향 맞추기|엇갈린 회전|쌍동력 동기화|독립 회로|시계탑 왕관|마스터 클락워크
  `);
  add('en', 'English', `
    Start|Continue|Levels|Settings|Home|Close|Previous|Next|Hint|Reset|Undo|Replay|New puzzle|Language|Music|Sound effects|Volume
    Repaired|Jam!|Fixed!|Moves|Time|Stars: {n}|Remove a jammed gear|Match the arrows|Too little space|Gear returned|Tap Hint again to fit
    Plane|Hammer|Saw|Wrench|Endless|Easy|Normal|Hard
    First mesh|Size match|Twin bulbs|Workshop cat|Narrow gap|Planing bench|Shifting Gear|Giant cog|Transfer shaft|Triple lamps|Hidden path|Butterfly spring|Hammerworks heart|Steel bench|Triangle trap|Square loop|Bolt passage|Sawtooth ridge|The sawmill|Match the spin|Crossed spins|Twin drive|Separate circuits|Clock tower crown|Master clockwork
  `);
  add('zh-Hans', '简体中文', `
    开始|继续|关卡|设置|主页|关闭|上一关|下一关|提示|重置|撤销|重玩|新谜题|语言|背景音乐|音效|音量
    已修复|卡住|完成|步数|用时|星数：{n}|取下卡住的齿轮|按箭头方向转动|空间不足|已取回齿轮|再点提示即可安装
    木刨|锤子|锯子|扳手|无尽|简单|普通|困难
    初次啮合|大小匹配|双灯泡|工坊猫咪|狭窄缝隙|刨木台|变形齿轮|巨型齿轮|传动轴|三灯塔|隐藏路线|蝴蝶发条|铁锤工坊之心|铁工台|三角陷阱|方形回路|狭窄通道|锯齿山脊|锯木厂|匹配旋向|交错转动|双驱同步|独立回路|钟塔之冠|发条大师
  `);
  add('zh-Hant', '繁體中文', `
    開始|繼續|關卡|設定|首頁|關閉|上一關|下一關|提示|重設|復原|重玩|新謎題|語言|背景音樂|音效|音量
    已修復|卡住|完成|步數|用時|星數：{n}|取下卡住的齒輪|依箭頭方向轉動|空間不足|已取回齒輪|再點提示即可裝上
    木刨|錘子|鋸子|扳手|無盡|簡單|普通|困難
    初次嚙合|大小配對|雙燈泡|工坊貓咪|狹窄縫隙|刨木台|變形齒輪|巨型齒輪|傳動軸|三燈塔|隱藏路線|蝴蝶發條|鐵錘工坊之心|鐵工台|三角陷阱|方形迴路|狹窄通道|鋸齒山脊|鋸木廠|配合轉向|交錯轉動|雙驅同步|獨立迴路|鐘塔之冠|發條大師
  `);
  add('ja', '日本語', `
    はじめる|つづきから|ステージ|設定|ホーム|閉じる|前へ|次へ|ヒント|リセット|元に戻す|もう一度|新しいパズル|言語|BGM|効果音|音量
    修理済み|詰まり|完了|手数|時間|星{n}個|詰まった歯車を外す|矢印の向きに合わせる|スペース不足|歯車を回収|もう一度ヒントで設置
    かんな|金づち|のこぎり|レンチ|無限|かんたん|ふつう|むずかしい
    初めてのかみ合わせ|サイズを合わせて|双子の電球|工房の猫|狭いすき間|かんな台|変わる歯車|巨大歯車|伝達軸|三灯の塔|隠れた経路|蝶のぜんまい|金づち工房の心臓|鉄工の作業台|三角の罠|四角い回路|細い通路|のこぎりの尾根|製材所|回転方向を合わせて|交差する回転|二つの動力|独立回路|時計塔の冠|ぜんまい名人
  `);
  add('es', 'Español', `
    Empezar|Continuar|Niveles|Ajustes|Inicio|Cerrar|Anterior|Siguiente|Pista|Reiniciar|Deshacer|Repetir|Nuevo puzle|Idioma|Música|Efectos de sonido|Volumen
    Reparados|Atasco|Listo|Movimientos|Tiempo|Estrellas: {n}|Quita un engranaje atascado|Sigue las flechas|Falta espacio|Engranaje retirado|Toca Pista para colocarlo
    Cepillo|Martillo|Sierra|Llave|Sin fin|Fácil|Normal|Difícil
    Primer encaje|Ajuste de tamaños|Bombillas gemelas|Gato del taller|Hueco estrecho|Banco de cepillado|Engranaje cambiante|Engranaje gigante|Eje de transmisión|Torre de tres luces|Ruta oculta|Muelle mariposa|Corazón del taller|Banco de metal|Trampa triangular|Circuito cuadrado|Paso angosto|Cresta dentada|Aserradero|Sentido de giro|Giros cruzados|Doble motor|Circuitos separados|Corona del reloj|Maestro relojero
  `);
  add('fr', 'Français', `
    Jouer|Reprendre|Niveaux|Options|Accueil|Fermer|Précédent|Suivant|Indice|Réinitialiser|Annuler|Rejouer|Nouveau puzzle|Langue|Musique|Effets sonores|Volume
    Réparés|Bloqué|Réparé|Coups|Temps|Étoiles : {n}|Retirez un engrenage bloqué|Suivez le sens des flèches|Pas assez de place|Engrenage retiré|Retouchez Indice pour placer
    Rabot|Marteau|Scie|Clé|Infini|Facile|Normal|Difficile
    Premier engrènement|La bonne taille|Ampoules jumelles|Chat de l’atelier|Fente étroite|Établi à raboter|Engrenage changeant|Roue géante|Arbre de transmission|Tour à trois lampes|Chemin caché|Ressort papillon|Cœur de l’atelier|Établi de métallier|Piège triangulaire|Boucle carrée|Passage étroit|Crête dentelée|Scierie|Sens de rotation|Rotations croisées|Deux moteurs|Circuits séparés|Couronne de l’horloge|Maître horloger
  `);
  add('de', 'Deutsch', `
    Start|Fortsetzen|Level|Optionen|Menü|Schließen|Zurück|Weiter|Hinweis|Zurücksetzen|Rückgängig|Wiederholen|Neues Rätsel|Sprache|Musik|Soundeffekte|Lautstärke
    Repariert|Klemmt|Fertig|Züge|Zeit|Sterne: {n}|Klemmendes Zahnrad entfernen|Pfeilrichtung beachten|Zu wenig Platz|Zahnrad entfernt|Hinweis erneut tippen
    Hobel|Hammer|Säge|Schlüssel|Endlos|Leicht|Normal|Schwer
    Erster Eingriff|Passende Größen|Zwillingslampen|Werkstattkatze|Schmale Lücke|Hobelbank|Wandelrad|Riesenzahnrad|Antriebswelle|Drei Lampen|Verborgener Weg|Schmetterlingsfeder|Herz der Werkstatt|Metallwerkbank|Dreiecksfalle|Quadratischer Kreis|Enger Durchgang|Sägezahnrücken|Sägewerk|Drehrichtung|Gekreuzte Drehung|Doppelantrieb|Getrennte Kreise|Krone des Uhrturms|Meisteruhrwerk
  `);
  add('it', 'Italiano', `
    Inizia|Continua|Livelli|Opzioni|Home|Chiudi|Indietro|Avanti|Indizio|Ripristina|Annulla|Rigioca|Nuovo puzzle|Lingua|Musica|Effetti sonori|Volume
    Riparati|Blocco|Fatto|Mosse|Tempo|Stelle: {n}|Togli un ingranaggio bloccato|Segui le frecce|Spazio insufficiente|Ingranaggio rimosso|Tocca di nuovo Indizio
    Pialla|Martello|Sega|Chiave|Infinito|Facile|Normale|Difficile
    Primo incastro|La misura giusta|Lampadine gemelle|Gatto di bottega|Fessura stretta|Banco da pialla|Ingranaggio mutevole|Ingranaggio gigante|Albero di trasmissione|Torre a tre luci|Percorso nascosto|Molla a farfalla|Cuore della bottega|Banco del fabbro|Trappola triangolare|Circuito quadrato|Passaggio stretto|Cresta dentata|Segheria|Verso di rotazione|Rotazioni incrociate|Doppio motore|Circuiti separati|Corona del campanile|Maestro orologiaio
  `);
  add('pt-BR', 'Português (Brasil)', `
    Jogar|Continuar|Fases|Opções|Início|Fechar|Anterior|Próxima|Dica|Reiniciar|Desfazer|Jogar de novo|Novo puzzle|Idioma|Música|Efeitos sonoros|Volume
    Consertados|Travou|Pronto|Jogadas|Tempo|Estrelas: {n}|Remova uma engrenagem travada|Siga o sentido das setas|Falta espaço|Engrenagem recolhida|Toque em Dica novamente
    Plaina|Martelo|Serra|Chave|Sem fim|Fácil|Normal|Difícil
    Primeiro encaixe|Tamanho certo|Lâmpadas gêmeas|Gato da oficina|Espaço estreito|Bancada da plaina|Engrenagem mutante|Engrenagem gigante|Eixo de transmissão|Torre de três luzes|Caminho oculto|Mola borboleta|Coração da oficina|Bancada de metal|Armadilha triangular|Circuito quadrado|Passagem estreita|Crista dentada|Serraria|Sentido de rotação|Giros cruzados|Motor duplo|Circuitos separados|Coroa da torre|Mestre relojoeiro
  `);
  add('ru', 'Русский', `
    Играть|Продолжить|Уровни|Настройки|Главная|Закрыть|Назад|Далее|Подсказка|Сбросить|Отменить|Ещё раз|Новая задача|Язык|Музыка|Звуки|Громкость
    Починено|Затор|Готово|Ходы|Время|Звёзды: {n}|Уберите заклинившую шестерню|Сверьтесь со стрелками|Мало места|Шестерня снята|Нажмите подсказку ещё раз
    Рубанок|Молоток|Пила|Ключ|Без конца|Легко|Обычно|Трудно
    Первое зацепление|Подбор размера|Две лампочки|Кот в мастерской|Узкая щель|Верстак|Меняющаяся шестерня|Гигантская шестерня|Передаточный вал|Башня с тремя лампами|Скрытый путь|Пружина-бабочка|Сердце мастерской|Стальной верстак|Треугольный капкан|Квадратный контур|Тесный проход|Зубчатый гребень|Лесопилка|Направление вращения|Встречные обороты|Двойной привод|Раздельные цепи|Корона часовой башни|Мастер часов
  `);
  add('uk', 'Українська', `
    Грати|Продовжити|Рівні|Налаштування|Головна|Закрити|Назад|Далі|Підказка|Скинути|Скасувати|Ще раз|Нова головоломка|Мова|Музика|Звукові ефекти|Гучність
    Полагоджено|Затор|Готово|Ходи|Час|Зірки: {n}|Зніміть заклинену шестерню|Звірте напрямок стрілок|Замало місця|Шестерню знято|Торкніться підказки ще раз
    Рубанок|Молоток|Пилка|Ключ|Без кінця|Легко|Звичайно|Важко
    Перше зчеплення|Добір розміру|Лампочки-близнюки|Кіт у майстерні|Вузька щілина|Верстак|Змінна шестерня|Гігантська шестерня|Передавальний вал|Вежа з трьома лампами|Прихований шлях|Пружина-метелик|Серце майстерні|Сталевий верстак|Трикутна пастка|Квадратний контур|Тісний прохід|Зубчастий гребінь|Лісопильня|Напрямок обертання|Зустрічне обертання|Подвійний привід|Окремі контури|Корона годинникової вежі|Майстер годинників
  `);
  add('tr', 'Türkçe', `
    Başla|Devam et|Bölümler|Ayarlar|Ana menü|Kapat|Önceki|Sonraki|İpucu|Sıfırla|Geri al|Tekrar oyna|Yeni bulmaca|Dil|Müzik|Ses efektleri|Ses düzeyi
    Onarılan|Sıkıştı|Tamam|Hamle|Süre|Yıldız: {n}|Sıkışan dişliyi çıkar|Ok yönünü eşleştir|Yer yetersiz|Dişli çıkarıldı|Yerleştirmek için tekrar dokun
    Rende|Çekiç|Testere|Anahtar|Sonsuz|Kolay|Normal|Zor
    İlk kavrama|Doğru boyut|İkiz ampuller|Atölye kedisi|Dar boşluk|Rende tezgâhı|Değişen dişli|Dev dişli|Aktarma mili|Üç ışıklı kule|Gizli yol|Kelebek yayı|Atölyenin kalbi|Metal tezgâhı|Üçgen tuzak|Kare döngü|Dar geçit|Testere dişli sırt|Kereste atölyesi|Dönüş yönü|Çapraz dönüş|Çift motor|Ayrı devreler|Saat kulesinin tacı|Saat ustası
  `);
  add('ar', 'العربية', `
    ابدأ|تابع|المراحل|الإعدادات|الرئيسية|إغلاق|السابق|التالي|تلميح|إعادة الضبط|تراجع|أعد اللعب|لغز جديد|اللغة|الموسيقى|المؤثرات الصوتية|مستوى الصوت
    تم الإصلاح|عالق|تم|الحركات|الوقت|النجوم: {n}|انزع ترسًا عالقًا|طابق اتجاه الأسهم|المساحة ضيقة|تمت إزالة الترس|اضغط التلميح مجددًا للتركيب
    مسحاج|مطرقة|منشار|مفتاح|بلا نهاية|سهل|عادي|صعب
    أول تعشيق|الحجم المناسب|مصباحان توأمان|قط الورشة|فجوة ضيقة|منضدة النجارة|الترس المتغير|الترس العملاق|عمود النقل|برج المصابيح الثلاثة|المسار الخفي|نابض الفراشة|قلب الورشة|منضدة الحدادة|فخ المثلث|حلقة مربعة|ممر ضيق|حافة مسننة|منشرة الخشب|اتجاه الدوران|دوران متقاطع|محركان|دوائر مستقلة|تاج برج الساعة|صانع الساعات
  `, 'rtl');
  add('hi', 'हिन्दी', `
    शुरू करें|जारी रखें|स्तर|सेटिंग|मुख्य पृष्ठ|बंद करें|पिछला|अगला|संकेत|रीसेट|पूर्ववत|फिर खेलें|नई पहेली|भाषा|संगीत|ध्वनि प्रभाव|आवाज़
    ठीक किए|अटका|पूरा|चालें|समय|सितारे: {n}|अटका गियर हटाएँ|तीरों की दिशा मिलाएँ|जगह कम है|गियर हटा दिया|लगाने के लिए संकेत फिर दबाएँ
    रंदा|हथौड़ा|आरी|पाना|अंतहीन|आसान|सामान्य|कठिन
    पहला जोड़|सही आकार|जुड़वाँ बल्ब|कार्यशाला की बिल्ली|संकरी जगह|बढ़ई की मेज़|बदलता गियर|विशाल गियर|संचरण शाफ़्ट|तीन बत्तियों का मीनार|छिपा रास्ता|तितली स्प्रिंग|कार्यशाला का दिल|लोहार की मेज़|त्रिकोण जाल|चौकोर चक्र|संकरी राह|आरी की धार|आरा मिल|घुमाव की दिशा|उलटे घुमाव|दोहरा मोटर|अलग चक्र|घंटाघर का मुकुट|घड़ी का उस्ताद
  `);
  add('th', 'ไทย', `
    เริ่มเล่น|เล่นต่อ|ด่าน|ตั้งค่า|หน้าหลัก|ปิด|ก่อนหน้า|ถัดไป|คำใบ้|เริ่มใหม่|ย้อนกลับ|เล่นซ้ำ|ปริศนาใหม่|ภาษา|เพลง|เสียงเอฟเฟกต์|ระดับเสียง
    ซ่อมแล้ว|ติดขัด|สำเร็จ|จำนวนครั้ง|เวลา|ดาว: {n}|ถอดเฟืองที่ติดออก|หมุนให้ตรงตามลูกศร|พื้นที่ไม่พอ|เก็บเฟืองแล้ว|แตะคำใบ้อีกครั้งเพื่อติดตั้ง
    กบไสไม้|ค้อน|เลื่อย|ประแจ|ไม่สิ้นสุด|ง่าย|ปกติ|ยาก
    เฟืองคู่แรก|ขนาดพอดี|หลอดไฟแฝด|แมวในโรงงาน|ช่องแคบ|โต๊ะไสไม้|เฟืองเปลี่ยนขนาด|เฟืองยักษ์|เพลาส่งกำลัง|หอไฟสามดวง|เส้นทางลับ|สปริงผีเสื้อ|หัวใจโรงงาน|โต๊ะช่างเหล็ก|กับดักสามเหลี่ยม|วงจรสี่เหลี่ยม|ทางแคบ|สันฟันเลื่อย|โรงเลื่อย|ทิศการหมุน|หมุนสวนทาง|มอเตอร์คู่|วงจรแยก|ยอดหอนาฬิกา|ช่างนาฬิกามือเอก
  `);
  add('vi', 'Tiếng Việt', `
    Bắt đầu|Tiếp tục|Màn chơi|Cài đặt|Trang chủ|Đóng|Trước|Tiếp|Gợi ý|Đặt lại|Hoàn tác|Chơi lại|Câu đố mới|Ngôn ngữ|Nhạc nền|Hiệu ứng âm thanh|Âm lượng
    Đã sửa|Bị kẹt|Xong|Lượt đi|Thời gian|Sao: {n}|Tháo bánh răng bị kẹt|Khớp hướng mũi tên|Thiếu chỗ|Đã thu bánh răng|Chạm Gợi ý lần nữa để lắp
    Bào|Búa|Cưa|Cờ lê|Vô tận|Dễ|Vừa|Khó
    Khớp đầu tiên|Đúng kích cỡ|Đèn sinh đôi|Mèo xưởng mộc|Khe hẹp|Bàn thợ mộc|Bánh răng biến hình|Bánh răng khổng lồ|Trục truyền động|Tháp ba đèn|Lối đi ẩn|Lò xo cánh bướm|Trái tim xưởng|Bàn thợ sắt|Bẫy tam giác|Vòng vuông|Lối hẹp|Sống răng cưa|Xưởng cưa|Chiều quay|Quay nghịch chiều|Động cơ đôi|Mạch riêng|Vương miện tháp đồng hồ|Bậc thầy đồng hồ
  `);
  add('id', 'Bahasa Indonesia', `
    Mulai|Lanjutkan|Level|Pengaturan|Beranda|Tutup|Sebelumnya|Berikutnya|Petunjuk|Atur ulang|Urungkan|Main lagi|Teka-teki baru|Bahasa|Musik|Efek suara|Volume
    Diperbaiki|Macet|Selesai|Langkah|Waktu|Bintang: {n}|Lepas roda gigi yang macet|Ikuti arah panah|Ruang kurang|Roda gigi dikembalikan|Ketuk Petunjuk lagi untuk pasang
    Ketam|Palu|Gergaji|Kunci|Tanpa akhir|Mudah|Normal|Sulit
    Kait pertama|Ukuran pas|Lampu kembar|Kucing bengkel|Celah sempit|Meja ketam|Gir berubah|Roda gigi raksasa|Poros penggerak|Menara tiga lampu|Jalur tersembunyi|Pegas kupu-kupu|Jantung bengkel|Meja pandai besi|Jebakan segitiga|Putaran persegi|Lorong sempit|Punggung gergaji|Kilang kayu|Arah putaran|Putaran silang|Penggerak ganda|Sirkuit terpisah|Mahkota menara jam|Ahli pembuat jam
  `);
  add('ms', 'Bahasa Melayu', `
    Mula|Sambung|Peringkat|Tetapan|Laman utama|Tutup|Sebelum|Seterusnya|Petunjuk|Tetap semula|Buat asal|Main lagi|Teka-teki baharu|Bahasa|Muzik|Kesan bunyi|Kelantangan
    Dibaiki|Tersekat|Siap|Langkah|Masa|Bintang: {n}|Keluarkan gear yang tersekat|Padankan arah anak panah|Ruang tidak cukup|Gear dikembalikan|Ketik Petunjuk sekali lagi
    Ketam|Tukul|Gergaji|Sepana|Tanpa tamat|Mudah|Biasa|Sukar
    Cantuman pertama|Saiz sepadan|Mentol kembar|Kucing bengkel|Celah sempit|Bangku ketam|Gear berubah|Gear gergasi|Aci pemacu|Menara tiga lampu|Laluan tersembunyi|Pegas rama-rama|Nadi bengkel|Bangku tukang besi|Perangkap segi tiga|Gelung segi empat|Laluan sempit|Rabung gigi gergaji|Kilang papan|Arah putaran|Putaran bersilang|Pemacu kembar|Litar berasingan|Mahkota menara jam|Tukang jam mahir
  `);
  add('nl', 'Nederlands', `
    Start|Verder|Levels|Instellingen|Startmenu|Sluiten|Vorige|Volgende|Hint|Herstellen|Ongedaan maken|Opnieuw|Nieuwe puzzel|Taal|Muziek|Geluidseffecten|Volume
    Gerepareerd|Vast|Klaar|Zetten|Tijd|Sterren: {n}|Haal een vast tandwiel weg|Volg de pijlen|Te weinig ruimte|Tandwiel teruggelegd|Tik nogmaals op Hint
    Schaaf|Hamer|Zaag|Sleutel|Eindeloos|Makkelijk|Normaal|Moeilijk
    Eerste koppeling|De juiste maat|Tweelinglampjes|Werkplaatskat|Smalle kier|Schaafbank|Wisseltandwiel|Reuzentandwiel|Aandrijfas|Toren met drie lichten|Verborgen route|Vlinderveer|Hart van de werkplaats|Metalen werkbank|Driehoeksval|Vierkante lus|Nauwe doorgang|Zaagtandkam|Houtzagerij|Draairichting|Gekruiste draaiingen|Dubbele aandrijving|Aparte circuits|Kroon van de klokkentoren|Meesterklokkenmaker
  `);
  add('pl', 'Polski', `
    Graj|Kontynuuj|Poziomy|Ustawienia|Menu|Zamknij|Wstecz|Dalej|Podpowiedź|Zresetuj|Cofnij|Zagraj ponownie|Nowa łamigłówka|Język|Muzyka|Efekty dźwiękowe|Głośność
    Naprawione|Zacięcie|Gotowe|Ruchy|Czas|Gwiazdki: {n}|Zdejmij zablokowaną zębatkę|Dopasuj kierunek strzałek|Brak miejsca|Zębatka odłożona|Dotknij podpowiedzi ponownie
    Strug|Młotek|Piła|Klucz|Bez końca|Łatwy|Normalny|Trudny
    Pierwsze zazębienie|Właściwy rozmiar|Bliźniacze żarówki|Kot w warsztacie|Wąska szczelina|Stół stolarski|Zmienne koło|Olbrzymia zębatka|Wał napędowy|Wieża z trzema lampami|Ukryta ścieżka|Sprężyna motylka|Serce warsztatu|Stalowy warsztat|Trójkątna pułapka|Kwadratowa pętla|Wąskie przejście|Ząbkowana grań|Tartak|Kierunek obrotu|Przeciwne obroty|Podwójny napęd|Oddzielne obwody|Korona wieży zegarowej|Mistrz zegarmistrz
  `);
  add('sv', 'Svenska', `
    Spela|Fortsätt|Nivåer|Inställningar|Hem|Stäng|Föregående|Nästa|Tips|Nollställ|Ångra|Spela igen|Nytt pussel|Språk|Musik|Ljudeffekter|Volym
    Lagade|Fast|Klart|Drag|Tid|Stjärnor: {n}|Ta bort ett fastnat kugghjul|Följ pilarnas riktning|För lite plats|Kugghjulet återlagt|Tryck på Tips igen
    Hyvel|Hammare|Såg|Nyckel|Oändligt|Lätt|Normal|Svårt
    Första ingreppet|Rätt storlek|Tvillinglampor|Verkstadskatten|Trång springa|Hyvelbänk|Föränderligt kugghjul|Jättekugghjul|Drivaxel|Torn med tre lampor|Dold väg|Fjärilsfjäder|Verkstadens hjärta|Metallbänk|Triangelfälla|Fyrkantig slinga|Smal passage|Sågtandad kam|Sågverket|Rotationsriktning|Korsad rotation|Dubbeldrift|Separata kretsar|Klocktornets krona|Urmakarmästare
  `);

  const workshopKeys = "workshop createLevel shareCode importLevel copy edit levelName tool size direction redo test save gear motor target fixed peg erase untitled needsMotor needsTarget needsGear pieceLimit alreadySolved connectTarget ready storageUnavailable badCode imported copied saved heart hearted discardEdits guideSnap horizontalGuide verticalGuide randomPins randomPinsSpace randomGears".split(" ");
  const workshopRows = {
    "ko": "레벨 공방|레벨 만들기|공유 코드|가져오기|복사|레벨 편집|레벨 이름|도구|크기|회전|다시 실행|시험 플레이|저장|이동 기어|동력|목표 전구|고정 기어|빈 핀|지우개|이름 없는 레벨|동력을 놓으세요|전구를 놓으세요|이동 기어를 놓으세요|기어 8개·전구 4개까지|처음엔 전구가 꺼져야 해요|모든 전구를 연결하세요|플레이 가능|브라우저 저장 차단|공유 코드 확인 필요|레벨을 가져왔어요|코드를 복사했어요|레벨을 저장했어요|하트|하트 취소|저장하지 않은 편집 내용은 사라집니다|가이드 스냅|가로 가이드|세로 가이드|무작위 빈 핀|빈 핀 공간 부족|무작위 기어",
    "en": "Level workshop|Create level|Share code|Import|Copy|Edit level|Level name|Tool|Size|Spin|Redo|Playtest|Save|Movable gear|Motor|Target bulb|Fixed gear|Empty peg|Erase|Untitled level|Add a motor|Add a bulb|Add a movable gear|Up to 8 gears and 4 bulbs|Bulbs must start off|Connect every bulb|Ready to play|Browser storage unavailable|Check the share code|Level imported|Code copied|Level saved|Like|Unlike|Unsaved edits will be lost|Guide snapping|Horizontal guide|Vertical guide|Random empty pins|Not enough space for pins|Random gears",
    "zh-Hans": "关卡工坊|创建关卡|分享码|导入|复制|编辑关卡|关卡名称|工具|大小|转向|重做|试玩|保存|可移动齿轮|电机|目标灯泡|固定齿轮|空轴|擦除|未命名关卡|添加电机|添加灯泡|添加可移动齿轮|最多8个齿轮和4个灯泡|灯泡初始应熄灭|接通所有灯泡|可以试玩|浏览器存储不可用|请检查分享码|已导入关卡|已复制分享码|关卡已保存|点赞|取消点赞|未保存的编辑内容将会丢失|吸附参考线|水平参考线|垂直参考线|随机空轴|空轴空间不足|随机齿轮",
    "zh-Hant": "關卡工坊|建立關卡|分享碼|匯入|複製|編輯關卡|關卡名稱|工具|大小|轉向|重做|試玩|儲存|可移動齒輪|馬達|目標燈泡|固定齒輪|空軸|清除|未命名關卡|加入馬達|加入燈泡|加入可移動齒輪|最多8個齒輪和4個燈泡|燈泡起初需熄滅|接通所有燈泡|可以試玩|瀏覽器儲存無法使用|請檢查分享碼|已匯入關卡|已複製分享碼|關卡已儲存|按讚|取消按讚|未儲存的編輯內容將會遺失|吸附參考線|水平參考線|垂直參考線|隨機空軸|空軸空間不足|隨機齒輪",
    "ja": "ステージ工房|ステージを作る|共有コード|取り込む|コピー|ステージ編集|ステージ名|ツール|サイズ|回転|やり直す|試遊|保存|動く歯車|モーター|目標電球|固定歯車|空き軸|消す|無題のステージ|モーターを置く|電球を置く|動く歯車を置く|歯車8個・電球4個まで|開始時は電球を消す|すべての電球をつなぐ|試遊可能|ブラウザに保存できません|共有コードを確認|取り込みました|コピーしました|保存しました|いいね|いいねを取り消す|保存していない編集内容は失われます|ガイドに吸着|水平ガイド|垂直ガイド|ランダム空き軸|空き軸の場所が足りません|ランダム歯車",
    "es": "Taller de niveles|Crear nivel|Código para compartir|Importar|Copiar|Editar nivel|Nombre del nivel|Herramienta|Tamaño|Giro|Rehacer|Probar|Guardar|Engranaje móvil|Motor|Bombilla objetivo|Engranaje fijo|Eje vacío|Borrar|Nivel sin nombre|Añade un motor|Añade una bombilla|Añade un engranaje móvil|Hasta 8 engranajes y 4 bombillas|Las bombillas deben empezar apagadas|Conecta todas las bombillas|Listo para jugar|Almacenamiento no disponible|Revisa el código|Nivel importado|Código copiado|Nivel guardado|Me gusta|Quitar me gusta|Los cambios sin guardar se perderán|Ajuste a guías|Guía horizontal|Guía vertical|Ejes libres al azar|Falta espacio para los ejes|Engranajes al azar",
    "fr": "Atelier de niveaux|Créer un niveau|Code de partage|Importer|Copier|Modifier le niveau|Nom du niveau|Outil|Taille|Rotation|Rétablir|Tester|Enregistrer|Engrenage mobile|Moteur|Ampoule cible|Engrenage fixe|Axe libre|Effacer|Niveau sans titre|Ajoutez un moteur|Ajoutez une ampoule|Ajoutez un engrenage mobile|8 engrenages et 4 ampoules au plus|Les ampoules doivent être éteintes au départ|Reliez toutes les ampoules|Prêt à jouer|Stockage indisponible|Vérifiez le code de partage|Niveau importé|Code copié|Niveau enregistré|J’aime|Retirer le j’aime|Les modifications non enregistrées seront perdues|Accrochage aux guides|Guide horizontal|Guide vertical|Axes libres aléatoires|Pas assez de place pour les axes|Engrenages aléatoires",
    "de": "Levelwerkstatt|Level erstellen|Teilcode|Importieren|Kopieren|Level bearbeiten|Levelname|Werkzeug|Größe|Drehrichtung|Wiederherstellen|Testspielen|Speichern|Bewegliches Zahnrad|Motor|Ziellampe|Festes Zahnrad|Freie Achse|Löschen|Unbenanntes Level|Motor hinzufügen|Lampe hinzufügen|Bewegliches Zahnrad hinzufügen|Bis zu 8 Zahnräder und 4 Lampen|Lampen müssen anfangs aus sein|Alle Lampen verbinden|Spielbereit|Browserspeicher nicht verfügbar|Teilcode prüfen|Level importiert|Code kopiert|Level gespeichert|Gefällt mir|Gefällt mir entfernen|Nicht gespeicherte Änderungen gehen verloren|An Hilfslinien einrasten|Waagerechte Hilfslinie|Senkrechte Hilfslinie|Zufällige freie Achsen|Zu wenig Platz für freie Achsen|Zufällige Zahnräder",
    "it": "Officina livelli|Crea livello|Codice di condivisione|Importa|Copia|Modifica livello|Nome del livello|Strumento|Misura|Rotazione|Ripristina|Prova|Salva|Ingranaggio mobile|Motore|Lampadina obiettivo|Ingranaggio fisso|Perno libero|Cancella|Livello senza nome|Aggiungi un motore|Aggiungi una lampadina|Aggiungi un ingranaggio mobile|Fino a 8 ingranaggi e 4 lampadine|Le lampadine devono partire spente|Collega tutte le lampadine|Pronto per giocare|Memoria del browser non disponibile|Controlla il codice|Livello importato|Codice copiato|Livello salvato|Mi piace|Rimuovi mi piace|Le modifiche non salvate andranno perse|Aggancio alle guide|Guida orizzontale|Guida verticale|Perni liberi casuali|Spazio insufficiente per i perni|Ingranaggi casuali",
    "pt-BR": "Oficina de fases|Criar fase|Código de compartilhamento|Importar|Copiar|Editar fase|Nome da fase|Ferramenta|Tamanho|Rotação|Refazer|Testar|Salvar|Engrenagem móvel|Motor|Lâmpada-alvo|Engrenagem fixa|Eixo livre|Apagar|Fase sem título|Adicione um motor|Adicione uma lâmpada|Adicione uma engrenagem móvel|Até 8 engrenagens e 4 lâmpadas|As lâmpadas devem começar apagadas|Conecte todas as lâmpadas|Pronta para jogar|Armazenamento indisponível|Confira o código|Fase importada|Código copiado|Fase salva|Curtir|Descurtir|As edições não salvas serão perdidas|Encaixe nas guias|Guia horizontal|Guia vertical|Eixos livres aleatórios|Falta espaço para os eixos|Engrenagens aleatórias",
    "ru": "Мастерская уровней|Создать уровень|Код обмена|Импортировать|Копировать|Править уровень|Название|Инструмент|Размер|Вращение|Повторить|Тест|Сохранить|Подвижная шестерня|Мотор|Целевая лампа|Фиксированная шестерня|Свободная ось|Стереть|Уровень без имени|Добавьте мотор|Добавьте лампу|Добавьте подвижную шестерню|До 8 шестерён и 4 ламп|В начале лампы должны быть выключены|Подключите все лампы|Готово к игре|Хранилище недоступно|Проверьте код|Уровень импортирован|Код скопирован|Уровень сохранён|Нравится|Убрать отметку|Несохранённые изменения будут потеряны|Привязка к направляющим|Горизонтальная направляющая|Вертикальная направляющая|Случайные свободные оси|Недостаточно места для осей|Случайные шестерни",
    "uk": "Майстерня рівнів|Створити рівень|Код поширення|Імпортувати|Копіювати|Редагувати рівень|Назва рівня|Інструмент|Розмір|Обертання|Повторити|Тестувати|Зберегти|Рухома шестерня|Мотор|Цільова лампа|Нерухома шестерня|Вільна вісь|Стерти|Рівень без назви|Додайте мотор|Додайте лампу|Додайте рухому шестерню|До 8 шестерень і 4 ламп|Спочатку лампи мають бути вимкнені|Під’єднайте всі лампи|Можна грати|Сховище недоступне|Перевірте код|Рівень імпортовано|Код скопійовано|Рівень збережено|Подобається|Скасувати вподобання|Незбережені зміни буде втрачено|Прив’язка до напрямних|Горизонтальна напрямна|Вертикальна напрямна|Випадкові вільні осі|Замало місця для осей|Випадкові шестерні",
    "tr": "Bölüm atölyesi|Bölüm oluştur|Paylaşım kodu|İçe aktar|Kopyala|Bölümü düzenle|Bölüm adı|Araç|Boyut|Dönüş|Yinele|Dene|Kaydet|Hareketli dişli|Motor|Hedef ampul|Sabit dişli|Boş mil|Sil|Adsız bölüm|Motor ekle|Ampul ekle|Hareketli dişli ekle|En fazla 8 dişli ve 4 ampul|Ampuller başta sönük olmalı|Tüm ampulleri bağla|Oynamaya hazır|Tarayıcı depolaması yok|Paylaşım kodunu denetle|Bölüm içe aktarıldı|Kod kopyalandı|Bölüm kaydedildi|Beğen|Beğeniyi kaldır|Kaydedilmemiş düzenlemeler kaybolacak|Kılavuza yapışma|Yatay kılavuz|Dikey kılavuz|Rastgele boş miller|Boş miller için yer yok|Rastgele dişliler",
    "ar": "ورشة المراحل|أنشئ مرحلة|رمز المشاركة|استيراد|نسخ|تحرير المرحلة|اسم المرحلة|أداة|الحجم|الدوران|إعادة|جرّب|حفظ|ترس متحرك|محرك|مصباح الهدف|ترس ثابت|محور فارغ|مسح|مرحلة بلا اسم|أضف محركًا|أضف مصباحًا|أضف ترسًا متحركًا|حتى 8 تروس و4 مصابيح|يجب أن تكون المصابيح مطفأة في البداية|صِل كل المصابيح|جاهزة للعب|تخزين المتصفح غير متاح|تحقق من رمز المشاركة|تم استيراد المرحلة|تم نسخ الرمز|تم حفظ المرحلة|أعجبني|إلغاء الإعجاب|ستُفقد التعديلات غير المحفوظة|الالتقاط إلى الأدلة|دليل أفقي|دليل عمودي|محاور فارغة عشوائية|لا مساحة كافية للمحاور|تروس عشوائية",
    "hi": "स्तर कार्यशाला|स्तर बनाएँ|शेयर कोड|आयात करें|कॉपी|स्तर बदलें|स्तर का नाम|औज़ार|आकार|दिशा|फिर करें|आजमाएँ|सहेजें|चल गियर|मोटर|लक्ष्य बल्ब|स्थिर गियर|खाली धुरी|मिटाएँ|बेनाम स्तर|मोटर जोड़ें|बल्ब जोड़ें|चल गियर जोड़ें|अधिकतम 8 गियर और 4 बल्ब|बल्ब शुरू में बंद होने चाहिए|सभी बल्ब जोड़ें|खेलने के लिए तैयार|ब्राउज़र स्टोरेज उपलब्ध नहीं|शेयर कोड जाँचें|स्तर आयात किया|कोड कॉपी हुआ|स्तर सहेजा|पसंद|पसंद हटाएँ|बिना सहेजे बदलाव खो जाएँगे|गाइड से चिपकाएँ|क्षैतिज गाइड|ऊर्ध्वाधर गाइड|यादृच्छिक खाली धुरियाँ|धुरियों के लिए जगह कम है|यादृच्छिक गियर",
    "th": "โรงงานสร้างด่าน|สร้างด่าน|รหัสแชร์|นำเข้า|คัดลอก|แก้ไขด่าน|ชื่อด่าน|เครื่องมือ|ขนาด|ทิศหมุน|ทำซ้ำ|ทดลองเล่น|บันทึก|เฟืองย้ายได้|มอเตอร์|หลอดเป้าหมาย|เฟืองคงที่|แกนว่าง|ลบ|ด่านไม่มีชื่อ|เพิ่มมอเตอร์|เพิ่มหลอดไฟ|เพิ่มเฟืองย้ายได้|สูงสุด 8 เฟืองและ 4 หลอด|หลอดไฟต้องดับตอนเริ่ม|เชื่อมหลอดไฟทุกดวง|พร้อมเล่น|พื้นที่เก็บข้อมูลไม่พร้อมใช้|ตรวจสอบรหัสแชร์|นำเข้าด่านแล้ว|คัดลอกรหัสแล้ว|บันทึกด่านแล้ว|ถูกใจ|เลิกถูกใจ|การแก้ไขที่ยังไม่บันทึกจะหายไป|ยึดกับเส้นไกด์|เส้นไกด์แนวนอน|เส้นไกด์แนวตั้ง|สุ่มแกนว่าง|พื้นที่สำหรับแกนไม่พอ|สุ่มเฟือง",
    "vi": "Xưởng tạo màn|Tạo màn|Mã chia sẻ|Nhập|Sao chép|Sửa màn|Tên màn|Công cụ|Cỡ|Chiều quay|Làm lại|Chơi thử|Lưu|Bánh răng di động|Động cơ|Đèn mục tiêu|Bánh răng cố định|Trục trống|Xóa|Màn chưa đặt tên|Thêm động cơ|Thêm bóng đèn|Thêm bánh răng di động|Tối đa 8 bánh răng và 4 đèn|Đèn phải tắt lúc đầu|Nối tất cả đèn|Sẵn sàng chơi|Không lưu được trên trình duyệt|Kiểm tra mã chia sẻ|Đã nhập màn|Đã sao chép mã|Đã lưu màn|Thích|Bỏ thích|Các chỉnh sửa chưa lưu sẽ bị mất|Bám đường căn|Đường căn ngang|Đường căn dọc|Trục trống ngẫu nhiên|Không đủ chỗ cho trục|Bánh răng ngẫu nhiên",
    "id": "Bengkel level|Buat level|Kode berbagi|Impor|Salin|Edit level|Nama level|Alat|Ukuran|Arah putar|Ulangi|Uji main|Simpan|Roda gigi lepas|Motor|Lampu sasaran|Roda gigi tetap|Poros kosong|Hapus|Level tanpa judul|Tambahkan motor|Tambahkan lampu|Tambahkan roda gigi lepas|Maks. 8 roda gigi dan 4 lampu|Lampu harus mati di awal|Sambungkan semua lampu|Siap dimainkan|Penyimpanan tidak tersedia|Periksa kode berbagi|Level diimpor|Kode disalin|Level disimpan|Suka|Batal suka|Suntingan yang belum disimpan akan hilang|Lekatkan ke garis bantu|Garis bantu horizontal|Garis bantu vertikal|Poros kosong acak|Ruang untuk poros kurang|Roda gigi acak",
    "ms": "Bengkel peringkat|Cipta peringkat|Kod kongsi|Import|Salin|Edit peringkat|Nama peringkat|Alat|Saiz|Arah putaran|Buat semula|Uji main|Simpan|Gear boleh alih|Motor|Mentol sasaran|Gear tetap|Aci kosong|Padam|Peringkat tanpa tajuk|Tambah motor|Tambah mentol|Tambah gear boleh alih|Maks. 8 gear dan 4 mentol|Mentol mesti padam pada awalnya|Sambungkan semua mentol|Sedia dimainkan|Storan tidak tersedia|Semak kod kongsi|Peringkat diimport|Kod disalin|Peringkat disimpan|Suka|Batal suka|Suntingan yang belum disimpan akan hilang|Lekap pada panduan|Panduan mendatar|Panduan menegak|Aci kosong rawak|Ruang untuk aci tidak cukup|Gear rawak",
    "nl": "Levelwerkplaats|Level maken|Deelcode|Importeren|Kopiëren|Level bewerken|Levelnaam|Gereedschap|Maat|Draairichting|Opnieuw toepassen|Testen|Opslaan|Los tandwiel|Motor|Doellamp|Vast tandwiel|Vrije as|Wissen|Naamloos level|Voeg een motor toe|Voeg een lamp toe|Voeg een los tandwiel toe|Max. 8 tandwielen en 4 lampen|Lampen moeten uit beginnen|Verbind alle lampen|Klaar om te spelen|Browseropslag niet beschikbaar|Controleer de deelcode|Level geïmporteerd|Code gekopieerd|Level opgeslagen|Vind ik leuk|Vind ik niet meer leuk|Niet-opgeslagen wijzigingen gaan verloren|Uitlijnen op hulplijnen|Horizontale hulplijn|Verticale hulplijn|Willekeurige vrije assen|Te weinig ruimte voor assen|Willekeurige tandwielen",
    "pl": "Warsztat poziomów|Utwórz poziom|Kod udostępniania|Importuj|Kopiuj|Edytuj poziom|Nazwa poziomu|Narzędzie|Rozmiar|Kierunek obrotu|Ponów|Testuj|Zapisz|Ruchoma zębatka|Silnik|Żarówka docelowa|Stała zębatka|Wolna oś|Usuń|Poziom bez nazwy|Dodaj silnik|Dodaj żarówkę|Dodaj ruchomą zębatkę|Do 8 zębatek i 4 żarówek|Żarówki powinny zaczynać zgaszone|Połącz wszystkie żarówki|Można grać|Zapis w przeglądarce niedostępny|Sprawdź kod|Zaimportowano poziom|Skopiowano kod|Zapisano poziom|Polub|Usuń polubienie|Niezapisane zmiany zostaną utracone|Przyciąganie do prowadnic|Prowadnica pozioma|Prowadnica pionowa|Losowe wolne osie|Brak miejsca na osie|Losowe zębatki",
    "sv": "Nivåverkstad|Skapa nivå|Delningskod|Importera|Kopiera|Redigera nivå|Nivånamn|Verktyg|Storlek|Rotationsriktning|Gör om|Testspela|Spara|Flyttbart kugghjul|Motor|Mållampa|Fast kugghjul|Tom axel|Sudd|Namnlös nivå|Lägg till en motor|Lägg till en lampa|Lägg till ett flyttbart kugghjul|Högst 8 kugghjul och 4 lampor|Lamporna måste vara släckta från början|Anslut alla lampor|Redo att spela|Lagring inte tillgänglig|Kontrollera delningskoden|Nivån importerades|Koden kopierades|Nivån sparades|Gilla|Sluta gilla|Osparade ändringar går förlorade|Fäst vid stödlinjer|Vågrät stödlinje|Lodrät stödlinje|Slumpade tomma axlar|För lite plats för axlar|Slumpade kugghjul",
  };
  for (const [code, locale] of Object.entries(locales)) {
    const values = workshopRows[code].split('|');
    if (values.length !== workshopKeys.length) throw new Error(`Invalid workshop locale: ${code}`);
    for (const [index, key] of workshopKeys.entries()) locale.text[key] = values[index];
  }

  const hintShopKeys = "gems hintShop hintFakePin hintGear hintFakePinDesc hintGearDesc owned buy purchased notEnoughGems noFakePins pickHintPin fakePinRemoved gearRevealed alreadyCorrectPin noHints gemReward shopRewardTip back giveUpLeave leaveConfirm keepPlaying shopPackages shopBundles shopSingles eraserPack bulbPack toolboxPack eraserBundle bulbBundle bestValue packPurchased".split(" ");
  const hintShopRows = {
    "ko": "보석|힌트 상점|가짜 핀 지우기|기어 표시하기|쓰지 않는 핀 하나를 회색으로 비활성화해 경우의 수를 줄입니다.|원하는 핀을 선택하면 들어갈 기어 크기를 투명하게 표시합니다. 가짜 핀이면 회색으로 비활성화됩니다.|보유 {n}개|구매|힌트를 구매했습니다|보석이 부족합니다|지울 가짜 핀이 없습니다|기어를 확인할 핀을 선택하세요|가짜 핀을 비활성화했습니다|정답 기어 크기를 표시했습니다|이미 정답 기어가 놓여 있습니다|힌트가 부족해 상점으로 이동합니다|보석 +{n}|레벨을 완료하면 보석을 얻을 수 있습니다.|돌아가기|포기하고 나가기|현재 진행 중인 레벨을 포기하고 나가시겠습니까?|계속하기|패키지 상품|번들 상품|단품 힌트|빠루 패키지|전구 패키지|공구 상자 패키지|빠루 번들|전구 번들|최고 혜택|상품을 구매했습니다",
    "en": "Gems|Hint shop|Remove fake pin|Show gear|Greys out one unused pin to narrow down your choices.|Tap a pin to preview its gear size. If it is a fake pin, it turns grey instead.|Owned: {n}|Buy|Hint purchased|Not enough gems|No fake pins left|Tap a pin to inspect|Fake pin disabled|Gear size revealed|Correct gear already placed|Out of hints — opening shop|+{n} Gems|Clear levels to earn more gems.|Back|Give up & leave|Give up this level and leave?|Keep playing|Packages|Bundles|Single hints|Crowbar package|Bulb package|Toolbox package|Crowbar bundle|Bulb bundle|BEST|Item purchased",
    "zh-Hans": "宝石|提示商店|移除假轴|显示齿轮|将一个无用空轴置灰以减少干扰。|点选任意空轴以预览所需齿轮大小；若为假轴则直接置灰。|拥有 {n} 个|购买|已购买提示|宝石不足|没有可移除的假轴|请点选要查看的空轴|已置灰假轴|已显示正确齿轮大小|该位置已放置正确齿轮|提示不足，正在打开商店|宝石 +{n}|通关关卡即可获得宝石。|返回|放弃并离开|确定要放弃当前关卡并离开吗？|继续游玩|超值礼包|组合包|单品提示|撬棍礼包|灯泡礼包|工具箱礼包|撬棍组合包|灯泡组合包|超值|已购买商品",
    "zh-Hant": "寶石|提示商店|移除假軸|顯示齒輪|將一個無用空軸變灰以減少干擾。|點選任意空軸以預覽所需齒輪大小；若為假軸則直接變灰。|持有 {n} 個|購買|已購買提示|寶石不足|沒有可移除的假軸|請點選要查看的空軸|已停用假軸|已顯示正確齒輪大小|該位置已放置正確齒輪|提示不足，正在開啟商店|寶石 +{n}|完成關卡即可獲得寶石。|返回|放棄並離開|確定要放棄目前關卡並離開嗎？|繼續遊玩|超值禮包|組合包|單品提示|撬棍禮包|燈泡禮包|工具箱禮包|撬棍組合包|燈泡組合包|超值|已購買商品",
    "ja": "宝石|ヒントショップ|偽ピン消去|歯車を表示|使わないピンを1つグレーにして選択肢を減らします。|ピンを選ぶと入る歯車の大きさを透過表示します。偽ピンならグレーになります。|所持 {n}個|購入|ヒントを購入しました|宝石が足りません|消せる偽ピンがありません|確認するピンをタップしてください|偽ピンを無効化しました|正解の歯車サイズを表示しました|すでに正解の歯車があります|ヒント不足のためショップを開きます|宝石 +{n}|ステージクリアで宝石を獲得できます。|戻る|あきらめて出る|このステージをあきらめて出ますか？|続ける|パッケージ|バンドル|単品ヒント|バールパッケージ|電球パッケージ|工具箱パッケージ|バールバンドル|電球バンドル|お得|商品を購入しました",
    "es": "Gemas|Tienda de pistas|Quitar eje falso|Mostrar engranaje|Desactiva en gris un eje sin uso para reducir opciones.|Toca un eje para ver el tamaño del engranaje. Si es falso, solo se volverá gris.|Tienes: {n}|Comprar|Pista comprada|No hay suficientes gemas|No quedan ejes falsos|Toca un eje para inspeccionar|Eje falso desactivado|Tamaño de engranaje mostrado|Ya está el engranaje correcto|Sin pistas — abriendo tienda|+{n} Gemas|Completa niveles para ganar gemas.|Volver|Rendirse y salir|¿Rendirse y salir de este nivel?|Seguir jugando|Paquetes|Lotes|Pistas sueltas|Paquete palanca|Paquete bombilla|Paquete caja de herramientas|Lote palanca|Lote bombilla|MEJOR|Compra realizada",
    "fr": "Gemmes|Boutique d’indices|Retirer faux axe|Afficher engrenage|Grise un axe inutilisé pour réduire les possibilités.|Touchez un axe pour prévisualiser la taille d’engrenage. S’il est faux, il devient gris.|En stock : {n}|Acheter|Indice acheté|Pas assez de gemmes|Aucun faux axe restant|Touchez un axe à inspecter|Faux axe désactivé|Taille d’engrenage affichée|Bon engrenage déjà posé|Plus d’indices — boutique ouverte|+{n} Gemmes|Terminez des niveaux pour gagner des gemmes.|Retour|Abandonner et quitter|Abandonner ce niveau et quitter ?|Continuer|Packs|Lots|À l’unité|Pack pied-de-biche|Pack ampoule|Pack boîte à outils|Lot pied-de-biche|Lot ampoule|TOP|Achat effectué",
    "de": "Edelsteine|Hinweis-Shop|Falsche Achse weg|Zahnrad zeigen|Graut eine ungenutzte Achse aus, um Optionen zu reduzieren.|Tippe auf eine Achse für die Zahnradgröße. Ist sie falsch, wird sie nur grau.|Vorrat: {n}|Kaufen|Hinweis gekauft|Nicht genug Edelsteine|Keine falschen Achsen übrig|Tippe eine Achse an|Falsche Achse deaktiviert|Zahnradgröße angezeigt|Richtiges Zahnrad liegt schon|Keine Hinweise — Shop öffnet|+{n} Edelsteine|Schließe Level ab, um Edelsteine zu verdienen.|Zurück|Aufgeben & verlassen|Dieses Level aufgeben und verlassen?|Weiterspielen|Pakete|Bündel|Einzelhinweise|Brecheisen-Paket|Glühbirnen-Paket|Werkzeugkasten-Paket|Brecheisen-Bündel|Glühbirnen-Bündel|BESTE|Artikel gekauft",
    "it": "Gemme|Negozio indizi|Rimuovi perno falso|Mostra ingranaggio|Rende grigio un perno inutilizzato per ridurre le opzioni.|Tocca un perno per vedere la misura. Se è falso, diventa solo grigio.|Disponibili: {n}|Acquista|Indizio acquistato|Gemme insufficienti|Nessun perno falso rimasto|Tocca un perno da controllare|Perno falso disattivato|Misura ingranaggio mostrata|Ingranaggio corretto già presente|Indizi esauriti — apro il negozio|+{n} Gemme|Completa i livelli per ottenere gemme.|Indietro|Arrenditi ed esci|Vuoi abbandonare questo livello e uscire?|Continua|Pacchetti|Bundle|Indizi singoli|Pacchetto piede di porco|Pacchetto lampadina|Pacchetto cassetta attrezzi|Bundle piede di porco|Bundle lampadina|TOP|Acquisto completato",
    "pt-BR": "Gemas|Loja de dicas|Remover eixo falso|Mostrar engrenagem|Deixa cinza um eixo sem uso para reduzir as opções.|Toque em um eixo para ver o tamanho da engrenagem. Se for falso, fica cinza.|Possui: {n}|Comprar|Dica comprada|Gemas insuficientes|Sem eixos falsos|Toque em um eixo para ver|Eixo falso desativado|Tamanho da engrenagem exibido|Engrenagem correta já colocada|Sem dicas — abrindo loja|+{n} Gemas|Conclua fases para ganhar gemas.|Voltar|Desistir e sair|Desistir desta fase e sair?|Continuar|Pacotes|Combos|Dicas avulsas|Pacote pé de cabra|Pacote lâmpada|Pacote caixa de ferramentas|Combo pé de cabra|Combo lâmpada|MELHOR|Compra concluída",
    "ru": "Самоцветы|Магазин подсказок|Убрать ложную ось|Показать шестерню|Делает одну лишнюю ось серой, сокращая варианты.|Нажмите на ось, чтобы увидеть размер шестерни. Ложная ось станет серой.|В наличии: {n}|Купить|Подсказка куплена|Недостаточно самоцветов|Ложных осей не осталось|Выберите ось для проверки|Ложная ось отключена|Размер шестерни показан|Правильная шестерня уже стоит|Подсказки кончились — магазин|+{n} самоцв.|Проходите уровни, чтобы получать самоцветы.|Назад|Сдаться и выйти|Сдаться и выйти с этого уровня?|Продолжить|Наборы|Комплекты|Поштучно|Набор монтировки|Набор лампы|Набор инструментов|Комплект монтировки|Комплект лампы|ВЫГОДА|Покупка завершена",
    "uk": "Самоцвіти|Крамниця підказок|Прибрати хибну вісь|Показати шестерню|Робить одну зайву вісь сірою, зменшуючи кількість варіантів.|Торкніться осі, щоб побачити розмір шестерні. Хибна вісь стане сірою.|У наявності: {n}|Купити|Підказку придбано|Недостатньо самоцвітів|Хибних осей немає|Оберіть вісь для перевірки|Хибну вісь вимкнено|Розмір шестерні показано|Правильна шестерня вже стоїть|Підказки скінчились — крамниця|+{n} самоцв.|Проходьте рівні, щоб отримувати самоцвіти.|Назад|Здатися і вийти|Здатися і вийти з цього рівня?|Продовжити|Набори|Комплекти|Поштучно|Набір монтування|Набір лампи|Набір інструментів|Комплект монтування|Комплект лампи|ВИГОДА|Покупку завершено",
    "tr": "Mücevher|İpucu mağazası|Sahte mili sil|Dişliyi göster|Kullanılmayan bir mili grileştirerek seçenekleri azaltır.|Boyutu görmek için bir mile dokun. Sahteyse yalnızca gri olur.|Mevcut: {n}|Satın al|İpucu satın alındı|Yetersiz mücevher|Kaldırılacak sahte mil yok|İncelemek için bir mile dokun|Sahte mil devre dışı|Dişli boyutu gösterildi|Doğru dişli zaten takılı|İpucu bitti — mağaza açılıyor|+{n} Mücevher|Mücevher kazanmak için bölümleri tamamla.|Geri|Pes et ve çık|Bu bölümden pes edip çıkmak istiyor musun?|Devam et|Paketler|Demetler|Tekli ipuçları|Levye paketi|Ampul paketi|Alet çantası paketi|Levye demeti|Ampul demeti|EN İYİ|Satın alındı",
    "ar": "جواهر|متجر التلميحات|إزالة محور مزيف|إظهار الترس|يعطّل محورًا غير مستخدم باللون الرمادي لتقليل الاحتمالات.|انقر محورًا لعرض حجم الترس. إذا كان مزيفًا سيصبح رماديًا فقط.|لديك: {n}|شراء|تم شراء التلميح|الجواهر غير كافية|لا توجد محاور مزيفة|اختر محورًا للفحص|تم تعطيل المحور المزيف|تم عرض حجم الترس|الترس الصحيح موضوع بالفعل|نفدت التلميحات — فتح المتجر|+{n} جواهر|أكمل المراحل لكسب الجواهر.|رجوع|الاستسلام والخروج|هل تريد الاستسلام والخروج من هذه المرحلة؟|متابعة اللعب|الباقات|الحزم|تلميحات فردية|باقة العتلة|باقة المصباح|باقة صندوق الأدوات|حزمة العتلة|حزمة المصباح|الأفضل|تم الشراء",
    "hi": "रत्न|संकेत दुकान|नकली धुरी हटाएँ|गियर दिखाएँ|विकल्प कम करने के लिए एक अतिरिक्त धुरी को धूसर करता है।|गियर का आकार देखने के लिए धुरी चुनें। नकली होने पर केवल धूसर होगी।|उपलब्ध: {n}|खरीदें|संकेत खरीदा गया|रत्न पर्याप्त नहीं हैं|कोई नकली धुरी नहीं बची|जाँचने के लिए धुरी चुनें|नकली धुरी निष्क्रिय हुई|गियर का आकार दिखाया गया|सही गियर पहले से लगा है|संकेत समाप्त — दुकान खुल रही है|+{n} रत्न|अधिक रत्न पाने के लिए स्तर पूरे करें।|वापस|हार मानकर बाहर जाएँ|क्या आप यह स्तर छोड़कर बाहर जाना चाहते हैं?|खेलते रहें|पैकेज|बंडल|एकल संकेत|सब्बल पैकेज|बल्ब पैकेज|टूलबॉक्स पैकेज|सब्बल बंडल|बल्ब बंडल|सर्वश्रेष्ठ|खरीदारी पूर्ण",
    "th": "อัญมณี|ร้านคำใบ้|ลบแกนหลอก|แสดงเฟือง|ปิดแกนที่ไม่ได้ใช้เป็นสีเทาเพื่อลดตัวเลือก|แตะแกนที่ต้องการเพื่อดูขนาดเฟือง หากเป็นแกนหลอกจะกลายเป็นสีเทา|มีอยู่ {n}|ซื้อ|ซื้อคำใบ้แล้ว|อัญมณีไม่พอ|ไม่มีแกนหลอกเหลืออยู่|แตะแกนที่ต้องการตรวจสอบ|ปิดแกนหลอกแล้ว|แสดงขนาดเฟืองแล้ว|วางเฟืองถูกต้องอยู่แล้ว|คำใบ้หมด — กำลังเปิดร้าน|+{n} อัญมณี|ผ่านด่านเพื่อรับอัญมณีเพิ่ม|กลับ|ยอมแพ้และออก|ต้องการยอมแพ้และออกจากด่านนี้ไหม?|เล่นต่อ|แพ็กเกจ|บันเดิล|คำใบ้เดี่ยว|แพ็กเกจชะแลง|แพ็กเกจหลอดไฟ|แพ็กเกจกล่องเครื่องมือ|บันเดิลชะแลง|บันเดิลหลอดไฟ|คุ้มสุด|ซื้อสินค้าแล้ว",
    "vi": "Ngọc|Cửa hàng gợi ý|Xóa trục giả|Hiện bánh răng|Làm xám một trục thừa để giảm lựa chọn.|Chạm trục bất kỳ để xem cỡ bánh răng. Nếu là trục giả, nó sẽ chuyển xám.|Đang có: {n}|Mua|Đã mua gợi ý|Không đủ ngọc|Không còn trục giả|Chạm vào trục để kiểm tra|Đã vô hiệu hóa trục giả|Đã hiện cỡ bánh răng|Đã lắp đúng bánh răng|Hết gợi ý — mở cửa hàng|+{n} Ngọc|Hoàn thành màn chơi để nhận thêm ngọc.|Quay lại|Bỏ cuộc & thoát|Bạn muốn bỏ cuộc và thoát khỏi màn này?|Chơi tiếp|Gói ưu đãi|Combo|Gợi ý lẻ|Gói xà beng|Gói bóng đèn|Gói hộp dụng cụ|Combo xà beng|Combo bóng đèn|TỐT NHẤT|Đã mua thành công",
    "id": "Permata|Toko petunjuk|Hapus poros palsu|Tampilkan roda gigi|Menonaktifkan satu poros tak terpakai menjadi abu-abu.|Ketuk poros untuk melihat ukuran roda gigi. Jika palsu, hanya jadi abu-abu.|Dimiliki: {n}|Beli|Petunjuk dibeli|Permata tidak cukup|Tidak ada poros palsu|Ketuk poros untuk diperiksa|Poros palsu dinonaktifkan|Ukuran roda gigi ditampilkan|Roda gigi benar sudah terpasang|Petunjuk habis — membuka toko|+{n} Permata|Selesaikan level untuk mendapat permata.|Kembali|Menyerah & keluar|Menyerah dan keluar dari level ini?|Lanjut main|Paket|Bundel|Petunjuk satuan|Paket linggis|Paket bohlam|Paket kotak perkakas|Bundel linggis|Bundel bohlam|TERBAIK|Item dibeli",
    "ms": "Permata|Kedai petunjuk|Buang aci palsu|Tunjuk gear|Mengelabukan satu aci tidak digunakan untuk mengurangkan pilihan.|Ketik aci untuk melihat saiz gear. Jika palsu, ia hanya jadi kelabu.|Dimiliki: {n}|Beli|Petunjuk dibeli|Permata tidak mencukupi|Tiada aci palsu|Ketik aci untuk diperiksa|Aci palsu dinyahaktif|Saiz gear dipaparkan|Gear betul sudah dipasang|Petunjuk habis — membuka kedai|+{n} Permata|Selesaikan peringkat untuk dapat permata.|Kembali|Mengalah & keluar|Mengalah dan keluar dari peringkat ini?|Terus main|Pakej|Berkas|Petunjuk tunggal|Pakej tuil|Pakej mentol|Pakej kotak alatan|Berkas tuil|Berkas mentol|TERBAIK|Item dibeli",
    "nl": "Edelstenen|Tipwinkel|Nep-as verwijderen|Tandwiel tonen|Maakt een ongebruikte as grijs om opties te beperken.|Tik op een as voor de tandwielmaat. Een nep-as wordt alleen grijs.|In bezit: {n}|Kopen|Tip gekocht|Niet genoeg edelstenen|Geen nep-assen meer|Tik op een as om te bekijken|Nep-as uitgeschakeld|Tandwielmaat getoond|Juiste tandwiel ligt er al|Tips op — winkel opent|+{n} Edelstenen|Voltooi levels om edelstenen te verdienen.|Terug|Opgeven & verlaten|Dit level opgeven en verlaten?|Verder spelen|Pakketten|Bundels|Losse tips|Koevoetpakket|Lamppakket|Gereedschapskistpakket|Koevoetbundel|Lampbundel|BESTE|Aankoop voltooid",
    "pl": "Klejnoty|Sklep wskazówek|Usuń fałszywą oś|Pokaż zębatkę|Wyszarza jedną zbędną oś, aby zawęzić wybór.|Dotknij osi, by zobaczyć rozmiar zębatki. Fałszywa oś stanie się szara.|Posiadane: {n}|Kup|Kupiono wskazówkę|Za mało klejnotów|Brak fałszywych osi|Dotknij osi do sprawdzenia|Wyłączono fałszywą oś|Pokazano rozmiar zębatki|Właściwa zębatka już jest|Brak wskazówek — otwieram sklep|+{n} klejnotów|Ukończ poziomy, aby zdobywać klejnoty.|Wstecz|Poddaj się i wyjdź|Poddać się i opuścić ten poziom?|Graj dalej|Pakiety|Zestawy|Pojedyncze|Pakiet łomu|Pakiet żarówki|Pakiet skrzynki narzędzi|Zestaw łomu|Zestaw żarówki|NAJLEPSZY|Zakup zakończony",
    "sv": "Ädelstenar|Tipsbutik|Ta bort falsk axel|Visa kugghjul|Gråmarkerar en oanvänd axel för att minska alternativen.|Tryck på en axel för att se storleken. En falsk axel blir bara grå.|Har: {n}|Köp|Tips köpt|För få ädelstenar|Inga falska axlar kvar|Tryck på en axel att kontrollera|Falsk axel inaktiverad|Kugghjulsstorlek visad|Rätt kugghjul sitter redan|Slut på tips — öppnar butik|+{n} Ädelstenar|Klara nivåer för att tjäna ädelstenar.|Tillbaka|Ge upp och lämna|Ge upp den här nivån och lämna?|Fortsätt spela|Paket|Buntar|Enstaka tips|Kofotspaket|Glödlampspaket|Verktygslådepaket|Kofotsbunt|Glödlampsbunt|BÄST|Köpt",
  };
  for (const [code, locale] of Object.entries(locales)) {
    const values = hintShopRows[code].split('|');
    if (values.length !== hintShopKeys.length) throw new Error(`Invalid hintShop locale: ${code}`);
    for (const [index, key] of hintShopKeys.entries()) locale.text[key] = values[index];
  }

  const infinitePackKeys = "infEasy1 infEasy2 infEasy3 infEasy4 infNormal1 infNormal2 infNormal3 infNormal4 infHard1 infHard2 infHard3 infHard4 infPackExtra loadMorePack unlockPackTitle unlockPackConfirm unlockPackBtn cancel packUnlocked locked".split(" ");
  const infinitePackRows = {
    "ko": "견습 공방 팩|목재 기어 팩|잔잔한 태엽 팩|입문 회로 팩|황동 톱니 팩|동력 전구 팩|정밀 축 팩|시계 공방 팩|강철 태엽 팩|역회전 함정 팩|복합 기어 팩|마스터 시계탑 팩|무한 팩 {n}|다음 50레벨 패키지 더 보기|패키지 잠금 해제|보석 {cost}개를 사용해 \"{name}\" ({range}) 패키지를 여시겠습니까?|잠금 해제|취소|패키지가 열렸습니다!|잠김",
    "en": "Apprentice Bench Pack|Timber Gear Pack|Gentle Spring Pack|Starter Circuit Pack|Brass Cog Pack|Power Bulb Pack|Precision Shaft Pack|Clockwork Bench Pack|Steel Spring Pack|Reverse Spin Pack|Compound Gear Pack|Master Tower Pack|Endless Pack {n}|Show next 50-level pack|Unlock pack|Spend {cost} gems to unlock \"{name}\" ({range})?|Unlock|Cancel|Pack unlocked!|Locked",
    "zh-Hans": "学徒工坊包|木制齿轮包|轻柔发条包|入门回路包|黄铜齿牙包|动力灯泡包|精密传动包|钟表工坊包|精钢发条包|逆转陷阱包|复合齿轮包|大师钟塔包|无尽包 {n}|显示下50关礼包|解锁礼包|消耗 {cost} 颗宝石解锁“{name}”({range})吗？|解锁|取消|礼包已解锁！|未解锁",
    "zh-Hant": "學徒工坊包|木製齒輪包|輕柔發條包|入門迴路包|黃銅齒牙包|動力燈泡包|精密傳動包|鐘錶工坊包|精鋼發條包|逆轉陷阱包|複合齒輪包|大師鐘塔包|無盡包 {n}|顯示下50關禮包|解鎖禮包|花費 {cost} 顆寶石解鎖「{name}」({range}) 嗎？|解鎖|取消|禮包已解鎖！|未解鎖",
    "ja": "見習い工房パック|木製歯車パック|穏やかぜんまいパック|入門回路パック|真鍮歯車パック|動力電球パック|精密シャフトパック|時計工房パック|鋼鉄ぜんまいパック|逆回転の罠パック|複合歯車パック|時計塔マスターパック|無限パック {n}|次の50ステージを表示|パック解放|宝石{cost}個を使って「{name}」({range})を解放しますか？|解放|キャンセル|パックを解放しました！|ロック中",
    "es": "Paquete aprendiz|Paquete de madera|Paquete muelle suave|Paquete circuito inicial|Paquete de latón|Paquete bombilla|Paquete eje preciso|Paquete relojería|Paquete de acero|Paquete giro inverso|Paquete compuesto|Paquete torre maestra|Paquete sin fin {n}|Ver 50 niveles más|Desbloquear paquete|¿Usar {cost} gemas para abrir \"{name}\" ({range})?|Desbloquear|Cancelar|¡Paquete desbloqueado!|Bloqueado",
    "fr": "Pack apprenti|Pack bois|Pack ressort doux|Pack circuit débutant|Pack laiton|Pack ampoule|Pack arbre précis|Pack horlogerie|Pack acier|Pack sens inversé|Pack composé|Pack tour du maître|Pack infini {n}|Afficher 50 niveaux de plus|Débloquer le pack|Dépenser {cost} gemmes pour ouvrir « {name} » ({range}) ?|Débloquer|Annuler|Pack débloqué !|Verrouillé",
    "de": "Lehrlings-Paket|Holzzahnrad-Paket|Sanfte-Feder-Paket|Einstiegs-Paket|Messing-Paket|Stromlampen-Paket|Präzisions-Paket|Uhrwerk-Paket|Stahlfeder-Paket|Gegenlauf-Paket|Verbund-Paket|Meisterturm-Paket|Endlos-Paket {n}|Weitere 50 Level anzeigen|Paket freischalten|{cost} Edelsteine für „{name}“ ({range}) ausgeben?|Freischalten|Abbrechen|Paket freigeschaltet!|Gesperrt",
    "it": "Pacchetto apprendista|Pacchetto legno|Pacchetto molla dolce|Pacchetto base|Pacchetto ottone|Pacchetto lampada|Pacchetto precisione|Pacchetto orologeria|Pacchetto acciaio|Pacchetto giro inverso|Pacchetto composto|Pacchetto torre maestro|Pacchetto infinito {n}|Mostra altri 50 livelli|Sblocca pacchetto|Usare {cost} gemme per sbloccare \"{name}\" ({range})?|Sblocca|Annulla|Pacchetto sbloccato!|Bloccato",
    "pt-BR": "Pacote aprendiz|Pacote madeira|Pacote mola leve|Pacote circuito inicial|Pacote latão|Pacote lâmpada|Pacote eixo preciso|Pacote relojoaria|Pacote aço|Pacote giro reverso|Pacote composto|Pacote torre mestre|Pacote sem fim {n}|Mostrar mais 50 fases|Desbloquear pacote|Gastar {cost} gemas para abrir \"{name}\" ({range})?|Desbloquear|Cancelar|Pacote desbloqueado!|Bloqueado",
    "ru": "Набор ученика|Деревянный набор|Набор пружины|Набор контура|Латунный набор|Набор ламп|Набор точности|Часовой набор|Стальной набор|Набор реверса|Сложный набор|Набор мастера|Бесконечный набор {n}|Показать ещё 50 уровней|Открыть набор|Потратить {cost} самоцв. на «{name}» ({range})?|Открыть|Отмена|Набор открыт!|Закрыто",
    "uk": "Набір учня|Дерев’яний набір|Набір пружини|Набір контуру|Латунний набір|Набір ламп|Набір точності|Годинниковий набір|Сталевий набір|Набір реверсу|Складний набір|Набір майстра|Нескінченний набір {n}|Показати ще 50 рівнів|Відкрити набір|Витратити {cost} самоцв. на «{name}» ({range})?|Відкрити|Скасувати|Набір відкрито!|Заблоковано",
    "tr": "Çırak paketi|Ahşap dişli paketi|Hafif yay paketi|Başlangıç devresi paketi|Pirinç dişli paketi|Güç ampulü paketi|Hassas mil paketi|Saat atölyesi paketi|Çelik yay paketi|Ters dönüş paketi|Bileşik dişli paketi|Usta kule paketi|Sonsuz paket {n}|Sonraki 50 bölümü göster|Paketi aç|\"{name}\" ({range}) paketini {cost} mücevherle aç?|Kilidi aç|İptal|Paket açıldı!|Kilitli",
    "ar": "باقة المتدرب|باقة الخشب|باقة النابض الهادئ|باقة الدائرة الأولى|باقة النحاس|باقة المصباح|باقة المحور الدقيق|باقة الساعات|باقة الفولاذ|باقة الدوران العكسي|باقة التروس المركبة|باقة برج الساعة|باقة لا نهائية {n}|عرض 50 مرحلة إضافية|فتح الباقة|إنفاق {cost} جواهر لفتح \"{name}\" ({range})؟|فتح|إلغاء|تم فتح الباقة!|مغلق",
    "hi": "प्रशिक्षु पैक|लकड़ी गियर पैक|हल्का स्प्रिंग पैक|प्रारंभिक परिपथ पैक|पीतल गियर पैक|शक्ति बल्ब पैक|सटीक धुरी पैक|घड़ी कार्यशाला पैक|इस्पात स्प्रिंग पैक|उलटा घुमाव पैक|संयुक्त गियर पैक|मास्टर मीनार पैक|अंतहीन पैक {n}|अगले 50 स्तर दिखाएँ|पैक खोलें|\"{name}\" ({range}) खोलने के लिए {cost} रत्न खर्च करें?|खोलें|रद्द करें|पैक खुल गया!|लॉक",
    "th": "แพ็กฝึกหัด|แพ็กเฟืองไม้|แพ็กลานเบา|แพ็กวงจรเริ่มต้น|แพ็กเฟืองทองเหลือง|แพ็กหลอดพลังงาน|แพ็กเพลาแม่นยำ|แพ็กโรงนาฬิกา|แพ็กลานเหล็กกล้า|แพ็กกับดักหมุนกลับ|แพ็กเฟืองซ้อน|แพ็กหอนาฬิกาเอก|แพ็กไม่สิ้นสุด {n}|แสดงอีก 50 ด่าน|ปลดล็อกแพ็ก|ใช้ {cost} อัญมณีเพื่อเปิด \"{name}\" ({range}) ไหม?|ปลดล็อก|ยกเลิก|ปลดล็อกแพ็กแล้ว!|ล็อกอยู่",
    "vi": "Gói học việc|Gói bánh răng gỗ|Gói lò xo nhẹ|Gói mạch cơ bản|Gói bánh răng đồng|Gói bóng đèn lực|Gói trục chính xác|Gói xưởng đồng hồ|Gói lò xo thép|Gói bẫy ngược chiều|Gói bánh răng kép|Gói tháp đồng hồ|Gói vô tận {n}|Hiện thêm 50 màn|Mở khóa gói|Dùng {cost} ngọc để mở \"{name}\" ({range})?|Mở khóa|Hủy|Đã mở khóa gói!|Đã khóa",
    "id": "Paket magang|Paket roda kayu|Paket pegas ringan|Paket sirkuit awal|Paket roda kuningan|Paket bohlam daya|Paket poros presisi|Paket bengkel jam|Paket pegas baja|Paket putaran balik|Paket roda ganda|Paket menara ahli|Paket tanpa akhir {n}|Tampilkan 50 level lagi|Buka paket|Gunakan {cost} permata untuk membuka \"{name}\" ({range})?|Buka|Batal|Paket terbuka!|Terkunci",
    "ms": "Pakej perantis|Pakej gear kayu|Pakej pegas ringan|Pakej litar asas|Pakej gear tembaga|Pakej mentol kuasa|Pakej aci jitu|Pakej bengkel jam|Pakej pegas keluli|Pakej putaran songsang|Pakej gear majmuk|Pakej menara mahir|Pakej tanpa tamat {n}|Papar 50 peringkat lagi|Buka pakej|Guna {cost} permata untuk buka \"{name}\" ({range})?|Buka|Batal|Pakej dibuka!|Dikunci",
    "nl": "Leerlingpakket|Houtpakket|Lichte-veerpakket|Startcircuitpakket|Messingpakket|Krachtlamppakket|Precisie-aspakket|Uurwerkpakket|Stalen-veerpakket|Tegenlooppakket|Samengesteld pakket|Meestertorenpakket|Eindeloos pakket {n}|Volgende 50 levels tonen|Pakket ontgrendelen|{cost} edelstenen besteden voor \"{name}\" ({range})?|Ontgrendelen|Annuleren|Pakket ontgrendeld!|Vergrendeld",
    "pl": "Pakiet ucznia|Pakiet drewniany|Pakiet lekkiej sprężyny|Pakiet startowy|Pakiet mosiężny|Pakiet żarówek|Pakiet precyzji|Pakiet zegarmistrza|Pakiet stalowy|Pakiet odwrotny|Pakiet złożony|Pakiet wieży mistrza|Pakiet bez końca {n}|Pokaż kolejne 50 poziomów|Odblokuj pakiet|Wydać {cost} klejnotów na „{name}” ({range})?|Odblokuj|Anuluj|Pakiet odblokowany!|Zablokowany",
    "sv": "Lärlingspaket|Träkugghjulspaket|Lätt fjäderpaket|Startkretspaket|Mässingspaket|Kraftlamppaket|Precisionspaket|Urmakarpaket|Stålfjäderpaket|Motrotationspaket|Sammansatt paket|Mästartornspaket|Oändligt paket {n}|Visa 50 nivåer till|Lås upp paket|Använd {cost} ädelstenar för att öppna \"{name}\" ({range})?|Lås upp|Avbryt|Paketet upplåst!|Låst",
  };
  for (const [code, locale] of Object.entries(locales)) {
    const values = infinitePackRows[code].split('|');
    if (values.length !== infinitePackKeys.length) throw new Error(`Invalid infinitePack locale: ${code}`);
    for (const [index, key] of infinitePackKeys.entries()) locale.text[key] = values[index];
  }

  const stageKeys = ['tutorial', 'packN', 'officialLevels', 'userLevels', 'userNew', 'userHot', 'userPopular', 'userHearts', 'userRandom', 'userCode', 'levelShort', 'varGear', 'answerSize', 'varSizes', 'varMin', 'varAnswer', 'varSpace'];
  const stageRows = {
    "ko": "튜토리얼|패키지 {n}|정규 레벨|사용자 레벨|신규|최근 Hot|인기 Top|하트 Top|무작위|코드 입력|레벨|가변 고정기어|정답 크기|가변|크기를 2개 이상 고르세요|정답 크기는 뺄 수 없습니다|가변 기어가 커질 자리에는 다른 고정 부품을 둘 수 없습니다",
    "en": "Tutorial|Pack {n}|Official|Community|New|Hot|Popular|Top liked|Random|Enter code|Levels|Variable fixed gear|Answer size|Sizes|Pick at least 2 sizes|The answer size stays checked|Keep other fixed parts out of a variable gear's growth circle",
    "zh-Hans": "教程|礼包 {n}|官方关卡|玩家关卡|最新|热门|人气榜|点赞榜|随机|输入代码|关卡|可变固定齿轮|正确尺寸|可变|至少选择 2 个尺寸|正确尺寸不能取消|可变齿轮变大的范围内不能放其他固定零件",
    "zh-Hant": "教學|禮包 {n}|官方關卡|玩家關卡|最新|熱門|人氣榜|按讚榜|隨機|輸入代碼|關卡|可變固定齒輪|正確尺寸|可變|至少選擇 2 個尺寸|正確尺寸不能取消|可變齒輪變大的範圍內不能放其他固定零件",
    "ja": "チュートリアル|パック {n}|公式レベル|ユーザーレベル|新着|急上昇|人気|いいね順|ランダム|コード入力|レベル|可変固定ギア|正解サイズ|可変|サイズを2つ以上選んでください|正解サイズは外せません|可変ギアが大きくなる範囲に他の固定部品は置けません",
    "es": "Tutorial|Paquete {n}|Oficiales|Comunidad|Nuevos|Tendencia|Populares|Más gustados|Aleatorio|Código|Niveles|Engranaje fijo variable|Tamaño correcto|Tamaños|Elige al menos 2 tamaños|El tamaño correcto no se puede quitar|No pongas piezas fijas en el círculo de crecimiento del engranaje variable",
    "fr": "Tutoriel|Pack {n}|Officiels|Communauté|Nouveaux|Tendance|Populaires|Les plus aimés|Aléatoire|Code|Niveaux|Engrenage fixe variable|Taille correcte|Tailles|Choisissez au moins 2 tailles|La taille correcte reste cochée|Aucune pièce fixe dans le cercle d'agrandissement de l'engrenage variable",
    "de": "Tutorial|Paket {n}|Offiziell|Community|Neu|Angesagt|Beliebt|Meiste Likes|Zufall|Code|Level|Variables Festzahnrad|Lösungsgröße|Größen|Mindestens 2 Größen wählen|Die Lösungsgröße bleibt gewählt|Keine festen Teile im Wachstumskreis des variablen Zahnrads",
    "it": "Tutorial|Pacchetto {n}|Ufficiali|Community|Nuovi|Di tendenza|Popolari|Più amati|Casuale|Codice|Livelli|Ingranaggio fisso variabile|Misura giusta|Misure|Scegli almeno 2 misure|La misura giusta resta selezionata|Niente pezzi fissi nel cerchio di crescita dell'ingranaggio variabile",
    "pt-BR": "Tutorial|Pacote {n}|Oficiais|Comunidade|Novos|Em alta|Populares|Mais curtidos|Aleatório|Código|Níveis|Engrenagem fixa variável|Tamanho certo|Tamanhos|Escolha pelo menos 2 tamanhos|O tamanho certo não pode sair|Não coloque peças fixas no círculo de crescimento da engrenagem variável",
    "ru": "Обучение|Набор {n}|Официальные|Игроков|Новые|В тренде|Популярные|Топ лайков|Случайные|Код|Уровни|Изменяемая шестерня|Верный размер|Размеры|Выберите не меньше 2 размеров|Верный размер нельзя снять|В круге роста изменяемой шестерни нельзя ставить другие неподвижные детали",
    "uk": "Навчання|Набір {n}|Офіційні|Гравців|Нові|У тренді|Популярні|Топ вподобань|Випадкові|Код|Рівні|Змінна шестерня|Правильний розмір|Розміри|Виберіть щонайменше 2 розміри|Правильний розмір не можна зняти|У колі зростання змінної шестерні не можна ставити інші нерухомі деталі",
    "tr": "Eğitim|Paket {n}|Resmi|Topluluk|Yeni|Trend|Popüler|En beğenilen|Rastgele|Kod|Seviyeler|Değişken sabit dişli|Doğru boyut|Boyutlar|En az 2 boyut seçin|Doğru boyut kaldırılamaz|Değişken dişlinin büyüme alanına başka sabit parça konamaz",
    "ar": "التدريب|باقة {n}|الرسمية|المجتمع|جديد|رائج|الأكثر لعبًا|الأكثر إعجابًا|عشوائي|رمز|المراحل|ترس ثابت متغير|الحجم الصحيح|الأحجام|اختر حجمين على الأقل|لا يمكن إلغاء الحجم الصحيح|لا تضع قطعًا ثابتة داخل دائرة نمو الترس المتغير",
    "hi": "ट्यूटोरियल|पैक {n}|आधिकारिक|समुदाय|नए|ट्रेंडिंग|लोकप्रिय|सबसे पसंदीदा|रैंडम|कोड|लेवल|बदलने वाला स्थिर गियर|सही आकार|आकार|कम से कम 2 आकार चुनें|सही आकार हटाया नहीं जा सकता|बदलने वाले गियर के बढ़ने के घेरे में दूसरे स्थिर पुर्ज़े नहीं रख सकते",
    "th": "บทฝึกสอน|แพ็ก {n}|ด่านหลัก|ด่านผู้เล่น|ใหม่|มาแรง|ยอดนิยม|ถูกใจสูงสุด|สุ่ม|ใส่โค้ด|ด่าน|เฟืองยึดปรับขนาด|ขนาดที่ถูก|ขนาด|เลือกอย่างน้อย 2 ขนาด|เอาขนาดที่ถูกออกไม่ได้|วางชิ้นส่วนยึดอื่นในวงขยายของเฟืองปรับขนาดไม่ได้",
    "vi": "Hướng dẫn|Gói {n}|Chính thức|Cộng đồng|Mới|Thịnh hành|Phổ biến|Nhiều tim nhất|Ngẫu nhiên|Nhập mã|Màn chơi|Bánh răng cố định đổi cỡ|Cỡ đúng|Các cỡ|Chọn ít nhất 2 cỡ|Không thể bỏ cỡ đúng|Không đặt chi tiết cố định khác trong vòng nở của bánh răng đổi cỡ",
    "id": "Tutorial|Paket {n}|Resmi|Komunitas|Baru|Tren|Populer|Paling disukai|Acak|Kode|Level|Roda gigi tetap variabel|Ukuran benar|Ukuran|Pilih minimal 2 ukuran|Ukuran benar tidak bisa dilepas|Jangan taruh bagian tetap lain di lingkar tumbuh roda gigi variabel",
    "ms": "Tutorial|Pakej {n}|Rasmi|Komuniti|Baharu|Trending|Popular|Paling disukai|Rawak|Kod|Tahap|Gear tetap boleh ubah|Saiz betul|Saiz|Pilih sekurang-kurangnya 2 saiz|Saiz betul tidak boleh dibuang|Jangan letak bahagian tetap lain dalam bulatan besar gear boleh ubah",
    "nl": "Tutorial|Pakket {n}|Officieel|Community|Nieuw|Trending|Populair|Meeste likes|Willekeurig|Code|Levels|Variabel vast tandwiel|Juiste maat|Maten|Kies minstens 2 maten|De juiste maat blijft aangevinkt|Geen vaste onderdelen in de groeicirkel van het variabele tandwiel",
    "pl": "Samouczek|Pakiet {n}|Oficjalne|Graczy|Nowe|Na czasie|Popularne|Najbardziej lubiane|Losowe|Kod|Poziomy|Zmienna zębatka stała|Właściwy rozmiar|Rozmiary|Wybierz co najmniej 2 rozmiary|Właściwego rozmiaru nie można odznaczyć|W kręgu wzrostu zmiennej zębatki nie można stawiać innych stałych części",
    "sv": "Handledning|Paket {n}|Officiella|Community|Nya|Trendar|Populära|Mest gillade|Slumpat|Kod|Nivåer|Variabelt fast kugghjul|Rätt storlek|Storlekar|Välj minst 2 storlekar|Rätt storlek kan inte tas bort|Inga fasta delar i det variabla kugghjulets växtcirkel",
  };
  for (const [code, locale] of Object.entries(locales)) {
    const values = stageRows[code].split('|');
    if (values.length !== stageKeys.length) throw new Error(`Invalid stage locale: ${code}`);
    for (const [index, key] of stageKeys.entries()) locale.text[key] = values[index];
  }

  // Editor tool help bubbles, in TOOLS order.
  const toolHelpKeys = ['motorHelp', 'gearHelp', 'targetHelp', 'fixedHelp', 'eraseHelp', 'varGearHelp'];
  const toolHelpRows = {
    "ko": "스스로 도는 동력. 방향이 다른 동력끼리 이어지면 걸립니다.|보관함에서 꺼내 끼우는 기어. 보드에는 핀만 남습니다.|돌면 켜지는 전구. 화살표가 있으면 그 방향으로 돌아야 합니다.|움직일 수 없는 기어. 회전만 전달합니다.|누른 부품을 지웁니다.|탭할 때마다 체크한 크기로 바뀌는 고정 기어. 정답 크기를 맞춰야 합니다.",
    "en": "Turns by itself. Motors turning opposite ways jam when they meet.|A gear the player takes from the tray; only its pin stays on the board.|A bulb that lights while turning. An arrow means it must turn that way.|A gear that can't be moved; it only passes rotation on.|Removes the part you tap.|A fixed gear that switches between the checked sizes on each tap; find the right size.",
    "zh-Hans": "自行转动的动力。方向相反的动力相遇会卡住。|玩家从工具箱取出安装的齿轮，棋盘上只留下销钉。|转动时点亮的灯泡。有箭头时必须按该方向转动。|无法移动的齿轮，只传递转动。|删除点按的零件。|每次点按在勾选的尺寸间切换的固定齿轮，需要找到正确尺寸。",
    "zh-Hant": "自行轉動的動力。方向相反的動力相遇會卡住。|玩家從工具箱取出安裝的齒輪，棋盤上只留下銷釘。|轉動時點亮的燈泡。有箭頭時必須按該方向轉動。|無法移動的齒輪，只傳遞轉動。|刪除點按的零件。|每次點按在勾選的尺寸間切換的固定齒輪，需要找到正確尺寸。",
    "ja": "自分で回る動力。逆向きの動力同士がつながると詰まります。|プレイヤーが道具箱から取り付けるギア。盤にはピンだけが残ります。|回ると点灯する電球。矢印があればその向きに回す必要があります。|動かせないギア。回転を伝えるだけです。|タップした部品を消します。|タップするたびに選んだサイズへ変わる固定ギア。正解のサイズに合わせます。",
    "es": "Gira por sí solo. Motores con giro opuesto se atascan al unirse.|Engranaje que el jugador saca de la caja; en el tablero solo queda su eje.|Bombilla que se enciende al girar. Con flecha, debe girar en ese sentido.|Engranaje que no se mueve; solo transmite el giro.|Borra la pieza que toques.|Engranaje fijo que cambia entre los tamaños marcados con cada toque; encuentra el correcto.",
    "fr": "Tourne tout seul. Deux moteurs de sens opposés se bloquent s'ils se rejoignent.|Engrenage que le joueur pose depuis la boîte ; seul son axe reste sur le plateau.|Ampoule qui s'allume en tournant. Avec une flèche, elle doit tourner dans ce sens.|Engrenage immobile ; il transmet seulement la rotation.|Efface la pièce touchée.|Engrenage fixe qui change de taille cochée à chaque toucher ; trouvez la bonne.",
    "de": "Dreht sich selbst. Gegenläufige Antriebe blockieren, wenn sie sich treffen.|Zahnrad, das der Spieler aus der Kiste setzt; nur sein Stift bleibt auf dem Brett.|Lampe, die beim Drehen leuchtet. Mit Pfeil muss sie so herum drehen.|Unbewegliches Zahnrad; es gibt nur die Drehung weiter.|Löscht das angetippte Teil.|Festes Zahnrad, das bei jedem Tippen die gewählten Größen wechselt; finde die richtige.",
    "it": "Gira da solo. Motori con versi opposti si bloccano se si incontrano.|Ingranaggio che il giocatore prende dalla cassetta; sul tavolo resta solo il perno.|Lampadina che si accende girando. Con la freccia deve girare in quel verso.|Ingranaggio fisso; trasmette solo la rotazione.|Cancella il pezzo toccato.|Ingranaggio fisso che cambia tra le misure scelte a ogni tocco; trova quella giusta.",
    "pt-BR": "Gira sozinho. Motores em sentidos opostos travam ao se encontrar.|Engrenagem que o jogador tira da caixa; só o pino fica no tabuleiro.|Lâmpada que acende ao girar. Com seta, precisa girar nesse sentido.|Engrenagem que não se move; só transmite o giro.|Apaga a peça tocada.|Engrenagem fixa que alterna entre os tamanhos marcados a cada toque; encontre o certo.",
    "ru": "Крутится сам. Двигатели с разным направлением заклинивают при встрече.|Шестерня, которую игрок ставит из ящика; на поле остаётся только штифт.|Лампа горит, пока вращается. Со стрелкой — нужно крутить в эту сторону.|Неподвижная шестерня; только передаёт вращение.|Удаляет нажатую деталь.|Неподвижная шестерня меняет отмеченные размеры при каждом нажатии; найдите верный.",
    "uk": "Крутиться сам. Двигуни з різним напрямком заклинюють при зустрічі.|Шестерня, яку гравець ставить зі скриньки; на полі лишається тільки штифт.|Лампа світиться під час обертання. Зі стрілкою — треба крутити в той бік.|Нерухома шестерня; лише передає обертання.|Видаляє натиснуту деталь.|Нерухома шестерня змінює позначені розміри з кожним дотиком; знайдіть правильний.",
    "tr": "Kendi döner. Ters yönlü motorlar buluşunca sıkışır.|Oyuncunun kutudan taktığı dişli; tahtada yalnızca pimi kalır.|Dönünce yanan ampul. Ok varsa o yöne dönmelidir.|Hareket etmeyen dişli; yalnızca dönüşü aktarır.|Dokunulan parçayı siler.|Her dokunuşta seçili boyutlar arasında değişen sabit dişli; doğru boyutu bulun.",
    "ar": "يدور وحده. تتعطل المحركات ذات الاتجاهين المتعاكسين عند التقائها.|ترس يضعه اللاعب من الصندوق؛ يبقى محوره فقط على اللوحة.|مصباح يضيء عند الدوران. إن وُجد سهم فيجب أن يدور باتجاهه.|ترس ثابت؛ ينقل الدوران فقط.|يحذف القطعة التي تلمسها.|ترس ثابت يتبدّل بين الأحجام المحددة مع كل لمسة؛ اعثر على الحجم الصحيح.",
    "hi": "खुद घूमता है। उलटी दिशा वाले मोटर मिलने पर अटक जाते हैं।|खिलाड़ी बक्से से लगाता है; बोर्ड पर सिर्फ़ पिन रहती है।|घूमने पर जलने वाला बल्ब। तीर हो तो उसी दिशा में घूमना होगा।|न हिलने वाला गियर; सिर्फ़ घुमाव आगे देता है।|छुआ गया पुर्ज़ा हटाता है।|हर टैप पर चुने गए आकारों में बदलने वाला स्थिर गियर; सही आकार ढूँढें।",
    "th": "หมุนเอง มอเตอร์ที่หมุนสวนทางกันจะติดเมื่อมาเจอกัน|เฟืองที่ผู้เล่นหยิบจากกล่องมาใส่ บนกระดานเหลือแค่หมุด|หลอดไฟที่ติดเมื่อหมุน ถ้ามีลูกศรต้องหมุนตามทิศนั้น|เฟืองที่ขยับไม่ได้ ส่งต่อการหมุนเท่านั้น|ลบชิ้นส่วนที่แตะ|เฟืองยึดที่เปลี่ยนเป็นขนาดที่เลือกทุกครั้งที่แตะ ต้องหาขนาดที่ถูก",
    "vi": "Tự quay. Các động cơ quay ngược chiều sẽ kẹt khi gặp nhau.|Bánh răng người chơi lấy từ hộp; trên bàn chỉ còn chốt.|Bóng đèn sáng khi quay. Có mũi tên thì phải quay theo chiều đó.|Bánh răng cố định; chỉ truyền chuyển động quay.|Xóa chi tiết được chạm.|Bánh răng cố định đổi giữa các cỡ đã chọn mỗi lần chạm; hãy tìm cỡ đúng.",
    "id": "Berputar sendiri. Motor yang arahnya berlawanan macet saat bertemu.|Roda gigi yang dipasang pemain dari kotak; hanya pinnya yang tersisa di papan.|Bohlam yang menyala saat berputar. Jika ada panah, harus berputar ke arah itu.|Roda gigi diam; hanya meneruskan putaran.|Menghapus bagian yang diketuk.|Roda gigi tetap yang berganti ukuran terpilih setiap diketuk; temukan yang benar.",
    "ms": "Berputar sendiri. Motor berlawanan arah tersekat apabila bertemu.|Gear yang dipasang pemain dari kotak; hanya pinnya kekal di papan.|Mentol yang menyala apabila berputar. Jika ada anak panah, mesti berputar ke arah itu.|Gear tetap; hanya memindahkan putaran.|Memadam bahagian yang diketik.|Gear tetap yang bertukar antara saiz ditanda setiap ketikan; cari saiz betul.",
    "nl": "Draait vanzelf. Motoren met tegengestelde richting lopen vast als ze elkaar raken.|Tandwiel dat de speler uit de kist plaatst; alleen de pin blijft op het bord.|Lamp die brandt als hij draait. Met een pijl moet hij die kant op draaien.|Vast tandwiel; geeft alleen de draaiing door.|Wist het aangetikte onderdeel.|Vast tandwiel dat bij elke tik wisselt tussen de gekozen maten; vind de juiste.",
    "pl": "Kręci się sam. Silniki o przeciwnych kierunkach zacinają się po spotkaniu.|Zębatka, którą gracz wstawia ze skrzynki; na planszy zostaje tylko kołek.|Żarówka świeci, gdy się kręci. Ze strzałką musi kręcić się w tę stronę.|Nieruchoma zębatka; tylko przekazuje obrót.|Usuwa dotkniętą część.|Stała zębatka zmienia zaznaczone rozmiary przy każdym dotknięciu; znajdź właściwy.",
    "sv": "Snurrar själv. Motorer med motsatt riktning kärvar när de möts.|Kugghjul som spelaren sätter från lådan; bara stiftet blir kvar på brädet.|Lampa som lyser när den snurrar. Med pil måste den snurra åt det hållet.|Fast kugghjul; för bara vidare rotationen.|Raderar den tryckta delen.|Fast kugghjul som byter mellan valda storlekar vid varje tryck; hitta rätt storlek."
  };
  const reactKeys = ['reactEasy', 'reactOk', 'reactHard', 'reactBoring', 'reactFine', 'reactFun', 'reactRecommend', 'userPlayed', 'cleared', 'gaveUp', 'exit', 'flag', 'publish', 'published', 'uploadFailed', 'donate', 'shopGems', 'purchaseFailed', 'platformMenu'];
  const reactRows = {
    "ko": "쉬움|적당함|어려움|재미없음|무난함|재밌음|추천|내가 플레이한|클리어|포기|나가기|국기|올리기|올림|올리지 못했어요. 다시 시도해 주세요|후원하기|보석 충전|구매 실패|네코랜드 메뉴",
    "en": "Easy|Just right|Hard|Not fun|Okay|Fun|Recommend|Played|Cleared|Gave up|Exit|Flag|Publish|Published|Could not publish. Try again|Support|Gems|Purchase failed|Nekoland menu",
    "zh-Hans": "简单|适中|困难|无聊|还行|有趣|推荐|我玩过的|已通关|已放弃|退出|国旗|发布|已发布|发布失败，请重试|赞助|宝石|购买失败|Nekoland 菜单",
    "zh-Hant": "簡單|適中|困難|無聊|還行|有趣|推薦|我玩過的|已通關|已放棄|退出|國旗|發布|已發布|發布失敗，請重試|贊助|寶石|購買失敗|Nekoland 選單",
    "ja": "簡単|ちょうどいい|難しい|つまらない|まあまあ|面白い|おすすめ|プレイ済み|クリア|ギブアップ|終了|国旗|公開|公開済み|公開できませんでした。もう一度お試しください|応援する|ジェム|購入に失敗しました|Nekolandメニュー",
    "es": "Fácil|Justo|Difícil|Aburrido|Normal|Divertido|Recomiendo|Jugados|Superado|Abandonado|Salir|Bandera|Publicar|Publicado|No se pudo publicar. Inténtalo de nuevo|Apoyar|Gemas|Error en la compra|Menú de Nekoland",
    "fr": "Facile|Juste bien|Difficile|Ennuyeux|Correct|Amusant|Je recommande|Joués|Réussi|Abandonné|Quitter|Drapeau|Publier|Publié|Publication impossible. Réessayez|Soutenir|Gemmes|Échec de l'achat|Menu Nekoland",
    "de": "Leicht|Genau richtig|Schwer|Langweilig|Okay|Spaßig|Empfehlen|Gespielt|Geschafft|Aufgegeben|Beenden|Flagge|Veröffentlichen|Veröffentlicht|Veröffentlichen fehlgeschlagen. Erneut versuchen|Unterstützen|Edelsteine|Kauf fehlgeschlagen|Nekoland-Menü",
    "it": "Facile|Giusto|Difficile|Noioso|Discreto|Divertente|Consiglio|Giocati|Completato|Abbandonato|Esci|Bandiera|Pubblica|Pubblicato|Pubblicazione non riuscita. Riprova|Sostieni|Gemme|Acquisto non riuscito|Menu Nekoland",
    "pt-BR": "Fácil|Na medida|Difícil|Chato|Ok|Divertido|Recomendo|Jogados|Concluído|Desistiu|Sair|Bandeira|Publicar|Publicado|Não foi possível publicar. Tente de novo|Apoiar|Gemas|Falha na compra|Menu Nekoland",
    "ru": "Легко|В самый раз|Сложно|Скучно|Нормально|Весело|Советую|Сыгранные|Пройдено|Сдался|Выйти|Флаг|Опубликовать|Опубликовано|Не удалось опубликовать. Попробуйте ещё раз|Поддержать|Самоцветы|Ошибка покупки|Меню Nekoland",
    "uk": "Легко|Саме те|Складно|Нудно|Нормально|Весело|Раджу|Зіграні|Пройдено|Здався|Вийти|Прапор|Опублікувати|Опубліковано|Не вдалося опублікувати. Спробуйте ще раз|Підтримати|Самоцвіти|Помилка покупки|Меню Nekoland",
    "tr": "Kolay|Tam kıvamında|Zor|Sıkıcı|İdare eder|Eğlenceli|Öneririm|Oynadıklarım|Tamamlandı|Vazgeçildi|Çık|Bayrak|Yayınla|Yayınlandı|Yayınlanamadı. Tekrar dene|Destekle|Mücevherler|Satın alma başarısız|Nekoland menüsü",
    "ar": "سهل|مناسب|صعب|ممل|مقبول|ممتع|أنصح به|ما لعبته|مكتمل|انسحاب|خروج|العلم|نشر|تم النشر|تعذّر النشر. حاول مرة أخرى|ادعمنا|جواهر|فشل الشراء|قائمة Nekoland",
    "hi": "आसान|ठीक|कठिन|बोरिंग|ठीक-ठाक|मज़ेदार|सुझाऊँगा|खेले गए|पूरा किया|छोड़ दिया|बाहर निकलें|झंडा|प्रकाशित करें|प्रकाशित|प्रकाशित नहीं हो सका। फिर से कोशिश करें|सहयोग करें|रत्न|खरीद विफल|Nekoland मेनू",
    "th": "ง่าย|พอดี|ยาก|ไม่สนุก|พอใช้|สนุก|แนะนำ|ที่เคยเล่น|ผ่านแล้ว|ยอมแพ้|ออก|ธงชาติ|เผยแพร่|เผยแพร่แล้ว|เผยแพร่ไม่สำเร็จ ลองอีกครั้ง|สนับสนุน|อัญมณี|ซื้อไม่สำเร็จ|เมนู Nekoland",
    "vi": "Dễ|Vừa sức|Khó|Chán|Tạm|Vui|Đề xuất|Đã chơi|Đã qua|Bỏ cuộc|Thoát|Quốc kỳ|Đăng|Đã đăng|Không đăng được. Hãy thử lại|Ủng hộ|Đá quý|Mua thất bại|Menu Nekoland",
    "id": "Mudah|Pas|Sulit|Membosankan|Lumayan|Seru|Rekomendasi|Dimainkan|Selesai|Menyerah|Keluar|Bendera|Terbitkan|Diterbitkan|Gagal menerbitkan. Coba lagi|Dukung|Permata|Pembelian gagal|Menu Nekoland",
    "ms": "Mudah|Sesuai|Sukar|Membosankan|Boleh tahan|Seronok|Disyorkan|Dimainkan|Selesai|Menyerah|Keluar|Bendera|Terbitkan|Diterbitkan|Gagal menerbitkan. Cuba lagi|Sokong|Permata|Pembelian gagal|Menu Nekoland",
    "nl": "Makkelijk|Precies goed|Moeilijk|Saai|Prima|Leuk|Aanrader|Gespeeld|Gehaald|Opgegeven|Afsluiten|Vlag|Publiceren|Gepubliceerd|Publiceren mislukt. Probeer opnieuw|Steunen|Edelstenen|Aankoop mislukt|Nekoland-menu",
    "pl": "Łatwe|W sam raz|Trudne|Nudne|W porządku|Fajne|Polecam|Zagrane|Ukończone|Poddano|Wyjdź|Flaga|Opublikuj|Opublikowano|Nie udało się opublikować. Spróbuj ponownie|Wesprzyj|Klejnoty|Zakup nieudany|Menu Nekoland",
    "sv": "Lätt|Lagom|Svår|Tråkig|Okej|Rolig|Rekommenderar|Spelade|Klarad|Gav upp|Avsluta|Flagga|Publicera|Publicerad|Kunde inte publicera. Försök igen|Stöd|Ädelstenar|Köpet misslyckades|Nekoland-meny"
  };
  for (const [code, locale] of Object.entries(locales)) {
    const values = toolHelpRows[code].split('|');
    if (values.length !== toolHelpKeys.length) throw new Error(`Invalid tool help locale: ${code}`);
    for (const [index, key] of toolHelpKeys.entries()) locale.text[key] = values[index];
  }
  for (const [code, locale] of Object.entries(locales)) {
    const values = reactRows[code].split('|');
    if (values.length !== reactKeys.length) throw new Error(`Invalid reaction locale: ${code}`);
    for (const [index, key] of reactKeys.entries()) locale.text[key] = values[index];
  }
  // Rewarded ads (ONE store): button label, and the message when no ad could be shown.
  const adKeys = ['watchAd', 'adUnavailable', 'adNone'];
  const adRows = {
    "ko": "광고|지금은 광고가 없어요. 잠시 후 다시 시도해 주세요|광고 없음",
    "en": "Ad|No ad right now. Try again later|No ad",
    "zh-Hans": "广告|暂无广告，请稍后再试|暂无广告",
    "zh-Hant": "廣告|目前沒有廣告，請稍後再試|暫無廣告",
    "ja": "広告|今は広告がありません。後でもう一度お試しください|広告なし",
    "es": "Anuncio|No hay anuncios ahora. Inténtalo más tarde|Sin anuncio",
    "fr": "Pub|Aucune pub pour l'instant. Réessayez plus tard|Pas de pub",
    "de": "Werbung|Gerade keine Werbung. Später erneut versuchen|Keine Werbung",
    "it": "Annuncio|Nessun annuncio ora. Riprova più tardi|Nessun annuncio",
    "pt-BR": "Anúncio|Sem anúncio agora. Tente mais tarde|Sem anúncio",
    "ru": "Реклама|Сейчас нет рекламы. Попробуйте позже|Нет рекламы",
    "uk": "Реклама|Зараз немає реклами. Спробуйте пізніше|Немає реклами",
    "tr": "Reklam|Şu an reklam yok. Daha sonra tekrar dene|Reklam yok",
    "ar": "إعلان|لا يوجد إعلان الآن. حاول لاحقًا|لا إعلان",
    "hi": "विज्ञापन|अभी कोई विज्ञापन नहीं है। बाद में फिर कोशिश करें|विज्ञापन नहीं",
    "th": "โฆษณา|ตอนนี้ไม่มีโฆษณา ลองใหม่ภายหลัง|ไม่มีโฆษณา",
    "vi": "Quảng cáo|Hiện chưa có quảng cáo. Hãy thử lại sau|Không có QC",
    "id": "Iklan|Belum ada iklan. Coba lagi nanti|Tidak ada iklan",
    "ms": "Iklan|Tiada iklan sekarang. Cuba lagi nanti|Tiada iklan",
    "nl": "Advertentie|Nu geen advertentie. Probeer het later opnieuw|Geen advertentie",
    "pl": "Reklama|Brak reklamy. Spróbuj później|Brak reklamy",
    "sv": "Reklam|Ingen reklam just nu. Försök igen senare|Ingen reklam",
  };
  for (const [code, locale] of Object.entries(locales)) {
    const values = adRows[code].split('|');
    if (values.length !== adKeys.length) throw new Error(`Invalid ad locale: ${code}`);
    for (const [index, key] of adKeys.entries()) locale.text[key] = values[index];
  }

  const tooEasyKeys = ['tooEasyTitle', 'yes', 'no'];
  const tooEasyRows = {
    "ko": "레벨이 너무 쉬운가요?|예|아니요",
    "en": "Are the levels too easy?|Yes|No",
    "zh-Hans": "关卡太简单了吗？|是|否",
    "zh-Hant": "關卡太簡單了嗎？|是|否",
    "ja": "レベルが簡単すぎますか？|はい|いいえ",
    "es": "¿Los niveles son muy fáciles?|Sí|No",
    "fr": "Les niveaux sont-ils trop faciles ?|Oui|Non",
    "de": "Sind die Level zu leicht?|Ja|Nein",
    "it": "I livelli sono troppo facili?|Sì|No",
    "pt-BR": "As fases estão fáceis demais?|Sim|Não",
    "ru": "Уровни слишком простые?|Да|Нет",
    "uk": "Рівні занадто прості?|Так|Ні",
    "tr": "Bölümler fazla mı kolay?|Evet|Hayır",
    "ar": "هل المراحل سهلة جدًا؟|نعم|لا",
    "hi": "क्या लेवल बहुत आसान हैं?|हाँ|नहीं",
    "th": "ด่านง่ายเกินไปไหม?|ใช่|ไม่",
    "vi": "Màn chơi quá dễ phải không?|Có|Không",
    "id": "Level terlalu mudah?|Ya|Tidak",
    "ms": "Tahap terlalu mudah?|Ya|Tidak",
    "nl": "Zijn de levels te makkelijk?|Ja|Nee",
    "pl": "Czy poziomy są za łatwe?|Tak|Nie",
    "sv": "Är nivåerna för lätta?|Ja|Nej",
  };
  for (const [code, locale] of Object.entries(locales)) {
    const values = tooEasyRows[code].split('|');
    if (values.length !== tooEasyKeys.length) throw new Error(`Invalid tooEasy locale: ${code}`);
    for (const [index, key] of tooEasyKeys.entries()) locale.text[key] = values[index];
  }

  return locales;
})();
