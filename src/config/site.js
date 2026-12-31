// Ubah data di sini nanti sesuai detail client (nama, usia, PIN, lagu, dan GIF)
export const SITE_CONFIG = {
  recipientName: 'Laras',
  recipientInitial: 'L',
  age: 18,
  ageWord: 'delapan belas',
  ageRoman: 'XVIII',
  pin: '140426',
  senderSignOff: 'Dari balik langit biru pastel',
  // Taruh file MP3 di public/bgm.mp3 lalu ganti judul & artis di bawah.
  // Kalau belum ada lagu, pemutar musik otomatis tersembunyi tanpa error.
  audio: {
    src: '/bgm.mp3',
    title: 'Lagu Pilihan',
    artist: 'Pastel Sky · Birthday Edition',
  },
  gifs: {
    wave: '/gifs/nailong-wave.gif',
    hug: '/gifs/nailong-hug.gif',
    heart: '/gifs/nailong-heart.gif',
    dance: '/gifs/nailong-dance-beach.gif',
    smile: '/gifs/nailong-smile-cozy.gif',
    music: '/gifs/nailong-music-pastel-blue.gif',
  },
};
