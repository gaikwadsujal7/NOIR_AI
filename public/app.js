/* =========================================================
   NOIR AI — BOOK INTELLIGENCE
   GSAP INTERACTION ENGINE
   ========================================================= */


/* =========================================================
   01. GSAP LOADER
   ========================================================= */

const GSAP_CDN =
    "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.14.2/gsap.min.js";

function loadGSAP() {
    return new Promise((resolve) => {
        if (window.gsap) {
            resolve(true);
            return;
        }

        const script = document.createElement("script");

        script.src = GSAP_CDN;
        script.async = true;

        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);

        document.head.appendChild(script);
    });
}


/* =========================================================
   02. DOM ELEMENTS
   ========================================================= */

const form = document.getElementById("searchForm");
const input = document.getElementById("searchInput");

const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const chatArea = document.getElementById("chatArea");

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");
const newChat = document.getElementById("newChat");

const html = document.documentElement;
const themeToggle = document.getElementById("themeToggle");

const historyContainer = document.getElementById("history");

const isMobile = () => window.innerWidth <= 900;

const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* =========================================================
   03. APPLICATION STATE
   ========================================================= */

const state = {
    menuOpen: false,
    searching: false,
    requestController: null,
    searchHistory: [],
    theme: localStorage.getItem("noir-theme") || "dark"
};

let gsapReady = false;


/* =========================================================
   04. ANIMATION HELPERS
   ========================================================= */

function animate(element, animation, fallback = {}) {
    if (!element) return;

    if (gsapReady && !prefersReducedMotion) {
        gsap.to(element, {
            ...animation,
            overwrite: "auto"
        });
    } else {
        Object.assign(element.style, fallback);
    }
}

function setInitial(element, properties) {
    if (!element) return;

    if (gsapReady && !prefersReducedMotion) {
        gsap.set(element, properties);
    } else {
        Object.assign(element.style, properties);
    }
}

function killAnimation(element) {
    if (gsapReady && element) {
        gsap.killTweensOf(element);
    }
}


/* =========================================================
   05. GLOBAL ENTRANCE
   ========================================================= */

function initializeAnimations() {
    if (!gsapReady || prefersReducedMotion) return;

    const tl = gsap.timeline({
        defaults: {
            ease: "power3.out"
        }
    });

    tl.from(".topbar", {
        y: -42,
        scale: 0.9,
        opacity: 0,
        duration: 0.9,
        ease: "back.out(1.5)"
    });

    tl.from(
        ".model-name",
        {
            y: -10,
            opacity: 0,
            duration: 0.5
        },
        "-=0.45"
    );

    tl.from(
        ".signin",
        {
            y: -8,
            opacity: 0,
            duration: 0.5
        },
        "-=0.4"
    );

    animateWelcome();

    gsap.from(".composer-wrapper", {
        y: 35,
        opacity: 0,
        duration: 0.9,
        delay: 0.3,
        ease: "power3.out"
    });
}


/* =========================================================
   06. WELCOME SCREEN
   ========================================================= */

function animateWelcome() {
    if (!welcome) return;

    if (!gsapReady || prefersReducedMotion) {
        welcome.style.opacity = "1";
        welcome.style.transform = "none";
        return;
    }

    const icon = welcome.querySelector(".welcome-icon");
    const heading = welcome.querySelector("h1");
    const description = welcome.querySelector(":scope > p");
    const suggestions = welcome.querySelectorAll(".suggestions button");

    const tl = gsap.timeline({
        defaults: {
            ease: "power3.out"
        }
    });

    tl.fromTo(
        icon,
        {
            opacity: 0,
            y: 25,
            scale: 0.75,
            rotate: -12
        },
        {
            opacity: 1,
            y: 0,
            scale: 1,
            rotate: 0,
            duration: 0.85,
            ease: "back.out(1.6)"
        }
    );

    tl.fromTo(
        heading,
        {
            opacity: 0,
            y: 28,
            filter: "blur(8px)"
        },
        {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.85
        },
        "-=0.5"
    );

    tl.fromTo(
        description,
        {
            opacity: 0,
            y: 15
        },
        {
            opacity: 1,
            y: 0,
            duration: 0.65
        },
        "-=0.55"
    );

    tl.fromTo(
        suggestions,
        {
            opacity: 0,
            y: 22,
            scale: 0.96
        },
        {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.65,
            stagger: 0.1,
            ease: "power3.out"
        },
        "-=0.35"
    );

}


/* =========================================================
   07. CHAT SCROLL
   ========================================================= */

/* Scroll so a new answer starts at the top of the view and the reader
   can scroll down through it. Short answers that fit are simply kept in view. */
function scrollToMessage(el, alwaysTop = false) {
    requestAnimationFrame(() => {
        if (!chatArea || !el) return;

        const pad = parseFloat(getComputedStyle(chatArea).paddingTop) || 0;
        const fits = el.offsetHeight <= chatArea.clientHeight - pad - 24;

        if (fits && !alwaysTop) {
            scrollChat();
            return;
        }

        const top = Math.max(0, el.offsetTop - pad);

        if (gsapReady && !prefersReducedMotion) {
            gsap.to(chatArea, {
                scrollTop: top,
                duration: 0.6,
                ease: "power3.out",
                overwrite: "auto"
            });
        } else {
            chatArea.scrollTo({ top, behavior: "smooth" });
        }
    });
}

