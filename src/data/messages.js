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
    opening: `Selamat tahun baru ${year}, sayang.`,
    paragraphsBeforeQuote: [
      'Pergantian tahun sering terasa cepat, seolah semuanya harus langsung jelas dan terarah begitu hari baru tiba. Padahal tidak perlu begitu. Tidak apa-apa kalau masih banyak hal yang belum punya jawaban, masih ada rencana yang berubah di tengah jalan, atau hari-hari tertentu terasa lebih berat dari biasanya.',
      'Terima kasih sudah bertahan sejauh ini — melewati fase yang mungkin tidak selalu mudah, tetap tumbuh jadi pribadi yang hangat, baik, dan tetap berjalan dengan caramu sendiri.',
    ],
    quote: `“Kamu tidak harus selalu terlihat kuat atau serba tahu. Menjadi ${recipientName} yang jujur, yang berani mencoba lagi, dan yang tahu kapan harus istirahat sudah jauh lebih dari cukup.”`,
    paragraphsAfterQuote: [
      `Semoga di tahun ${year} ini, dunia memperlakukanmu dengan sedikit lebih lembut. Semoga langkahmu bertemu orang-orang yang tepat, ruang yang membuatmu merasa aman, dan alasan-alasan sederhana untuk tetap tersenyum.`,
      'Pelan-pelan saja, ya. Hidup bukan perlombaan — dan aku akan selalu ada di sampingmu.',
    ],
    signOff: `Selamat melangkah di tahun baru, ${recipientName}.`,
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
