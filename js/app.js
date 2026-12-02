document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover)').matches;

    /* ---------- Preloader ---------- */
    const preloader = document.getElementById('preloader');
    document.body.classList.add('loading');
    const hidePreloader = () => {
        preloader.classList.add('hide');
        document.body.classList.remove('loading');
    };
    window.addEventListener('load', () => setTimeout(hidePreloader, 500));
    setTimeout(hidePreloader, 3000); // jaga-jaga bila load lambat

    /* ---------- Tema gelap / terang ---------- */
    const root = document.documentElement;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const applyTheme = (t) => {
        root.setAttribute('data-theme', t);
        themeMeta.setAttribute('content', t === 'dark' ? '#060b1a' : '#f4f7fd');
    };
    applyTheme(root.getAttribute('data-theme') || 'light');
    document.getElementById('themeToggle').addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem('snet-theme', next); } catch (err) { /* penyimpanan diblokir */ }
    });
    const isLight = () => root.getAttribute('data-theme') === 'light';

    /* ---------- Cek area via WhatsApp ---------- */
    document.getElementById('areaCheck').addEventListener('submit', (e) => {
        e.preventDefault();
        const desa = document.getElementById('areaInput').value.trim();
        if (!desa) return;
        const msg = `Halo S.NET, apakah internet S.NET sudah tersedia di ${desa}, Pulau Morotai?`;
        window.open(`https://wa.me/6282321451749?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });

    /* ---------- Penghitung pengunjung ---------- */
    (() => {
        const bar = document.getElementById('visitorBar');
        if (!bar || location.protocol === 'file:') return;
        const fmt = (n) => n.toLocaleString('id-ID');
        const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jayapura' });
        let counted = false;
        try { counted = localStorage.getItem('snet-visit') === today; } catch (e) { }

        fetch('api/visitors.php', { method: counted ? 'GET' : 'POST', cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((d) => {
                if (typeof d.total !== 'number') return;
                try { localStorage.setItem('snet-visit', today); } catch (e) { }
                bar.hidden = false;
                const run = (id, val) => {
                    const el = document.getElementById(id);
                    const start = performance.now();
                    const step = (now) => {
                        const p = Math.min((now - start) / 1400, 1);
                        el.textContent = fmt(Math.round((1 - Math.pow(1 - p, 3)) * val));
                        if (p < 1) requestAnimationFrame(step);
                    };
                    requestAnimationFrame(step);
                };
                const obs = new IntersectionObserver(([e]) => {
                    if (!e.isIntersecting) return;
                    run('visitToday', d.today);
                    run('visitTotal', d.total);
                    obs.disconnect();
                });
                obs.observe(bar);
            })
            .catch(() => { /* PHP belum aktif: bar tetap tersembunyi */ });
    })();

    /* ---------- Tahun di footer ---------- */
    document.getElementById('year').textContent = new Date().getFullYear();

    /* ---------- Navbar, progress bar, back to top ---------- */
    const navbar = document.getElementById('navbar');
    const progress = document.getElementById('scrollProgress');
    const backTop = document.getElementById('backTop');
    const parallax = document.getElementById('heroParallax');

    const onScroll = () => {
        const y = window.scrollY;
        navbar.classList.toggle('scrolled', y > 40);
        backTop.classList.toggle('show', y > 600);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
        if (!reduceMotion && y < window.innerHeight) {
            parallax.style.transform = `translateY(${y * 0.3}px) scale(1.05)`;
        }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    /* ---------- Mobile menu ---------- */
    const menuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const setMenu = (open) => {
        mobileMenu.classList.toggle('active', open);
        menuBtn.classList.toggle('open', open);
        menuBtn.setAttribute('aria-expanded', open);
    };
    menuBtn.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('active')));
    document.querySelectorAll('.mobile-link').forEach((l) => l.addEventListener('click', () => setMenu(false)));

    /* ---------- Smooth scroll dengan offset navbar ---------- */
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
        a.addEventListener('click', (e) => {
            const id = a.getAttribute('href');
            if (id === '#') return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            const top = target.getBoundingClientRect().top + window.pageYOffset - 70;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });

    /* ---------- Link navbar aktif ---------- */
    const navLinks = document.querySelectorAll('.nav-links a');
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['home', 'features', 'pricing', 'area', 'owner', 'contact'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) sectionObserver.observe(el);
    });

    /* ---------- Efek mengetik di hero ---------- */
    const typingEl = document.getElementById('typingText');
    const words = ['Cepat', 'Stabil', 'Unlimited', 'Terjangkau', 'Sampai Pelosok'];
    if (!reduceMotion) {
        let w = 0, c = words[0].length, deleting = true;
        const type = () => {
            const word = words[w];
            c += deleting ? -1 : 1;
            typingEl.textContent = word.slice(0, c);
            let delay = deleting ? 55 : 95;
            if (!deleting && c === word.length) {
                delay = 1800;
                deleting = true;
            } else if (deleting && c === 0) {
                deleting = false;
                w = (w + 1) % words.length;
                delay = 300;
            }
            setTimeout(type, delay);
        };
        setTimeout(type, 2200);
    }

    /* ---------- Reveal on scroll ---------- */
    const reveals = document.querySelectorAll('.reveal');
    // beri delay bertingkat untuk elemen bersaudara
    reveals.forEach((el) => {
        const siblings = [...el.parentElement.children].filter((s) => s.classList.contains('reveal'));
        const idx = siblings.indexOf(el);
        if (idx > 0) el.style.setProperty('--d', `${idx * 0.12}s`);
    });
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    reveals.forEach((el) => revealObserver.observe(el));

    /* ---------- Counter angka ---------- */
    const animateCount = (el, target, duration = 1600, onUpdate) => {
        const start = performance.now();
        const step = (now) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = Math.round(eased * target);
            el.textContent = val;
            if (onUpdate) onUpdate(eased);
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            animateCount(el, parseInt(el.dataset.target, 10));
            counterObserver.unobserve(el);
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('.counter').forEach((el) => counterObserver.observe(el));

    /* ---------- Speedometer ---------- */
    const speedValue = document.getElementById('speedValue');
    const gaugeFill = document.getElementById('gaugeFill');
    const arcLen = 252;
    const runGauge = () => {
        animateCount(speedValue, 20, 2200, (p) => {
            gaugeFill.style.strokeDashoffset = arcLen - arcLen * 0.85 * p;
        });
    };
    setTimeout(runGauge, 900);
    // jarum sedikit "bergerak" agar terasa hidup
    if (!reduceMotion) {
        setInterval(() => {
            const jitter = 0.8 + Math.random() * 0.1;
            gaugeFill.style.strokeDashoffset = arcLen - arcLen * jitter;
            speedValue.textContent = Math.round(18 + Math.random() * 2.4);
        }, 2600);
    }

    /* ---------- Tilt 3D kartu ---------- */
    if (canHover && !reduceMotion) {
        document.querySelectorAll('.tilt').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5;
                const y = (e.clientY - r.top) / r.height - 0.5;
                card.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
            });
            card.addEventListener('mouseleave', () => { card.style.transform = ''; });
        });

        /* Tombol magnetik */
        document.querySelectorAll('.magnetic').forEach((btn) => {
            btn.addEventListener('mousemove', (e) => {
                const r = btn.getBoundingClientRect();
                const x = e.clientX - r.left - r.width / 2;
                const y = e.clientY - r.top - r.height / 2;
                btn.style.transform = `translate(${x * 0.2}px, ${y * 0.3}px)`;
            });
            btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
        });

        /* Glow kartu mengikuti kursor */
        document.querySelectorAll('.glow-card').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const r = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - r.left}px`);
                card.style.setProperty('--my', `${e.clientY - r.top}px`);
            });
        });

        /* Cahaya kursor */
        const glow = document.getElementById('cursorGlow');
        window.addEventListener('mousemove', (e) => {
            glow.classList.add('on');
            glow.style.transform = `translate(${e.clientX - 210}px, ${e.clientY - 210}px)`;
        }, { passive: true });
    }

    /* ---------- Nama Owner: animasi huruf + glitch ---------- */
    const ownerName = document.getElementById('ownerName');
    const text = ownerName.textContent.trim();
    ownerName.textContent = '';
    ownerName.setAttribute('aria-label', text);
    let i = 0;
    text.split(' ').forEach((word, wi) => {
        if (wi > 0) ownerName.appendChild(document.createTextNode(' '));
        const w = document.createElement('span');
        w.className = 'word';
        w.setAttribute('aria-hidden', 'true');
        [...word].forEach((ch) => {
            const s = document.createElement('span');
            s.className = 'char';
            s.style.setProperty('--i', i++);
            s.textContent = ch;
            w.appendChild(s);
        });
        ownerName.appendChild(w);
    });
    const ownerObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            ownerName.classList.add('animate');
            ownerObserver.disconnect();
            if (!reduceMotion) {
                setInterval(() => {
                    ownerName.classList.add('glitch');
                    setTimeout(() => ownerName.classList.remove('glitch'), 240);
                }, 3800);
            }
        });
    }, { threshold: 0.4 });
    ownerObserver.observe(ownerName);

    /* ---------- Canvas jaringan (partikel terhubung) ---------- */
    const canvas = document.getElementById('networkCanvas');
    const ctx = canvas.getContext('2d');
    let nodes = [];
    let W = 0, H = 0, dpr = 1;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = canvas.offsetWidth;
        H = canvas.offsetHeight;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.min(Math.floor((W * H) / 16000), 90);
        nodes = Array.from({ length: count }, () => ({
            x: Math.random() * W,
            y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.45,
            vy: (Math.random() - 0.5) * 0.45,
            r: Math.random() * 1.8 + 0.8,
            red: Math.random() < 0.15,
        }));
    };

    const hero = document.getElementById('home');
    hero.addEventListener('mousemove', (e) => {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });

    let heroVisible = true;
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(hero);

    const LINK = 130;
    const draw = () => {
        if (heroVisible) {
            ctx.clearRect(0, 0, W, H);
            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                n.x += n.vx;
                n.y += n.vy;
                if (n.x < 0 || n.x > W) n.vx *= -1;
                if (n.y < 0 || n.y > H) n.vy *= -1;

                // tarik ringan ke kursor
                const mdx = mouse.x - n.x, mdy = mouse.y - n.y;
                const md = Math.hypot(mdx, mdy);
                if (md < 180) {
                    n.x += mdx * 0.004;
                    n.y += mdy * 0.004;
                }

                for (let j = i + 1; j < nodes.length; j++) {
                    const m = nodes[j];
                    const d = Math.hypot(n.x - m.x, n.y - m.y);
                    if (d < LINK) {
                        ctx.strokeStyle = isLight()
                            ? `rgba(37,99,235,${(1 - d / LINK) * 0.22})`
                            : `rgba(96,165,250,${(1 - d / LINK) * 0.35})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(m.x, m.y);
                        ctx.stroke();
                    }
                }
                if (md < 180) {
                    ctx.strokeStyle = isLight()
                        ? `rgba(8,145,178,${(1 - md / 180) * 0.5})`
                        : `rgba(34,211,238,${(1 - md / 180) * 0.6})`;
                    ctx.beginPath();
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
                ctx.fillStyle = n.red
                    ? 'rgba(239,68,68,0.85)'
                    : (isLight() ? 'rgba(37,99,235,0.6)' : 'rgba(147,197,253,0.95)');
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        requestAnimationFrame(draw);
    };

    resize();
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 150);
    });
    if (!reduceMotion) requestAnimationFrame(draw);
});
