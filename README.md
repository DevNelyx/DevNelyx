# Copie de 7zdevs.com

Copie statique autonome de <https://7zdevs.com/> (site one-page de 7ZDEVS).
Tous les assets sont hébergés localement : le dossier ne dépend d'aucun appel à 7zdevs.com
(sauf les liens externes Discord / Roblox et le service d'envoi du formulaire de ticket).

## Lancer le site en local

Le site doit être servi en HTTP (et non ouvert via `file://`) : il utilise un module ES,
WebGL et Three.js.

```bash
cd 7zdevs-copy
python3 -m http.server 8099
# puis ouvrir http://127.0.0.1:8099/
```

Tout serveur statique fait l'affaire : `npx serve`, `php -S localhost:8099`, Nginx, Netlify,
Vercel, Cloudflare Pages, GitHub Pages.

Les chemins sont absolus (`/ressources/...`, `/commun/scene.glb`) : le site doit être hébergé à la
**racine** du domaine (`https://exemple.com/`), pas dans un sous-répertoire.

## Arborescence

```
index.html                    page unique (SPA) — sert aussi de 404 sur tous les autres chemins
7z/config.js                  configuration à personnaliser (adresse de réception des tickets)
7z/contenu.js                CONTENU : menu, 10 compétences, FAQ, contact, formulaire ticket, FR/EN
7z/style.css                 styles supplémentaires (About me, compétences, FAQ, contact, ticket)
7z/avatar.mjs                avatar 3D de la page « À propos » (Three.js + OBJ)
7z/avatar/                   modele.obj + textures de l'avatar
7z/competences/              affiches SVG (FR + EN) et vidéo MP4 des compétences
accueil/                      logo, aperçu (og:image), textures de titres, animation finale
commun/                      scene.glb (3D), animations de chargement
reflets/                     textures de reflets (avant/arrière/haut/bas/gauche/droite)
sons/musique-2.mp3           musique d'ambiance
ressources/                  bundle Astro compilé (JS + CSS) et polices WOFF2
bibliotheques/three/         Three.js r170 + OBJLoader (local, pas de CDN)
erreur/                      texture de la page d'erreur
```

## Personnalisation

Tout le contenu éditable est dans `7z/contenu.js` :

| Quoi | Où |
|---|---|
| Menu (navigation) | `const MENU = [...]` |
| Les 10 compétences (titre, résumé, tags) | `const SKILLS = [...]` |
| Textes FR / EN | `const EN = new Map([...])` |
| Liens Discord / Roblox | bloc `ContactCard` |
| Questions de FAQ | `const QUESTIONS = [...]` |
| Adresse de réception des tickets | `7z/config.js` → `ticketEmail` |
| Titres d'origine (À PROPOS / COMPÉTENCES) | `accueil/titre-*.svg` |

### À changer avant toute mise en ligne

1. **L'adresse du formulaire de ticket.** Le site d'origine envoie les tickets à
   `7zdevs+ticket@gmail.com` (service FormSubmit). Ce n'est pas votre adresse : les tickets
   envoyés depuis votre copie partiraient chez le propriétaire du site original.
   Modifiez `7z/config.js` :

   ```js
   window.__7Z_CONFIG = { ticketEmail: 'votre@adresse.com' };
   ```

   La première soumission après changement déclenche un e-mail d'activation de FormSubmit
   à cette adresse : répondez-y pour activer le formulaire.

2. **Les meta Open Graph / Twitter.** Dans `index.html`, remplacez `og:url` et `og:image`
   par l'URL absolue de votre domaine une fois le site en ligne.

3. **Le branding.** `7ZDEVS` apparaît dans `index.html` (logo), `7z/contenu.js`
   (mentions « 7zDevs », sujet des tickets) et `accueil/logo.svg`.

## Différences avec le site d'origine

- **Les compétences 02 à 10 n'ont pas de vidéo.** Sur le site live, `competence-02.mp4` à
  `competence-10.mp4` n'existent pas non plus (le serveur renvoie la page HTML avec un
  code 200). Seul `competence-01.mp4` est présent. Les affiches SVG de chaque compétence
  s'affichent normalement. Pour ajouter une vidéo : déposez le fichier
  `7z/competences/competence-NN.mp4` — il est détecté automatiquement au premier chargement.
- **Les polices `.woff`** (fallback) n'existaient pas non plus en ligne ; seuls les `.woff2`
  sont conservés, ce qui est le format réellement utilisé.
- **Les meta `og:url` / `og:image`** pointent vers des chemins locaux plutôt que vers
  7zdevs.com, pour que la copie ne dépende pas du site d'origine.

## Licence / droits

Ce site est lui-même construit sur le travail d'un tiers (éléments de design, animations,
textes Mission/Vision et sons, d'après la page « Licence » du site original). Le portfolio
7ZDEVS, son logo et ses textes appartiennent à 7ZDEVS. Une copie de ce site reste soumise
aux mêmes droits : à utiliser à titre personnel ou avec l'accord de son auteur.