# Abdul Hamid Sayyed — Portfolio

React + Vite, GSAP ScrollTrigger, Lenis and Framer Motion.

## Replace your current project
1. Back up your project folder (or commit it: `git add -A && git commit -m "before redesign"`).
2. In your project folder delete: `src/`, `@components/`, `node_modules/`, `package-lock.json`, `dist/`.
3. Copy everything from this ZIP into the folder and overwrite when asked. Keep your `.git` folder.
4. Run:

       npm install
       npm run dev

   Open the address it prints (usually http://localhost:5173).
5. Production build: `npm run build`, then `npm run preview`.

Needs Node.js 20.19+ or 22.12+ (`node -v` to check).

## Edit your content
All text, projects, skills and terminal replies are in `src/data/content.js`.
Still to add: a real LinkedIn URL, a resume PDF, screenshots, and live demo links, if you want them.

## Free deployment (Firebase Hosting, which you already use)

    npm install -g firebase-tools
    firebase login
    firebase init hosting      # public directory: dist, single-page app: Yes, do not overwrite index.html
    npm run build
    firebase deploy

## File map
- `src/components/Hero.jsx` spotlight and scroll fly-through
- `src/components/Projects.jsx` horizontal gallery
- `src/components/CaseStudy.jsx`, `demos/` case studies and interactive previews
- `src/components/Terminal.jsx` the Ctrl/Cmd+K terminal
- `src/lib/scroll.js` Lenis + ScrollTrigger setup
- `src/styles/` colours (top of `base.css`) and layout

Intro plays once per browser tab session. To see it again, open a new tab.

## Dependencies
Removed (unused by the new design): three, @react-three/fiber, @react-three/drei, react-icons, Tailwind.

## Make the visitor wall public (free Firebase Spark plan)
Until configured, the wall runs in preview mode: notes are saved only in the visitor's own browser.

1. At console.firebase.google.com create a NEW project (publishing these rules in another app's project would replace that app's rules).
2. Build → Firestore Database → Create database → production mode.
3. Firestore → Rules → paste everything from `firestore.rules` → Publish.
4. Project settings → Your apps → Web (</>) → copy apiKey, authDomain, projectId, appId into `src/lib/firebaseConfig.js`.
5. Approve a note: Firestore → Data → wall → the note → change `approved` to `true`. Delete spam there too.

The rules limit size and shape but cannot rate-limit a determined spammer; since nothing shows until you approve it, spam stays invisible.
