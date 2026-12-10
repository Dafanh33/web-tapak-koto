export interface NagariSeed {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  population: number;
  elevation: number;
  elevationRange?: string;
  areaKm2: number;
  commodities: string[];
  umkmCount: number;
  disasterRisk: "Rendah" | "Sedang" | "Tinggi";
  roadStatus: string;
  latitude: number;
  longitude: number;
  evacuationPoint: string;
  waliNagari: string;
  contactPhone: string;
  imageUrl: string;
}

export interface DestinationReview {
  id: string;
  author: string;
  origin: string;
  rating: number;
  date: string;
  comment: string;
}

export interface DestinationSeed {
  id: string;
  slug: string;
  name: string;
  category:
    | "Wisata Alam & Ngarai"
    | "Kerajinan & Budaya"
    | "Kuliner Legendaris"
    | "Homestay & Penginapan"
    | "Paket Eduwisata";
  nagariId: string;
  nagariName: string;
  shortDesc: string;
  description: string;
  history: string;
  ticketPrice: number;
  guidePrice: number;
  workshopPrice: number;
  workshopName: string | null;
  openHours: string;
  facilities: string[];
  roadAccessStatus: "Aman" | "Waspada" | "Tutup";
  roadNote: string;
  rating: number;
  reviewCount: number;
  visitorCount: number;
  latitude: number;
  longitude: number;
  imageUrl: string;
  gallery: string[];
  isFeatured: boolean;
  reviews: DestinationReview[];
}

export interface UmkmProductSeed {
  id: string;
  slug: string;
  name: string;
  category:
    | "Kerajinan Perak"
    | "Sulaman & Tenun"
    | "Kuliner & Oleh-oleh"
    | "Kopi & Agrikultur"
    | "Madu & Herbal";
  nagariId: string;
  nagariName: string;
  artisanName: string;
  artisanRole: string;
  artisanPhone: string;
  artisanStory: string;
  resilienceStory: string;
  price: number;
  unit: string;
  stock: number;
  specs: string[];
  description: string;
  imageUrl: string;
  gallery: string[];
  isFeatured: boolean;
  isVerified: boolean;
  salesCount: number;
}

export interface DisasterStatusSeed {
  id: string;
  nagariId: string;
  nagariName: string;
  corridorName: string;
  alertLevel: "AMAN" | "WASPADA" | "SIAGA" | "AWAS";
  rainfallMm: number;
  riverDischarge: string;
  volcanoStatus: string;
  roadStatus: "BUKA_LANCAR" | "BUKA_WASPADA" | "BUKA_TUTUP" | "TUTUP_TOTAL";
  roadNote: string;
  evacuationPoint: string;
  evacuationCapacity: number;
  evacuationLat: number;
  evacuationLng: number;
  updatedAt: string;
}

export interface CitizenReportSeed {
  id: string;
  reporterName: string;
  reporterPhone: string;
  nagariId: string | null;
  nagariName: string;
  category: string;
  severity: "Rendah" | "Sedang" | "Darurat";
  locationDetail: string;
  description: string;
  latitude: number | null;
  longitude: number | null;
  status: "DILAPORKAN" | "DIVERIFIKASI" | "DITANGANI" | "SELESAI";
  adminNote: string | null;
  createdAt: string;
}

export interface BookingTicketSeed {
  id: string;
  ticketCode: string;
  destinationId: string;
  destinationName: string;
  visitorName: string;
  visitorEmail: string;
  visitorPhone: string;
  visitDate: string;
  quantity: number;
  includeGuide: boolean;
  includeWorkshop: boolean;
  totalPrice: number;
  paymentStatus: string;
  notes: string | null;
  createdAt: string;
}

