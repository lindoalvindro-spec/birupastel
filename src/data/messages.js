import { SITE_CONFIG } from '../config/site';

export const CONSTELLATION_STARS = [
  { id: 0, x: 46, y: 108, letter: 'F', word: 'Baik' },
  { id: 1, x: 96, y: 54, letter: 'E', word: 'Tulus' },
  { id: 2, x: 160, y: 34, letter: 'M', word: 'Kuat' },
  { id: 3, x: 224, y: 56, letter: 'A', word: 'Hebat' },
  { id: 4, x: 274, y: 110, letter: 'S', word: 'Berharga' },
];

export function getLetterContent() {
  const { recipientName, year } = SITE_CONFIG;
  return {
    salutation: `${recipientName},`,
    opening: 'selamat tahun baru sayangku🥳🤍',
    paragraphsBeforeQuote: [
      'hiiii sayanggg, selamat tahun baru yaaa!! akhirnya kita sampai juga di tahun yang baru. sebelum semuanya mulai sibuk lagi, aku mau nyempetin buat bilang sesuatu ke manusia paling spesial yang aku punya. iyaaa, kamuuu!! 😚',
      'pertama-tama, makasih banyak yaa udah hadir di hidup aku. makasih udah jadi bagian dari hari-hari aku, udah mau dengerin cerita random aku, nemenin aku, ngadepin sifat aku yang kadang ngeselin, dan tetep bertahan sama aku sampai sekarang. mungkin buat orang lain hal-hal itu sederhana, tapi buat aku semuanya berarti banget.',
      'jujur ya sayang, aku seneng banget bisa kenal kamu. dari sekian banyak orang yang mungkin cuma lewat di hidup aku, ternyata ada kamu yang berhasil jadi seseorang yang punya tempat spesial di hati aku. kinda crazy, right? hihiii 😭💕',
      'di tahun yang baru ini aku punya banyak harapan buat kita. aku pengen kita jadi lebih dewasa, lebih sabar, lebih terbuka, dan pastinya lebih ngerti satu sama lain. kalau ada masalah, semoga kita bisa ngobrol baik-baik, bukan malah saling diem atau menjauh. aku mau kita sama-sama belajar buat mempertahankan sesuatu yang udah kita bangun bareng.',
      'aku juga berharap semoga tahun ini jadi tahun yang baik buat kamu. semoga semua hal yang lagi kamu perjuangin bisa pelan-pelan tercapai. semoga langkah kamu selalu dimudahkan, rezeki kamu dilancarkan, kesehatan kamu dijaga, dan semua doa yang selama ini kamu simpan bisa menemukan jalannya buat terkabul. jangan terlalu keras sama diri sendiri yaa, sayang. kamu juga berhak istirahat dan bahagia.',
      'kalau nanti ada hari-hari yang berat, please remember that you are not alone. kamu punya aku yang siap dengerin cerita kamu, nemenin kamu, dan jadi tempat kamu pulang ketika dunia lagi terasa capek. kamu nggak harus selalu keliatan kuat di depan aku. kalau capek, cerita aja. kalau sedih, nggak apa-apa buat nangis. aku pengen kamu bisa jadi diri sendiri ketika sama aku.',
      'satu hal lagi yang pengen aku bilang, semoga di tahun ini kita punya lebih banyak kesempatan buat ketemu, bikin kenangan baru, pergi ke tempat-tempat lucu, foto bareng, ketawa sampai lupa waktu, dan melakukan banyak hal sederhana yang nantinya bakal kita rindukan. pokoknya aku mau lebih banyak cerita tentang kitaaa!! 🥹',
      'aku memang nggak bisa janji kalau semuanya bakal selalu indah. pasti ada hari ketika kita beda pendapat, ada salah paham, atau mungkin saling bikin kecewa. tapi aku mau kita selalu punya alasan buat memperbaiki semuanya. bukan tentang siapa yang paling benar, tapi tentang gimana caranya kita tetap saling memilih dan saling menghargai.',
    ],
    quote:
      '“thank you for being my favorite person. thank you for making ordinary days feel a little more special. aku harap kamu nggak pernah ngerasa kalau kehadiran kamu itu biasa aja buat aku, karena honestly, having you is one of my favorite things in life. 🤍”',
    paragraphsAfterQuote: [
      `so, let's start this new chapter together, shall we? semoga di ${year} ini kita masih bisa saling menggenggam, saling support, saling sayang, dan menciptakan banyak cerita yang bisa kita kenang nanti.`,
      'sekali lagi, HAPPY NEW YEAR, MY LOVE!! semoga tahun ini lebih banyak bahagianya, lebih sedikit nangisnya, lebih banyak ketawanya, dan semoga aku masih jadi salah satu alasan kamu tersenyum setiap hari. hehe, agak narsis dikit gapapaa kan? 😭',
      `i love you, more than these words can explain. jangan bosen-bosen sama aku yaaa. let's make ${year} our beautiful chapter!! 🫶🏻`,
      'stay healthy, stay happy, and stay with me. love youuu so muchhh, sayangggg!! 💗',
    ],
    signOff: 'with lots of love,',
    secretNote:
      `“PS: Terima kasih sudah hadir dan jadi bagian paling berarti di hidupku. Di bawah langit biru ini, aku sungguh-sungguh mendoakan segala hal baik untukmu di tahun ${year}.”`,
  };
}

