import { useLanguage } from "@/lib/LanguageContext";

const countries = [
  { flag: "https://www.banderas-mundo.es/data/flags/w580/de.webp", name: "Alemán" },
  { flag: "https://www.banderas-mundo.es/data/flags/w580/es.webp", name: "Español" },
  { flag: "https://www.banderas-mundo.es/data/flags/w580/cn.webp", name: "China" },
  { flag: "https://www.banderas-mundo.es/data/flags/w580/it.webp", name: "Italia" },
  { flag: "https://www.banderas-mundo.es/data/flags/w580/br.webp", name: "Brasil" },
  { flag: "https://www.banderas-mundo.es/data/flags/w580/us.webp", name: "América" },
  { flag: "https://www.banderas-mundo.es/data/flags/w580/ch.webp", name: "Suiza" },
  { flag: "https://www.banderas-mundo.es/data/flags/w580/fr.webp", name: "Francia" },
  { flag: "https://www.banderas-mundo.es/data/flags/w580/pt.webp", name: "Portugal" },
  { flag: "https://www.banderas-mundo.es/data/flags/w580/mx.webp", name: "México" },
  { flag: "https://www.banderas-mundo.es/data/flags/w580/co.webp", name: "Colombia" },
  { flag: "https://www.banderas-mundo.es/data/flags/w580/ca.webp", name: "Canadá" },
];

export default function Traducciones() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(1200px_600px_at_70%_30%,hsl(var(--primary)/0.15),transparent)]" />
          <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-primary/20 blur-3xl animate-float-slow" />
        </div>
        <div className="container">
          <div className="text-center">
            <h1 className="font-brand text-4xl md:text-5xl mb-4">
              {t.traducciones.title}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t.traducciones.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Flags Section */}
      <section className="container py-16">
        <div className="mb-12">
          <h2 className="font-brand text-3xl mb-2 text-center">
            {t.traducciones.idiomas}
          </h2>
          <p className="text-center text-muted-foreground mb-12">
            {t.traducciones.idiomasDesc}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
          {countries.map((country) => (
            <div
              key={country.name}
              className="group relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-lg" />
              <div className="relative bg-card rounded-2xl p-6 ring-1 ring-inset ring-border hover:ring-primary/40 transition-all duration-300 hover:scale-105 hover:shadow-glow-pink flex flex-col items-center justify-center gap-4 h-full min-h-40 cursor-pointer">
                <img
                  src={country.flag}
                  alt={country.name}
                  className="w-32 h-20 object-cover drop-shadow-lg rounded-lg"
                />
                <p className="text-sm font-medium text-center text-muted-foreground group-hover:text-foreground transition-colors">
                  {country.name}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Credits Section */}
      <section className="container py-20 md:py-28">
        <div className="relative">
          {/* Background gradient */}
          <div className="absolute inset-0 -z-10 rounded-3xl bg-gradient-to-br from-primary/10 via-accent/5 to-transparent blur-2xl" />

          <div className="rounded-3xl border border-border bg-card/50 backdrop-blur-sm p-8 md:p-16 ring-1 ring-inset ring-border/50">
            <div className="max-w-3xl mx-auto text-center">
              <div className="mb-8 inline-flex items-center justify-center">
                <div className="h-1 w-8 bg-gradient-to-r from-primary to-accent rounded-full" />
              </div>

              <h2 className="font-brand text-3xl md:text-5xl mb-6 leading-tight">
                {t.traducciones.creditosTitle}
              </h2>

              <div className="mb-8 space-y-4">
                <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                  {t.traducciones.creditosText}
                </p>
              </div>

              <div className="inline-block">
                <div className="rounded-2xl bg-secondary/80 backdrop-blur-sm p-6 md:p-8 ring-1 ring-inset ring-border/50">
                  <p className="text-sm md:text-base font-medium mb-2">
                    {t.traducciones.responsable}
                  </p>
                  <p className="text-2xl md:text-3xl font-brand text-primary mb-6">
                    ISABELLA VALMONT
                  </p>
                  <div className="flex flex-col items-center gap-2 pt-6 border-t border-border">
                    <p className="text-xs md:text-sm text-muted-foreground uppercase tracking-wider">
                      {t.traducciones.contacto}
                    </p>
                    <a
                      href="mailto:issabellavalmont@gmail.com"
                      className="text-sm md:text-base font-medium text-primary hover:text-accent transition-colors flex items-center gap-2"
                    >
                      issabellavalmont@gmail.com
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-border/40">
                <p className="text-sm text-muted-foreground">
                  {t.traducciones.agradecimiento}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
