# Hopwarts Check-in

Formularul de înmatriculare pentru Revelionul Hopwarts 2027 la Hops Gallery.
Live: https://hopwarts.ionpeblog.ro (GitHub Pages, ramura `main`: orice push ajunge live în ~1 minut).

- `index.html`: formularul (tot într-un fișier: stil, blazon, quiz-ul Pălăriei). Setările sunt în `CONFIG`, la începutul scriptului.
- `apps-script/Code.gs`: scriptul Google care scrie răspunsurile în tabul „Check-in” al foii Google.
  După implementare ca aplicație web (acces: Oricine), URL-ul `/exec` se pune în `CONFIG.SCRIPT_URL` din `index.html`.
- `CNAME`: subdomeniul pentru GitHub Pages.

Repo-ul nu conține date personale: răspunsurile stau doar în foaia Google. Nu urca aici CSV-uri cu invitați.
