import { useLanguage } from "@/lib/LanguageContext";
import { AccessHero } from "@/components/site/AccessHero";
import { PlatformCard } from "@/components/site/PlatformCard";
import { Facebook, Instagram, Music } from "lucide-react";

const READING_PLATFORMS = [
  {
    name: "Google Play Books",
    url: "https://play.google.com/store/search?q=kaida%20Sterling&c=books",
    description:
      "Consulta mis novelas digitales y audiolibros desde cualquier lugar con tu cuenta de Google Play.",
    highlights: ["Ebook", "Audiolibro", "Internacional"],
    accent: "from-fuchsia-200/70 via-white to-amber-100/70",
    iconUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdGMhhHmkFRQkVJ7IBPORFBCjAfvI40frc_A&s",
    iconAlt: "Logo de Google Play",
  },
  {
    name: "Amazon",
    url: "https://www.amazon.com/stores/Kaida-Sterling/author/B0DTGPZLCJ?ref=ap_rdr&isDramIntegrated=true&shoppingPortalEnabled=true&ccs_id=4bcae6fe-777e-44d5-aba3-e1f1a8d0c725",
    description:
      "Encuentra mis títulos en Kindle y en tapa blanda, con envíos y catálogo global a través de Amazon.",
    highlights: ["Kindle", "Impreso", "Global"],
    accent: "from-amber-200/80 via-orange-100/70 to-white",
    iconUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRW1Eq58Y5zLPYU1omA9O5wm2gSlC6vKAF_QQ&s",
    iconAlt: "Logo de Amazon",
  },
  {
    name: "Rakuten Kobo",
    url: "https://www.kobo.com/es/en/search?query=kaida+sterling&ac=1&acp=kaida+sterling&ac.author=kaida+sterling&sort=Temperature&fclanguages=en&ssid=uc0s9vfUy4NX1FqSbAzAX&sid=64cea8b7-7d07-40cf-ad04-208b8d9405bf",
    description:
      "Lee en tu eReader Kobo o en la app móvil con experiencias de lectura configurables y marcadores sincronizados.",
    highlights: ["Ebook", "eReader"],
    accent: "from-rose-200/80 via-rose-100/60 to-white",
    iconUrl: "https://1000marcas.net/wp-content/uploads/2021/06/Kobo-logo.jpg",
    iconAlt: "Logo de Rakuten Kobo",
  },
  {
    name: "Apple Books",
    url: "https://books.apple.com/es/author/kaida-sterling/id1792890805",
    description:
      "Accede a mis historias desde tus dispositivos Apple, con bibliotecas familiares y lectura inmersiva.",
    highlights: ["Ebook", "Apple"],
    accent: "from-orange-200/80 via-white to-amber-100/60",
    iconUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRCvh-j7HsTHJ8ZckknAoiZMx9VcFmsFkv72g&s",
    iconAlt: "Logo de Apple Books",
  },
  {
    name: "Barnes & Noble",
    url: "https://www.barnesandnoble.com/s/Kaida%20Sterling",
    description:
      "Disponible para Nook y para pedidos físicos. Ideal si buscas comprar en Estados Unidos.",
    highlights: ["Nook", "Impreso"],
    accent: "from-emerald-200/70 via-white to-amber-100/60",
    iconUrl: "https://cdn.prod.website-files.com/64ea57571d50b02423c4505d/64fa2b142af6b7c046a3a9e9_barnes%20and%20noble%20logo.png",
    iconAlt: "Logo de Barnes & Noble",
  },
  {
    name: "Smashwords",
    url: "https://www.smashwords.com/profile/view/KaidaSterling",
    description:
      "Descarga mis libros en múltiples formatos (EPUB, MOBI, PDF) para el dispositivo que prefieras.",
    highlights: ["Multiformato", "Descarga"],
    accent: "from-sky-200/70 via-white to-rose-100/70",
    iconUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKf5PxhvWKfcy92NxfmGKVB087QMew6Lohtg&s",
    iconAlt: "Logo de Smashwords",
  },
] as const;

const CONTACT_EMAIL = "sterlingkaida@gmail.com";

export default function Lectura() {
  const { t } = useLanguage();

  return (
    <div>
      <AccessHero
        eyebrow={t.lectura.catalogoTitle}
        title={t.lectura.dondeLeerTitle}
        description={t.lectura.dondeLeerDesc}
        imageAlt={t.lectura.imageAlt}
      />

      <section className="container pb-16 md:pb-24">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <header>
              <h2 className="font-brand text-3xl sm:text-4xl">{t.lectura.plataformasTitle}</h2>
              <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
                {t.lectura.plataformasDesc}
              </p>
            </header>
            <ul className="mt-8 grid gap-6" role="list">
              {READING_PLATFORMS.map((platform) => (
                <PlatformCard key={platform.name} {...platform} />
              ))}
            </ul>
          </div>

          <aside className="space-y-6 rounded-3xl bg-secondary/60 p-6 ring-1 ring-inset ring-border">
            <div>
              <h3 className="text-lg font-semibold">{t.lectura.necesitasAyuda}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {t.lectura.ayudaDesc}
              </p>
            </div>
            <div className="rounded-2xl bg-background/80 p-5 ring-1 ring-inset ring-border">
              <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">{t.lectura.contactoDirecto}</p>
              <a
                href={`mailto:${t.lectura.contactoEmail}`}
                className="mt-3 block text-lg font-semibold text-primary hover:underline"
              >
                {t.lectura.contactoEmail}
              </a>
              <p className="mt-2 text-sm text-muted-foreground">
                {t.lectura.contactoMsg}
              </p>
              <div className="mt-6 flex gap-3">
                <a
                  href="https://www.facebook.com/profile.php?id=61583440772650"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="h-5 w-5" />
                </a>
                <a
                  href="https://www.instagram.com/kaida_sterling/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="h-5 w-5" />
                </a>
                <a
                  href="https://www.tiktok.com/@kaidasterling.boo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                  aria-label="TikTok"
                >
                  <Music className="h-5 w-5" />
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