export const NAGARI_SEED: NagariSeed[] = [
  {
    id: "nag-koto-gadang",
    slug: "koto-gadang",
    name: "Nagari Koto Gadang",
    tagline: "Nagari Cendekiawan, Perak Filigree & Sulaman Suji Caia",
    description:
      "Nagari bersejarah seluas 5,27 km² (7,67% wilayah Kecamatan IV Koto) dengan 3 jorong — Koto Gadang (1.025 mdpl), Sutijo (852 mdpl), dan Gantiang (852 mdpl) — berpenduduk ±2.272–2.589 jiwa. Melahirkan tokoh pendiri bangsa seperti Haji Agus Salim, Soetan Sjahrir, dan Roehana Koeddoes, serta mendunia lewat kerajinan perak filigree dan sulaman Suji Caia.",
    population: 2589,
    elevation: 1025,
    elevationRange: "852–1.025 mdpl",
    areaKm2: 5.27,
    commodities: ["Perak Filigree", "Sulaman Suji Caia", "Itiak Lado Hijau", "Wisata Sejarah"],
    umkmCount: 48,
    disasterRisk: "Sedang",
    roadStatus: "Lancar · Jalur Utama Ngarai Terbuka",
    latitude: -0.3125,
    longitude: 100.3547,
    evacuationPoint: "Lapangan Bola & Halaman Masjid Nurul Iman Koto Gadang",
    waliNagari: "Pemerintah Nagari Koto Gadang",
    contactPhone: "Posko Siaga Nagari (Tersambung ke Pusdalops BPBD Agam 0752-76395)",
    imageUrl: "/images/koto-gadang-heritage.jpg",
  },
  {
    id: "nag-guguak-tabek-sarojo",
    slug: "guguak-tabek-sarojo",
    name: "Nagari Guguak Tabek Sarojo",
    tagline: "Sentra Perajin Emas, Sulaman & Pintu Gerbang IV Koto",
    description:
      "Nagari dinamis seluas 2,90 km² dengan kisaran penduduk 4.154–4.334 jiwa (±4.244 jiwa) yang menjadi pintu gerbang IV Koto dari arah Bukittinggi sekaligus lokasi UPTD Puskesmas IV Koto. Dikenal kuat sebagai sentra perajin dan perdagangan emas, jahit & bordir sulaman, kuliner pangan olahan, serta wisata Jembatan Gantung.",
    population: 4244,
    elevation: 960,
    elevationRange: "960 mdpl",
    areaKm2: 2.9,
    commodities: ["Kerajinan & Perdagangan Emas", "Jahit & Bordir Sulaman", "Wisata Jembatan Gantung"],
    umkmCount: 62,
    disasterRisk: "Rendah",
    roadStatus: "Lancar · Bebas Hambatan",
    latitude: -0.3248,
    longitude: 100.3635,
    evacuationPoint: "Kantor Wali Nagari Guguak Tabek Sarojo & UPTD Puskesmas IV Koto",
    waliNagari: "Nasdi Azis",
    contactPhone: "Posko Siaga Nagari (Tersambung ke Pusdalops BPBD Agam 0752-76395)",
    imageUrl: "/images/kantor-wali-nagari-guguak-tabek-sarojo.png",
  },
  {
    id: "nag-sianok-anam-suku",
    slug: "sianok-anam-suku",
    name: "Nagari Sianok Anam Suku",
    tagline: "Lembah Ngarai Sianok, Puncak Taruko & Kuliner Legendaris",
    description:
      "Nagari seluas 5,01 km² berpenduduk ±2.828 jiwa yang terdiri dari 3 jorong (Sianok, Lambah, dan Jambak) di sepanjang tebing dramatis dan lembah hijau Ngarai Sianok. Menyajikan panorama geowisata kelas dunia, Puncak Taruko, persawahan berundak, dan sentra kuliner lembah.",
    population: 2828,
    elevation: 890,
    elevationRange: "890 mdpl",
    areaKm2: 5.01,
    commodities: ["Geowisata Ngarai", "Rendang Paru", "Itiak Lado Hijau", "Beras Organik Lembah"],
    umkmCount: 41,
    disasterRisk: "Tinggi",
    roadStatus: "Waspada Hujan · Tebing Ngarai Dipantau",
    latitude: -0.3082,
    longitude: 100.3468,
    evacuationPoint: "Lapangan Sianok Atas & SD Negeri 03 Sianok",
    waliNagari: "Eric Joulians St. Palindih",
    contactPhone: "Posko Siaga Nagari (Tersambung ke Pusdalops BPBD Agam 0752-76395)",
    imageUrl: "/images/panorama-ngarai-sianok.jpg",
  },
  {
    id: "nag-koto-tuo",
    slug: "koto-tuo",
    name: "Nagari Koto Tuo",
    tagline: "Nagari Tujuh Jorong & Warisan Bordir Kerancang",
    description:
      "Nagari bersejarah seluas ±8,92 km² di ketinggian 1.115 mdpl dengan penduduk ±4.414 jiwa yang menaungi 7 jorong: Koto Tinggi, Caruak, Kapalo Koto, Lurah, Galudua, Pakan Usang, dan Koto Baru. Kaya cagar budaya surau tua, rumah gadang bergonjong asli, dan sentra bordir kerancang halus.",
    population: 4414,
    elevation: 1115,
    elevationRange: "1.115 mdpl",
    areaKm2: 8.92,
    commodities: ["Bordir Kerancang Tradisional", "Kue Sapik", "Hortikultura", "Wisata Cagar Budaya"],
    umkmCount: 39,
    disasterRisk: "Rendah",
    roadStatus: "Lancar · Jalur 7 Jorong Terbuka",
    latitude: -0.3342,
    longitude: 100.3518,
    evacuationPoint: "Masjid Al-Mubarak & Kompleks Kantor Wali Nagari Koto Tuo",
    waliNagari: "Pemerintah Nagari Koto Tuo",
    contactPhone: "Posko Siaga Nagari (Tersambung ke Pusdalops BPBD Agam 0752-76395)",
    imageUrl: "/images/kantor-wali-nagari-koto-tuo.webp",
  },
  {
    id: "nag-koto-panjang",
    slug: "koto-panjang",
    name: "Nagari Koto Panjang",
    tagline: "Lumbung Pangan Organik & Persawahan Kaki Singgalang",
    description:
      "Nagari seluas 13,46 km² pada ketinggian 977–1.025 mdpl berpenduduk ±3.040 jiwa yang mencakup 3 jorong (Kampuang Pisang, Pahambek, dan Sungai Jariang). Subur dengan hamparan sawah kaki Singgalang, perkebunan pisang, hortikultura sayuran, serta budidaya perikanan air tawar.",
    population: 3040,
    elevation: 1025,
    elevationRange: "977–1.025 mdpl",
    areaKm2: 13.46,
    commodities: [
      "Pisang & Olahan Pisang",
      "Padi / Beras",
      "Hortikultura Sayuran",
      "Perikanan Air Tawar (Nila/Mas)",
    ],
    umkmCount: 28,
    disasterRisk: "Sedang",
    roadStatus: "Lancar · Normal",
    latitude: -0.3418,
    longitude: 100.3432,
    evacuationPoint: "Masjid Jihad Kampuang Pisang & Masjid Jamik Sungai Jariang",
    waliNagari: "Pemerintah Nagari Koto Panjang",
    contactPhone: "Posko Siaga Nagari (Tersambung ke Pusdalops BPBD Agam 0752-76395)",
    imageUrl: "/images/masjid-jamik-sungai-jaring.jpg",
  },
  {
    id: "nag-balingka",
    slug: "balingka",
    name: "Nagari Balingka",
    tagline: "Nagari Terluas, Pusat Kecamatan, Agrowisata Stroberi & Air Terjun Sarasah",
    description:
      "Nagari terluas di Kecamatan IV Koto (18,20 km², ketinggian 1.120 mdpl, penduduk ±7.253 jiwa) yang mencakup 3 jorong (Subarang, Pahambatan, dan Koto Hilalang) sekaligus menjadi lokasi Kantor Camat IV Koto. Unggul dengan agrowisata stroberi dan olahannya (selai/sirup), kopi Arabika, kayu manis, serta wisata Air Terjun Sarasah.",
    population: 7253,
    elevation: 1120,
    elevationRange: "1.120 mdpl",
    areaKm2: 18.2,
    commodities: [
      "Agrowisata Stroberi & Olahan (Selai/Sirup)",
      "Kopi Arabika",
      "Kayu Manis",
      "Wisata Air Terjun Sarasah",
    ],
    umkmCount: 44,
    disasterRisk: "Tinggi",
    roadStatus: "Buka Waspada · Penguatan Talud & Pantau Hulu",
    latitude: -0.3595,
    longitude: 100.3522,
    evacuationPoint: "Lapangan Subarang Balingka & Posko BPBD Balingka",
    waliNagari: "Pemerintah Nagari Balingka",
    contactPhone: "Posko Siaga Nagari (Tersambung ke Pusdalops BPBD Agam 0752-76395)",
    imageUrl: "/images/waterfall-balingka.jpg",
  },
  {
    id: "nag-sungai-landia",
    slug: "sungai-landia",
    name: "Nagari Sungai Landia",
    tagline: "Negeri di Atas Awan, Agrowisata Kopi & Kawa Daun",
    description:
      "Nagari dataran tinggi seluas 16,07 km² pada ketinggian 1.009–1.215 mdpl berpenduduk ±2.468 jiwa (Jorong Kampuang Baruah, Kampuang Ateh, dan Ranah) di jalur lintas Bukittinggi–Maninjau. Memiliki tingkat kerawanan bencana tinggi (longsor tebing dan potensi galodo DAS Batang Sungai Landia) serta terkenal dengan kopi Arabika spesialti dan Kawa Daun.",
    population: 2468,
    elevation: 1215,
    elevationRange: "1.009–1.215 mdpl",
    areaKm2: 16.07,
    commodities: ["Kopi Arabika Spesialti", "Teh Kawa Daun", "Agrowisata Stroberi", "Sayur Organik"],
    umkmCount: 36,
    disasterRisk: "Tinggi",
    roadStatus: "BUKA WASPADA · Rawan Longsor & Galodo Jalur Maninjau",
    latitude: -0.3468,
    longitude: 100.3245,
    evacuationPoint: "Balai Adat Sungai Landia & Lapangan SDN 01",
    waliNagari: "Refli Suhemi",
    contactPhone: "Posko Siaga Nagari (Tersambung ke Pusdalops BPBD Agam 0752-76395)",
    imageUrl: "/images/agrowisata-sungai-landia.jpg",
  },
];

