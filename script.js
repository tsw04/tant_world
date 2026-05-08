(function() {

    /* ========== WELCOME SCREEN ========== */
    var welcomeScreen = document.getElementById('welcomeScreen');
    var welcomeBtn = document.getElementById('welcomeBtn');
    var loader = document.getElementById('pageLoader');
    var pageReady = false;

    window.addEventListener('load', function() {
        pageReady = true;
    });

    welcomeBtn.addEventListener('click', function() {
        welcomeScreen.classList.add('exit');
        document.body.style.overflow = 'hidden';
        window.scrollTo(0, 0);
        setTimeout(function() {
            welcomeScreen.classList.add('hidden');
            if (pageReady) {
                setTimeout(function() {
                    loader.classList.add('hidden');
                    document.body.style.overflow = '';
                    window.scrollTo(0, 120);
                }, 1200);
            } else {
                window.addEventListener('load', function() {
                    setTimeout(function() {
                        loader.classList.add('hidden');
                        document.body.style.overflow = '';
                        window.scrollTo(0, 120);
                    }, 1200);
                }, { once: true });
            }
        }, 700);
    });
    document.body.style.overflow = 'hidden';

    /* ========== PARTICLES CANVAS ========== */
    var canvas = document.getElementById('particles');
    var ctx = canvas.getContext('2d');
    var particles = [];
    var dataNodes = [];
    var mouse = { x: null, y: null, radius: 120 };
    var particleCount = 50;
    var maxDistance = 140;
    var scrollY = 0;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    function randomBetween(a, b) {
        return a + Math.random() * (b - a);
    }

    var Particle = function(id) {
        this.id = id;
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = randomBetween(-0.5, 0.5);
        this.vy = randomBetween(-0.5, 0.5);
        this.size = randomBetween(1, 2.5);
        this.opacity = randomBetween(0.15, 0.6);
        this.opacitySpeed = randomBetween(0.002, 0.006);
        this.opacityDir = 1;
    };

    Particle.prototype.update = function() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < -20) this.x = canvas.width + 20;
        if (this.x > canvas.width + 20) this.x = -20;
        if (this.y < -20) this.y = canvas.height + 20;
        if (this.y > canvas.height + 20) this.y = -20;
        this.opacity += this.opacitySpeed * this.opacityDir;
        if (this.opacity >= 0.6) this.opacityDir = -1;
        if (this.opacity <= 0.1) this.opacityDir = 1;
    };

    Particle.prototype.draw = function() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 189, 248, ' + this.opacity + ')';
        ctx.fill();
    };

    for (var i = 0; i < particleCount; i++) {
        particles.push(new Particle(i));
    }

    var dataChars = ['0', '1', 'SELECT', 'FROM', 'WHERE', 'JOIN', 'SUM', 'AVG',
        '\u03c0', '\u03a3', '\u03bc', '\u03c3', '\u222b', '\u2202', '\u221e', '{}', '()'];

    var DataNode = function() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vy = randomBetween(0.1, 0.4);
        this.opacity = randomBetween(0.04, 0.12);
        this.text = dataChars[Math.floor(Math.random() * dataChars.length)];
        this.size = randomBetween(8, 16);
    };

    DataNode.prototype.update = function() {
        this.y += this.vy;
        if (this.y > canvas.height + 50) {
            this.y = -50;
            this.x = Math.random() * canvas.width;
            this.text = dataChars[Math.floor(Math.random() * dataChars.length)];
        }
    };

    DataNode.prototype.draw = function() {
        ctx.font = 'bold ' + this.size + 'px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(56, 189, 248, ' + this.opacity + ')';
        ctx.fillText(this.text, this.x, this.y);
    };

    for (var i = 0; i < 25; i++) {
        dataNodes.push(new DataNode());
    }

    function drawLines(p) {
        for (var j = p.id + 1; j < particles.length; j++) {
            var p2 = particles[j];
            var dx = p.x - p2.x;
            var dy = p.y - p2.y;
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < maxDistance) {
                var alpha = (1 - dist / maxDistance) * 0.08;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = 'rgba(56, 189, 248, ' + alpha + ')';
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }
        }
    }

    window.addEventListener('mousemove', function(e) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    window.addEventListener('mouseleave', function() {
        mouse.x = null;
        mouse.y = null;
    });

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (var i = 0; i < particles.length; i++) {
            var p = particles[i];
            if (mouse.x !== null && mouse.y !== null) {
                var dmx = p.x - mouse.x;
                var dmy = p.y - mouse.y;
                var mouseDist = Math.sqrt(dmx * dmx + dmy * dmy);
                if (mouseDist < mouse.radius) {
                    var force = (1 - mouseDist / mouse.radius) * 0.6;
                    p.vx += (dmx / mouseDist) * force;
                    p.vy += (dmy / mouseDist) * force;
                }
            }
            p.update();
            p.draw();
            drawLines(p);
        }

        for (var i = 0; i < dataNodes.length; i++) {
            dataNodes[i].update();
            dataNodes[i].draw();
        }

        var speedLimit = 2;
        for (var i = 0; i < particles.length; i++) {
            var speed = Math.sqrt(particles[i].vx * particles[i].vx + particles[i].vy * particles[i].vy);
            if (speed > speedLimit) {
                particles[i].vx = (particles[i].vx / speed) * speedLimit;
                particles[i].vy = (particles[i].vy / speed) * speedLimit;
            }
        }

        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    /* ========== SCROLL PROGRESS BAR ========== */
    var progressBar = document.getElementById('progressBar');
    window.addEventListener('scroll', function() {
        scrollY = window.scrollY;
        var docH = document.documentElement.scrollHeight - window.innerHeight;
        var progress = docH > 0 ? (scrollY / docH) * 100 : 0;
        progressBar.style.width = progress + '%';
    });

    /* ========== NAVBAR SCROLL ========== */
    var navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', function() {
        if (scrollY > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    /* ========== PROJECT FILTER ========== */
    var filterBtns = document.querySelectorAll('.filter-btn');
    var projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            filterBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            var filter = btn.getAttribute('data-filter');
            projectCards.forEach(function(card, index) {
                card.style.animation = 'none';
                card.offsetHeight;
                if (filter === 'all' || card.getAttribute('data-category') === filter) {
                    card.classList.remove('hidden');
                    card.style.animation = 'fadeInUp 0.5s ' + (index * 0.05) + 's ease both';
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    /* ========== 3D CARD TILT ========== */
    projectCards.forEach(function(card) {
        card.addEventListener('mousemove', function(e) {
            var rect = card.getBoundingClientRect();
            var x = e.clientX - rect.left;
            var y = e.clientY - rect.top;
            var centerX = rect.width / 2;
            var centerY = rect.height / 2;
            var rotateX = ((y - centerY) / centerY) * -8;
            var rotateY = ((x - centerX) / centerX) * 8;
            card.style.transform = 'perspective(1200px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) translateY(-6px)';
            var glowX = (x / rect.width) * 100;
            var glowY = (y / rect.height) * 100;
            card.style.setProperty('--x', glowX + '%');
            card.style.setProperty('--y', glowY + '%');
        });
        card.addEventListener('mouseleave', function() {
            card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(0px)';
            card.style.setProperty('--x', '50%');
            card.style.setProperty('--y', '50%');
        });
    });

    /* ========== STATS COUNTER ========== */
    var statNumbers = document.querySelectorAll('.stat-number');
    var statsCounted = false;

    function animateStats() {
        if (statsCounted) return;
        var heroStats = document.querySelector('.hero-stats');
        if (!heroStats) return;
        var rect = heroStats.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.9) {
            statsCounted = true;
            statNumbers.forEach(function(stat) {
                var target = parseInt(stat.getAttribute('data-count'), 10);
                var current = 0;
                var increment = target / 40;
                var timer = setInterval(function() {
                    current += increment;
                    if (current >= target) { current = target; clearInterval(timer); }
                    stat.textContent = Math.floor(current);
                }, 30);
            });
        }
    }

    /* ========== SCROLL REVEAL ========== */
    var revealElements = document.querySelectorAll('.section-header, .project-card, .about-container, .contact-icons');
    revealElements.forEach(function(el) {
        el.classList.add('reveal');
    });

    function revealOnScroll() {
        revealElements.forEach(function(el) {
            var rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.85) {
                el.classList.add('visible');
            }
        });
    }

    /* ========== CONTACT MODAL ========== */
    var contactModal = document.getElementById('contactModal');
    var cmIconBox = document.getElementById('cmIconBox');
    var cmTitle = document.getElementById('cmTitle');
    var cmSubtitle = document.getElementById('cmSubtitle');
    var cmLabel = document.getElementById('cmLabel');
    var cmValue = document.getElementById('cmValue');
    var cmCopyBtn = document.getElementById('cmCopyBtn');
    var cmQrSection = document.getElementById('cmQrSection');
    var cmClose = contactModal.querySelector('.cm-close-btn');
    var cmOverlay = contactModal.querySelector('.modal-overlay');

    var contactData = {
        wechat: {
            icon: '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z"/></svg>',
            title: '\u5FAE\u4FE1',
            subtitle: 'WECHAT_CHANNEL_ACTIVE',
            label: 'ACCESS_IDENTIFIER',
            value: 'tanshuwei1025',
            showQr: true,
            qrImg: 'qr-wechat.png',
            qrLabel: '\u626B\u7801\u52A0\u5FAE\u4FE1'
        },
        qq: {
            icon: '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M21.395 15.035a40 40 0 0 0-.803-2.264l-1.079-2.695c.001-.032.014-.562.014-.836C19.526 4.632 17.351 0 12 0S4.474 4.632 4.474 9.241c0 .274.013.804.014.836l-1.08 2.695a39 39 0 0 0-.802 2.264c-1.021 3.283-.69 4.643-.438 4.673.54.065 2.103-2.472 2.103-2.472 0 1.469.756 3.387 2.394 4.771-.612.188-1.363.479-1.845.835-.434.32-.379.646-.301.778.343.578 5.883.369 7.482.189 1.6.18 7.14.389 7.483-.189.078-.132.132-.458-.301-.778-.483-.356-1.233-.646-1.846-.836 1.637-1.384 2.393-3.302 2.393-4.771 0 0 1.563 2.537 2.103 2.472.251-.03.581-1.39-.438-4.673"/></svg>',
            title: 'QQ',
            subtitle: 'QQ_CHANNEL_ACTIVE',
            label: 'ACCESS_IDENTIFIER',
            value: '3384039407',
            showQr: true,
            qrImg: 'qr-qq.png',
            qrLabel: '\u626B\u7801\u52A0QQ'
        },
        douyin: {
            icon: '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>',
            title: '\u6296\u97F3',
            subtitle: 'DOUYIN_CHANNEL_ACTIVE',
            label: 'ACCESS_IDENTIFIER',
            value: '75325799261',
            showQr: true,
            qrImg: 'qr-douyin.png',
            qrLabel: '\u626B\u7801\u52A0\u6296\u97F3'
        },
        email: {
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 4L12 13 2 4"/></svg>',
            title: 'QQ\u90AE\u7BB1',
            subtitle: 'EMAIL_CHANNEL_ACTIVE',
            label: 'ACCESS_IDENTIFIER',
            value: 'shuweit7@gmail.com',
            showQr: false,
            qrImg: '',
            qrLabel: ''
        },
        github: {
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22"/></svg>',
            title: 'GitHub',
            subtitle: 'GITHUB_CHANNEL_ACTIVE',
            label: 'ACCESS_IDENTIFIER',
            value: 'https://github.com/tsw04',
            showQr: false,
            qrImg: '',
            qrLabel: ''
        }
    };

    function openContactModal(contactType) {
        var data = contactData[contactType];
        if (!data) return;

        cmIconBox.innerHTML = data.icon;
        cmTitle.textContent = data.title;
        cmSubtitle.textContent = data.subtitle;
        cmLabel.textContent = data.label;
        cmValue.textContent = data.value;
        cmCopyBtn.classList.remove('copied');
        cmCopyBtn.querySelector('svg').innerHTML = '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>';

        if (data.showQr) {
            cmQrSection.style.display = '';
            document.getElementById('cmQrImg').src = data.qrImg || '';
            document.getElementById('cmQrLabel').textContent = data.qrLabel || '';
        } else {
            cmQrSection.style.display = 'none';
        }

        contactModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeContactModal() {
        contactModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    cmClose.addEventListener('click', closeContactModal);
    cmOverlay.addEventListener('click', closeContactModal);

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && contactModal.classList.contains('active')) {
            closeContactModal();
        }
    });

    var contactIconCards = document.querySelectorAll('.contact-icon-card');
    contactIconCards.forEach(function(card) {
        card.addEventListener('click', function() {
            var contactType = card.getAttribute('data-contact');
            if (contactType) openContactModal(contactType);
        });
    });

    cmCopyBtn.addEventListener('click', function() {
        var text = cmValue.textContent;
        if (!text) return;
        navigator.clipboard.writeText(text).then(function() {
            cmCopyBtn.classList.add('copied');
            cmCopyBtn.querySelector('svg').innerHTML = '<polyline points="20 6 9 17 4 12"/>';
            setTimeout(function() {
                cmCopyBtn.classList.remove('copied');
                cmCopyBtn.querySelector('svg').innerHTML = '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>';
            }, 2000);
        }).catch(function() {
            var textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            cmCopyBtn.classList.add('copied');
            cmCopyBtn.querySelector('svg').innerHTML = '<polyline points="20 6 9 17 4 12"/>';
            setTimeout(function() {
                cmCopyBtn.classList.remove('copied');
                cmCopyBtn.querySelector('svg').innerHTML = '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>';
            }, 2000);
        });
    });

    /* ========== HERO PARALLAX ========== */
    var heroContent = document.querySelector('.hero-content');
    var currentParallax = 0;
    var targetParallax = 0;

    function lerpParallax() {
        currentParallax += (targetParallax - currentParallax) * 0.08;
        heroContent.style.transform = 'translateY(' + currentParallax + 'px)';
        requestAnimationFrame(lerpParallax);
    }
    if (heroContent) lerpParallax();

    window.addEventListener('scroll', function() {
        animateStats();
        revealOnScroll();
        if (heroContent && scrollY < window.innerHeight) {
            targetParallax = scrollY * 0.25;
        }
    });

    revealOnScroll();
    animateStats();

    /* ========== SMOOTH ANCHOR SCROLL ========== */
    document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
        anchor.addEventListener('click', function(e) {
            var targetId = this.getAttribute('href');
            if (targetId === '#') return;
            var target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                var offset = 80;
                var position = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({ top: position, behavior: 'smooth' });
            }
        });
    });

    /* ========== PROJECT DETAIL MODAL ========== */
    var modal = document.getElementById('projectModal');
    var modalBody = modal.querySelector('.modal-body');
    var modalClose = modal.querySelector('.modal-close');
    var modalOverlay = modal.querySelector('.modal-overlay');

    var projectData = {
        'mysql': {
            icon: '\uD83D\uDDC4\uFE0F',
            title: 'MySQL \u6570\u636E\u5E93\u7BA1\u7406\u4E0E\u4F18\u5316',
            subtitle: 'SQL \u00B7 \u7D22\u5F15\u4F18\u5316 \u00B7 \u5B58\u50A8\u8FC7\u7A0B',
            desc: '\u7CBE\u901A MySQL \u6570\u636E\u5E93\u8BBE\u8BA1\u4E0E\u7BA1\u7406\uFF0C\u638C\u63E1\u590D\u6742 SQL \u67E5\u8BE2\u3001\u7D22\u5F15\u4F18\u5316\u3001\u5B58\u50A8\u8FC7\u7A0B\u4E0E\u89E6\u53D1\u5668\u3001\u4E8B\u52A1\u7BA1\u7406\u3001\u4E3B\u4ECE\u590D\u5236\u7B49\u6838\u5FC3\u6280\u672F\u3002\u80FD\u591F\u8BBE\u8BA1\u9AD8\u6027\u80FD\u6570\u636E\u5E93\u67B6\u6784\uFF0C\u89E3\u51B3\u6D77\u91CF\u6570\u636E\u5B58\u50A8\u4E0E\u67E5\u8BE2\u7684\u5B9E\u9645\u95EE\u9898\u3002',
            tech: ['SQL', '\u7D22\u5F15\u4F18\u5316', '\u5B58\u50A8\u8FC7\u7A0B', '\u89E6\u53D1\u5668', '\u4E3B\u4ECE\u590D\u5236', '\u4E8B\u52A1\u7BA1\u7406'],
            features: [
                '\u590D\u6742\u591A\u8868\u8054\u8868\u67E5\u8BE2\u4E0E\u5B50\u67E5\u8BE2\u4F18\u5316',
                '\u7D22\u5F15\u8BBE\u8BA1\u4E0E\u6027\u80FD\u8C03\u4F18\uFF08B-Tree\u3001\u5168\u6587\u7D22\u5F15\uFF09',
                '\u5B58\u50A8\u8FC7\u7A0B\u4E0E\u81EA\u5B9A\u4E49\u51FD\u6570\u7F16\u5199',
                '\u6570\u636E\u5907\u4EFD\u4E0E\u6062\u590D\u7B56\u7565',
                '\u9AD8\u53EF\u7528\u67B6\u6784\u8BBE\u8BA1\u4E0E\u8BFB\u5199\u5206\u79BB'
            ],
            links: [
                { text: '\u67E5\u770B\u793A\u4F8B SQL', href: '#', type: 'primary' },
                { text: '\u67E5\u770B\u9879\u76EE\u6587\u6863', href: '#', type: 'outline' }
            ]
        },
        'mysql-2': {
            icon: '\uD83D\uDD0D',
            title: '\u5343\u4E07\u7EA7\u6570\u636E\u6027\u80FD\u8C03\u4F18',
            subtitle: '\u6162\u67E5\u8BE2\u4F18\u5316 \u00B7 \u5206\u5E93\u5206\u8868 \u00B7 Redis',
            desc: '\u9488\u5BF9\u5343\u4E07\u7EA7\u6570\u636E\u8868\u7684\u67E5\u8BE2\u6027\u80FD\u4F18\u5316\u5B9E\u8DF5\uFF0C\u5305\u62EC\u6162\u67E5\u8BE2\u5206\u6790\u3001\u5206\u5E93\u5206\u8868\u7B56\u7565\u8BBE\u8BA1\u4E0E\u591A\u7EA7\u7F13\u5B58\u67B6\u6784\u3002\u5B9E\u73B0\u4E86\u67E5\u8BE2\u54CD\u5E94\u65F6\u95F4\u4ECE\u6570\u5341\u79D2\u964D\u81F3\u6BEB\u79D2\u7EA7\u522B\u3002',
            tech: ['\u6162\u67E5\u8BE2\u4F18\u5316', '\u5206\u5E93\u5206\u8868', 'Redis', 'MyCat', '\u8BFB\u5199\u5206\u79BB'],
            features: [
                '\u6162\u67E5\u8BE2\u65E5\u5FD7\u5206\u6790\u4E0E\u6267\u884C\u8BA1\u5212\u8BCA\u65AD',
                '\u6C34\u5E73\u5206\u5E93\u5206\u8868\u7B56\u7565\u8BBE\u8BA1\u4E0E\u8FC1\u79FB',
                '\u591A\u7EA7\u7F13\u5B58\u4F53\u7CFB\u67B6\u6784\u8BBE\u8BA1\uFF08\u672C\u5730\u7F13\u5B58 + Redis\uFF09',
                '\u4E3B\u4ECE\u590D\u5236\u4E0E\u8BFB\u5199\u5206\u79BB\u5B9E\u6218',
                '\u5B9A\u65F6\u6570\u636E\u5F52\u6863\u4E0E\u6E05\u7406\u7B56\u7565'
            ],
            links: [
                { text: '\u67E5\u770B\u4F18\u5316\u65B9\u6848', href: '#', type: 'primary' },
                { text: '\u67E5\u770B\u6027\u80FD\u62A5\u544A', href: '#', type: 'outline' }
            ]
        },
        'python-da': {
            icon: '\uD83D\uDC0D',
            title: 'Python \u6570\u636E\u5206\u6790\u4E0E\u6316\u6398',
            subtitle: 'Pandas \u00B7 NumPy \u00B7 Matplotlib \u00B7 Seaborn',
            desc: '\u4F7F\u7528 Python \u751F\u6001\u5DE5\u5177\u94FE\u8FDB\u884C\u6570\u636E\u6E05\u6D17\u3001\u63A2\u7D22\u6027\u5206\u6790\u4E0E\u7EDF\u8BA1\u5EFA\u6A21\u3002\u719F\u7EC3\u8FD0\u7528 Pandas \u8FDB\u884C\u6570\u636E\u5904\u7406\uFF0CNumPy \u8FDB\u884C\u79D1\u5B66\u8BA1\u7B97\uFF0CMatplotlib \u4E0E Seaborn \u8FDB\u884C\u53EF\u89C6\u5316\u5C55\u73B0\uFF0C\u5F62\u6210\u5B8C\u6574\u7684\u6570\u636E\u5206\u6790\u5DE5\u4F5C\u6D41\u3002',
            tech: ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'SciPy', 'Jupyter'],
            features: [
                '\u6570\u636E\u6E05\u6D17\u4E0E\u9884\u5904\u7406\uFF08\u7F3A\u5931\u503C\u3001\u5F02\u5E38\u503C\u3001\u91CD\u590D\u503C\u5904\u7406\uFF09',
                '\u63A2\u7D22\u6027\u6570\u636E\u5206\u6790\uFF08EDA\uFF09\u4E0E\u63CF\u8FF0\u6027\u7EDF\u8BA1',
                '\u7EDF\u8BA1\u68C0\u9A8C\u4E0E\u76F8\u5173\u6027\u5206\u6790',
                '\u591A\u7EF4\u6570\u636E\u53EF\u89C6\u5316\u4E0E\u56FE\u8868\u7ED8\u5236',
                '\u62A5\u544A\u81EA\u52A8\u751F\u6210\u4E0E\u6570\u636E\u6545\u4E8B\u53D9\u8FF0'
            ],
            links: [
                { text: '\u67E5\u770B Jupyter \u7B14\u8BB0\u672C', href: '#', type: 'primary' },
                { text: '\u4E0B\u8F7D\u5206\u6790\u4EE3\u7801', href: '#', type: 'outline' }
            ]
        },
        'python-da-2': {
            icon: '\uD83D\uDCC8',
            title: '\u7EDF\u8BA1\u5206\u6790\u4E0E A/B \u6D4B\u8BD5',
            subtitle: 'Scipy \u00B7 \u5047\u8BBE\u68C0\u9A8C \u00B7 A/B\u6D4B\u8BD5',
            desc: '\u5229\u7528 Scipy \u8FDB\u884C\u7EDF\u8BA1\u5047\u8BBE\u68C0\u9A8C\u4E0E\u65B9\u5DEE\u5206\u6790\uFF0C\u8BBE\u8BA1\u79D1\u5B66\u7684 A/B \u6D4B\u8BD5\u65B9\u6848\uFF0C\u4E3A\u4EA7\u54C1\u4F18\u5316\u63D0\u4F9B\u6570\u636E\u652F\u6491\u3002',
            tech: ['Scipy', '\u5047\u8BBE\u68C0\u9A8C', 'A/B\u6D4B\u8BD5', '\u7F6E\u4FE1\u533A\u95F4', '\u6548\u5E94\u91CF'],
            features: [
                'T\u68C0\u9A8C\u3001\u5361\u65B9\u68C0\u9A8C\u3001\u65B9\u5DEE\u5206\u6790\u5B9E\u6218',
                '\u591A\u7EC4\u5BF9\u6BD4\u4E0E\u4E8B\u540E\u68C0\u9A8C\u5206\u6790',
                'A/B \u6D4B\u8BD5\u65B9\u6848\u8BBE\u8BA1\u4E0E\u6837\u672C\u91CF\u4F30\u7B97',
                '\u7EDF\u8BA1\u7ED3\u679C\u53EF\u89C6\u5316\u4E0E\u62A5\u544A\u64B0\u5199'
            ],
            links: [
                { text: '\u67E5\u770B\u5206\u6790\u62A5\u544A', href: '#', type: 'primary' },
                { text: '\u4E0B\u8F7D Jupyter \u7B14\u8BB0\u672C', href: '#', type: 'outline' }
            ]
        },
        'python-da-3': {
            icon: '\uD83C\uDF21\uFE0F',
            title: '\u65F6\u95F4\u5E8F\u5217\u5206\u6790\u4E0E\u9884\u6D4B',
            subtitle: 'Plotly \u00B7 \u65F6\u5E8F\u5206\u6790 \u00B7 \u5F02\u5E38\u68C0\u6D4B',
            desc: '\u65F6\u5E8F\u6570\u636E\u53EF\u89C6\u5316\u4E0E\u8D8B\u52BF\u9884\u6D4B\uFF0C\u57FA\u4E8E\u7EDF\u8BA1\u65B9\u6CD5\u4E0E\u673A\u5668\u5B66\u4E60\u7B97\u6CD5\u8FDB\u884C\u5F02\u5E38\u68C0\u6D4B\u548C\u4E1A\u52A1\u544A\u8B66\u8054\u52A8\u3002',
            tech: ['Plotly', '\u65F6\u5E8F\u5206\u6790', '\u5F02\u5E38\u68C0\u6D4B', 'ARIMA', 'Prophet'],
            features: [
                '\u4EA4\u4E92\u5F0F\u65F6\u5E8F\u56FE\u8868\u4E0E\u52A8\u6001\u53EF\u89C6\u5316',
                '\u79FB\u52A8\u5E73\u5747\u3001\u6307\u6570\u5E73\u6ED1\u4E0E\u5206\u89E3',
                'ARIMA \u4E0E Prophet \u6A21\u578B\u65F6\u5E8F\u9884\u6D4B',
                '\u5F02\u5E38\u68C0\u6D4B\u7B97\u6CD5\u4E0E\u81EA\u52A8\u544A\u8B66\u673A\u5236'
            ],
            links: [
                { text: '\u67E5\u770B\u9884\u6D4B\u62A5\u544A', href: '#', type: 'primary' },
                { text: '\u4E0B\u8F7D\u5206\u6790\u4EE3\u7801', href: '#', type: 'outline' }
            ]
        },
        'ml': {
            icon: '\uD83E\uDD16',
            title: '\u673A\u5668\u5B66\u4E60\u9884\u6D4B\u5EFA\u6A21',
            subtitle: 'Scikit-learn \u00B7 XGBoost \u00B7 \u7279\u5F81\u5DE5\u7A0B',
            desc: '\u57FA\u4E8E Scikit-learn\u3001XGBoost\u3001LightGBM \u7B49\u6846\u67B6\u6784\u5EFA\u5206\u7C7B\u4E0E\u56DE\u5F52\u6A21\u578B\u3002\u6DB5\u76D6\u7279\u5F81\u5DE5\u7A0B\u3001\u6A21\u578B\u9009\u62E9\u3001\u8D85\u53C2\u6570\u8C03\u4F18\u4E0E\u6A21\u578B\u8BC4\u4F30\u5168\u6D41\u7A0B\uFF0C\u5177\u5907\u5B9E\u9645\u4E1A\u52A1\u573A\u666F\u7684\u843D\u5730\u80FD\u529B\u3002',
            tech: ['Scikit-learn', 'XGBoost', 'LightGBM', '\u7279\u5F81\u5DE5\u7A0B', '\u4EA4\u53C9\u9A8C\u8BC1', 'SHAP'],
            features: [
                '\u6570\u636E\u9884\u5904\u7406\u4E0E\u7279\u5F81\u5DE5\u7A0B\u6784\u5EFA',
                '\u5206\u7C7B\u3001\u56DE\u5F52\u3001\u805A\u7C7B\u6A21\u578B\u8BAD\u7EC3\u4E0E\u4F18\u5316',
                '\u8D85\u53C2\u6570\u8C03\u4F18\uFF08GridSearch\u3001Bayesian\uFF09',
                '\u6A21\u578B\u8BC4\u4F30\u4E0E\u7279\u5F81\u91CD\u8981\u6027\u5206\u6790\uFF08SHAP\uFF09',
                '\u9884\u6D4B\u7ED3\u679C\u53EF\u89C6\u5316\u4E0E\u4E1A\u52A1\u89E3\u8BFB'
            ],
            links: [
                { text: '\u67E5\u770B\u8BAD\u7EC3\u4EE3\u7801', href: '#', type: 'primary' },
                { text: '\u4E0B\u8F7D\u6A21\u578B\u6587\u4EF6', href: '#', type: 'outline' }
            ]
        },
        'ml-2': {
            icon: '\uD83C\uDFAF',
            title: 'NLP \u6587\u672C\u667A\u80FD\u5206\u7C7B\u7CFB\u7EDF',
            subtitle: 'NLP \u00B7 \u6587\u672C\u5206\u7C7B \u00B7 TF-IDF',
            desc: '\u57FA\u4E8E TF-IDF \u4E0E\u673A\u5668\u5B66\u4E60\u7684\u4E2D\u6587\u6587\u672C\u5206\u7C7B\u7CFB\u7EDF\uFF0C\u652F\u6301\u60C5\u611F\u5206\u6790\u4E0E\u5783\u573E\u5185\u5BB9\u8BC6\u522B\u3002\u6DB5\u76D6\u5206\u8BCD\u3001\u53BB\u505C\u7528\u8BCD\u3001\u7279\u5F81\u63D0\u53D6\u4E0E\u6A21\u578B\u8BAD\u7EC3\u5168\u6D41\u7A0B\u3002',
            tech: ['NLP', 'TF-IDF', 'jieba\u5206\u8BCD', '\u6587\u672C\u5206\u7C7B', '\u60C5\u611F\u5206\u6790'],
            features: [
                'jieba \u4E2D\u6587\u5206\u8BCD\u4E0E\u81EA\u5B9A\u4E49\u8BCD\u5178',
                'TF-IDF \u7279\u5F81\u63D0\u53D6\u4E0E\u6587\u672C\u5411\u91CF\u5316',
                '\u591A\u79CD\u5206\u7C7B\u5668\u5BF9\u6BD4\uFF08\u6734\u7D20\u8D1D\u53F6\u6591\u3001SVM\u3001\u968F\u673A\u68EE\u6797\uFF09',
                '\u60C5\u611F\u5206\u6790\u4E0E\u8BC4\u8BBA\u8D28\u91CF\u8BC4\u5206'
            ],
            links: [
                { text: '\u67E5\u770B\u8BAD\u7EC3\u4EE3\u7801', href: '#', type: 'primary' },
                { text: '\u4E0B\u8F7D\u6A21\u578B\u6587\u4EF6', href: '#', type: 'outline' }
            ]
        },
        'excel': {
            icon: '\uD83D\uDCD1',
            title: 'Excel \u9AD8\u7EA7\u6570\u636E\u5206\u6790',
            subtitle: '\u6570\u636E\u900F\u89C6\u8868 \u00B7 VBA \u00B7 \u9AD8\u7EA7\u51FD\u6570',
            desc: '\u7CBE\u901A Excel \u6570\u636E\u900F\u89C6\u8868\u3001\u9AD8\u7EA7\u51FD\u6570\u4E0E\u516C\u5F0F\u3001VBA \u5B8F\u7F16\u7A0B\u5B9E\u73B0\u529E\u516C\u81EA\u52A8\u5316\u3002\u80FD\u591F\u5FEB\u901F\u5904\u7406\u5927\u89C4\u6A21\u6570\u636E\uFF0C\u6784\u5EFA\u4EA4\u4E92\u5F0F\u62A5\u8868\u4E0E\u6570\u636E\u770B\u677F\u3002',
            tech: ['\u6570\u636E\u900F\u89C6\u8868', 'VBA', 'VLOOKUP', 'INDEX-MATCH', 'Power Query', '\u6761\u4EF6\u683C\u5F0F'],
            features: [
                '\u6570\u636E\u900F\u89C6\u8868\u4E0E\u591A\u7EF4\u6570\u636E\u5206\u6790',
                '\u9AD8\u7EA7\u51FD\u6570\uFF08VLOOKUP\u3001INDEX-MATCH\u3001SUMIFS\u3001ARRAY\uFF09',
                'VBA \u5B8F\u7F16\u7A0B\u4E0E\u62A5\u8868\u81EA\u52A8\u5316',
                'Power Query \u6570\u636E\u6E05\u6D17\u4E0E\u6574\u5408',
                '\u52A8\u6001\u56FE\u8868\u4E0E\u4EA4\u4E92\u5F0F\u4EEA\u8868\u76D8\u8BBE\u8BA1'
            ],
            links: [
                { text: '\u4E0B\u8F7D Excel \u6A21\u677F', href: '#', type: 'primary' },
                { text: '\u67E5\u770B\u64CD\u4F5C\u6559\u7A0B', href: '#', type: 'outline' }
            ]
        },
        'excel-2': {
            icon: '\uD83D\uDCCB',
            title: '\u81EA\u52A8\u5316\u8D22\u52A1\u62A5\u8868\u7CFB\u7EDF',
            subtitle: 'Power Query \u00B7 \u52A8\u6001\u56FE\u8868 \u00B7 \u6A21\u677F\u8BBE\u8BA1',
            desc: '\u4F7F\u7528 Power Query \u81EA\u52A8\u6E05\u6D17\u591A\u6E90\u8D22\u52A1\u6570\u636E\uFF0CVBA \u5B8F\u81EA\u52A8\u751F\u6210\u5468\u671F\u6027\u8D22\u52A1\u62A5\u8868\u4E0E\u53EF\u89C6\u5316\u770B\u677F\uFF0C\u5927\u5E45\u63D0\u5347\u8D22\u52A1\u56E2\u961F\u5DE5\u4F5C\u6548\u7387\u3002',
            tech: ['Power Query', '\u52A8\u6001\u56FE\u8868', 'VBA', '\u6A21\u677F\u8BBE\u8BA1', '\u8D22\u52A1\u62A5\u8868'],
            features: [
                'Power Query \u591A\u6E90\u6570\u636E\u81EA\u52A8\u5408\u5E76\u4E0E\u6E05\u6D17',
                'VBA \u5B9A\u65F6\u4EFB\u52A1\u81EA\u52A8\u751F\u6210\u62A5\u8868',
                '\u635F\u76CA\u8868\u3001\u73B0\u91D1\u6D41\u91CF\u8868\u81EA\u52A8\u5316',
                '\u52A8\u6001\u56FE\u8868\u4E0E\u5E74\u5EA6\u5BF9\u6BD4\u5206\u6790'
            ],
            links: [
                { text: '\u4E0B\u8F7D Excel \u6A21\u677F', href: '#', type: 'primary' },
                { text: '\u67E5\u770B\u64CD\u4F5C\u89C6\u9891', href: '#', type: 'outline' }
            ]
        },
        'powerbi': {
            icon: '\uD83D\uDCCA',
            title: 'Power BI \u5546\u4E1A\u667A\u80FD\u53EF\u89C6\u5316',
            subtitle: 'DAX \u00B7 \u6570\u636E\u5EFA\u6A21 \u00B7 \u4EA4\u4E92\u4EEA\u8868\u76D8',
            desc: '\u6784\u5EFA\u4F01\u4E1A\u7EA7\u4EA4\u4E92\u5F0F BI \u4EEA\u8868\u76D8\uFF0C\u719F\u7EC3\u8FD0\u7528 DAX \u8BED\u8A00\u8BBE\u8BA1\u590D\u6742\u5EA6\u91CF\u503C\uFF0C\u5B9E\u73B0\u591A\u6E90\u6570\u636E\u5EFA\u6A21\u4E0E\u5B9E\u65F6\u6570\u636E\u5237\u65B0\u3002\u62A5\u8868\u8BBE\u8BA1\u517C\u987E\u7F8E\u89C2\u4E0E\u5B9E\u7528\u6027\u3002',
            tech: ['DAX', '\u6570\u636E\u5EFA\u6A21', '\u4EA4\u4E92\u4EEA\u8868\u76D8', 'Power Query', '\u884C\u7EA7\u5B89\u5168', '\u6570\u636E\u5237\u65B0'],
            features: [
                '\u591A\u6570\u636E\u6E90\u6570\u636E\u5EFA\u6A21\u4E0E\u5173\u8054',
                '\u9AD8\u7EA7 DAX \u5EA6\u91CF\u503C\u8BBE\u8BA1\u4E0E\u65F6\u95F4\u667A\u80FD',
                '\u4EA4\u4E92\u5F0F\u53EF\u89C6\u5316\u4EEA\u8868\u76D8\u8BBE\u8BA1',
                '\u62A5\u8868\u53D1\u5E03\u4E0E\u5171\u4EAB\uFF08Power BI Service\uFF09',
                '\u6570\u636E\u5237\u65B0\u7B56\u7565\u4E0E\u81EA\u52A8\u5316\u66F4\u65B0'
            ],
            links: [
                { text: '\u67E5\u770B\u5728\u7EBF\u62A5\u8868', href: '#', type: 'primary' },
                { text: '\u4E0B\u8F7D PBIX \u6587\u4EF6', href: '#', type: 'outline' }
            ]
        },
        'powerbi-2': {
            icon: '\uD83C\uDFEA',
            title: '\u96F6\u552E\u884C\u4E1A\u9500\u552E\u5206\u6790\u770B\u677F',
            subtitle: 'RFM\u5206\u6790 \u00B7 \u5BA2\u6237\u5206\u7FA4 \u00B7 KPI',
            desc: '\u591A\u7EF4\u5EA6\u96F6\u552E\u6570\u636E\u5206\u6790\u4EEA\u8868\u76D8\uFF0C\u5305\u542B RFM \u5BA2\u6237\u4EF7\u503C\u5206\u5C42\u4E0E\u9500\u552E\u8D8B\u52BF\u9884\u6D4B\u3002\u52A9\u529B\u4E1A\u52A1\u56E2\u961F\u5FEB\u901F\u638C\u63E1\u7ECF\u8425\u72B6\u51B5\u3002',
            tech: ['RFM\u5206\u6790', '\u5BA2\u6237\u5206\u7FA4', 'KPI', 'DAX', '\u9884\u6D4B\u5206\u6790'],
            features: [
                'RFM \u5BA2\u6237\u4EF7\u503C\u4E09\u7EF4\u5206\u5C42\u5206\u6790',
                '\u6708\u5EA6/\u5B63\u5EA6/\u5E74\u5EA6\u9500\u552E\u8D8B\u52BF\u53EF\u89C6\u5316',
                '\u5546\u54C1\u5173\u8054\u5206\u6790\u4E0E\u5361\u53EF\u62C9\u662F\u56FE\u8868',
                '\u81EA\u52A8\u5237\u65B0\u4E0E\u79FB\u52A8\u7AEF\u62A5\u8868\u53D1\u5E03'
            ],
            links: [
                { text: '\u67E5\u770B\u5728\u7EBF\u62A5\u8868', href: '#', type: 'primary' },
                { text: '\u4E0B\u8F7D PBIX \u6587\u4EF6', href: '#', type: 'outline' }
            ]
        },
        'scraper': {
            icon: '\uD83D\uDD77\uFE0F',
            title: 'Python \u722C\u866B\u6570\u636E\u91C7\u96C6',
            subtitle: 'Scrapy \u00B7 Selenium \u00B7 \u53CD\u722C\u7B56\u7565',
            desc: '\u5927\u89C4\u6A21\u6570\u636E\u91C7\u96C6\u4E0E\u6E05\u6D17\uFF0C\u638C\u63E1 Scrapy \u3001Selenium\u3001Requests \u7B49\u5DE5\u5177\uFF0C\u5177\u5907\u9A8C\u8BC1\u7801\u8BC6\u522B\u3001\u52A8\u6001\u6E32\u67D3\u3001\u53CD\u53CD\u722C\u6280\u672F\u80FD\u529B\u3002\u652F\u6301\u5206\u5E03\u5F0F\u722C\u53D6\u4E0E\u6570\u636E\u6301\u4E45\u5316\u5B58\u50A8\u3002',
            tech: ['Scrapy', 'Selenium', 'BeautifulSoup', '\u9A8C\u8BC1\u7801\u8BC6\u522B', '\u4EE3\u7406IP', '\u5206\u5E03\u5F0F'],
            features: [
                '\u9AD8\u6027\u80FD Scrapy \u722C\u866B\u6846\u67B6\u642D\u5EFA',
                'Selenium \u52A8\u6001\u6E32\u67D3\u9875\u9762\u91C7\u96C6',
                '\u9A8C\u8BC1\u7801\u81EA\u52A8\u8BC6\u522B\u4E0E\u7ED5\u8FC7',
                '\u4EE3\u7406IP \u6C60\u4E0E\u8BF7\u6C42\u5934\u4F2A\u88C5',
                '\u6570\u636E\u6E05\u6D17\u3001\u53BB\u91CD\u4E0E\u6301\u4E45\u5316\u5B58\u50A8'
            ],
            links: [
                { text: '\u67E5\u770B\u722C\u866B\u4EE3\u7801', href: '#', type: 'primary' },
                { text: '\u4E0B\u8F7D\u91C7\u96C6\u6570\u636E', href: '#', type: 'outline' }
            ]
        },
        'scraper-2': {
            icon: '\uD83D\uDCF0',
            title: '\u793E\u4EA4\u5A92\u4F53\u8206\u60C5\u76D1\u63A7\u7CFB\u7EDF',
            subtitle: 'API\u91C7\u96C6 \u00B7 \u5F02\u6B65\u722C\u866B \u00B7 aiohttp',
            desc: '\u5F02\u6B65\u9AD8\u5E76\u53D1\u91C7\u96C6\u793E\u4EA4\u5A92\u4F53\u6570\u636E\uFF0C\u5B9E\u65F6\u8206\u60C5\u5206\u6790\u4E0E\u5173\u952E\u8BCD\u9884\u8B66\u63A8\u9001\u3002\u652F\u6301\u591A\u5E73\u53F0\u6570\u636E\u6C47\u805A\u4E0E\u53EF\u89C6\u5316\u5C55\u793A\u3002',
            tech: ['API\u91C7\u96C6', '\u5F02\u6B65\u722C\u866B', 'aiohttp', 'asyncio', '\u8206\u60C5\u5206\u6790'],
            features: [
                '\u5F02\u6B65\u9AD8\u5E76\u53D1\u6570\u636E\u91C7\u96C6\u67B6\u6784\u8BBE\u8BA1',
                '\u591A\u5E73\u53F0\u6570\u636E\u63A5\u53E3\u5BF9\u63A5\u4E0E\u6C47\u805A',
                '\u5B9E\u65F6\u8206\u60C5\u5206\u6790\u4E0E\u60C5\u611F\u503E\u5411\u5224\u65AD',
                '\u5173\u952E\u8BCD\u76D1\u63A7\u4E0E\u81EA\u52A8\u9884\u8B66\u901A\u77E5'
            ],
            links: [
                { text: '\u67E5\u770B\u722C\u866B\u4EE3\u7801', href: '#', type: 'primary' },
                { text: '\u4E0B\u8F7D\u8206\u60C5\u62A5\u544A', href: '#', type: 'outline' }
            ]
        },
        'exam-system': {
            icon: '\uD83D\uDCDD',
            title: '\u8003\u8BD5\u7CFB\u7EDF\uFF08\u5B66\u751F\u7AEF + \u6559\u5E08\u7AEF\uFF09',
            subtitle: 'Python \u00B7 Tkinter \u00B7 SQLite \u00B7 \u684C\u9762\u5E94\u7528',
            desc: '\u5305\u542B\u5B66\u751F\u7AEF\u4E0E\u6559\u5E08\u7AEF\u7684\u5B8C\u6574\u684C\u9762\u8003\u8BD5\u7CFB\u7EDF\uFF0C\u652F\u6301\u9898\u5E93\u7BA1\u7406\u3001\u81EA\u52A8\u7EC4\u5377\u3001\u5728\u7EBF\u7B54\u9898\u4E0E\u6210\u7EE9\u7EDF\u8BA1\u5206\u6790\u3002\u6253\u5305\u4E3A\u5355\u4E2A EXE \u6587\u4EF6\uFF0C\u65E0\u9700\u5B89\u88C5 Python \u73AF\u5883\u5373\u53EF\u8FD0\u884C\u3002',
            tech: ['Python', 'Tkinter', 'SQLite', 'PyInstaller', '\u7528\u6237\u7BA1\u7406'],
            features: [
                '\u9898\u5E93\u5BFC\u5165\u4E0E\u7BA1\u7406\uFF08\u652F\u6301\u591A\u79CD\u9898\u578B\uFF09',
                '\u667A\u80FD\u7EC4\u5377\u7B56\u7565\u4E0E\u968F\u673A\u51FA\u9898',
                '\u5728\u7EBF\u7B54\u9898\u4E0E\u81EA\u52A8\u8BC4\u5206',
                '\u6210\u7EE9\u7EDF\u8BA1\u4E0E\u5206\u6790\u62A5\u8868',
                '\u7528\u6237\u7BA1\u7406\u4E0E\u6743\u9650\u63A7\u5236'
            ],
            links: [
                { text: '\u4E0B\u8F7D\u9879\u76EE\u538B\u7F29\u5305', href: 'exam-system.zip', type: 'primary' },
                { text: '\u67E5\u770B\u4F7F\u7528\u8BF4\u660E', href: '#', type: 'outline' }
            ]
        }
    };

    function openModal(projectId) {
        var data = projectData[projectId];
        if (!data) return;

        var techTags = data.tech.map(function(t) {
            return '<span class="modal-tech-tag">' + t + '</span>';
        }).join('');

        var features = data.features.map(function(f) {
            return '<li>' + f + '</li>';
        }).join('');

        var links = data.links.map(function(l) {
            var cls = l.type === 'primary' ? 'modal-btn-primary' : 'modal-btn-outline';
            return '<a href="' + l.href + '" class="modal-btn ' + cls + '">' + l.text + '</a>';
        }).join('');

        modalBody.innerHTML =
            '<div class="modal-project-header">' +
                '<div class="modal-project-icon">' + data.icon + '</div>' +
                '<h3 class="modal-project-title">' + data.title + '</h3>' +
                '<p class="modal-project-subtitle">' + data.subtitle + '</p>' +
            '</div>' +
            '<p class="modal-project-desc">' + data.desc + '</p>' +
            '<div class="modal-section-title">\u6280\u672F\u6808</div>' +
            '<div class="modal-tech-list">' + techTags + '</div>' +
            '<div class="modal-section-title">\u529F\u80FD\u7279\u70B9</div>' +
            '<ul class="modal-features">' + features + '</ul>' +
            '<div class="modal-links">' + links + '</div>';

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    projectCards.forEach(function(card) {
        card.addEventListener('click', function(e) {
            if (e.target.closest('.card-link')) return;
            var projectId = card.getAttribute('data-project-id');
            if (projectId) openModal(projectId);
        });
    });

    document.querySelectorAll('.card-link').forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.stopPropagation();
            var card = link.closest('.project-card');
            var projectId = card.getAttribute('data-project-id');
            if (projectId) openModal(projectId);
        });
    });

    /* ========== BACKGROUND MUSIC ========== */
    var musicToggle = document.getElementById('musicToggle');
    var bgm = document.getElementById('bgm');
    var isPlaying = true;
    var userStopped = false;
    var audioCtx = null;
    var ambientNodes = [];

    function createAmbient() {
        try {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            var masterGain = audioCtx.createGain();
            masterGain.gain.value = 0.06;
            masterGain.connect(audioCtx.destination);

            var frequencies = [55, 110, 165, 220, 330, 440];
            frequencies.forEach(function(freq, i) {
                var osc = audioCtx.createOscillator();
                var gain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.value = freq;
                gain.gain.value = 1 / (i + 1) * 0.5;
                osc.connect(gain);
                gain.connect(masterGain);
                osc.start();
                ambientNodes.push({ osc: osc, gain: gain });
            });

            var lfo = audioCtx.createOscillator();
            var lfoGain = audioCtx.createGain();
            lfo.frequency.value = 0.05;
            lfoGain.gain.value = 10;
            lfo.connect(lfoGain);
            lfoGain.connect(ambientNodes[0].osc.frequency);
            lfo.start();
            ambientNodes.push({ osc: lfo, gain: lfoGain });

            return masterGain;
        } catch(e) {
            return null;
        }
    }

    var ambientMaster = null;

    function startMusic() {
        if (isPlaying) return;
        isPlaying = true;
        userStopped = false;
        musicToggle.classList.add('playing');

        bgm.play().then(function() {
        }).catch(function() {
            if (audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume();
            } else if (!ambientMaster && !audioCtx) {
                ambientMaster = createAmbient();
            }
        });
    }

    function stopMusic() {
        isPlaying = false;
        userStopped = true;
        musicToggle.classList.remove('playing');
        bgm.pause();
        if (audioCtx && audioCtx.state === 'running') {
            audioCtx.suspend();
        }
    }

    function initAmbient() {
        if (!ambientMaster && !audioCtx) {
            ambientMaster = createAmbient();
        }
    }

    bgm.play().then(function() {
    }).catch(function() {
        initAmbient();
    });

    document.addEventListener('click', function resumeAudio() {
        if (!userStopped && audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }, { once: false });

    musicToggle.addEventListener('click', function() {
        if (isPlaying) {
            stopMusic();
        } else {
            startMusic();
        }
    });

})();
