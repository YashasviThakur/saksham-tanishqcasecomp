# Pace

Aarav wants a ₹1,20,000 bike in 24 months. Pace shows him on day one that his savings will fall ₹9,622 short, and lets him try a fix before it is too late. The site stays orange while the goal is out of reach and turns green when it is covered.

A concept for Groww by Team The Eclipse, for the PMx 2027 case competition (UDGAM, IIT Guwahati). Not affiliated with Groww.

![Aarav stands beside a bike he cannot ride yet. The page is orange and says: You can't ride 93% of a bike.](photos/1-home.png)

![After saving ₹376 more a month, Aarav rides the bike. The page is green.](photos/2-goal-met.png)

| Your goal | What if |
| --- | --- |
| ![A sentence with blanks for the goal, price, months, income and savings](photos/3-your-goal.png) | ![A gold hill of savings that ends below the price, with signs for a lost job and a price jump](photos/4-what-if.png) |

| Mix | Fix it |
| --- | --- |
| ![Coins moving from the debt funds jar to the savings jar after the user approves](photos/5-mix.png) | ![Three fixes, with buttons to approve or keep the plan](photos/6-fix-it.png) |

<img src="photos/7-phone.png" alt="The home page on a phone" width="260">

## Open it

Download the repo and double-click `index.html`. There is nothing to install or build.

To check that the figures still add up after a change (needs Node.js):

```
node check.js
```

## Change it

| File | What it holds |
| --- | --- |
| `model.js` | All the money rules and sums |
| `app.js` | The sentences, buttons and pages |
| `index.html` | Page layout and styles |
| `stage.js` | Runs the animation |
| `scene.js`, `people.js`, `bike.js`, `goods.js`, `charts.js`, `art.js` | The drawings |

Using an AI agent? Ask it to clone this repo and edit these files. If it rebuilds the site from the photos, the drawings and motion will come out different.

No AI runs inside the site; its sentences are written in advance. The fonts are Yatra One and Kalam from Google Fonts, under the SIL Open Font License.