export const DESTINATION_SEED: DestinationSeed[] = [
  {
    id: "dest-janjang-koto-gadang",
    slug: "janjang-koto-gadang",
    name: "Janjang Koto Gadang (Great Wall of IV Koto)",
    category: "Wisata Alam & Ngarai",
    nagariId: "nag-koto-gadang",
    nagariName: "Nagari Koto Gadang",
    shortDesc:
      "Lintasan tangga batu ikonik sepanjang 1 km yang membelah tebing hijau Ngarai Sianok dengan jembatan gantung dramatis.",
    description:
      "Janjang Koto Gadang merupakan jalur pejalan kaki berundak yang menghubungkan Koto Gadang dengan Ngarai Sianok dan Bukittinggi. Dibangun mengikuti kontur lembah, destinasi ini menawarkan sudut pandang terbaik dinding vertikal Ngarai Sianok, gemericik Sungai Batang Sianok di dasar lembah, serta udara pegunungan yang menyegarkan.",
    history:
      "Dahulu dikenal sebagai Janjang Saribu, jalur ini digunakan masyarakat Koto Gadang sejak masa kolonial Belanda sebagai akses menuju Pasar Atas Bukittinggi. Pada 2013 jalur ini direvitalisasi menjadi destinasi geowisata unggulan Sumatera Barat dengan gaya arsitektur benteng batu.",
    ticketPrice: 15000,
    guidePrice: 75000,
    workshopPrice: 45000,
    workshopName: "Sesi Foto Heritage & Cerita Sejarah Geologi Ngarai",
    openHours: "06:30 - 18:00 WIB",
    facilities: [
      "Area Parkir Luas",
      "Jembatan Gantung Panorama",
      "Gazebo Istirahat & Spot Foto",
      "Mushola & Toilet Bersih",
      "Pos Informasi Pokdarwis",
      "Kios Kuliner & Minuman Hangat",
    ],
    roadAccessStatus: "Aman",
    roadNote: "Akses aspal mulus dari Bukittinggi maupun Simpang Koto Tuo. Bus medium dapat masuk.",
    rating: 4.9,
    reviewCount: 412,
    visitorCount: 14820,
    latitude: -0.3102,
    longitude: 100.3586,
    imageUrl: "/images/janjang-koto-gadang.jpg",
    gallery: [
      "/images/janjang-koto-gadang.jpg",
      "/images/hero-ngarai.jpg",
      "/images/koto-gadang-heritage.jpg",
    ],
    isFeatured: true,
    reviews: [
      {
        id: "rev-1",
        author: "Rania Putri",
        origin: "Jakarta",
        rating: 5,
        date: "2027-06-14",
        comment:
          "Datang jam 7 pagi kabutnya magis sekali! Pemandu lokal Pokdarwis sangat ramah menjelaskan sejarah tokoh Koto Gadang.",
      },
      {
        id: "rev-2",
        author: "Fajar Pratama",
        origin: "Yogyakarta",
        rating: 5,
        date: "2027-06-02",
        comment:
          "E-ticket Tapak Koto bikin masuk lebih tertib. Jembatan gantung dan pemandangan Ngarai benar-benar sekelas internasional.",
      },
    ],
  },
  {
    id: "dest-sentra-perak-sulaman",
    slug: "sentra-perak-sulaman-koto-gadang",
    name: "Sentra Perak Filigree & Sulaman Suji Caia Koto Gadang",
    category: "Kerajinan & Budaya",
    nagariId: "nag-koto-gadang",
    nagariName: "Nagari Koto Gadang",
    shortDesc:
      "Galeri hidup kerajinan perak buatan tangan dan sulaman benang emas warisan leluhur yang mendunia sejak abad ke-19.",
    description:
      "Di sentra ini wisatawan dapat menyaksikan langsung ketekunan maestro pengrajin menempa benang perak halus menjadi bros bermotif Pucuak Rabuang, rumah gadang, dan perhiasan filigree. Di galeri sebelahnya, kaum ibu menenun dan menyulam selendang Suji Caia serta Kapalo Samek dengan detail memukau.",
    history:
      "Kerajinan perak Koto Gadang pernah dipamerkan di pameran internasional Amsterdam dan Paris pada akhir 1800-an. Sementara tradisi sulaman dikembangkan secara terorganisir oleh Rohana Kudus melalui perkumpulan Kerajinan Amai Setia (1911), sekolah kerajinan perempuan pertama di Hindia Belanda.",
    ticketPrice: 10000,
    guidePrice: 80000,
    workshopPrice: 120000,
    workshopName: "Workshop Menempa Perak Mini & Menyulam Suji Caia (Hasil Bawa Pulang)",
    openHours: "08:30 - 17:00 WIB",
    facilities: [
      "Ruang Galeri & Showroom",
      "Bengkel Demo Pengrajin Perak",
      "Ruang Workshop Menyulam",
      "Museum Mini Amai Setia",
      "Pembayaran QRIS & Ekspedisi",
    ],
    roadAccessStatus: "Aman",
    roadNote: "Berada di jantung Nagari Koto Gadang, jalan datar dan sangat ramah wisatawan keluarga.",
    rating: 4.9,
    reviewCount: 286,
    visitorCount: 9450,
    latitude: -0.3134,
    longitude: 100.3541,
    imageUrl: "/images/koto-gadang-silver.jpg",
    gallery: [
      "/images/koto-gadang-silver.jpg",
      "/images/koto-gadang-heritage.jpg",
      "/images/hero-ngarai.jpg",
    ],
    isFeatured: true,
    reviews: [
      {
        id: "rev-3",
        author: "Nadia Kusuma",
        origin: "Bandung",
        rating: 5,
        date: "2027-06-18",
        comment:
          "Ikut workshop menyulam dan melihat langsung proses pembuatan bros perak. Karya yang sangat halus dan bernilai sejarah tinggi.",
      },
    ],
  },
  {
    id: "dest-panorama-ngarai-sianok",
    slug: "panorama-ngarai-sianok-iv-koto",
    name: "Panorama Lembah Ngarai Sianok & Tabiang Takuruang",
    category: "Wisata Alam & Ngarai",
    nagariId: "nag-sianok-anam-suku",
    nagariName: "Nagari Sianok Anam Suku",
    shortDesc:
      "Lembah tektonik purba dengan tebing terjal setinggi 100 meter, bukit tunggal ikonik Tabiang Takuruang, dan aliran sungai jernih.",
    description:
      "Menyaksikan keagungan patahan Semangko langsung dari sisi Nagari Sianok Anam Suku. Spot Tabiang Takuruang menghadirkan bukit batu unik yang dikelilingi sungai dan persawahan hijau, menjadi surga bagi fotografer lanskap, pesepeda alam, dan pencinta ketenangan.",
    history:
      "Ngarai Sianok terbentuk jutaan tahun lalu akibat aktivitas tektonik lempeng Sumatera. Namanya berasal dari kata 'si anok' yang berarti pendiam atau tenang, menggambarkan atmosfer hening lembah di pagi hari.",
    ticketPrice: 15000,
    guidePrice: 70000,
    workshopPrice: 50000,
    workshopName: "Trekking Geowisata & Jelajah Sungai Lembah Sianok",
    openHours: "06:00 - 18:00 WIB",
    facilities: [
      "Dek Pandang Kayu",
      "Jalur Trekking Ringan",
      "Kafe Tepian Sawah",
      "Area Parkir & Mushola",
      "Rambu Jalur Evakuasi Jelas",
    ],
    roadAccessStatus: "Waspada",
    roadNote: "Jalan menurun menuju lembah licin saat hujan deras; ikuti rambu petugas Pokdarwis.",
    rating: 4.8,
    reviewCount: 334,
    visitorCount: 12140,
    latitude: -0.3065,
    longitude: 100.3489,
    imageUrl: "/images/panorama-ngarai-sianok.jpg",
    gallery: [
      "/images/panorama-ngarai-sianok.jpg",
      "/images/hero-ngarai.jpg",
      "/images/waterfall-balingka.jpg",
    ],
    isFeatured: true,
    reviews: [
      {
        id: "rev-4",
        author: "Dimas Arya",
        origin: "Surabaya",
        rating: 5,
        date: "2027-06-10",
        comment:
          "Suasana lembahnya tenang banget, jauh dari hiruk pikuk kota. Wajib coba kopi di kafe pinggir sawah.",
      },
    ],
  },
  {
    id: "dest-puncak-taruko",
    slug: "puncak-taruko-cafe-eco-view",
    name: "Puncak Taruko & Lembah Hijau Eco-Retreat",
    category: "Homestay & Penginapan",
    nagariId: "nag-sianok-anam-suku",
    nagariName: "Nagari Sianok Anam Suku",
    shortDesc:
      "Kawasan peristirahatan bernuansa alam di pinggir tebing Sianok dengan vila kayu ramah lingkungan dan sajian kopi lokal.",
    description:
      "Puncak Taruko memadukan penginapan bergaya arsitektur tropis Minangkabau, kafe terbuka menghadap langsung tebing Ngarai Sianok, serta jalur jalan pagi menyusuri aliran sungai bening. Ideal bagi keluarga dan wisatawan yang ingin menginap di jantung alam IV Koto.",
    history:
      "Dikembangkan bersama masyarakat Nagari Sianok sebagai model pariwisata berbasis komunitas (Community-Based Tourism) untuk menjaga kelestarian lembah sekaligus menyerap tenaga kerja pemuda setempat.",
    ticketPrice: 20000,
    guidePrice: 65000,
    workshopPrice: 85000,
    workshopName: "Sesi Manual Brew Kopi Singgalang & Sunset Picnic",
    openHours: "07:00 - 21:00 WIB (Check-in 14:00 WIB)",
    facilities: [
      "Cottage & Homestay View Ngarai",
      "Resto & Kafe Kopi Lokal",
      "Wi-Fi & Ruang Kerja Alam",
      "Area Bermain Keluarga",
      "Parkir Mobil & Motor",
    ],
    roadAccessStatus: "Aman",
    roadNote: "Jalan beraspal baik, tanjakan landai dapat dilalui semua jenis mobil keluarga.",
    rating: 4.8,
    reviewCount: 218,
    visitorCount: 8340,
    latitude: -0.3094,
    longitude: 100.3435,
    imageUrl: "/images/puncak-taruko.jpg",
    gallery: [
      "/images/puncak-taruko.jpg",
      "/images/panorama-ngarai-sianok.jpg",
      "/images/itiak-lado-hijau.jpg",
    ],
    isFeatured: true,
    reviews: [
      {
        id: "rev-5",
        author: "Siti Rahmawati",
        origin: "Pekanbaru",
        rating: 5,
        date: "2027-05-29",
        comment:
          "Menginap satu malam di sini benar-benar menyegarkan pikiran. Bangun pagi langsung melihat kabut Ngarai dan suara sungai.",
      },
    ],
  },
  {
    id: "dest-itiak-lado-hijau",
    slug: "kuliner-itiak-lado-hijau-koto-gadang",
    name: "Kampung Kuliner Itiak Lado Hijau Koto Gadang",
    category: "Kuliner Legendaris",
    nagariId: "nag-koto-gadang",
    nagariName: "Nagari Koto Gadang",
    shortDesc:
      "Destinasi gastronomi ikonik gulai itik muda berbumbu cabai hijau keriting dan rempah lengkap yang dimasak berjam-jam.",
    description:
      "Belum lengkap menjejak IV Koto tanpa mencicipi Itiak Lado Hijau autentik di dapur legendaris Koto Gadang dan Ngarai Sianok. Daging bebek muda pilihan diolah menggunakan tungku tradisional bersama cabai hijau segar, lengkuas, serai, daun kunyit, dan daun jeruk hingga meresap sempurna tanpa bau amis.",
    history:
      "Resep Itiak Lado Hijau diwariskan turun-temurun oleh keluarga-keluarga di Koto Gadang dan Ngarai sebagai hidangan kehormatan saat perhelatan adat (baralek) serta penyambutan tamu agung.",
    ticketPrice: 0,
    guidePrice: 50000,
    workshopPrice: 135000,
    workshopName: "Cooking Class Itiak Lado Hijau + Paket Makan Siang Adat",
    openHours: "09:00 - 20:00 WIB",
    facilities: [
      "Ruang Makan Keluarga & Lesehan",
      "Dapur Terbuka Edukasi Kuliner",
      "Kemasan Vakum Oleh-Oleh",
      "Mushola & Parkir Luas",
      "Sertifikasi Halal & Higienis",
    ],
    roadAccessStatus: "Aman",
    roadNote: "Lokasi strategis di koridor utama Koto Gadang - Sianok.",
    rating: 4.9,
    reviewCount: 519,
    visitorCount: 16450,
    latitude: -0.3148,
    longitude: 100.3519,
    imageUrl: "/images/itiak-lado-hijau.jpg",
    gallery: [
      "/images/itiak-lado-hijau.jpg",
      "/images/koto-gadang-heritage.jpg",
      "/images/koto-gadang-silver.jpg",
    ],
    isFeatured: true,
    reviews: [
      {
        id: "rev-6",
        author: "Chef Hendra",
        origin: "Padang",
        rating: 5,
        date: "2027-06-20",
        comment:
          "Tekstur dagingnya lembut banget, aroma daun jeruk dan lado hijaunya segar tidak menyengat. Wajib beli versi vakum untuk dibawa pulang!",
      },
    ],
  },
  {
    id: "dest-agrowisata-sungai-landia",
    slug: "agrowisata-kopi-sungai-landia",
    name: "Agrowisata Kopi Arabika & Kawa Daun Sungai Landia",
    category: "Paket Eduwisata",
    nagariId: "nag-sungai-landia",
    nagariName: "Nagari Sungai Landia",
    shortDesc:
      "Kebun kopi spesialti ketinggian 1.200 mdpl, wisata petik stroberi, dan tradisi minum Kawa Daun dalam tempurung kelapa.",
    description:
      "Rasakan pengalaman agrowisata menyeluruh di lereng sejuk Gunung Singgalang. Pengunjung diajak memetik ceri kopi merah, melihat proses pascapanen honey & natural process bersama petani milenial Sungai Landia, memetik stroberi organik, lalu bersantai menikmati hangatnya Kawa Daun khas Minangkabau.",
    history:
      "Sungai Landia telah lama menjadi sentra hortikultura dan kopi rakyat di Kabupaten Agam. Melalui pendampingan KKN-PPM UGM Tapak Koto, kebun-kebun warga ditata menjadi jalur eduwisata kopi berkelanjutan.",
    ticketPrice: 15000,
    guidePrice: 65000,
    workshopPrice: 95000,
    workshopName: "Eduwisata Farm-to-Cup Kopi Singgalang & Petik Stroberi",
    openHours: "07:30 - 17:30 WIB",
    facilities: [
      "Kebun Kopi & Stroberi",
      "Rumah Sangrai (Roastery) Nagari",
      "Kedai Kawa Daun Tradisional",
      "Gazebo Panorama Awan",
      "Toko Produk Tani Segar",
    ],
    roadAccessStatus: "Aman",
    roadNote: "Jalan berkelok menanjak namun beraspal mulus; perhatikan kabut di atas pukul 16.00 WIB.",
    rating: 4.8,
    reviewCount: 175,
    visitorCount: 6890,
    latitude: -0.3456,
    longitude: 100.3264,
    imageUrl: "/images/agrowisata-sungai-landia.jpg",
    gallery: [
      "/images/agrowisata-sungai-landia.jpg",
      "/images/agrowisata-singgalang.jpg",
      "/images/waterfall-balingka.jpg",
    ],
    isFeatured: false,
    reviews: [
      {
        id: "rev-7",
        author: "Kevin Wijaya",
        origin: "Medan",
        rating: 5,
        date: "2027-06-05",
        comment:
          "Kopi Arabika lereng Singgalang punya rasa citrus dan floral yang bersih! Eduwisata petik kopi sangat seru untuk anak-anak.",
      },
    ],
  },
  {
    id: "dest-air-terjun-balingka",
    slug: "air-terjun-hutan-balingka",
    name: "Air Terjun Sarasah Balingka & Ekowisata Singgalang",
    category: "Wisata Alam & Ngarai",
    nagariId: "nag-balingka",
    nagariName: "Nagari Balingka",
    shortDesc:
      "Air terjun bertingkat berair sebening kristal di dalam hutan lindung kaki Gunung Singgalang yang asri dan menenangkan.",
    description:
      "Sarasah Balingka menyajikan kesegaran alami jauh dari keramaian. Ditempuh melalui jalan setapak berpemandangan kebun kayu manis dan hutan pakis, gemuruh air terjun setinggi 25 meter ini dilengkapi sistem peringatan dini cuaca terpadu demi keselamatan wisatawan.",
    history:
      "Pascabencana galodo beberapa waktu lalu, pemuda Nagari Balingka bergotong royong menata ulang jalur trekking yang aman dari aliran sungai utama serta memasang pos pantau debit air hulu.",
    ticketPrice: 10000,
    guidePrice: 85000,
    workshopPrice: 60000,
    workshopName: "Jelajah Hutan & Edukasi Konservasi Mata Air Singgalang",
    openHours: "08:00 - 16:00 WIB (Tutup otomatis saat hujan lebat hulu)",
    facilities: [
      "Pos Pantau Cuaca & Debit Hulu",
      "Jalur Trekking Aman Berpegangan",
      "Ruang Bilas & Gazebo",
      "Pemandu Lokal Tersertifikasi",
      "Warung Madu Hutan & Teh Hangat",
    ],
    roadAccessStatus: "Waspada",
    roadNote: "Akses kendaraan hingga posko utama aman. Kunjungan ditutup sementara bila curah hujan hulu > 40mm/jam.",
    rating: 4.7,
    reviewCount: 142,
    visitorCount: 5120,
    latitude: -0.3582,
    longitude: 100.3496,
    imageUrl: "/images/waterfall-balingka.jpg",
    gallery: [
      "/images/waterfall-balingka.jpg",
      "/images/agrowisata-singgalang.jpg",
      "/images/hero-ngarai.jpg",
    ],
    isFeatured: false,
    reviews: [
      {
        id: "rev-8",
        author: "Rizky Ananda",
        origin: "Padang Panjang",
        rating: 5,
        date: "2027-06-11",
        comment:
          "Airnya dingin dan jernih luar biasa. Salut dengan sistem pengawasan cuaca dari warga Balingka yang sangat sigap.",
      },
    ],
  },
  {
    id: "dest-heritage-walk-koto-gadang",
    slug: "jejak-tokoh-bangsa-koto-gadang",
    name: "Jejak Tokoh Bangsa & Masjid Jamik Koto Gadang",
    category: "Paket Eduwisata",
    nagariId: "nag-koto-gadang",
    nagariName: "Nagari Koto Gadang",
    shortDesc:
      "Tur berjalan kaki menyusuri rumah kelahiran Haji Agus Salim, Soetan Sjahrir, gedung Amai Setia, dan arsitektur Masjid Nurul Iman.",
    description:
      "Paket eduwisata sejarah terbaik di Sumatera Barat. Anda akan diajak menyusuri gang-gang rapi Nagari Koto Gadang, melihat arsitektur rumah gadang berpadu gaya Indische, membaca arsip perjuangan pers perempuan Rohana Kudus, dan berdiskusi tentang nilai kepemimpinan cendekiawan Minangkabau.",
    history:
      "Koto Gadang dijuluki 'Nagari Seribu Cendekiawan' karena tingkat literasi dan pendidikan tinggi warganya sejak abad ke-19, menghasilkan diplomat, perdana menteri pertama RI, jurnalis perempuan pertama, hingga ulama besar Masjidil Haram.",
    ticketPrice: 25000,
    guidePrice: 90000,
    workshopPrice: 75000,
    workshopName: "Walking Tour Arsip Sejarah + Diskusi Budaya & Kawa Daun",
    openHours: "08:00 - 17:00 WIB",
    facilities: [
      "Audio & Pemandu Sejarawan Muda",
      "Peta Jalur Heritage Cetak & Digital",
      "Akses Galeri Arsip Amai Setia",
      "Rumah Singgah & Perpustakaan Nagari",
      "Area Ramah Lansia & Pelajar",
    ],
    roadAccessStatus: "Aman",
    roadNote: "Jalur pedestrian datar di dalam perkampungan adat Koto Gadang.",
    rating: 4.9,
    reviewCount: 204,
    visitorCount: 7650,
    latitude: -0.3121,
    longitude: 100.3558,
    imageUrl: "/images/koto-gadang-heritage.jpg",
    gallery: [
      "/images/koto-gadang-heritage.jpg",
      "/images/koto-gadang-silver.jpg",
      "/images/hero-ngarai.jpg",
    ],
    isFeatured: true,
    reviews: [
      {
        id: "rev-9",
        author: "Prof. Hendrawan",
        origin: "Yogyakarta",
        rating: 5,
        date: "2027-06-16",
        comment:
          "Sangat menyentuh dan inspiratif bagi rombongan mahasiswa. Narasi sejarah Rohana Kudus dan Agus Salim dikemas sangat hidup.",
      },
    ],
  },
];

