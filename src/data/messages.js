import { SITE_CONFIG } from '../config/site';

export const CONSTELLATION_STARS = [
  { id: 0, x: 46, y: 108, word: 'Hangat' },
  { id: 1, x: 96, y: 54, word: 'Tulus' },
  { id: 2, x: 160, y: 34, word: 'Kuat' },
  { id: 3, x: 224, y: 56, word: 'Tenang' },
  { id: 4, x: 274, y: 110, word: 'Berharga' },
];

export function getLetterContent() {
  const { recipientName, age, ageWord } = SITE_CONFIG;
  return {
    salutation: `${recipientName},`,
    opening: `Selamat ulang tahun yang ke-${age}.`,
    paragraphsBeforeQuote: [
      'Angka ini sering terdengar besar, seolah semuanya harus langsung jelas dan terarah begitu hari ini tiba. Padahal tidak perlu begitu. Tidak apa-apa kalau masih banyak hal yang belum punya jawaban, masih ada rencana yang berubah di tengah jalan, atau hari-hari tertentu terasa lebih berat dari biasanya.',
      'Terima kasih sudah bertahan sejauh ini — melewati fase yang mungkin tidak selalu mudah, tetap tumbuh jadi pribadi yang hangat, dan tetap berjalan dengan caramu sendiri.',
    ],
    quote: `“Kamu tidak harus selalu terlihat kuat atau serba tahu. Menjadi ${recipientName} yang jujur, yang berani mencoba lagi, dan yang tahu kapan harus istirahat sudah jauh lebih dari cukup.”`,
    paragraphsAfterQuote: [
      `Semoga di babak ${ageWord} ini, dunia memperlakukanmu dengan sedikit lebih lembut. Semoga langkahmu bertemu orang-orang yang tepat, ruang yang membuatmu merasa aman, dan alasan-alasan sederhana untuk tetap tersenyum.`,
      `Pelan-pelan saja, ya. Usia ${age} bukan perlombaan.`,
    ],
    signOff: `Selamat bertumbuh, ${recipientName}.`,
    secretNote:
      '“PS: Tidak penting dari siapa pesan ini datang. Yang penting, ada seseorang yang sungguh-sungguh mendoakan hal baik untukmu hari ini.”',
  };
}

export function getHopesList() {
  const { recipientName, age } = SITE_CONFIG;
  return [
    {
      num: 'RUANG 01',
      title: 'Berani Memulai',
      text: 'Semoga kamu selalu punya cukup keberanian untuk mencoba hal-hal yang diam-diam sudah lama kamu inginkan, tanpa terlalu takut pada salah langkah.',
    },
    {
      num: 'RUANG 02',
      title: 'Tenang di Tengah Ramai',
      text: 'Di antara bisingnya ekspektasi usia dewasa, semoga kamu selalu tahu jalan pulang ke hal-hal yang membuat pikiranmu kembali lega.',
    },
    {
      num: 'RUANG 03',
      title: 'Lingkaran yang Tepat',
      text: 'Semoga kamu dikelilingi orang-orang yang benar-benar mendengarkan, merayakan keberhasilanmu dengan tulus, dan tidak pergi saat kamu sedang lelah.',
    },
    {
      num: 'RUANG 04',
      title: 'Bangga pada Diri Sendiri',
      text: `Semoga suatu hari kamu menoleh ke belakang, melihat ${recipientName} di usia ${age} ini, dan tersenyum karena sadar kamu sudah melakukan yang terbaik.`,
    },
  ];
}

export const PRAYERS_LIST = [
  'Semoga tubuh dan pikiranmu selalu diberi kesehatan, bahkan di hari-hari yang padat sekalipun.',
  'Semoga setiap doa kecil yang jarang kamu ceritakan pelan-pelan menemukan jalannya untuk terkabul.',
  'Semoga kamu selalu dipertemukan dengan kesempatan baik yang sepadan dengan usahamu.',
  'Semoga hatimu tetap ringan, lembut, dan tidak kehilangan rasa penasaran pada hal-hal indah di depan.',
  'Semoga di tahun-tahun berikutnya, kamu tetap menemukan banyak hal kecil yang membuatmu bersyukur sudah sampai di sini.',
];

export const OPEN_WHEN_ENVELOPES = [
  {
    id: 'tired',
    num: '01',
    label: 'Buka saat lagi capek',
    subtitle: 'Untuk hari yang terasa panjang',
    message:
      'Tarik napas pelan. Taruh sebentar semua yang bukan kewajibanmu hari ini. Dunia masih akan di tempatnya besok — kamu berhak beristirahat.',
  },
  {
    id: 'doubt',
    num: '02',
    label: 'Buka saat merasa ragu',
    subtitle: 'Saat langkah terasa goyah',
    message:
      'Ingat berapa banyak hal yang dulu kamu pikir tidak akan bisa kamu lewati — dan lihat kamu sekarang, masih berdiri di sini dan tetap berjalan.',
  },
  {
    id: 'smile',
    num: '03',
    label: 'Buka saat butuh senyum',
    subtitle: 'Untuk sedikit cahaya ringan',
    message:
      'Semoga di mana pun kamu membaca ini, ada sesuatu yang enak buat dimakan, lagu bagus yang lewat, dan satu kabar kecil yang bikin harimu cerah.',
  },
  {
    id: 'alone',
    num: '04',
    label: 'Buka saat merasa sendirian',
    subtitle: 'Saat hari terasa terlalu sepi',
    message:
      'Kamu tidak harus melewati semuanya dalam diam. Di bawah langit biru yang sama, selalu ada doa yang diam-diam berpihak padamu.',
  },
];
