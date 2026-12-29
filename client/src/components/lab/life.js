// Each exchange includes the partner, a successful response, a distractor and feedback.
export const missions = [
  [
    'A1',
    'Đi siêu thị',
    'Mua táo, trả bằng tiền mặt và lấy hóa đơn.',
    [
      ['Was möchten Sie kaufen?', 'Ein Kilo Äpfel, bitte.', 'Eine Flasche Wasser, bitte.', 'Äpfel là táo.'],
      [
        'Das Kartenlesegerät ist kaputt. Geht es auch bar?',
        'Ja, hier sind fünf Euro.',
        'Bitte nur mit Karte.',
        'Máy đọc thẻ đang hỏng.',
      ],
      ['Möchten Sie den Kassenbon?', 'Ja, bitte.', 'Nein, danke.', 'Kassenbon là hóa đơn tại quầy.'],
    ],
  ],
  [
    'A1',
    'Mua vé tàu',
    'Đi Köln hôm nay, chuyến thẳng, chỉ một chiều.',
    [
      ['Wohin möchten Sie fahren?', 'Heute nach Köln, bitte.', 'Morgen nach Bonn.', 'Dùng nach với tên thành phố.'],
      [
        'Der Zug um acht fällt aus. Um neun fährt ein direkter Zug.',
        'Dann nehme ich den um neun.',
        'Ich möchte um acht fahren.',
        'Ausfallen nghĩa là bị hủy.',
      ],
      ['Hin und zurück?', 'Nur die Hinfahrt, bitte.', 'Ja, auch zurück.', 'Hinfahrt là lượt đi.'],
    ],
  ],
  [
    'A2',
    'Đăng ký SIM',
    'Tìm SIM trả trước, có dữ liệu và kích hoạt ngay.',
    [
      [
        'Möchten Sie einen Vertrag abschließen?',
        'Lieber eine Prepaidkarte.',
        'Ja, für zwei Jahre.',
        'Prepaid là trả trước.',
      ],
      [
        'Der günstigste Tarif hat kein Internet.',
        'Dann nehme ich den mit Datenvolumen.',
        'Ohne Internet ist es gut.',
        'Datenvolumen là dung lượng mạng.',
      ],
      [
        'Wann soll die Karte aktiviert werden?',
        'Am besten sofort.',
        'Erst nächsten Monat.',
        'Sofort nghĩa là ngay lập tức.',
      ],
    ],
  ],
  [
    'A2',
    'Thuê căn hộ',
    'Hỏi tổng tiền thuê, hẹn xem nhà cuối tuần và xác nhận.',
    [
      [
        'Die Kaltmiete beträgt 600 Euro. Haben Sie Fragen?',
        'Wie hoch ist die Warmmiete?',
        'Welche Farbe hat die Küche?',
        'Warmmiete là tiền thuê gồm các khoản phụ phí đã thỏa thuận.',
      ],
      [
        'Freitag ist leider ausgebucht. Samstag um zehn wäre noch frei.',
        'Samstag um zehn passt mir.',
        'Dann komme ich Freitag.',
        'Ausgebucht nghĩa là đã kín lịch.',
      ],
      [
        'Soll ich Ihnen die Adresse per E-Mail schicken?',
        'Ja, bitte bestätigen Sie auch den Termin.',
        'Ich möchte den Termin absagen.',
        'Bestätigen là xác nhận.',
      ],
    ],
  ],
  [
    'B1',
    'Đăng ký cư trú',
    'Đổi địa chỉ sau khi chuyển nhà và xin lịch mới.',
    [
      [
        'Was führt Sie zu uns?',
        'Ich bin umgezogen und möchte mich ummelden.',
        'Ich brauche einen Reisepass.',
        'Ummelden là đăng ký thay đổi nơi cư trú.',
      ],
      [
        'Heute ist leider kein Termin frei.',
        'Wann wäre der nächste Termin möglich?',
        'Dann warte ich heute hier.',
        'Hỏi thời điểm còn lịch tiếp theo.',
      ],
      [
        'Dienstag um halb elf geht es.',
        'Danke, ich komme Dienstag um zehn Uhr dreißig.',
        'Dann bis Dienstag um elf Uhr dreißig.',
        'Halb elf là 10 giờ 30.',
      ],
    ],
  ],
  [
    'B1',
    'Gọi điện xin nghỉ ốm',
    'Báo nghỉ hôm nay, bàn giao họp và hẹn cập nhật.',
    [
      [
        'Guten Morgen, hier ist Frau Weber.',
        'Ich bin krank und kann heute nicht kommen.',
        'Ich möchte nächste Woche Urlaub nehmen.',
        'Báo tình trạng hôm nay.',
      ],
      [
        'Wer kann die Besprechung übernehmen?',
        'Ich frage Paul, ob er mich vertreten kann.',
        'Ich komme doch zur Besprechung.',
        'Vertreten là thay mặt.',
      ],
      [
        'Wann melden Sie sich wieder?',
        'Ich gebe Ihnen morgen früh Bescheid.',
        'Ich weiß nicht, wer das war.',
        'Bescheid geben là báo lại.',
      ],
    ],
  ],
  [
    'B2',
    'Phỏng vấn xin việc',
    'Chứng minh kinh nghiệm, xử lý mâu thuẫn và hỏi bước tiếp theo.',
    [
      [
        'Welche Erfahrung bringen Sie für die Projektleitung mit?',
        'Ich habe drei Projekte termingerecht abgeschlossen.',
        'Der Arbeitsweg ist sehr kurz.',
        'Nêu kết quả gắn với vai trò.',
      ],
      [
        'Was tun Sie, wenn zwei Abteilungen unterschiedliche Ziele verfolgen?',
        'Ich kläre die Interessen beider Seiten und vereinbare Prioritäten.',
        'Ich ignoriere die Unterschiede.',
        'Nêu cách xử lý bất đồng.',
      ],
      [
        'Haben Sie noch Fragen an uns?',
        'Wie geht es nach diesem Gespräch weiter?',
        'Nein, alles klar.',
        'Hỏi về quy trình tiếp theo.',
      ],
    ],
  ],
  [
    'B2',
    'Tranh chấp hợp đồng',
    'Phản đối khoản thu trùng và yêu cầu phản hồi bằng văn bản.',
    [
      [
        'Was stimmt mit Ihrer Rechnung nicht?',
        'Die monatliche Gebühr wurde doppelt abgebucht.',
        'Ich möchte meine Adresse ändern.',
        'Doppelt abgebucht nghĩa là bị trừ hai lần.',
      ],
      [
        'Im System sehe ich nur eine Buchung.',
        'Ich kann Ihnen einen anonymisierten Kontoauszug schicken.',
        'Dann ist die Sache erledigt.',
        'Đề nghị gửi bằng chứng đã ẩn thông tin cá nhân.',
      ],
      [
        'Wir prüfen den Vorgang und rufen Sie an.',
        'Könnten Sie mir das Ergebnis bitte schriftlich bestätigen?',
        'Eine telefonische Antwort genügt mir.',
        'Schriftlich nghĩa là bằng văn bản.',
      ],
    ],
  ],
];