export const UMKM_SEED: UmkmProductSeed[] = [
  {
    id: "umkm-bros-perak-pucuak",
    slug: "bros-perak-ukiran-pucuak-rabuang",
    name: "Bros Perak Filigree Ukiran Pucuak Rabuang",
    category: "Kerajinan Perak",
    nagariId: "nag-koto-gadang",
    nagariName: "Nagari Koto Gadang",
    artisanName: "Pak Syamsul Bahri (Sanggar Perak Sinar Koto)",
    artisanRole: "Maestro Pengrajin Perak Generasi ke-3",
    artisanPhone: "6281267402101",
    artisanStory:
      "Menekuni seni menempa perak sejak usia 17 tahun mengikuti jejak kakeknya di Koto Gadang. Setiap helai benang perak 925 dipilin manual tanpa cetakan pabrik sehingga setiap bros memiliki karakter unik.",
    resilienceStory:
      "Saat kunjungan wisata sempat menurun akibat kekhawatiran cuaca ekstrem dan penutupan jalur lintas Sumatera Barat, Pak Syamsul beralih memotret katalog digital bersama tim KKN Tapak Koto hingga kini menerima pesanan daring dari Jakarta, Singapura, dan Kuala Lumpur.",
    price: 285000,
    unit: "pcs (plus kotak beludru)",
    stock: 18,
    specs: [
      "Perak Murni 925 (Sterling Silver)",
      "Teknik Filigree 100% Buatan Tangan",
      "Motif Adat Pucuak Rabuang",
      "Dimensi 5.5 x 3.2 cm · Berat ±12 gram",
      "Sertifikat Keaslian Pengrajin Koto Gadang",
    ],
    description:
      "Bros perak filigree elegan dengan motif filosofis Pucuak Rabuang (rebung bambu) yang melambangkan pertumbuhan, keteguhan, dan manfaat bagi sesama. Cocok untuk kebaya, jas formal, maupun koleksi warisan budaya.",
    imageUrl: "/images/bros-perak-filigree.jpg",
    gallery: ["/images/bros-perak-filigree.jpg", "/images/koto-gadang-silver.jpg"],
    isFeatured: true,
    isVerified: true,
    salesCount: 142,
  },
  {
    id: "umkm-sulaman-suji-caia",
    slug: "selendang-sulaman-suji-caia-emas",
    name: "Selendang Sulaman Suji Caia Benang Emas",
    category: "Sulaman & Tenun",
    nagariId: "nag-koto-gadang",
    nagariName: "Nagari Koto Gadang",
    artisanName: "Ibu Rosmaini (Kelompok Amai Setia Lestari)",
    artisanRole: "Ketua Kelompok Penyulam Koto Gadang",
    artisanPhone: "6281267402102",
    artisanStory:
      "Bersama 16 ibu rumah tangga di Koto Gadang, Ibu Rosmaini melestarikan teknik sulaman Suji Caia dengan gradasi warna benang sutra yang memakan waktu pengerjaan 3 hingga 4 minggu per helai.",
    resilienceStory:
      "Di tengah pemulihan ekonomi keluarga pascabencana hidrometeorologi Agam, kelompok Amai Setia Lestari melatih generasi muda menyulam untuk pasar fesyen kontemporer dan suvenir resmi kementerian.",
    price: 650000,
    unit: "helai (200 x 55 cm)",
    stock: 9,
    specs: [
      "Kain Sifon Sutra Premium Warna Marun",
      "Sulaman Tangan Teknik Suji Caia & Kelingkan",
      "Benang Sutra Gradasi & Aksen Emas",
      "Pengerjaan Manual 21-30 Hari",
      "Termasuk Panduan Perawatan Kain Adat",
    ],
    description:
      "Selendang kebesaran khas Koto Gadang bersulam motif bunga karang dan kaluak paku dengan perpaduan gradasi warna halus. Setiap tusukan jarum mencerminkan kesabaran dan keanggunan perempuan Minangkabau.",
    imageUrl: "/images/selendang-suji-caia.jpg",
    gallery: ["/images/selendang-suji-caia.jpg", "/images/koto-gadang-heritage.jpg"],
    isFeatured: true,
    isVerified: true,
    salesCount: 68,
  },
  {
    id: "umkm-kopi-arabika-singgalang",
    slug: "kopi-arabika-lereng-singgalang-250g",
    name: "Kopi Arabika Spesialti Lereng Singgalang (250g)",
    category: "Kopi & Agrikultur",
    nagariId: "nag-sungai-landia",
    nagariName: "Nagari Sungai Landia",
    artisanName: "Uda Hendri & Koperasi Tani Rimbo Singgalang",
    artisanRole: "Roaster & Petani Kopi Muda Sungai Landia",
    artisanPhone: "6281267402103",
    artisanStory:
      "Ditanam di tanah vulkanik subur berketinggian 1.250–1.400 mdpl di Nagari Sungai Landia. Dipetik selektif hanya ceri merah matang (petik merah) dan disangrai medium-light untuk menonjolkan karakter rasa asli.",
    resilienceStory:
      "Ketika longsor sempat memutus akses angkut hasil kebun sayur, petani Sungai Landia memperkuat hilirisasi kopi sangrai tahan simpan dengan kemasan valve modern sehingga pendapatan meningkat 2,3 kali lipat.",
    price: 85000,
    unit: "pouch 250g (Biji / Bubuk)",
    stock: 64,
    specs: [
      "100% Single Origin Arabika Sigarar Utang & Andung Sari",
      "Proses: Honey / Washed (Ketinggian 1.300 mdpl)",
      "Notes: Jeruk Manis, Gula Aren, Floral, Clean Finish",
      "Roast Profile: Medium Light (Filter & Espresso)",
      "Kemasan One-Way Valve Kedap Udara",
    ],
    description:
      "Kopi Arabika pilihan dari kebun rakyat Sungai Landia. Menghadirkan keseimbangan keasaman buah tropis yang cerah, manis gula aren alami, dan aroma bunga pegunungan.",
    imageUrl: "/images/kopi-arabika-singgalang.jpg",
    gallery: ["/images/kopi-arabika-singgalang.jpg", "/images/agrowisata-sungai-landia.jpg"],
    isFeatured: true,
    isVerified: true,
    salesCount: 318,
  },
  {
    id: "umkm-itiak-lado-hijau-vakum",
    slug: "itiak-lado-hijau-kemasan-vakum-500g",
    name: "Itiak Lado Hijau Koto Gadang Kemasan Vakum",
    category: "Kuliner & Oleh-oleh",
    nagariId: "nag-koto-gadang",
    nagariName: "Nagari Koto Gadang",
    artisanName: "Uni Deswita (Dapur Pusako Ngarai)",
    artisanRole: "Pengusaha Kuliner Legendaris Generasi ke-2",
    artisanPhone: "6281267402104",
    artisanStory:
      "Menggunakan resep warisan nenek sejak 1978 dengan itik muda lokal yang dimasak pelan menggunakan kayu bakar agar bumbu hijau segar meresap hingga ke tulang.",
    resilienceStory:
      "Belajar teknologi pengemasan vakum sterilisasi (retort) bersama klaster Saintek KKN UGM, Dapur Pusako kini mampu mengirim Itiak Lado Hijau aman ke seluruh Indonesia tanpa pengawet buatan.",
    price: 115000,
    unit: "pack 500g (4-5 potong + bumbu melimpah)",
    stock: 35,
    specs: [
      "Itik Muda Lokal Pilihan & Cabai Hijau Segar",
      "Tanpa Pengawet · Kemasan Vakum Food-Grade",
      "Tahan 5 Hari Suhu Ruang / 30 Hari Freezer",
      "Sertifikat Halal MUI & P-IRT Kabupaten Agam",
      "Siap Saji: Cukup Kukus atau Hangatkan 5 Menit",
    ],
    description:
      "Cita rasa autentik Itiak Lado Hijau khas Koto Gadang yang kini bisa dinikmati di rumah Anda kapan saja. Gurih, empuk, wangi daun jeruk purut, dan pedas segarnya pas.",
    imageUrl: "/images/itiak-lado-hijau.jpg",
    gallery: ["/images/itiak-lado-hijau.jpg", "/images/koto-gadang-heritage.jpg"],
    isFeatured: true,
    isVerified: true,
    salesCount: 410,
  },
  {
    id: "umkm-keripik-dakak-guguak",
    slug: "paket-keripik-balado-dakak-dakak-guguak",
    name: "Paket Keripik Balado & Dakak-Dakak Guguak Tabek Sarojo",
    category: "Kuliner & Oleh-oleh",
    nagariId: "nag-guguak-tabek-sarojo",
    nagariName: "Nagari Guguak Tabek Sarojo",
    artisanName: "Ibu Ernawati (Sentra Pangan Sarojo)",
    artisanRole: "Koordinator 12 Pengrajin Pangan Guguak",
    artisanPhone: "6281267402105",
    artisanStory:
      "Singkong pilihan dari kebun IV Koto diiris tipis, digoreng renyah, lalu dibalut sambal lado merah asli dengan gula tebu alami dan dipadukan dengan dakak-dakak dadu renyah berbumbu kunyit.",
    resilienceStory:
      "Pasca pandemi dan perlambatan kunjungan wisata, kelompok ibu-ibu Guguak Tabek Sarojo memperbarui kemasan ziplock modern sehingga mampu menembus pasar oleh-oleh nasional.",
    price: 55000,
    unit: "paket bundling 2 x 250g",
    stock: 92,
    specs: [
      "Isi: 250g Keripik Balado + 250g Dakak-Dakak Renyah",
      "100% Cabai Merah Asli & Singkong Lokal Agam",
      "Kemasan Standing Pouch Ziplock Anti Melempem",
      "Halal & Tanpa Pewarna Sintetis",
    ],
    description:
      "Duet camilan wajib dari Nagari Guguak Tabek Sarojo! Perpaduan pedas-manis-gurih keripik singkong balado dan renyahnya dakak-dakak potong dadu yang bikin susah berhenti mengunyah.",
    imageUrl: "/images/keripik-balado-dakak.jpg",
    gallery: ["/images/keripik-balado-dakak.jpg"],
    isFeatured: false,
    isVerified: true,
    salesCount: 525,
  },
  {
    id: "umkm-madu-hutan-balingka",
    slug: "madu-hutan-murni-singgalang-balingka",
    name: "Madu Hutan Murni Lereng Singgalang Balingka (350ml)",
    category: "Madu & Herbal",
    nagariId: "nag-balingka",
    nagariName: "Nagari Balingka",
    artisanName: "Pak Zulkarnaen (Kelompok Pencari Madu Rimbo Balingka)",
    artisanRole: "Pelestari Hutan & Pemanen Madu Lestari",
    artisanPhone: "6281267402106",
    artisanStory:
      "Dipanen secara lestari dari sarang lebah liar Apis dorsata di pepohonan tinggi hutan lindung Balingka tanpa merusak koloni lebah, menghasilkan nektar multiflora pegunungan.",
    resilienceStory:
      "Pascabencana banjir bandang lahar dingin yang merusak sebagian lahan sawah warga Balingka, kelompok Rimbo Balingka menjadikan hasil hutan bukan kayu (madu murni) sebagai tulang punggung pemulihan ekonomi sekaligus penjaga kelestarian hutan hulu.",
    price: 145000,
    unit: "botol kaca 350ml",
    stock: 28,
    specs: [
      "100% Raw Wild Forest Honey (Tanpa Campuran Gula)",
      "Sumber Nektar Multiflora Hutan Gunung Singgalang",
      "Uji Kadar Air & Keaslian Terjaga",
      "Kemasan Botol Kaca Segel Aman Kirim Luar Pulau",
    ],
    description:
      "Madu hutan liar murni berwarna keemasan gelap dengan aroma nektar bunga hutan khas lereng Singgalang. Kaya antioksidan alami untuk daya tahan tubuh keluarga.",
    imageUrl: "/images/madu-hutan-balingka.jpg",
    gallery: ["/images/madu-hutan-balingka.jpg", "/images/waterfall-balingka.jpg"],
    isFeatured: true,
    isVerified: true,
    salesCount: 184,
  },
  {
    id: "umkm-gelang-perak-filigree",
    slug: "gelang-perak-filigree-kaluak-paku",
    name: "Gelang Perak Filigree Motif Kaluak Paku",
    category: "Kerajinan Perak",
    nagariId: "nag-koto-gadang",
    nagariName: "Nagari Koto Gadang",
    artisanName: "Uda Rahmat (Galeri Perak Pusako)",
    artisanRole: "Desainer Perhiasan Perak Muda",
    artisanPhone: "6281267402107",
    artisanStory:
      "Menggabungkan keahlian teknik filigree tua Koto Gadang dengan siluet minimalis modern agar nyaman dikenakan sehari-hari oleh generasi muda.",
    resilienceStory:
      "Berawal dari bengkel kecil yang sempat sepi pembeli, Uda Rahmat berkolaborasi dengan desainer muda merancang seri perhiasan kontemporer yang kini laris di pameran kriya nasional.",
    price: 340000,
    unit: "pcs (adjustable)",
    stock: 14,
    specs: [
      "Perak 925 Anti Alergi & Tahan Lama",
      "Motif Ukiran Kaluak Paku Minimalis",
      "Ukuran Lingkar Fleksibel (Adjustable)",
      "Termasuk Kain Poles Perak & Kotak Eksklusif",
    ],
    description:
      "Gelang perak ringan nan mewah yang mengangkat filosofi Kaluak Paku — tanggung jawab menjaga diri dan komunitas — dalam balutan seni kriya kelas tinggi.",
    imageUrl: "/images/gelang-perak-kaluak-paku.jpg",
    gallery: ["/images/gelang-perak-kaluak-paku.jpg"],
    isFeatured: false,
    isVerified: true,
    salesCount: 94,
  },
  {
    id: "umkm-rendang-paru-sianok",
    slug: "rendang-paru-kering-lembah-sianok",
    name: "Rendang Paru Kering & Daging Sapi Lembah Sianok",
    category: "Kuliner & Oleh-oleh",
    nagariId: "nag-sianok-anam-suku",
    nagariName: "Nagari Sianok Anam Suku",
    artisanName: "Ibu Yusnita (Rendang Sianok Bundo)",
    artisanRole: "Pelaku UMKM Kuliner Tradisional",
    artisanPhone: "6281267402108",
    artisanStory:
      "Dimasak perlahan selama 7 jam menggunakan santan kelapa tua perasan pertama dan 18 rempah segar hingga menghasilkan rendang paru renyah berbalut dedak bumbu pekat.",
    resilienceStory:
      "Sempat terdampak longsor jalan lembah yang menghambat pasokan bahan baku, Ibu Yusnita bangkit bersama koperasi nagari membangun rantai pasok rempah langsung dari petani Koto Panjang.",
    price: 125000,
    unit: "pack 300g",
    stock: 42,
    specs: [
      "100% Paru Sapi Segar & Santan Kelapa Asli",
      "Tekstur Kering Renyah, Tahan 21 Hari Suhu Ruang",
      "Level Pedas Sedang Gurih (Ramah Keluarga)",
      "Kemasan Foil Kedap + Box Oleh-Oleh",
    ],
    description:
      "Rendang paru kering favorit para perantau Minang! Renyah, gurih, kaya rempah kelapa sangrai, sempurna sebagai lauk praktis maupun buah tangan elegan.",
    imageUrl: "/images/rendang-paru-sianok.jpg",
    gallery: ["/images/rendang-paru-sianok.jpg"],
    isFeatured: false,
    isVerified: true,
    salesCount: 276,
  },
  {
    id: "umkm-teh-kawa-daun",
    slug: "teh-kawa-daun-kopi-sungai-landia",
    name: "Teh Kawa Daun Kopi Asap Kayu Manis Sungai Landia",
    category: "Kopi & Agrikultur",
    nagariId: "nag-sungai-landia",
    nagariName: "Nagari Sungai Landia",
    artisanName: "Ibu Nurhayati (Rumah Kawa Pusako)",
    artisanRole: "Pengolah Daun Kopi Tradisional",
    artisanPhone: "6281267402109",
    artisanStory:
      "Mengolah daun kopi Arabika pilihan yang disalai (diasap perlahan) selama 12 jam di atas bara kayu manis sehingga menghasilkan aroma smokey-manis yang menenangkan.",
    resilienceStory:
      "Memanfaatkan daun pangkasan kebun kopi yang sebelumnya terbuang menjadi minuman herbal bernilai tinggi yang memberi penghasilan mingguan tetap bagi 9 keluarga petani.",
    price: 42000,
    unit: "kotak isi 15 tea bag piramid",
    stock: 75,
    specs: [
      "Daun Kopi Arabika Salai + Rempah Kayu Manis Balingka",
      "Rendah Kafein, Tinggi Antioksidan Mangiferin",
      "Praktis dalam Kantong Celup Biodegradable",
      "Nikmat Disajikan Panas dengan Gula Aren / Susu",
    ],
    description:
      "Minuman hangat warisan sejarah Ranah Minang dalam kemasan praktis modern. Menghangatkan badan di udara dingin dengan aroma rempah dan kayu manis yang lembut.",
    imageUrl: "/images/teh-kawa-daun.jpg",
    gallery: ["/images/teh-kawa-daun.jpg"],
    isFeatured: false,
    isVerified: true,
    salesCount: 208,
  },
  {
    id: "umkm-bordir-mukena-koto-tuo",
    slug: "mukena-bordir-kerancang-koto-tuo",
    name: "Mukena Bordir Kerancang Halus Nagari Koto Tuo",
    category: "Sulaman & Tenun",
    nagariId: "nag-koto-tuo",
    nagariName: "Nagari Koto Tuo",
    artisanName: "Ibu Yelni (Atelier Bordir Koto Tuo)",
    artisanRole: "Pengrajin Bordir Kerancang Tradisional",
    artisanPhone: "6281267402110",
    artisanStory:
      "Setiap lekukan motif kerancang berlubang dibordir presisi pada kain katun jepang adem menggunakan mesin bordir manual tradisional oleh perajin terampil Koto Tuo.",
    resilienceStory:
      "Dengan pendampingan branding digital Tapak Koto, Ibu Yelni kini membuka sistem pre-order seragam ibadah dan hantaran pernikahan dengan transparansi waktu pengerjaan.",
    price: 420000,
    unit: "set (Mukena + Rok + Tas Bordir)",
    stock: 15,
    specs: [
      "Bahan Katun Jepang Premium (Dingin & Jatuh)",
      "Bordir Kerancang Asli Khas IV Koto Agam",
      "Warna Putih Gading dengan Aksen Emas & Zamrud",
      "Bonus Tas Pouch Bordir Senada",
    ],
    description:
      "Mukena eksklusif karya perempuan Nagari Koto Tuo. Adem dipakai beribadah, jahitan rapi, dan berhias kerancang halus yang bernilai seni tinggi.",
    imageUrl: "/images/mukena-bordir-koto-tuo.jpg",
    gallery: ["/images/mukena-bordir-koto-tuo.jpg", "/images/koto-gadang-heritage.jpg"],
    isFeatured: false,
    isVerified: true,
    salesCount: 112,
  },
];