function scrollChat() {
    requestAnimationFrame(() => {
        if (!chatArea) return;

        if (gsapReady && !prefersReducedMotion) {
            gsap.to(chatArea, {
                scrollTop: chatArea.scrollHeight,
                duration: 0.65,
                ease: "power3.out",
                overwrite: "auto"
            });
        } else {
            chatArea.scrollTo({
                top: chatArea.scrollHeight,
                behavior: "smooth"
            });
        }
    });
}


/* =========================================================
   08. MENU ANIMATIONS
   ========================================================= */

function openMenu() {
    if (state.menuOpen) return;

    state.menuOpen = true;

    sidebar.classList.add("open");
    document.body.classList.add("menu-open");

    menuToggle.setAttribute("aria-expanded", "true");

    animateDrawer();
}

function closeMenu() {
    if (!sidebar || !menuToggle) return;

    state.menuOpen = false;

    sidebar.classList.remove("open");
    document.body.classList.remove("menu-open");

    menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", () => {
    if (isMobile()) {
        state.menuOpen ? closeMenu() : openMenu();
        return;
    }

    const collapsed =
        document.body.classList.toggle("sidebar-collapsed");

    menuToggle.setAttribute("aria-expanded", String(!collapsed));

    if (!collapsed) animateDrawer();
});

/* Leaving drawer mode (rotating a tablet, resizing a window): reset it. */
window.matchMedia("(min-width: 901px)").addEventListener("change", event => {
    if (event.matches) closeMenu();
});

document.addEventListener("click", event => {
    if (
        state.menuOpen &&
        !sidebar.contains(event.target) &&
        !menuToggle.contains(event.target)
    ) {
        closeMenu();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeMenu();
    }
});

window.addEventListener("resize", () => {
    if (isMobile()) {
        closeMenu();
    }
});


/* =========================================================
   08b. SAFE MARKDOWN RENDERER
   Builds DOM nodes with textContent only. AI output is never
   assigned to innerHTML, and only http(s) links are allowed.
   ========================================================= */

function renderInline(text, parent) {
    const pattern =
        /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\*[^*\n]+\*)|(\[[^\]\n]+\]\(https?:\/\/[^\s)]+\))/g;

    let last = 0;
    let match;

    while ((match = pattern.exec(text))) {
        if (match.index > last) {
            parent.append(text.slice(last, match.index));
        }

        const token = match[0];
        let el;

        if (match[1]) {
            el = document.createElement("code");
            el.textContent = token.slice(1, -1);
        } else if (match[2]) {
            el = document.createElement("strong");
            renderInline(token.slice(2, -2), el);
        } else if (match[3]) {
            el = document.createElement("em");
            renderInline(token.slice(1, -1), el);
        } else {
            const split = token.lastIndexOf("](");

            el = document.createElement("a");
            el.href = token.slice(split + 2, -1);
            el.target = "_blank";
            el.rel = "noopener noreferrer";
            renderInline(token.slice(1, split), el);
        }

        parent.appendChild(el);
        last = pattern.lastIndex;
    }

    if (last < text.length) {
        parent.append(text.slice(last));
    }
}

function renderMarkdown(source, container) {
    const lines = source.replace(/\r\n?/g, "\n").split("\n");
    const listItem = /^\s*(?:[-*+]|\d+[.)])\s+(.*)$/;

    let i = 0;
    let para = [];

    const flush = () => {
        if (!para.length) return;

        const p = document.createElement("p");

        renderInline(para.join(" "), p);
        container.appendChild(p);

        para = [];
    };

    while (i < lines.length) {
        const line = lines[i];
        let m;

        if ((m = line.match(/^```(\w*)/))) {
            flush();

            const code = [];

            i++;

            while (i < lines.length && !lines[i].startsWith("```")) {
                code.push(lines[i++]);
            }

            i++;

            const pre = document.createElement("pre");
            const c = document.createElement("code");

            c.textContent = code.join("\n");
            pre.appendChild(c);
            container.appendChild(pre);

        } else if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
            flush();

            const h = document.createElement(
                "h" + Math.min(m[1].length + 1, 4)
            );

            renderInline(m[2], h);
            container.appendChild(h);
            i++;

        } else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
            flush();
            container.appendChild(document.createElement("hr"));
            i++;

        } else if (listItem.test(line)) {
            flush();

            const ordered = /^\s*\d+[.)]/.test(line);
            const list = document.createElement(ordered ? "ol" : "ul");

            while (i < lines.length && (m = lines[i].match(listItem))) {
                const li = document.createElement("li");

                renderInline(m[1], li);
                list.appendChild(li);
                i++;
            }

            container.appendChild(list);

        } else if (/^>\s?/.test(line)) {
            flush();

            const quote = document.createElement("blockquote");
            const buffer = [];

            while (i < lines.length && /^>\s?/.test(lines[i])) {
                buffer.push(lines[i++].replace(/^>\s?/, ""));
            }

            renderInline(buffer.join(" "), quote);
            container.appendChild(quote);

        } else if (!line.trim()) {
            flush();
            i++;

        } else {
            para.push(line.trim());
            i++;
        }
    }

    flush();
}