export const papers = {
  A1: [
    'Der Deutschkurs beginnt am Montag um neun im Raum drei. Bitte bringen Sie ein Heft mit.',
    ['Wann beginnt der Kurs?', 'Montag um neun', 'Dienstag um neun', 'Montag um zehn'],
    ['Was soll man mitbringen?', 'Ein Heft', 'Ein Foto', 'Einen Pass'],
    'Hallo Lara, hier ist Ben. Wir treffen uns heute nicht am Bahnhof, sondern vor dem Kino. Ich komme um sechs.',
    ['Wo wartet Ben?', 'Vor dem Kino', 'Am Bahnhof', 'Im Café'],
    ['Um wie viel Uhr?', 'Um sechs', 'Um sieben', 'Um fünf'],
    'Lade einen Freund zum Essen ein. Nenne Ort und Uhrzeit.',
    'Stell dich vor und beschreibe deinen Alltag.',
  ],
  A2: [
    'Wegen einer Reparatur bleibt die Bibliothek am Donnerstag geschlossen. Bücher können Sie trotzdem am Eingang abgeben. Ab Freitag gelten wieder die üblichen Öffnungszeiten.',
    [
      'Warum bleibt die Bibliothek geschlossen?',
      'Wegen einer Reparatur',
      'Wegen eines Feiertags',
      'Wegen eines Umzugs',
    ],
    ['Was kann man am Donnerstag tun?', 'Bücher zurückgeben', 'Bücher ausleihen', 'Drinnen lesen'],
    'Hier ist die Praxis Klein. Wir müssen Ihren Termin am Mittwoch verschieben. Am Freitag um halb drei hätten wir Zeit. Bitte rufen Sie bis morgen zurück.',
    ['Wann ist der neue Termin?', 'Freitag um 14:30', 'Mittwoch um 15:30', 'Freitag um 15:30'],
    ['Was soll man tun?', 'Zurückrufen', 'Eine E-Mail schreiben', 'Vorbeikommen'],
    'Schreibe der Praxis, warum du nicht kommen kannst. Bitte um einen anderen Termin.',
    'Erzähle von deiner letzten Reise und deinen nächsten Reiseplänen.',
  ],
  B1: [
    'Der Verein sucht Helfer für das Sommerfest. Wer beim Aufbau hilft, braucht keine Eintrittskarte. Die Schichten werden erst nach dem Anmeldeschluss verteilt. Wünsche können vorab per Mail eingereicht werden.',
    ['Wer hat freien Eintritt?', 'Helfer beim Aufbau', 'Alle Mitglieder', 'Alle Gäste'],
    ['Wann werden die Schichten verteilt?', 'Nach der Anmeldefrist', 'Vor der Anmeldung', 'Während des Festes'],
    'Wegen Bauarbeiten endet die Linie zwölf heute am Markt. Ein Ersatzbus fährt von der gegenüberliegenden Straßenseite zum Hauptbahnhof. Bereits gekaufte Fahrkarten bleiben gültig.',
    ['Wo fährt der Ersatzbus ab?', 'Gegenüber vom Markt', 'Direkt am Bahnhof', 'Am Rathaus'],
    ['Was gilt für Fahrkarten?', 'Die bisherigen gelten weiter', 'Man muss neu bezahlen', 'Nur Tageskarten gelten'],
    'Schreibe dem Verein, wann du helfen kannst und welche Erfahrung du mitbringst.',
    'Sollten Jugendliche ehrenamtlich arbeiten? Begründe deine Meinung mit Beispielen.',
  ],
  B2: [
    'Die Stadt will leer stehende Geschäfte befristet an Kulturschaffende vermieten. Während der Handel auf zusätzliche Laufkundschaft hofft, befürchten Initiativen, nach einer erfolgreichen Belebung des Viertels durch steigende Mieten verdrängt zu werden.',
    ['Was erhofft sich der Handel?', 'Mehr spontane Besucher', 'Dauerhaft niedrigere Mieten', 'Weniger Konkurrenz'],
    [
      'Welche Sorge äußern die Initiativen?',
      'Sie könnten sich das Viertel später nicht mehr leisten',
      'Es fehlen Bewerbungen',
      'Die Geschäfte bleiben geschlossen',
    ],
    'Die Erprobung der Viertagewoche hat zwar die Zufriedenheit gesteigert, doch die Ergebnisse zur Produktivität sind uneinheitlich. Statt das Modell sofort auszuweiten, empfiehlt das Forschungsteam, zunächst die langfristigen Folgen für kleinere Betriebe zu untersuchen.',
    ['Was hat sich eindeutig verbessert?', 'Die Zufriedenheit', 'Die Produktivität', 'Die Finanzierung'],
    ['Was wird empfohlen?', 'Weitere Untersuchungen', 'Sofortige Ausweitung', 'Abbruch des Projekts'],
    'Verfasse einen Forumsbeitrag über bezahlbare Kulturangebote. Wäge Interessen ab und schlage eine Lösung vor.',
    'Diskutiere Chancen und Risiken einer Viertagewoche aus Sicht kleiner Betriebe.',
  ],
};