export const DISASTER_STATUS_SEED: DisasterStatusSeed[] = [
  {
    id: "dis-koto-gadang",
    nagariId: "nag-koto-gadang",
    nagariName: "Nagari Koto Gadang",
    corridorName: "Jalur Koto Gadang – Janjang – Bukittinggi",
    alertLevel: "AMAN",
    rainfallMm: 8.5,
    riverDischarge: "Normal (14 m³/s · Batang Sianok)",
    volcanoStatus: "Marapi Level II (Waspada) · Singgalang Level I (Normal)",
    roadStatus: "BUKA_LANCAR",
    roadNote: "Kondisi jalan aspal kering, visibilitas cerah, aman dilalui motor, mobil, dan bus medium.",
    evacuationPoint: "Lapangan Bola & Halaman Masjid Nurul Iman Koto Gadang",
    evacuationCapacity: 650,
    evacuationLat: -0.3128,
    evacuationLng: 100.3554,
    updatedAt: "2027-07-08T08:30:00.000Z",
  },
  {
    id: "dis-sianok",
    nagariId: "nag-sianok-anam-suku",
    nagariName: "Nagari Sianok Anam Suku",
    corridorName: "Jalur Lembah Ngarai Sianok – Puncak Taruko",
    alertLevel: "WASPADA",
    rainfallMm: 24.2,
    riverDischarge: "Sedang (28 m³/s · Pantau Hujan Hulu)",
    volcanoStatus: "Marapi Level II (Waspada) · EWS Tebing Aktif",
    roadStatus: "BUKA_WASPADA",
    roadNote: "Jalur terbuka dua arah; pengguna jalan diminta waspada material kerikil di tikungan tebing saat hujan sore.",
    evacuationPoint: "Lapangan Sianok Atas & SD Negeri 03 Sianok",
    evacuationCapacity: 500,
    evacuationLat: -0.3085,
    evacuationLng: 100.3452,
    updatedAt: "2027-07-08T08:45:00.000Z",
  },
  {
    id: "dis-balingka",
    nagariId: "nag-balingka",
    nagariName: "Nagari Balingka",
    corridorName: "Koridor Balingka (Kantor Camat IV Koto) – Pahambatan – Subarang",
    alertLevel: "WASPADA",
    rainfallMm: 31.6,
    riverDischarge: "Meningkat Ringan (34 m³/s · Aliran Hulu Singgalang)",
    volcanoStatus: "Singgalang Normal · Sensor Aliran Lahar Dingin Aktif 24/7",
    roadStatus: "BUKA_WASPADA",
    roadNote: "Jembatan darurat Bailey kokoh, jalur terbuka normal namun kendaraan berat dibatasi saat hujan deras.",
    evacuationPoint: "Lapangan Subarang Balingka & Posko BPBD Balingka",
    evacuationCapacity: 900,
    evacuationLat: -0.3588,
    evacuationLng: 100.3534,
    updatedAt: "2027-07-08T09:00:00.000Z",
  },
  {
    id: "dis-guguak",
    nagariId: "nag-guguak-tabek-sarojo",
    nagariName: "Nagari Guguak Tabek Sarojo",
    corridorName: "Jalur Utama Bukittinggi – Guguak Tabek Sarojo (UPTD Puskesmas IV Koto)",
    alertLevel: "AMAN",
    rainfallMm: 10.1,
    riverDischarge: "Normal (11 m³/s)",
    volcanoStatus: "Marapi Level II (Waspada) · Jarak Aman > 12 km",
    roadStatus: "BUKA_LANCAR",
    roadNote: "Arus lalu lintas lancar, menjadi jalur alternatif utama pengiriman logistik, ambulans Puskesmas, dan wisatawan.",
    evacuationPoint: "Kantor Wali Nagari & Halaman UPTD Puskesmas IV Koto",
    evacuationCapacity: 700,
    evacuationLat: -0.3249,
    evacuationLng: 100.3638,
    updatedAt: "2027-07-08T08:15:00.000Z",
  },
  {
    id: "dis-koto-tuo",
    nagariId: "nag-koto-tuo",
    nagariName: "Nagari Koto Tuo",
    corridorName: "Koridor Nagari Koto Tuo – Jalur 7 Jorong",
    alertLevel: "AMAN",
    rainfallMm: 11.8,
    riverDischarge: "Normal (15 m³/s)",
    volcanoStatus: "Posko Siaga Nagari Koto Tuo Aktif",
    roadStatus: "BUKA_LANCAR",
    roadNote: "Jalur aspal penghubung 7 jorong (Koto Tinggi, Caruak, Kapalo Koto, Lurah, Galudua, Pakan Usang, Koto Baru) dalam kondisi baik.",
    evacuationPoint: "Masjid Al-Mubarak & Kompleks Kantor Wali Nagari Koto Tuo",
    evacuationCapacity: 850,
    evacuationLat: -0.3346,
    evacuationLng: 100.3521,
    updatedAt: "2027-07-08T08:20:00.000Z",
  },
  {
    id: "dis-koto-panjang",
    nagariId: "nag-koto-panjang",
    nagariName: "Nagari Koto Panjang",
    corridorName: "Jalur Koto Panjang – Kampuang Pisang – Sungai Jariang",
    alertLevel: "AMAN",
    rainfallMm: 14.0,
    riverDischarge: "Normal (19 m³/s)",
    volcanoStatus: "Singgalang Normal · Saluran Irigasi Bersih",
    roadStatus: "BUKA_LANCAR",
    roadNote: "Jalan nagari mulus, normalisasi drainase pascabencana sudah rampung.",
    evacuationPoint: "Masjid Jihad Kampuang Pisang & Masjid Jamik Sungai Jariang",
    evacuationCapacity: 480,
    evacuationLat: -0.3421,
    evacuationLng: 100.3435,
    updatedAt: "2027-07-08T08:10:00.000Z",
  },
  {
    id: "dis-sungai-landia",
    nagariId: "nag-sungai-landia",
    nagariName: "Nagari Sungai Landia",
    corridorName: "Jalur Bukittinggi–Maninjau & DAS Batang Sungai Landia",
    alertLevel: "WASPADA",
    rainfallMm: 22.5,
    riverDischarge: "Waspada Aliran Hulu (DAS Batang Sungai Landia)",
    volcanoStatus: "Kerawanan Tinggi Longsor & Galodo · Kabut Tebal Sore Hari",
    roadStatus: "BUKA_WASPADA",
    roadNote: "Kerawanan tinggi longsor tebing & galodo DAS Batang Sungai Landia saat hujan lebat; kurangi kecepatan dan nyalakan lampu kabut.",
    evacuationPoint: "Balai Adat Sungai Landia & Lapangan SDN 01",
    evacuationCapacity: 450,
    evacuationLat: -0.3465,
    evacuationLng: 100.3248,
    updatedAt: "2027-07-08T08:40:00.000Z",
  },
];