/* =========================================================
   09. MESSAGE CREATION
   ========================================================= */

function createUserMessage(text) {
    const message = document.createElement("div");

    message.className = "user-message";
    message.textContent = text;

    messages.appendChild(message);

    if (gsapReady && !prefersReducedMotion) {
        gsap.fromTo(
            message,
            {
                opacity: 0,
                y: 24,
                scale: 0.8,
                transformOrigin: "100% 100%"
            },
            {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.6,
                ease: "back.out(1.7)"
            }
        );
    }

    return message;
}
function actionButton(label, onClick) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "chip";
    button.textContent = label;

    button.addEventListener("click", () => onClick(button));

    return button;
}

function createAIMessage(text, options = {}) {
    const message = document.createElement("div");

    message.className = "ai-message" + (options.error ? " error" : "");

    const body = document.createElement("div");

    body.className = "md";
    renderMarkdown(String(text ?? ""), body);
    message.appendChild(body);

    if (!options.error) {
        const actions = document.createElement("div");

        actions.className = "msg-actions";

        actions.appendChild(actionButton("Copy", async button => {
            try {
                await navigator.clipboard.writeText(String(text));
                button.textContent = "Copied";
                setTimeout(() => (button.textContent = "Copy"), 1400);
            } catch (error) {
                console.warn("NOIR AI: copy failed", error);
            }
        }));

        if (options.query) {
            actions.appendChild(
                actionButton("Find related books", button =>
                    findBooks(options.query, button)
                )
            );
        }

        message.appendChild(actions);
    }

    messages.appendChild(message);

    if (gsapReady && !prefersReducedMotion) {
        gsap.fromTo(message,
            { opacity: 0, y: 16, scale: 0.94, transformOrigin: "0% 100%" },
            { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(1.3)" }
        );

        const parts = message.querySelectorAll(".md > *, .msg-actions");

        gsap.from(parts, {
            opacity: 0,
            y: 8,
            duration: 0.45,
            delay: 0.1,
            ease: "power3.out",
            stagger: { amount: Math.min(0.6, parts.length * 0.05) }
        });
    }

    return message;
}


/* =========================================================
   10. LOADING INDICATOR
   ========================================================= */

function createLoading(label = "Searching book catalogues") {
    const loading = document.createElement("div");

    loading.className = "loading";
    loading.setAttribute("role", "status");

    const dots = document.createElement("span");

    dots.className = "dots";

    for (let i = 0; i < 3; i++) {
        dots.appendChild(document.createElement("i"));
    }

    const text = document.createElement("span");

    text.textContent = label;

    loading.append(dots, text);
    messages.appendChild(loading);

    return loading;
}

function hideWelcome() {
    return new Promise(resolve => {
        if (!welcome || welcome.classList.contains("hidden")) {
            resolve();
            return;
        }

        const done = () => {
            welcome.classList.add("hidden");
            resolve();
        };

        if (gsapReady && !prefersReducedMotion) {
            gsap.to(welcome, {
                opacity: 0,
                y: -12,
                duration: 0.22,
                ease: "power2.in",
                onComplete: done
            });
        } else {
            done();
        }
    });
}

async function sendMessage(message) {
    message = String(message || "").trim();

    if (!message || state.searching) return;

    state.searching = true;

    closeMenu();
    input.value = "";

    await hideWelcome();

    saveHistory(message);
    createUserMessage(message);

    const loading = createLoading("Thinking");

    scrollChat();

    try {
        const response = await fetch("/api/ai/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                provider: "ollama",
                message: message
            })
        });

        const data = await response.json();

        loading.remove();

        if (!response.ok || !data.success) {
            throw new Error(data.error || "Something went wrong.");
        }

        scrollToMessage(createAIMessage(data.answer, { query: message }));

    } catch (error) {
        loading.remove();
        createAIMessage("Error: " + error.message, { error: true });
        scrollChat();
        console.error("NOIR AI:", error);

    } finally {
        state.searching = false;
    }
}

async function findBooks(query, button) {
    if (state.searching) return;

    state.searching = true;
    button.disabled = true;

    const loading = createLoading("Searching Open Library");

    scrollChat();

    try {
        const response = await fetch(
            `/api/books/search?q=${encodeURIComponent(query)}`
        );

        const data = await response.json();

        if (!response.ok || !data.books) {
            throw new Error(
                data.error || "Unable to search books right now."
            );
        }

        loading.remove();
        renderResults(data);

        const headings = messages.querySelectorAll(".result-heading");

        scrollToMessage(headings[headings.length - 1], true);

    } catch (error) {
        loading.remove();
        createAIMessage("Error: " + error.message, { error: true });
        scrollChat();

    } finally {
        state.searching = false;
        button.disabled = false;
    }
}

