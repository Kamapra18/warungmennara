export interface VideoItem {
  id: number;
  title: string;
  description: string;
  videoUrl: string;
}

const videos: VideoItem[] = [
  {
    id: 1,
    title: "Warung Mennara Siap Melayani",
    description:
      "Video pembuka Warung Mennara dengan alamat, nomor telepon, dan aneka produk.",
    videoUrl: "/video/video2.mp4",
  },
  {
    id: 2,
    title: "Makan di Warung Mennara",
    description: "Dua orang menyantap hidangan di Warung Mennara.",
    videoUrl: "/video/video4.mp4",
  },
  {
    id: 3,
    title: "Dapur Warung Mennara",
    description:
      "Proses pengolahan dan pengemasan produk di dapur Warung Mennara.",
    videoUrl: "/video/video5.mp4",
  },
];

export default videos;
