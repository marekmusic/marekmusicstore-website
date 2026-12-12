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