/* =========================================================
   11. SEARCH HISTORY
   ========================================================= */

function loadHistory() {
    try {
        const stored = JSON.parse(
            localStorage.getItem("noir-history") || "[]"
        );

        state.searchHistory = Array.isArray(stored)
            ? stored
            : [];
    } catch {
        state.searchHistory = [];
    }

    renderHistory();
}

function saveHistory(query) {
    state.searchHistory = [
        query,
        ...state.searchHistory.filter(
            item => item.toLowerCase() !== query.toLowerCase()
        )
    ].slice(0, 8);

    localStorage.setItem(
        "noir-history",
        JSON.stringify(state.searchHistory)
    );

    renderHistory();
}

function renderHistory() {
    if (!historyContainer) return;

    historyContainer.innerHTML = "";

    if (!state.searchHistory.length) {
        const empty = document.createElement("p");

        empty.textContent =
            "Your conversations will appear here.";

        historyContainer.appendChild(empty);
        return;
    }

    state.searchHistory.forEach((query, index) => {
        const button = document.createElement("button");

        button.className = "nav history-item";
        button.textContent = "◷  " + query;

        button.title = query;

        button.addEventListener("click", () => {
            sendMessage(query);
        });

        historyContainer.appendChild(button);

        if (gsapReady && !prefersReducedMotion) {
            gsap.from(button, {
                opacity: 0,
                x: -10,
                duration: 0.35,
                delay: index * 0.045
            });
        }
    });
}


/* =========================================================
   12. BOOK CARD CREATION
   ========================================================= */

function createBookCard(book, index) {
    const card = document.createElement("article");

    card.className = "book-card";

    const cover = document.createElement("div");

    cover.className = "cover";

    if (book.cover) {
        const img = document.createElement("img");

        img.src = book.cover;
        img.alt = book.title || "Book cover";
        img.loading = "lazy";

        img.onerror = () => {
            img.remove();
            cover.textContent = "Cover unavailable";
        };

        cover.appendChild(img);
    } else {
        cover.textContent = "No cover";
    }

    const title = document.createElement("h3");

    title.textContent = book.title || "Untitled";

    const author = document.createElement("p");

    author.textContent =
        book.authors?.join(", ") || "Unknown author";

    const year = document.createElement("p");

    year.textContent =
        book.year || "Year unavailable";

    card.append(cover, title, author, year);

    card.addEventListener("click", () => {
        card.classList.toggle("selected");

        if (gsapReady && !prefersReducedMotion) {
            gsap.fromTo(
                card,
                {
                    scale: 0.97
                },
                {
                    scale: 1,
                    duration: 0.35,
                    ease: "back.out(2)"
                }
            );
        }
    });

    return card;
}


/* =========================================================
   13. BOOK RESULTS
   ========================================================= */

function renderResults(data) {
    const heading = document.createElement("h2");

    heading.className = "result-heading";
    heading.textContent = "Book discoveries";

    const subtitle = document.createElement("p");

    subtitle.className = "result-subtitle";

    subtitle.textContent =
        `${data.total ?? data.books.length} catalogue results from Open Library`;

    messages.append(heading, subtitle);

    if (!data.books || !data.books.length) {
        subtitle.textContent = "No matching books found.";
        return;
    }

    const grid = document.createElement("div");

    grid.className = "book-grid";

    data.books.forEach((book, index) => {
        grid.appendChild(createBookCard(book, index));
    });

    messages.appendChild(grid);

    if (gsapReady && !prefersReducedMotion) {
        gsap.fromTo(
            [heading, subtitle],
            {
                opacity: 0,
                y: 18
            },
            {
                opacity: 1,
                y: 0,
                duration: 0.55,
                stagger: 0.1,
                ease: "power3.out"
            }
        );

        gsap.fromTo(
            grid.children,
            {
                opacity: 0,
                y: 35,
                scale: 0.94
            },
            {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.7,
                stagger: {
                    each: 0.075,
                    from: "start"
                },
                ease: "power3.out"
            }
        );
    }

    scrollChat();
}


/* =========================================================
   14. SEARCH ENGINE
   ========================================================= */

async function searchBooks(query) {
    query = query.trim();

    if (!query || state.searching) return;

    closeMenu();

    if (welcome.style.display !== "none") {
        if (gsapReady && !prefersReducedMotion) {
            await gsap.to(welcome, {
                opacity: 0,
                y: -18,
                scale: 0.98,
                duration: 0.25,
                ease: "power2.in"
            });
        }

        welcome.style.display = "none";
    }

    state.searching = true;

    saveHistory(query);

    createUserMessage(query);

    const loading = createLoading();

    scrollChat();

    if (state.requestController) {
        state.requestController.abort();
    }

    state.requestController = new AbortController();

    try {
        const response = await fetch(
            `/api/books/search?q=${encodeURIComponent(query)}`,
            {
                signal: state.requestController.signal
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Something went wrong while searching."
            );
        }

        if (!data.books) {
            throw new Error("Invalid response from book catalogue.");
        }

        if (gsapReady && !prefersReducedMotion) {
            await gsap.to(loading, {
                opacity: 0,
                y: -8,
                duration: 0.2
            });
        }

        loading.remove();

        renderResults(data);

    } catch (error) {
        if (error.name === "AbortError") return;

        loading.textContent =
            error.message || "Unable to search right now.";

        loading.classList.add("error");

    } finally {
        state.searching = false;
        state.requestController = null;

        scrollChat();
    }
}


