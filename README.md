# CWA Tracker

**Live site:** https://nklarbijosiah-cyber.github.io/cwa_tracker/

A website that helps university students track their Cumulative Weighted Average (CWA) and GPA, and plan how to improve them. Built with plain HTML, CSS and JavaScript. No frameworks or libraries are used.

## Pages
- **Dashboard** (`index.html`): sign in, see your CWA and GPA, add semesters and courses, the progress chart, the planner and your personal tips.
- **Tips & Guide** (`tips.html`): study tips, and how CWA and GPA are calculated.
- **About** (`about.html`): what the site does, why I built it, and how your data is kept.
- **Contact** (`contact.html`): a feedback form with validation.

All pages share the same navigation bar, stylesheet (`style.css`) and dark mode setting.

## Features
- **Student sign-in and dashboard:** sign in with your name and email to get a personal dashboard with a greeting, your results and remarks on your CWA. Each student's results are kept separately. (This sign-in is stored in your browser only. It has no password and is not secure login.)
- **Semesters and courses:** add each semester, then add courses with credit hours and scores.
- **CWA:** semester CWA and cumulative CWA are worked out automatically.
- **GPA (4.0 scale):** semester and cumulative GPA, plus grade points for each course.
- **Class of degree:** shows First Class, Second Class Upper, and so on, with a letter grade for each course.
- **Progress chart:** bars show each semester's CWA and a line shows the cumulative CWA, drawn on a canvas.
- **Upgrade planner:** enter a target CWA and your next credit load to see the average score you need.
- **Tips to raise your CWA:** personal tips based on your own results, plus general study tips.
- **Feedback form:** checks your name, email, topic and message before sending, and shows clear error messages.
- **Dark mode:** switch between light and dark themes. Your choice is remembered.
- **Works on phones:** the layout adapts to small screens with large, easy-to-tap buttons, and the navigation bar turns into a Menu button.
- **Saves your data:** everything is stored in your browser with localStorage. You can export it to a file and import it again.

## How to use
1. Open the [live site](https://nklarbijosiah-cyber.github.io/cwa_tracker/), or open `index.html` in any browser.
2. Sign in with your name and email. Next time, tap your name under "Or continue as".
3. Type a semester name (for example "Year 1 Semester 1") and press **Add semester**.
4. Under that semester, add each course with its name, code, credit hours and score, and press **Add**.
5. Your CWA, GPA and class update at the top of the page, and the chart shows your progress.
6. In the **Upgrade planner**, enter the CWA you want and the credits you will take next, then press **Calculate**.
7. Read the **Remarks on your CWA** and **Your personal tips** on the dashboard, and open **Tips & Guide** in the menu for more advice.
8. Use **Export data** to keep a backup, and **Import data** to load it on another device.

## How it is calculated
CWA = (sum of score × credit hours) ÷ (total credit hours)

GPA = (sum of grade points × credit hours) ÷ (total credit hours)

| Score / CWA | Grade | Grade points | Class (by CWA) |
|-------------|-------|--------------|----------------|
| 70 – 100 | A | 4.0 | First Class |
| 60 – 69.99 | B | 3.0 | Second Class Upper |
| 50 – 59.99 | C | 2.0 | Second Class Lower |
| 40 – 49.99 | D | 1.0 | Pass |
| Below 40 | F | 0.0 | Fail |

## Files
| File | What it does |
|------|--------------|
| `index.html` | Dashboard page |
| `tips.html` | Tips & Guide page |
| `about.html` | About page |
| `contact.html` | Contact and feedback page |
| `style.css` | The one stylesheet for every page: layout (Flexbox and Grid), dark mode and phone layout |
| `common.js` | Code for every page: dark mode, phone menu and hiding the logo if it's missing |
| `contact.js` | Contact page: form validation and thank-you message |
| `script.js` | Dashboard code: sign-in, calculations, saving, chart, planner, remarks and tips |
| `KNUST-logo.jpg` | KNUST logo used as the header watermark and browser tab icon |

## How I built this
I built this project for my capstone using HTML, CSS and JavaScript. I used an AI assistant (Claude) to help me plan features, write and debug parts of the code, and explain how things work. I tested everything myself and I understand how each part of the site works.
## Author
Built by [nklarbijosiah-cyber](https://github.com/nklarbijosiah-cyber) as a web development project.
