document.documentElement.classList.add("js");

const storedTheme = window.localStorage.getItem("portfolio-theme");
document.documentElement.dataset.theme = storedTheme === "dark" ? "dark" : "light";

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");
const navLinks = [...document.querySelectorAll(".navigation a")];
const year = document.querySelector("#year");
const themeToggle = document.querySelector(".theme-toggle");
const themePrompt = document.querySelector(".theme-prompt");

const setTheme = (theme) => {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    window.localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");

    if (!themeToggle) return;
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    themeToggle.querySelector("span").textContent = isDark ? "☀" : "☾";
};

setTheme(document.documentElement.dataset.theme);

themeToggle?.addEventListener("click", () => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

const setMenuState = (isOpen) => {
    if (!menuButton || !navigation) return;

    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    navigation.classList.toggle("open", isOpen);
    document.body.classList.toggle("nav-open", isOpen);

    const icon = menuButton.querySelector("span");
    if (icon) icon.textContent = isOpen ? "×" : "☰";
};

menuButton?.addEventListener("click", () => {
    setMenuState(menuButton.getAttribute("aria-expanded") !== "true");
});

navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenuState(false);
});

document.addEventListener("click", (event) => {
    if (!menuButton || !navigation || menuButton.contains(event.target)) return;
    if (!navigation.contains(event.target)) setMenuState(false);
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 980) setMenuState(false);
});

const progress = document.createElement("div");
progress.className = "scroll-progress";
progress.setAttribute("aria-hidden", "true");
document.body.prepend(progress);

let progressQueued = false;
const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
    progress.style.width = `${amount * 100}%`;
    progressQueued = false;
};

const queueProgress = () => {
    if (progressQueued) return;
    progressQueued = true;
    window.requestAnimationFrame(updateProgress);
};

const sectionOrder = ["home", "services", "projects", "website-examples", "about", "contact"];
const sections = [...document.querySelectorAll("main section[id]")].sort(
    (a, b) => sectionOrder.indexOf(a.id) - sectionOrder.indexOf(b.id)
);
const updateActiveLink = () => {
    const marker = window.innerHeight * 0.34;
    const current = [...sections].reverse().find((section) => {
        return section.getBoundingClientRect().top <= marker;
    });

    navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${current?.id}`);
    });
};

window.addEventListener("scroll", () => {
    queueProgress();
    updateActiveLink();
    themePrompt?.classList.toggle("prompt-hidden", window.scrollY > 80);
}, { passive: true });

window.addEventListener("resize", queueProgress);
queueProgress();
updateActiveLink();
themePrompt?.classList.toggle("prompt-hidden", window.scrollY > 80);

if (year) year.textContent = String(new Date().getFullYear());

const revealTargets = document.querySelectorAll(
    ".section-top, .featured-projects, .project-row, .services-grid article, " +
    ".experience-list article, .toolkit, .contact-inner, .template-card"
);

const reveal = (target) => {
    target.classList.add("reveal");
    target.dataset.revealReady = "true";
};

revealTargets.forEach(reveal);

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12 });

    revealTargets.forEach((target) => observer.observe(target));
} else {
    revealTargets.forEach((target) => target.classList.add("visible"));
}