/* =========================================================
   15. FORM SUBMISSION
   ========================================================= */

form.addEventListener("submit", event => {
    event.preventDefault();

    const query = input.value.trim();

    if (!query) {
        input.focus();

        if (gsapReady && !prefersReducedMotion) {
            gsap.fromTo(
                form,
                {
                    x: -5
                },
                {
                    x: 0,
                    duration: 0.35,
                    ease: "elastic.out(1, 0.4)"
                }
            );
        }

        return;
    }

    sendMessage(query);
});


/* =========================================================
   16. SUGGESTIONS
   ========================================================= */

document.querySelectorAll(".suggestions button").forEach(button => {
    button.addEventListener("click", () => {
        const prompt = button.dataset.prompt;

        if (!prompt) return;

        if (gsapReady && !prefersReducedMotion) {
            gsap.to(button, {
                scale: 0.96,
                duration: 0.12,
                yoyo: true,
                repeat: 1,
                ease: "power2.inOut"
            });
        }

        sendMessage(prompt);
    });
});


/* =========================================================
   17. NEW CHAT
   ========================================================= */

async function startNewChat() {
    closeMenu();

    if (state.requestController) {
        state.requestController.abort();
        state.requestController = null;
    }

    state.searching = false;

    if (gsapReady && !prefersReducedMotion) {
        await gsap.to(messages.children, {
            opacity: 0,
            y: -12,
            stagger: 0.025,
            duration: 0.2,
            ease: "power2.in"
        });

        await gsap.to(messages, {
            opacity: 0,
            duration: 0.18
        });
    }

    messages.innerHTML = "";

    messages.style.opacity = "";
    messages.style.transform = "";

    welcome.style.display = "";
    welcome.classList.remove("hidden");

    if (gsapReady && !prefersReducedMotion) {
        gsap.set(welcome, {
            opacity: 1,
            y: 0,
            scale: 1
        });

        animateWelcome();
    } else {
        welcome.style.opacity = "1";
        welcome.style.transform = "none";
    }

    chatArea.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    input.value = "";
    input.focus();
}

newChat.addEventListener("click", startNewChat);


/* =========================================================
   18. THEME ENGINE
   ========================================================= */

function updateTheme() {
    html.dataset.theme = state.theme;

    themeToggle.textContent =
        state.theme === "dark"
            ? "☀  Light mode"
            : "☾  Dark mode";

    localStorage.setItem("noir-theme", state.theme);
}

function toggleTheme() {
    const nextTheme =
        state.theme === "dark"
            ? "light"
            : "dark";

    if (gsapReady && !prefersReducedMotion) {
        gsap.to(document.body, {
            opacity: 0.94,
            duration: 0.12,
            yoyo: true,
            repeat: 1,
            onComplete: () => {
                state.theme = nextTheme;
                updateTheme();
            }
        });
    } else {
        state.theme = nextTheme;
        updateTheme();
    }
}

themeToggle.addEventListener("click", toggleTheme);


/* =========================================================
   18b. ACCOUNTS (sign in / sign up / sign out)
   Talks to /api/auth/* (backend/auth/index.js)
   ========================================================= */

const signinBtn = document.getElementById("signinBtn");
const authDialog = document.getElementById("authDialog");
const authForm = document.getElementById("authForm");
const authError = document.getElementById("authError");
const authSubmit = document.getElementById("authSubmit");

const authState = { user: null, mode: "login" };