export function getHopesList() {
  const { recipientName, year } = SITE_CONFIG;
  return [
    {
      num: 'RUANG 01',
      title: 'Berani Memulai',
      text: `Semoga di tahun ${year} ini kamu selalu punya cukup keberanian untuk mencoba hal-hal yang diam-diam sudah lama kamu inginkan, tanpa terlalu takut pada salah langkah.`,
    },
    {
      num: 'RUANG 02',
      title: 'Tenang di Tengah Ramai',
      text: 'Di antara padatnya hari dan berbagai ekspektasi, semoga kamu selalu tahu jalan pulang ke hal-hal yang membuat pikiranmu kembali lega.',
    },
    {
      num: 'RUANG 03',
      title: 'Lingkaran yang Tepat',
      text: 'Semoga kamu dikelilingi orang-orang yang benar-benar mendengarkan, merayakan keberhasilanmu dengan tulus, dan tidak pergi saat kamu sedang lelah.',
    },
    {
      num: 'RUANG 04',
      title: 'Bangga pada Diri Sendiri',
      text: 'Semoga suatu hari nanti kamu menoleh kebelakang melihat diri kamu di tahun 2026, kamu bisa tersenyum di tahun 2027 karna kamu sadar kamu sudah melakukan yang terbaik sampai sejauh ini.',
    },
  ];
}

export const PRAYERS_LIST = [
  'Semoga kamu terus diberikan kesehatan bahkan saat hari-hari kamu terasa berat sekalipun.',
  'Semoga setiap doa-doa kecil yang kamu panjatkan pelan-pelan menemukan jalannya untuk terkabul.',
  'Semoga kamu terus diberikan kesempatan yang baik dan sepadan dengan usahamu.',
  'Semoga kamu selalu diberikan hati yang kuat untuk menghadapi semua hal-hal tidak baik didepan sana.',
  'Semoga ditahun berikutnya kamu tetap menjadi orang yang selalu ceria dan bahagia.',
];

export const OPEN_WHEN_ENVELOPES = [
  {
    id: 'tired',
    num: '01',
    label: 'BUKA SAAT LAGI CAPEK',
    subtitle: 'Untuk hari yang terasa panjang',
    message:
      'Tarik napas pelan. Taruh sebentar semua yang bukan kewajibanmu hari ini. Dunia masih akan di tempatnya besok — kamu berhak beristirahat sayang, dan jangan lupa kamu punya aku.',
  },
  {
    id: 'doubt',
    num: '02',
    label: 'BUKA SAAT MERASA RAGU',
    subtitle: 'Saat langkah terasa goyah',
    message:
      'Ingat berapa banyak hal yang dulu kamu pikir tidak akan bisa kamu lewati — dan lihat kamu sekarang sayang, kamu masih bisa berdiri disini dan tetap berjalan dengan sisa energi yang kamu punya.',
  },
  {
    id: 'smile',
    num: '03',
    label: 'BUKA SAAT BUTUH SENYUM',
    subtitle: 'Untuk sedikit cahaya ringan',
    message:
      'Semoga dimanapun kamu membaca ini, ada sesuatu yang enak sedang kamu makan, lagu yang bagus saat kamu dengar, dan ingat moment bersamaku saat kita tertawa bersama.',
  },
  {
    id: 'alone',
    num: '04',
    label: 'BUKA SAAT MERASA SENDIRIAN',
    subtitle: 'Saat hari terasa terlalu sepi',
    message:
      'Kamu jangan pernah merasa sendirian, kamu masih punya aku, kamu tidak harus melewati semuanya sendirian, aku akan temani kamu dalam keadaan apapun dan pasti selalu ada doa yang diam-diam berpihak padamu.',
  },
];
