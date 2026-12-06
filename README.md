# WattWise — power consulting (demo)

A client-ready demo concept for a pan-India power-consulting business.

- Static site: plain HTML, CSS and vanilla JS. No build step.
- Pages: `index.html`, `services.html`, `about.html`, `insights.html`, `contact.html`, `solar-calculator.html`, `404.html`, plus four insight articles.
- Policy pages: `privacy-policy.html`, `terms-and-conditions.html`, `cookie-policy.html`, `disclaimer.html`.
- Assets: `assets/css/styles.css`, `assets/js/{layout,site,icons,solar-calculator}.js`, `assets/img/`.
- Copy deck: `COPY.md`.

The solar calculator is a front-end estimate only. It uses state-level generation and tariff assumptions, is not a quotation, and does not send or store inputs.

## Local preview

```bash
python3 -m http.server 8081
# http://127.0.0.1:8081/
```

## Note

WattWise is a fictional brand created for this demo. Client names, logos, testimonials and performance figures are illustrative placeholders, not verified claims. Forms are front-end only — nothing is stored or sent.