async function authRequest(action, body) {
    const response = await fetch("/api/auth/" + action, {
        method: body ? "POST" : "GET",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success) {
        throw new Error(data.error || "Sign-in service is unavailable.");
    }

    return data;
}

function renderUser() {
    const user = authState.user;

    signinBtn.textContent = user ? "Sign out" : "Sign in";

    document.getElementById("avatar").textContent =
        (user ? user.name : "Guest").charAt(0).toUpperCase();
    document.getElementById("profileName").textContent =
        user ? user.name : "Guest User";
    document.getElementById("profileSub").textContent =
        user ? user.email : "Personal workspace";
}

function setAuthMode(mode) {
    const signup = mode === "signup";

    authState.mode = mode;

    document.getElementById("authTitle").textContent =
        signup ? "Create account" : "Sign in";
    document.getElementById("authSub").textContent = signup
        ? "Save your workspace and pick up where you left off."
        : "Welcome back. Pick up where you left off.";

    authSubmit.textContent = signup ? "Create account" : "Sign in";

    document.getElementById("authSwitch").textContent = signup
        ? "Already have an account? Sign in"
        : "New here? Create an account";

    document.getElementById("nameField").hidden = !signup;

    document.getElementById("authPassword").autocomplete =
        signup ? "new-password" : "current-password";

    authError.textContent = "";
}

signinBtn.addEventListener("click", async () => {
    if (authState.user) {
        try {
            await authRequest("logout", {});
        } catch (error) {
            console.warn("NOIR AI: logout failed", error);
        }

        authState.user = null;
        renderUser();
        return;
    }

    setAuthMode("login");
    authDialog.showModal();
    animateSheet(authDialog);
    document.getElementById("authEmail").focus();
});

document.getElementById("authSwitch").addEventListener("click", () => {
    setAuthMode(authState.mode === "login" ? "signup" : "login");
});

document.getElementById("authClose").addEventListener("click", () => {
    authDialog.close();
});

authDialog.addEventListener("click", event => {
    if (event.target === authDialog) authDialog.close();
});

authForm.addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;
    const name = document.getElementById("authName").value.trim();

    if (!email || !password) {
        authError.textContent = "Enter your email and password.";
        return;
    }

    authSubmit.disabled = true;
    authError.textContent = "";

    try {
        const payload = authState.mode === "signup"
            ? { name, email, password }
            : { email, password };

        const data = await authRequest(authState.mode, payload);

        authState.user = data.user;
        renderUser();

        authForm.reset();
        authDialog.close();

    } catch (error) {
        authError.textContent = error.message;

    } finally {
        authSubmit.disabled = false;
    }
});

async function loadSession() {
    try {
        const data = await authRequest("me");

        authState.user = data.user;
        renderUser();
    } catch {
        /* Backend auth not mounted yet: stay in guest mode. */
    }
}


/* =========================================================
   18c. INTRO (what NOIR AI is for) - first visit, reopen via About
   ========================================================= */

const INTRO_KEY = "noir-intro-seen";
const introTrack = document.getElementById("introTrack");
const introNext = document.getElementById("introNext");
const introDots = document.querySelectorAll("#introDots i");
const appShell = document.querySelector(".app");

let introPage = 0;

function setIntroPage(index) {
    const next = Math.max(0, Math.min(index, introDots.length - 1));
    const changed = next !== introPage;

    introPage = next;

    introDots.forEach((dot, i) => dot.classList.toggle("on", i === introPage));

    introNext.textContent =
        introPage === introDots.length - 1 ? "Get started" : "Continue";

    if (changed) animateIntroPage();
}

function openIntro() {
    document.documentElement.classList.remove("intro-done");
    appShell.inert = true;

    introTrack.scrollTo({ left: 0 });
    setIntroPage(0);
    animateIntroPage();
}

function closeIntro() {
    try {
        localStorage.setItem(INTRO_KEY, "1");
    } catch (error) {
        console.warn("NOIR AI: could not save intro state", error);
    }

    const finish = () => {
        document.documentElement.classList.add("intro-done");
        appShell.inert = false;

        if (gsapReady && !prefersReducedMotion) {
            gsap.set("#intro", { clearProps: "all" });
            initializeAnimations();
        }
    };

    if (gsapReady && !prefersReducedMotion) {
        gsap.to("#intro", {
            opacity: 0,
            scale: 1.06,
            duration: 0.5,
            ease: "power2.inOut",
            onComplete: finish
        });
    } else {
        finish();
    }
}

introTrack.addEventListener("scroll", () => {
    setIntroPage(Math.round(introTrack.scrollLeft / introTrack.clientWidth));
});

introNext.addEventListener("click", () => {
    if (introPage < introDots.length - 1) {
        introTrack.scrollTo({
            left: (introPage + 1) * introTrack.clientWidth,
            behavior: "smooth"
        });
    } else {
        closeIntro();
    }
});

document.getElementById("introSkip").addEventListener("click", closeIntro);

document.getElementById("aboutBtn").addEventListener("click", () => {
    closeMenu();
    openIntro();
});

if (!document.documentElement.classList.contains("intro-done")) {
    appShell.inert = true;
}


/* =========================================================
   18d. iOS MOTION (GSAP): springs, press feedback, sheets
   Every function is a no-op without GSAP or with reduced motion.
   ========================================================= */

function animateDrawer() {
    if (!gsapReady || prefersReducedMotion) return;

    gsap.from(
        ".sidebar .brand, .sidebar .new-chat, .sidebar .label, .sidebar .nav, " +
        ".sidebar .history > *, .sidebar .profile",
        {
            x: -18,
            opacity: 0,
            duration: 0.5,
            stagger: 0.03,
            ease: "power3.out",
            clearProps: "all"
        }
    );
}

function animateSheet(sheet) {
    if (!gsapReady || prefersReducedMotion) return;

    const mobile = isMobile();

    gsap.fromTo(
        sheet,
        mobile ? { yPercent: 100 } : { y: 30, scale: 0.94, opacity: 0 },
        mobile
            ? { yPercent: 0, duration: 0.6, ease: "power4.out" }
            : { y: 0, scale: 1, opacity: 1, duration: 0.55, ease: "back.out(1.4)" }
    );

    gsap.from(sheet.querySelectorAll(".auth-sub, .field, .auth-submit, .auth-switch"), {
        y: 14,
        opacity: 0,
        duration: 0.45,
        delay: 0.12,
        stagger: 0.05,
        ease: "power3.out"
    });
}

