/**
 * Lộ trình luyện tập tiếng Đức A1 → B2.
 * A1 dùng giáo trình Nicos Weg (curriculumRegistry).
 * A2–B2 là bài luyện tập tự biên soạn (không phải nội dung video, không phải chứng chỉ).
 */

export const ROADMAP_LEVELS = [
  { id: 'A1', title: 'A1', subtitle: 'Nền tảng · Nicos Weg', mode: 'video' },
  { id: 'A2', title: 'A2', subtitle: 'Giao tiếp hằng ngày', mode: 'practice' },
  { id: 'B1', title: 'B1', subtitle: 'Tình huống & lập luận', mode: 'practice' },
  { id: 'B2', title: 'B2', subtitle: 'Ngôn ngữ trang trọng & bình luận', mode: 'practice' }
];

export const SKILL_LABELS = {
  grammar: 'Ngữ pháp',
  vocabulary: 'Từ vựng',
  reading: 'Đọc hiểu'
};

export const ROADMAP_EXERCISES = {
  A2: [
    {
      id: 'a2-1',
      skill: 'grammar',
      unit: 'A2 · Bài 1 – Perfekt trong hội thoại',
      prompt: 'Chọn dạng Perfekt đúng: Gestern ___ ich einen neuen Kollegen kennengelernt.',
      options: ["habe", "hat", "sein", "bin"],
      answer: 0,
      explanation: '"kennenlernen" dùng trợ động từ "haben". Với chủ ngữ "ich", chia thành "habe": ich habe kennengelernt.'
    },
    {
      id: 'a2-2',
      skill: 'vocabulary',
      unit: 'A2 · Bài 2 – Đi chợ và mua sắm',
      prompt: 'Bạn muốn hỏi giá ở quầy rau. Câu nào tự nhiên và đúng nhất?',
      options: ["Wie viel kostet ein Kilo Tomaten?", "Was kostet die Tomaten ein Kilo?", "Wie viele Kostet die Tomaten?", "Wie teuer ist Kosten die Tomaten?"],
      answer: 0,
      explanation: 'Hỏi giá dùng "Wie viel kostet ...?" + danh từ ở số ít ("ein Kilo"). Các câu còn lại sai trật tự từ hoặc chia động từ sai.'
    },
    {
      id: 'a2-3',
      skill: 'grammar',
      unit: 'A2 · Bài 3 – Động từ khuyết thiếu',
      prompt: 'Chọn đáp án đúng: ___ du mir bitte beim Umzug helfen?',
      options: ["Kannst", "Können", "Könnt", "Kann"],
      answer: 0,
      explanation: 'Chủ ngữ là "du" nên động từ khuyết thiếu "können" chia thành "kannst". Động từ chính "helfen" giữ nguyên ở cuối câu.'
    },
    {
      id: 'a2-4',
      skill: 'grammar',
      unit: 'A2 · Bài 4 – Giới từ chỉ nơi chốn',
      prompt: 'Chọn đáp án đúng: Das Buch liegt ___ Tisch.',
      options: ["auf den", "in dem", "auf dem", "an die"],
      answer: 2,
      explanation: '"liegen" mô tả vị trí tĩnh nên dùng Dativ. "der Tisch" là giống đực, Dativ là "dem": auf dem Tisch.'
    },
    {
      id: 'a2-5',
      skill: 'vocabulary',
      unit: 'A2 · Bài 5 – Sức khỏe và đặt lịch hẹn',
      prompt: 'Câu nào phù hợp khi bạn muốn đặt lịch hẹn với phòng khám?',
      options: ["Ich nehme einen Termin weg.", "Ich habe Lust auf einen Termin.", "Ich will ein Termin machen.", "Ich möchte einen Termin vereinbaren."],
      answer: 3,
      explanation: 'Cụm chuẩn là "einen Termin vereinbaren" (đặt lịch hẹn). "Termin" giống đực nên dùng "einen", không dùng "ein".'
    },
    {
      id: 'a2-6',
      skill: 'reading',
      unit: 'A2 · Bài 6 – Đọc tin nhắn hẹn gặp',
      passage: 'Hallo Lan, ich bin heute leider krank und muss zu Hause bleiben. Wollen wir uns am Donnerstag um 18 Uhr vor dem Kino treffen? Sag mir bitte bis morgen Bescheid. Liebe Grüße, Tom',
      prompt: 'Vì sao Tom muốn đổi lịch gặp?',
      options: ["Vì rạp chiếu phim đóng cửa.", "Vì Tom không thích bộ phim.", "Vì Lan đến muộn.", "Vì Tom đang bị ốm."],
      answer: 3,
      explanation: 'Tom viết "ich bin heute leider krank" (hôm nay tôi không may bị ốm) nên phải ở nhà và đề nghị gặp vào thứ Năm.'
    },
    {
      id: 'a2-7',
      skill: 'grammar',
      unit: 'A2 · Bài 7 – Mệnh đề với weil',
      prompt: 'Chọn câu đúng: Ich lerne Deutsch, ___ ich in Berlin arbeiten möchte.',
      options: ["weil", "ob", "denn", "dass"],
      answer: 0,
      explanation: '"weil" mở đầu mệnh đề phụ và đẩy động từ chia về cuối ("möchte"). "denn" không đảo động từ về cuối nên không hợp ở đây.'
    }
  ],
  B1: [
    {
      id: 'b1-1',
      skill: 'grammar',
      unit: 'B1 · Bài 1 – Nhượng bộ với obwohl',
      prompt: 'Chọn đáp án đúng: ___ das Wetter schlecht war, sind wir wandern gegangen.',
      options: ["Deshalb", "Weil", "Obwohl", "Trotzdem"],
      answer: 2,
      explanation: '"Obwohl" diễn tả sự tương phản và mở đầu mệnh đề phụ với động từ chia ở cuối ("war"). "Trotzdem" là trạng từ nên không đứng trước mệnh đề phụ như vậy.'
    },
    {
      id: 'b1-2',
      skill: 'grammar',
      unit: 'B1 · Bài 2 – Bị động thì hiện tại',
      prompt: 'Chọn đáp án đúng: In diesem Restaurant ___ frisches Brot gebacken.',
      options: ["hat", "wird", "werden", "ist"],
      answer: 1,
      explanation: 'Câu bị động hiện tại dùng "werden" + Partizip II. Chủ ngữ "frisches Brot" số ít nên chia "wird ... gebacken".'
    },
    {
      id: 'b1-3',
      skill: 'grammar',
      unit: 'B1 · Bài 3 – Konjunktiv II lịch sự',
      prompt: 'Chọn đáp án đúng: ___ Sie mir bitte sagen, wann der Zug nach München abfährt?',
      options: ["Konnten", "Könnten", "Können", "Würdest"],
      answer: 1,
      explanation: 'Để hỏi lịch sự với "Sie", dùng Konjunktiv II "Könnten". "Würdest" chỉ hợp với "du", còn "Konnten" là quá khứ.'
    },
    {
      id: 'b1-4',
      skill: 'vocabulary',
      unit: 'B1 · Bài 4 – Công việc và ứng tuyển',
      prompt: 'Trong thư xin việc, cách mở đầu nào phù hợp và lịch sự nhất?',
      options: ["Ich will unbedingt den Job hier haben.", "Hiermit kündige ich bei Ihnen.", "Hiermit bewerbe ich mich um die Stelle als Verkäufer.", "Gebt mir bitte den Job, danke.", "Ich nehme die Stelle sofort an, egal was Sie zahlen."],
      answer: 2,
      explanation: '"Hiermit bewerbe ich mich um die Stelle als ..." là mẫu câu trang trọng, chuẩn văn phong thư ứng tuyển. Các phương án còn lại quá suồng sã hoặc sai mục đích.'
    },
    {
      id: 'b1-5',
      skill: 'vocabulary',
      unit: 'B1 · Bài 5 – Môi trường và tái chế',
      prompt: 'Cụm nào gần nghĩa nhất với "Abfall vermeiden"?',
      options: ["đốt bỏ rác thải", "mua thêm đồ đóng gói", "mang rác ra bãi chôn lấp", "hạn chế rác thải"],
      answer: 3,
      explanation: '"vermeiden" nghĩa là tránh, hạn chế; "der Abfall" là rác thải. Vì vậy "Abfall vermeiden" là hạn chế rác thải ngay từ đầu.'
    },
    {
      id: 'b1-6',
      skill: 'reading',
      unit: 'B1 · Bài 6 – Đọc thông báo khóa học',
      passage: 'Liebe Teilnehmende, ab Montag findet der Deutschkurs im Raum 204 statt. Wegen einer Baustelle ist der Aufzug außer Betrieb. Bitte kommt zehn Minuten früher, damit wir pünktlich beginnen können. Das Kursmaterial stellt die Schule kostenlos zur Verfügung.',
      prompt: 'Điều gì thay đổi bắt đầu từ thứ Hai?',
      options: ["Khóa học luôn bắt đầu muộn hơn.", "Học viên phải tự mua giáo trình.", "Phòng học chuyển sang phòng 204.", "Thang máy mới được đưa vào sử dụng."],
      answer: 2,
      explanation: 'Thông báo ghi "ab Montag findet der Deutschkurs im Raum 204 statt". Thang máy đang hỏng, giáo trình được phát miễn phí, và học viên được nhắc đến sớm hơn chứ không phải học muộn hơn.'
    },
    {
      id: 'b1-7',
      skill: 'grammar',
      unit: 'B1 · Bài 7 – Mệnh đề quan hệ với giới từ',
      prompt: 'Chọn đáp án đúng: Das ist die Kollegin, ___ ich meine Aufgaben immer bespreche.',
      options: ["mit der", "mit dem", "der", "mit die"],
      answer: 0,
      explanation: '"besprechen" đi với "mit" + Dativ. "die Kollegin" là giống cái nên đại từ quan hệ ở Dativ là "der": mit der.'
    }
  ],
  B2: [
    {
      id: 'b2-1',
      skill: 'grammar',
      unit: 'B2 · Bài 1 – Tính từ mở rộng trước danh từ',
      prompt: 'Chọn đáp án đúng: Die ___ Lösung überzeugte alle Teilnehmer.',
      options: ["überraschende einfache", "überraschend einfache", "überrascht einfache", "überraschend einfachen"],
      answer: 1,
      explanation: '"überraschend" đứng trước tính từ và không biến đổi; chỉ "einfach" nhận đuôi "-e" khi bổ nghĩa cho "die Lösung" (giống cái, Nominativ).'
    },
    {
      id: 'b2-2',
      skill: 'grammar',
      unit: 'B2 · Bài 2 – Konjunktiv II quá khứ',
      prompt: 'Chọn đáp án đúng: Wenn ich früher davon erfahren ___, hätte ich mich rechtzeitig beworben.',
      options: ["wäre", "hätte", "hätte gehabt", "würde"],
      answer: 1,
      explanation: 'Câu giả định không có thật trong quá khứ dùng Konjunktiv II Plusquamperfekt: "hätte ... erfahren". Vế sau cũng dùng "hätte ... beworben".'
    },
    {
      id: 'b2-3',
      skill: 'grammar',
      unit: 'B2 · Bài 3 – Đại từ hỏi với giới từ',
      prompt: 'Chọn đáp án đúng: Ich frage mich, ___ wir das Projekt überhaupt finanzieren sollen.',
      options: ["worauf", "womit", "woran", "worüber"],
      answer: 1,
      explanation: '"finanzieren" gắn với "mit" (tài trợ bằng gì) nên đại từ hỏi là "womit". "worauf" (lên cái gì), "woran" (vào đâu), "worüber" (về điều gì) không khớp nghĩa.'
    },
    {
      id: 'b2-4',
      skill: 'vocabulary',
      unit: 'B2 · Bài 4 – Văn phong email công việc',
      prompt: 'Cách diễn đạt nào phù hợp nhất trong email công việc trang trọng?',
      options: ["Wir bedauern, Ihnen mitteilen zu müssen, dass ...", "Wir sagen dir jetzt mal, dass ...", "Sorry, wir müssen euch leider sagen, dass ...", "Es tut uns echt leid, aber ..."],
      answer: 0,
      explanation: 'Đáp án đúng dùng cấu trúc "bedauern + zu + Infinitiv" và xưng "Ihnen", phù hợp văn phong trang trọng. Ba phương án còn lại dùng văn nói hoặc xưng hô thân mật.'
    },
    {
      id: 'b2-5',
      skill: 'vocabulary',
      unit: 'B2 · Bài 5 – Thành ngữ trong thảo luận',
      prompt: 'Thành ngữ nào diễn tả việc "đi thẳng vào vấn đề"?',
      options: ["auf den Punkt kommen", "durch den Wind sein", "um den heißen Brei reden", "den Nagel auf den Kopf treffen"],
      answer: 0,
      explanation: '"auf den Punkt kommen" nghĩa là đi thẳng vào trọng tâm. "um den heißen Brei reden" là nói vòng vo; "durch den Wind sein" là kiệt sức; "den Nagel auf den Kopf treffen" là nói trúng ý.'
    },
    {
      id: 'b2-6',
      skill: 'reading',
      unit: 'B2 · Bài 6 – Đọc bài bình luận ngắn',
      passage: 'Immer mehr Kommunen diskutieren über autofreie Innenstädte. Befürworter verweisen auf saubere Luft und mehr Sicherheit für Fußgänger, während Kritiker vor leeren Ladenzeilen und Umsatzverlusten warnen. Einige Städte setzen deshalb zunächst auf flexible Modelle: Anwohner dürfen einfahren, Lieferverkehr wird zeitlich begrenzt, und der öffentliche Nahverkehr wird günstiger.',
      prompt: 'Cách tiếp cận linh hoạt ở cuối đoạn nhằm mục đích gì?',
      options: ["Cho phép xe giao hàng hoạt động không giới hạn thời gian.", "Tăng giá vé giao thông công cộng để bù chi phí.", "Cấm hoàn toàn ô tô trong toàn bộ khu vực nội thành.", "Giảm xung đột giữa các lợi ích khác nhau khi hạn chế xe."],
      answer: 3,
      explanation: 'Đoạn văn nêu lợi ích (không khí sạch, an toàn) và lo ngại (cửa hàng vắng, mất doanh thu), rồi giới thiệu mô hình linh hoạt với ngoại lệ cho cư dân, giới hạn giờ giao hàng và vé rẻ hơn — tức là cân bằng các lợi ích.'
    },
    {
      id: 'b2-7',
      skill: 'grammar',
      unit: 'B2 · Bài 7 – Trotz với Genitiv',
      prompt: 'Chọn đáp án đúng: ___ der hohen Mieten bleibt die Wohnung attraktiv.',
      options: ["Wegen", "Trotzdem", "Trotz", "Obwohl"],
      answer: 2,
      explanation: '"trotz" là giới từ đi với Genitiv ("trotz der hohen Mieten"). "Trotzdem" và "Obwohl" cần một mệnh đề, còn "wegen" chỉ nguyên nhân.'
    }
  ]
};