export const CITIZEN_REPORTS_SEED: CitizenReportSeed[] = [
  {
    id: "rep-1",
    reporterName: "Bpk. Syafrizal",
    reporterPhone: "081374110022",
    nagariId: "nag-balingka",
    nagariName: "Nagari Balingka",
    category: "Longsor",
    severity: "Sedang",
    locationDetail: "Tikungan Jorong Subarang dekat jembatan kecil",
    description:
      "Ada guguran tanah kecil menutup sekitar 1 meter bahu jalan akibat hujan semalam. Motor dan mobil masih bisa melintas bergantian, perlu pembersihan drainase.",
    latitude: -0.3571,
    longitude: 100.3514,
    status: "DITANGANI",
    adminNote: "Tim KSB Balingka dan PU Agam sudah turun membersihkan bahu jalan sejak 07.30 WIB.",
    createdAt: "2027-07-08T06:40:00.000Z",
  },
  {
    id: "rep-2",
    reporterName: "Rina Febrianti (Wisatawan)",
    reporterPhone: "085263901188",
    nagariId: "nag-sianok-anam-suku",
    nagariName: "Nagari Sianok Anam Suku",
    category: "Pohon Tumbang",
    severity: "Rendah",
    locationDetail: "Dahan bambu menjuntai di jalur turun Tabiang Takuruang",
    description:
      "Rumpun bambu miring ke arah jalan setapak menuju jembatan kayu. Tidak menutup jalan tapi berisiko saat angin kencang.",
    latitude: -0.3072,
    longitude: 100.3479,
    status: "SELESAI",
    adminNote: "Sudah dipangkas rapi oleh Pokdarwis Sianok Anam Suku bersama Tim KKN Tapak Koto.",
    createdAt: "2027-07-07T15:20:00.000Z",
  },
  {
    id: "rep-3",
    reporterName: "Hendra Putra",
    reporterPhone: "081266120987",
    nagariId: "nag-sungai-landia",
    nagariName: "Nagari Sungai Landia",
    category: "Genangan / Banjir",
    severity: "Rendah",
    locationDetail: "Depan Simpang Kebun Kopi Jorong Tigo",
    description:
      "Saluran parit tersumbat daun kering sehingga air meluber ke aspal saat hujan deras kemarin sore.",
    latitude: -0.3459,
    longitude: 100.3261,
    status: "DIVERIFIKASI",
    adminNote: "Dijadwalkan gotong royong bersih parit bersama warga dan mahasiswa KKN pagi ini.",
    createdAt: "2027-07-08T07:15:00.000Z",
  },
];