function animateIntroPage() {
    if (!gsapReady || prefersReducedMotion) return;

    const page = introTrack.children[introPage];

    if (!page) return;

    gsap.from(page.querySelectorAll(".intro-icon, h2, p, li"), {
        y: 28,
        scale: 0.96,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        overwrite: "auto"
    });
}

function initIOSMotion() {
    if (!gsapReady || prefersReducedMotion) return;

    const navbar = document.querySelector(".topbar");

    let pressed = null;
    let compact = false;

    /* Press feedback: quick squish, springy release */
    document.addEventListener("pointerdown", event => {
        pressed = event.target.closest("button, .book-card");

        if (!pressed || pressed.disabled) {
            pressed = null;
            return;
        }

        gsap.to(pressed, {
            scale: pressed.offsetWidth > 200 ? 0.975 : 0.93,
            duration: 0.14,
            ease: "power2.out",
            overwrite: "auto"
        });
    });

    const release = () => {
        if (!pressed) return;

        gsap.to(pressed, {
            scale: 1,
            duration: 0.6,
            ease: "elastic.out(1, 0.45)",
            overwrite: "auto"
        });

        pressed = null;
    };

    document.addEventListener("pointerup", release);
    document.addEventListener("pointercancel", release);

    /* Floating navbar tightens slightly once content scrolls under it */
    chatArea.addEventListener("scroll", () => {
        const now = chatArea.scrollTop > 12;

        if (now === compact) return;

        compact = now;
        navbar.classList.toggle("scrolled", now);

        gsap.to(navbar, {
            scale: now ? 0.965 : 1,
            duration: 0.5,
            ease: "back.out(1.7)",
            overwrite: "auto"
        });
    }, { passive: true });

    if (!document.documentElement.classList.contains("intro-done")) {
        animateIntroPage();
    }

    initMotionLibrary();
}


/* =========================================================
   18e. MOTION LIBRARY (data-driven GSAP)
   MOTION_MAP binds UI elements to named presets:
     enter: plays when the element appears (page load or added later)
     hover: pointer devices only, springs back on leave
     focus: lifts the field wrapper
   To add an animation, add a row: no other code needed.
   ========================================================= */

const MOTION_ENTER = {
    fadeUp: { y: 18 }, fadeDown: { y: -14 }, slideRight: { x: -16 }, slideLeft: { x: 16 },
    popIn: { scale: 0.5, ease: "back.out(2)" }, rise: { y: 26, scale: 0.96 },
    spinIn: { rotate: -120, scale: 0.4, ease: "back.out(1.6)" },
    stretchIn: { scaleX: 0, transformOrigin: "0% 50%" },
    dropIn: { y: -30, scale: 0.9, ease: "back.out(1.6)" },
    flipIn: { rotationX: -70, transformPerspective: 600 },
    swing: { rotate: 6, y: 10, transformOrigin: "50% 0%" },
    bounceIn: { y: 30, ease: "bounce.out" }, zoomIn: { scale: 0.88 }
};

const MOTION_HOVER = {
    lift: { y: -3 }, grow: { scale: 1.05 }, nudge: { x: 4 }, tilt: { rotate: -6, scale: 1.06 },
    spin: { rotate: 90 }, pop: { scale: 1.12 }, sway: { rotate: 4 }, float: { y: -2, scale: 1.02 }, dim: { opacity: 0.75 }
};

const MOTION_MAP = {
    ".brand": { enter: "slideRight" },
    ".brand-icon": { enter: "spinIn", hover: "spin" },
    ".new-chat": { enter: "fadeUp", hover: "grow" },
    ".sidebar .label": { enter: "fadeUp" },
    ".sidebar .nav": { enter: "slideRight", hover: "nudge" },
    ".history p": { enter: "fadeUp" },
    ".history-item": { hover: "nudge" },
    ".profile": { enter: "fadeUp", hover: "lift" },
    ".avatar": { enter: "popIn", hover: "tilt" },
    ".menu-btn": { enter: "popIn", hover: "pop" },
    ".signin": { hover: "grow" },
    ".welcome-icon": { hover: "tilt" },
    ".suggestions button": { hover: "lift" },
    ".suggestions button > span": { hover: "spin" },
    ".send-btn": { enter: "popIn", hover: "pop" },
    ".composer-hint": { enter: "fadeUp" },
    ".disclaimer": { enter: "fadeUp" },
    ".chip": { enter: "popIn", hover: "lift" },
    ".md pre": { enter: "flipIn" },
    ".md li": { enter: "slideRight" },
    ".md h2": { enter: "slideRight" },
    ".md h3": { enter: "slideRight" },
    ".md h4": { enter: "slideRight" },
    ".md blockquote": { enter: "slideRight" },
    ".md hr": { enter: "stretchIn" },
    ".book-card": { enter: "rise", hover: "lift" },
    ".cover": { hover: "grow" },
    ".book-card h3": { enter: "fadeUp" },
    ".book-card p": { enter: "fadeUp" },
    ".result-heading": { enter: "slideRight" },
    ".result-subtitle": { enter: "fadeUp" },
    ".loading": { enter: "swing" },
    ".auth h2": { enter: "dropIn" },
    ".field": { enter: "fadeUp" },
    ".field input": { focus: "lift" },
    ".auth-submit": { hover: "grow" },
    ".auth-switch": { hover: "nudge" },
    ".intro-skip": { hover: "grow" },
    ".intro-next": { hover: "grow" },
    ".intro-list span": { hover: "tilt" }
};

