# Elizabeth Liu — Product & Design Portfolio

A collection of the products I’ve designed, the things I’ve built, and the experiments I’ve explored at Columbia University. I’m interested in building products people love and use every day.

**[Explore my portfolio →](https://elizliu.github.io/myportfolio/)** · [LinkedIn](https://www.linkedin.com/in/elizabeth-liu-co29/)

## Selected projects

| Project | What I worked on | Explore |
| --- | --- | --- |
| **LionDine** | User research and product design for Columbia Spectator’s dining app, including dish alerts, dish photos, and new ways to decide where to eat. | [Case study](https://elizliu.github.io/myportfolio/#liondine) |
| **DandeLion** | An AI-powered macOS desktop task companion built with Electron, Dot, ChatGPT Work and Codex. | [Case study](https://elizliu.github.io/myportfolio/dandelion.html) · [Setup walkthrough](https://elizliu.github.io/myportfolio/dandelion/setup.html) · [Source code](https://github.com/elizliu/dandelion-ai-desktop-task-companion) |
| **OpenAI Student Collective — Fall ’26 Wrapped** | An interactive recap of our first semester at Columbia: workshops, campus showcase, and community stats. | [Live slideshow](https://columbia-collective-fall-2026-wrapped.elizliu0.chatgpt.site/#cover) · [Source code](https://github.com/elizliu/columbia-openai-student-collective-wrapped) |
| **Visual design** | A selection of graphic design, photography and video projects. | [Gallery](https://elizliu.github.io/myportfolio/#visual) |
| **Ceramics** | Sculptures inspired by nature and human psychology. | [Gallery](https://elizliu.github.io/myportfolio/#ceramics) |

## About the site

Built with HTML, CSS, JavaScript and Vite, deployed to GitHub Pages. The site includes responsive case-study layouts, custom animations, interactive product walkthroughs, and AI-assisted prototyping and development.

- `index.html` — homepage, navigation and shared case studies
- `public/dandelion.html` — standalone DandeLion case study
- `public/dandelion/` — setup guide, onboarding video, interactive tour and animation assets
- `public/liondine-tldr.html` — LionDine slideshow
- `.github/workflows/deploy.yml` — GitHub Pages deployment

## Run locally

Requires Node.js 20.19+ on the Node 20 line (used in the deployment workflow), or Node.js 22.12 and later.

```bash
git clone https://github.com/elizliu/myportfolio.git
cd myportfolio
npm ci
npm run dev
```

To build the site: `npm run build`. To preview the production build locally: `npm run preview`.