export const BOOKING_TICKETS_SEED: BookingTicketSeed[] = [
  {
    id: "tkt-1",
    ticketCode: "TPK-2027-8841",
    destinationId: "dest-janjang-koto-gadang",
    destinationName: "Janjang Koto Gadang (Great Wall of IV Koto)",
    visitorName: "Anisa Maharani",
    visitorEmail: "anisa.m@example.com",
    visitorPhone: "081299001122",
    visitDate: "2027-07-12",
    quantity: 3,
    includeGuide: true,
    includeWorkshop: false,
    totalPrice: 120000,
    paymentStatus: "LUNAS",
    notes: "Datang pukul 07.30 WIB untuk sunrise",
    createdAt: "2027-07-07T10:12:00.000Z",
  },
  {
    id: "tkt-2",
    ticketCode: "TPK-2027-8842",
    destinationId: "dest-sentra-perak-sulaman",
    destinationName: "Sentra Perak Filigree & Sulaman Suji Caia Koto Gadang",
    visitorName: "Budi Hartono",
    visitorEmail: "budi.h@example.com",
    visitorPhone: "081322334455",
    visitDate: "2027-07-14",
    quantity: 2,
    includeGuide: true,
    includeWorkshop: true,
    totalPrice: 340000,
    paymentStatus: "LUNAS",
    notes: "Ingin mencoba workshop menempa perak",
    createdAt: "2027-07-07T14:35:00.000Z",
  },
];