function motionEnter(el, name, delay) {
    const { ease = "power3.out", ...from } = MOTION_ENTER[name];

    gsap.fromTo(
        el,
        { opacity: 0, ...from },
        {
            opacity: 1, x: 0, y: 0, scale: 1, scaleX: 1, rotate: 0, rotationX: 0,
            duration: 0.65, delay, ease, overwrite: "auto"
        }
    );
}

function motionScan(root) {
    Object.entries(MOTION_MAP).forEach(([selector, rule]) => {
        if (!rule.enter) return;

        const found = [...(root.matches(selector) ? [root] : []), ...root.querySelectorAll(selector)];

        found.forEach((el, i) => motionEnter(el, rule.enter, Math.min(i, 10) * 0.04));
    });
}

function initMotionLibrary() {
    if (!gsapReady || prefersReducedMotion) return;

    motionScan(document.body);

    new MutationObserver(records => {
        records.forEach(record => record.addedNodes.forEach(node => {
            if (node.nodeType === 1) motionScan(node);
        }));
    }).observe(document.body, { childList: true, subtree: true });

    const reset = to => Object.fromEntries(
        Object.keys(to).map(key => [key, key === "scale" || key === "opacity" ? 1 : 0])
    );

    const withRule = (event, kind, handler) => document.addEventListener(event, e => {
        Object.entries(MOTION_MAP).forEach(([selector, rule]) => {
            if (!rule[kind]) return;

            const el = e.target.closest(selector);

            if (el && !el.disabled) handler(el, MOTION_HOVER[rule[kind]], e);
        });
    });

    if (window.matchMedia("(hover: hover)").matches) {
        withRule("pointerover", "hover", (el, to, e) => {
            if (el.contains(e.relatedTarget)) return;
            gsap.to(el, { ...to, duration: 0.35, ease: "power3.out", overwrite: "auto" });
        });

        withRule("pointerout", "hover", (el, to, e) => {
            if (el.contains(e.relatedTarget)) return;
            gsap.to(el, { ...reset(to), duration: 0.6, ease: "elastic.out(1, 0.55)", overwrite: "auto" });
        });
    }

    withRule("focusin", "focus", (el, to) =>
        gsap.to(el.parentElement, { ...to, duration: 0.35, ease: "power3.out" }));

    withRule("focusout", "focus", (el, to) =>
        gsap.to(el.parentElement, { ...reset(to), duration: 0.5, ease: "elastic.out(1, 0.6)" }));
}


/* =========================================================
   19. KEYBOARD SHORTCUTS
   ========================================================= */

document.addEventListener("keydown", event => {
    const isMac =
        navigator.platform.toUpperCase().includes("MAC");

    const modifier = isMac
        ? event.metaKey
        : event.ctrlKey;

    /* Ctrl + K / Cmd + K: Focus search */

    if (modifier && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.focus();
    }

    /* Escape: Close menu */

    if (event.key === "Escape") {
        closeMenu();
    }

    /* Ctrl + Shift + O: New chat */

    if (
        modifier &&
        event.shiftKey &&
        event.key.toLowerCase() === "o"
    ) {
        event.preventDefault();
        startNewChat();
    }
});


/* =========================================================
   20. INPUT INTERACTIONS
   ========================================================= */

input.addEventListener("focus", () => {
    if (!gsapReady || prefersReducedMotion) return;

    gsap.to(".composer", {
        y: -2,
        duration: 0.3,
        ease: "power2.out"
    });
});

input.addEventListener("blur", () => {
    if (!gsapReady || prefersReducedMotion) return;

    gsap.to(".composer", {
        y: 0,
        duration: 0.3,
        ease: "power2.out"
    });
});


/* =========================================================
   21. INITIALIZATION
   ========================================================= */

async function initializeNOIR() {
    gsapReady = await loadGSAP();

    if (gsapReady) {
        gsap.registerPlugin();

        gsap.defaults({
            ease: "power3.out"
        });

        console.log("NOIR: GSAP animation engine loaded.");
    } else {
        console.warn(
            "NOIR: GSAP unavailable. Using CSS fallback animations."
        );
    }

    state.theme = localStorage.getItem("noir-theme") || "dark";

    updateTheme();

    loadHistory();

    loadSession();

    initializeAnimations();

    initIOSMotion();

    closeMenu();

    console.log("NOIR AI initialized successfully.");
}

initializeNOIR();


/* =========================================================
   END OF NOIR AI
   ========================================================= */