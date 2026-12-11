(() => {
    const root = document.documentElement;
    const header = document.querySelector('.site-header');
    const themeToggle = document.getElementById('themeToggle');
    const menuToggle = document.getElementById('menuToggle');
    const mobileNav = document.getElementById('mobileNav');
    const navLinks = Array.from(document.querySelectorAll('.nav-desktop .nav-link'));
    const mobileLinks = Array.from(document.querySelectorAll('.mobile-nav-link'));

    // 1. Header elevation on scroll
    const syncHeaderState = () => {
        if (!header) return;
        header.classList.toggle('scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', syncHeaderState, { passive: true });
    syncHeaderState();

    // 2. Light / Dark theme toggle
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const isDark = root.getAttribute('data-theme') === 'dark';
            if (isDark) {
                root.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
            } else {
                root.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
            }
        });
    }

    // 3. Mobile navigation drawer
    const setMobileNav = (open) => {
        if (!menuToggle || !mobileNav) return;
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        mobileNav.hidden = !open;
    };

    if (menuToggle && mobileNav) {
        menuToggle.addEventListener('click', () => {
            const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
            setMobileNav(!isOpen);
        });

        mobileLinks.forEach((link) => {
            link.addEventListener('click', () => setMobileNav(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !mobileNav.hidden) {
                setMobileNav(false);
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 720 && !mobileNav.hidden) {
                setMobileNav(false);
            }
        });
    }

    // 4. Scroll-spy for desktop navigation
    const sectionIds = navLinks
        .map((link) => link.getAttribute('href'))
        .filter((href) => href && href.startsWith('#'))
        .map((href) => href.slice(1));

    const trackedSections = sectionIds
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    const updateActiveNav = () => {
        if (!trackedSections.length) return;
        const offset = 140;
        let currentId = '';

        for (const section of trackedSections) {
            if (window.scrollY >= section.offsetTop - offset) {
                currentId = section.id;
            }
        }

        navLinks.forEach((link) => {
            const active = link.getAttribute('href') === `#${currentId}`;
            link.classList.toggle('active', active);
        });
    };

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();

    // 5. Subtle scroll reveal with reduced-motion fallback
    const revealEls = Array.from(document.querySelectorAll('.reveal'));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
        );

        revealEls.forEach((el) => revealObserver.observe(el));
    }

    // 6. One-click copy email
    const copyButtons = document.querySelectorAll('.copy-email-btn');
    copyButtons.forEach((btn) => {
        const label = btn.querySelector('.copy-label');
        const originalText = label ? label.textContent : '';
        let timer = null;

        btn.addEventListener('click', async () => {
            const email = btn.getAttribute('data-email');
            if (!email) return;

            try {
                await navigator.clipboard.writeText(email);
            } catch {
                const input = document.createElement('textarea');
                input.value = email;
                input.style.position = 'fixed';
                input.style.opacity = '0';
                document.body.appendChild(input);
                input.select();
                document.execCommand('copy');
                document.body.removeChild(input);
            }

            if (label) {
                label.textContent = 'Copied!';
                clearTimeout(timer);
                timer = setTimeout(() => {
                    label.textContent = originalText;
                }, 1800);
            }
        });
    });
})();