export const HEALTH_FACILITIES_SEED = [
  {
    id: "faskes-1",
    name: "UPTD Puskesmas IV Koto (IGD 24 Jam)",
    nagariName: "Nagari Guguak Tabek Sarojo",
    phone: "0752-625119",
    address: "Nagari Guguak Tabek Sarojo, Kecamatan IV Koto, Agam",
    latitude: -0.3248,
    longitude: 100.3635,
    type: "Puskesmas Rawat Inap",
  },
  {
    id: "faskes-2",
    name: "Pustu Koto Gadang",
    nagariName: "Nagari Koto Gadang",
    phone: "0752-625119 (Tersambung Puskesmas IV Koto)",
    address: "Jorong Koto Gadang, dekat Masjid Nurul Iman",
    latitude: -0.3131,
    longitude: 100.3552,
    type: "Puskesmas Pembantu",
  },
  {
    id: "faskes-3",
    name: "Pos Kesehatan & Tanggap Bencana Balingka",
    nagariName: "Nagari Balingka",
    phone: "0752-76395 (Tersambung Pusdalops BPBD Agam)",
    address: "Jorong Subarang, Nagari Balingka (Dekat Kantor Camat IV Koto)",
    latitude: -0.3591,
    longitude: 100.3528,
    type: "Poskesri & Posko Medis",
  },
];

export const NATIONAL_FIGURES_KOTO_GADANG = [
  {
    name: "H. Agus Salim",
    years: "1884 – 1954",
    title: "The Grand Old Man · Diplomat & Menteri Luar Negeri RI",
    quote: "Memimpin adalah menderita — bukan mengejar kemewahan, melainkan menuntun bangsa dengan kejujuran.",
    legacy:
      "Menguasai 9 bahasa asing, arsitek diplomasi pengakuan kedaulatan Republik Indonesia di Mesir dan PBB, serta anggota Panitia Sembilan perumus Pancasila.",
    accent: "#7F1D1D",
  },
  {
    name: "Soetan Sjahrir",
    years: "1909 – 1966",
    title: "Perdana Menteri Pertama Republik Indonesia",
    quote: "Hidup yang tidak dipertaruhkan, tidak akan pernah dimenangkan.",
    legacy:
      "Pemikir demokrasi modern, pejuang diplomasi Perjanjian Linggarjati, dan inspirator kemerdekaan Indonesia yang berakar pada tradisi intelektual Koto Gadang.",
    accent: "#14532D",
  },
  {
    name: "Roehana Koeddoes",
    years: "1884 – 1972",
    title: "Pahlawan Nasional · Jurnalis Perempuan Pertama Indonesia",
    quote: "Perempuan yang terdidik dan terampil akan melahirkan generasi yang merdeka dan bermartabat.",
    legacy:
      "Pendiri surat kabar Sunting Melayu (1912) dan sekolah kerajinan Kerajinan Amai Setia (1911) yang memajukan sulaman Koto Gadang hingga pasar Eropa.",
    accent: "#D97706",
  },
  {
    name: "Syekh Ahmad Khatib Al-Minangkabawi",
    years: "1860 – 1916",
    title: "Imam Besar & Khatib Mazhab Syafi'i di Masjidil Haram Makkah",
    quote: "Ilmu pengetahuan dan agama berjalan beriringan sebagai cahaya bagi kemajuan umat.",
    legacy:
      "Ulama besar asal Koto Gadang yang menjadi guru bagi pendiri Muhammadiyah (KH. Ahmad Dahlan) dan pendiri Nahdlatul Ulama (KH. Hasyim Asy'ari).",
    accent: "#7F1D1D",
  },
];

export const EMERGENCY_CONTACTS = [
  {
    name: "BPBD Kabupaten Agam (Pusdalops 24 Jam)",
    role: "Evakuasi, Longsor & Galodo · Posko Darurat Agam",
    phone: "0752-76395",
    wa: "628116604119",
    priority: "DARURAT UTAMA",
  },
  {
    name: "UPTD Puskesmas IV Koto (Guguak Tabek Sarojo)",
    role: "Layanan Medis, Ambulans & IGD 24 Jam",
    phone: "0752-625119",
    wa: null as string | null,
    priority: "MEDIS",
  },
  {
    name: "Polsek IV Koto",
    role: "Keamanan & Rekayasa Lalu Lintas",
    phone: "0752-625110",
    wa: null as string | null,
    priority: "KEAMANAN",
  },
  {
    name: "Kantor Camat IV Koto (Balingka)",
    role: "Koordinasi Logistik & Pemerintahan Kecamatan",
    phone: "0752-625008",
    wa: null as string | null,
    priority: "KOORDINASI",
  },
  {
    name: "Posko Siaga Nagari (7 Nagari IV Koto)",
    role: "Tersambung ke Pusdalops BPBD Agam 0752-76395",
    phone: "0752-76395",
    wa: "628116604119",
    priority: "POSKO NAGARI",
  },
];
