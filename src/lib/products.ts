/**
 * Database produk CONTOH untuk demo product matching.
 * Merek, komposisi dan registrasi final diisi & diverifikasi tim forMama (template tab "Produk").
 * Setiap bahan di komposisi merujuk ke id bahan aktif di knowledge base.
 */
export type ProductForm = "Kapsul" | "Tablet" | "Minuman serbuk" | "Minuman siap minum" | "Cookies" | "Teh";
export type Product = {
  id: string;
  brand: string;
  name: string;
  form: ProductForm;
  origin: string;
  /** jenis izin edar */
  reg: string;
  /** komposisi bahan aktif per sajian */
  composition: { ing: string; amount: string }[];
  /** bahan lain yang tidak ada di knowledge base: produk tidak direkomendasikan sampai dinilai */
  unreviewed?: string[];
  serving: string;
  howTo: string;
  verified: boolean;
};

export const PRODUCTS: Product[] = [
  {
    id: "P-01",
    brand: "Contoh Merek A",
    name: "Kapsul daun kelor",
    form: "Kapsul",
    origin: "Indonesia",
    reg: "BPOM",
    composition: [{ ing: "ING-001", amount: "500 mg" }],
    serving: "1 kapsul",
    howTo: "2 kali sehari 1 kapsul",
    verified: true,
  },
  {
    id: "P-02",
    brand: "Contoh Merek B",
    name: "Teh pelancar ASI",
    form: "Teh",
    origin: "Indonesia",
    reg: "BPOM",
    composition: [
      { ing: "ING-002", amount: "300 mg" },
      { ing: "ING-001", amount: "200 mg" },
    ],
    serving: "1 kantong teh",
    howTo: "1–2 kali sehari",
    verified: false,
  },
  {
    id: "P-03",
    brand: "Contoh Merek C",
    name: "Lactation capsules",
    form: "Kapsul",
    origin: "Amerika Serikat",
    reg: "Izin negara asal",
    composition: [{ ing: "ING-002", amount: "610 mg" }],
    serving: "2 kapsul",
    howTo: "3 kali sehari 2 kapsul",
    verified: false,
  },
  {
    id: "P-04",
    brand: "Contoh Merek D",
    name: "Minuman serbuk torbangun",
    form: "Minuman serbuk",
    origin: "Indonesia",
    reg: "BPOM",
    composition: [{ ing: "ING-003", amount: "1 g" }],
    serving: "1 sachet",
    howTo: "1 kali sehari",
    verified: true,
  },
  {
    id: "P-05",
    brand: "Contoh Merek E",
    name: "Cookies ASI",
    form: "Cookies",
    origin: "Indonesia",
    reg: "PIRT",
    composition: [{ ing: "ING-001", amount: "150 mg" }],
    unreviewed: ["Ekstrak katuk", "Brewer's yeast"],
    serving: "2 keping",
    howTo: "Sebagai camilan, 2–3 kali sehari",
    verified: false,
  },
];
