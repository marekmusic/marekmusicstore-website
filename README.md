# Marek Music Store – neue Website

Eigenständige Website mit Onlineshop für den Marek Music Store (Etsdorf am Kamp).
Alle Daten (Produkte, Preise, Bestand, Kundenkonten, Gutscheine) kommen live aus Odoo
über die JSON-2-Schnittstelle; Bestellungen werden nach Odoo zurückgeschrieben.
In Odoo selbst wird kein eigener Code installiert.

- Technik: Next.js (App Router, Cache Components), Tailwind CSS
- Design: CI-Guidelines aus dem Branding Kit (Space Grotesk, Rethink Sans, Anthrazit/Gold/Rot)
- Plan: siehe Projekt-Dokument „Plan: Neue Website & Onlineshop mit Odoo-Anbindung“

## Entwickeln

```bash
cp .env.example .env.local   # ODOO_API_KEY eintragen
npm install
npm run dev
```

### In der Claude-Cloud-Umgebung

Der Odoo-Schlüssel wird dort als Network Secret vom Proxy eingefügt (Host
`www.marekmusicstore.at`, Pfad `/json/2/`). Node muss dafür den Proxy nutzen:

```bash
NODE_USE_ENV_PROXY=1 npm run dev
```

## Kategoriebilder

Die Startseite zeigt alle Oberkategorien mit mindestens einem veröffentlichten Produkt.
Hat eine Kategorie in Odoo ein Bild (Website › eCommerce › Kategorien), wird dieses
verwendet, sonst das Bild des ersten Produkts der Kategorie.
