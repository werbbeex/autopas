import Link from "next/link";
import { ArrowRight, QrCode, Shield, Clock, Search } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
                <QrCode className="size-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-lg tracking-tight">GaragePassport</span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Prihlásiť sa
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Začať zadarmo
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-brand-500/5 rounded-full blur-3xl" />
        </div>
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-4 py-1.5 text-xs text-muted-foreground mb-8">
            <span className="size-1.5 rounded-full bg-green-500" />
            Teraz dostupné pre Slovensko, ČR a Poľsko
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-balance mb-6">
            Každé vozidlo si{" "}
            <span className="text-primary">pamätá svoju históriu</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 text-balance">
            GaragePassport vytvára trvalú digitálnu identitu pre každé vozidlo. Servisy
            prispievajú záznamy do spoločného profilu. Kupujúci overí históriu naskenovaním QR kódu.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Registrovať autoservis
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/register?role=owner"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-6 py-3.5 text-base font-medium hover:bg-muted transition-colors"
            >
              Som majiteľ vozidla
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-border bg-card p-6 hover:border-primary/30 transition-colors"
              >
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <f.icon className="size-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-center mb-4">Ako to funguje</h2>
          <p className="text-center text-muted-foreground mb-16">
            Tri kroky od prvého servisu po overenú históriu pri predaji
          </p>
          <div className="space-y-8">
            {steps.map((step, i) => (
              <div key={i} className="flex gap-6 items-start">
                <div className="flex-shrink-0 size-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                  {i + 1}
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{step.title}</h3>
                  <p className="text-muted-foreground text-sm">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="size-6 rounded-md bg-primary flex items-center justify-center">
              <QrCode className="size-3 text-primary-foreground" />
            </div>
            <span className="font-medium text-sm">GaragePassport</span>
          </div>
          <p className="text-xs text-muted-foreground">
            © 2025 AutoPas s.r.o. — Slovensko · Česká republika · Poľsko
          </p>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: QrCode,
    title: "Trvalý QR kód",
    description:
      "Každé vozidlo dostane jedinečný QR kód. Naskenujte kdekoľvek, okamžite vidíte históriu.",
  },
  {
    icon: Shield,
    title: "Overená história",
    description:
      "Záznamy vytvárajú certifikované servisy. Kupujúci môže dôverovať každému záznamu.",
  },
  {
    icon: Clock,
    title: "Kompletná časová os",
    description:
      "Každý servisný záznam s fotkami, náhradnými dielmi a poznámkami na jednom mieste.",
  },
  {
    icon: Search,
    title: "Okamžité vyhľadávanie",
    description:
      "Nájdite vozidlo podľa VIN alebo ŠPZ za sekundy. Nový servisný záznam za minútu.",
  },
];

const steps = [
  {
    title: "Servis pridá vozidlo",
    description:
      "Mechanik zadá VIN alebo ŠPZ. Systém automaticky vytvorí profil vozidla a vygeneruje QR kód.",
  },
  {
    title: "História rastie",
    description:
      "Každý servis pridáva záznamy do toho istého profilu. Nezáleží na tom, kde sa vozidlo opravuje.",
  },
  {
    title: "Kupujúci skenuje a overuje",
    description:
      "Pred kúpou ojazdiny kupujúci naskenuje QR kód a vidí celú overenú históriu vozidla.",
  },
];
