/* =========================================================
   I.E. JOSÉ SANTOS FIGUEROA
   MAIN.JS
   Mejorado para Alto Rendimiento (Premium)
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    /* =====================================================
       ELEMENTOS PRINCIPALES
    ====================================================== */
    const body = document.body;
    const preloader = document.getElementById("preloader");
    const navbar = document.getElementById("mainNavbar");
    const backToTop = document.getElementById("backToTop");
    const currentYear = document.getElementById("currentYear");
    
    const navLinks = Array.from(document.querySelectorAll(".navbar .nav-link"));
    const sections = Array.from(document.querySelectorAll("header[id], section[id]"));
    const statNumbers = Array.from(document.querySelectorAll(".stat-number"));

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* =====================================================
       PRELOADER
    ====================================================== */
    const hidePreloader = () => {
        setTimeout(() => {
            preloader?.classList.add("hidden");
            body.classList.add("page-loaded");
        }, 500);
    };

    if (document.readyState === 'complete') {
        hidePreloader();
    } else {
        window.addEventListener("load", hidePreloader);
    }

    /* =====================================================
       AÑO AUTOMÁTICO
    ====================================================== */
    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    /* =====================================================
       HELPERS: CERRAR MENÚ MÓVIL
    ====================================================== */
    const closeMobileMenu = () => {
        const navbarCollapse = document.getElementById("mainMenu");
        if (navbarCollapse?.classList.contains("show")) {
            // Asegurar que Bootstrap esté definido antes de llamar
            if (typeof bootstrap !== 'undefined') {
                const collapse = bootstrap.Collapse.getInstance(navbarCollapse);
                collapse?.hide();
            }
        }
    };

    /* =====================================================
       NAVEGACIÓN SUAVE (SMOOTH SCROLL)
    ====================================================== */
    const internalLinks = document.querySelectorAll('a[href^="#"]');

    internalLinks.forEach(link => {
        link.addEventListener("click", event => {
            const targetId = link.getAttribute("href");
            
            if (!targetId || targetId === "#" || targetId.length <= 1) return;

            const target = document.querySelector(targetId);
            if (!target) return;

            event.preventDefault();

            const navbarHeight = navbar ? navbar.offsetHeight : 80;
            const extraOffset = 25;
            const targetPosition = target.getBoundingClientRect().top + window.scrollY - navbarHeight - extraOffset;

            window.scrollTo({
                top: Math.max(0, targetPosition),
                behavior: "smooth"
            });

            closeMobileMenu();
        });
    });

    /* =====================================================
       BOTÓN VOLVER ARRIBA
    ====================================================== */
    backToTop?.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    /* =====================================================
       FUNCIONES DE SCROLL (Agrupadas por rendimiento)
    ====================================================== */
    const handleNavbar = (scrollY) => {
        if (!navbar) return;
        if (scrollY > 40) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    };

    const handleBackToTop = (scrollY) => {
        if (!backToTop) return;
        if (scrollY > 500) {
            backToTop.classList.add("visible");
        } else {
            backToTop.classList.remove("visible");
        }
    };

    const updateActiveSection = (scrollY) => {
        if (!sections.length || !navLinks.length) return;

        const scrollPosition = scrollY + (navbar ? navbar.offsetHeight : 80) + 150;
        let currentSection = "inicio";

        sections.forEach(section => {
            if (section.offsetTop <= scrollPosition) {
                currentSection = section.id;
            }
        });

        navLinks.forEach(link => {
            link.classList.remove("active");
            if (link.getAttribute("href") === `#${currentSection}`) {
                link.classList.add("active");
            }
        });
    };

    const updateHeroParallax = (scrollY) => {
        if (prefersReducedMotion.matches) return;
        
        const heroBackground = document.querySelector(".hero-background img");
        const heroWatermark = document.querySelector(".hero-watermark");

        if (scrollY < window.innerHeight) {
            if (heroBackground) heroBackground.style.transform = `translateY(${scrollY * 0.08}px) scale(1.04)`;
            if (heroWatermark) heroWatermark.style.transform = `translateY(${scrollY * 0.04}px)`;
        }
    };

    // Bucle de renderizado único para todos los eventos de Scroll (High Performance)
    let ticking = false;
    window.addEventListener("scroll", () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scrollY = window.scrollY;
                handleNavbar(scrollY);
                handleBackToTop(scrollY);
                updateActiveSection(scrollY);
                updateHeroParallax(scrollY);
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    /* =====================================================
       ANIMACIONES REVEAL (IntersectionObserver)
    ====================================================== */
    const revealElements = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("active");
                    observer.unobserve(entry.target);
                }
            });
        }, { 
            threshold: 0.12, 
            rootMargin: "0px 0px -50px 0px" 
        });

        revealElements.forEach(element => revealObserver.observe(element));
    } else {
        // Fallback navegadores muy antiguos
        revealElements.forEach(element => element.classList.add("active"));
    }

    /* =====================================================
       ANIMACIÓN DE NÚMEROS ESTADÍSTICOS (IntersectionObserver)
    ====================================================== */
    const startNumberAnimation = (stat) => {
        const value = stat.textContent.trim();
        // Solo animar si contiene exclusivamente números
        if (!/^\d+$/.test(value)) return;

        const finalValue = parseInt(value, 10);
        const duration = 1500; // Un poco más largo para sentirse más suave
        const startTime = performance.now();

        const updateNumber = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Función de easing tipo Apple (easeOutCubic)
            const ease = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.floor(finalValue * ease);

            stat.textContent = currentValue;

            if (progress < 1) {
                requestAnimationFrame(updateNumber);
            } else {
                stat.textContent = finalValue;
            }
        };

        requestAnimationFrame(updateNumber);
    };

    if ("IntersectionObserver" in window && statNumbers.length > 0) {
        const statsObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !prefersReducedMotion.matches) {
                    startNumberAnimation(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 }); // Inicia cuando el número está al menos a la mitad de la pantalla

        statNumbers.forEach(stat => statsObserver.observe(stat));
    }

    /* =====================================================
       EFECTO HOVER EN TARJETAS (CSS VARIABLES)
    ====================================================== */
    const cards = document.querySelectorAll(
        ".education-card, .activity-card, .contact-card, .info-card, .mission-card"
    );

    cards.forEach(card => {
        card.addEventListener("mouseenter", () => card.style.setProperty("--card-hover", "1"));
        card.addEventListener("mouseleave", () => card.style.setProperty("--card-hover", "0"));
    });

    /* =====================================================
       EVENTOS ADICIONALES (Resize, Escape)
    ====================================================== */
    window.addEventListener("resize", () => {
        if (window.innerWidth >= 992) closeMobileMenu();
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeMobileMenu();
    });

    /* =====================================================
       ESTADO INICIAL DE REDUCED MOTION
    ====================================================== */
    if (prefersReducedMotion.matches) {
        const heroBackground = document.querySelector(".hero-background img");
        const heroWatermark = document.querySelector(".hero-watermark");
        if (heroBackground) heroBackground.style.transform = "none";
        if (heroWatermark) heroWatermark.style.transform = "none";
    }

    /* =====================================================
       INICIALIZACIÓN INMEDIATA
    ====================================================== */
    const initialScrollY = window.scrollY;
    handleNavbar(initialScrollY);
    handleBackToTop(initialScrollY);
    updateActiveSection(initialScrollY);
});