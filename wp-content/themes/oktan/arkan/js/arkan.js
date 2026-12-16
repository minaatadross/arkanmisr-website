/* Arkan Misr — "Flow" motion layer. Vanilla JS, no dependencies. */
(function () {
	'use strict';
	var doc = document, root = doc.documentElement, body = doc.body;
	root.classList.remove('no-js'); root.classList.add('js', 'ark-root');
	var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
	var $ = function (s, c) { return (c || doc).querySelector(s); };
	var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
	var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
	var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
	var NS = 'http://www.w3.org/2000/svg';
	var el = function (n, a) { var e = doc.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; };

	/* ---------- SVG detail: hex bolts + gauge ticks ---------- */
	(function bolts() {
		var g = $('#bolts'); if (!g) return;
		var pts = [[118, 492], [118, 535], [118, 578], [118, 621], [522, 492], [522, 535], [522, 578], [522, 621],
			[222, 400], [262, 400], [302, 400], [342, 400], [382, 400], [422, 400]];
		pts.forEach(function (p) {
			var r = 9, d = '';
			for (var i = 0; i < 6; i++) { var a = Math.PI / 3 * i; d += (i ? 'L' : 'M') + (p[0] + r * Math.cos(a)).toFixed(1) + ' ' + (p[1] + r * Math.sin(a)).toFixed(1); }
			g.appendChild(el('path', { d: d + 'Z', fill: '#b8b8b8' }));
		});
	})();
	(function ticks() {
		var g = $('#ticks'); if (!g) return;
		for (var i = 0; i <= 40; i++) {
			var a = (-120 + i * 6) * Math.PI / 180, major = i % 5 === 0, r1 = 84, r2 = major ? 70 : 77;
			g.appendChild(el('line', { x1: 100 + r1 * Math.sin(a), y1: 100 - r1 * Math.cos(a), x2: 100 + r2 * Math.sin(a), y2: 100 - r2 * Math.cos(a), 'stroke-width': major ? 2.4 : 1.2, stroke: i > 32 ? '#ff3b12' : '#fff' }));
		}
	})();

	/* ---------- preloader ---------- */
	var pre = $('#arkPre'), ready = false;
	function go() {
		if (ready) return; ready = true;
		if (pre) { pre.classList.add('out'); setTimeout(function () { pre.parentNode && pre.parentNode.removeChild(pre); }, 1100); }
		body.classList.add('is-ready');
		var hv = $('#heroValve'); hv && hv.classList.add('in');
		sweepHeroValve();
	}
	function sweepHeroValve() { $$('.hero .draw').forEach(function (d) { d.classList.add('in'); }); }
	if (pre && !reduce) {
		var n = $('#arkPreN'), bar = $('#arkPreBar'), t0 = performance.now(), dur = 1500;
		(function tick(t) {
			var p = clamp((t - t0) / dur, 0, 1), v = Math.round(ease(p) * 100);
			n.textContent = ('00' + v).slice(-3); bar.style.width = v + '%';
			if (p < 1) requestAnimationFrame(tick); else setTimeout(go, 180);
		})(t0);
		setTimeout(go, 4500);
	} else { go(); }

	/* ---------- reveal on scroll ---------- */
	var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
		es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in', 'in-view'); io.unobserve(e.target); } });
	}, { threshold: .15, rootMargin: '0px 0px -6% 0px' }) : null;
	var revealSel = '.rv, .band__copy h2, .anat__stage, .about__r, .ihero, .ark-foot__big, .prod__grid, .svc__list';
	$$(revealSel).forEach(function (n) { io ? io.observe(n) : n.classList.add('in'); });
	$$('.ark-entry .fw-col-inner, .ark-entry .fw-main-row > .fw-container > .fw-row > [class*="fw-col"]').forEach(function (n, i) {
		n.style.transitionDelay = (i % 4) * 0.08 + 's'; io ? io.observe(n) : n.classList.add('in-view');
	});
	$$('.ln').forEach(function (l) { $$('span', l).forEach(function (s, i) { s.style.setProperty('--i', i); }); });
	$$('.band__copy h2 .ln').forEach(function (l, i) { l.firstElementChild.style.setProperty('--i', i); });

	/* ---------- counters ---------- */
	var cio = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
		es.forEach(function (e) {
			if (!e.isIntersecting) return; cio.unobserve(e.target);
			var t = +e.target.getAttribute('data-count'), t0 = performance.now(), d = 1600;
			(function f(now) { var p = clamp((now - t0) / d, 0, 1); e.target.textContent = Math.round(ease(p) * t); if (p < 1) requestAnimationFrame(f); })(t0);
		});
	}, { threshold: .6 }) : null;
	$$('[data-count]').forEach(function (c) { cio ? cio.observe(c) : (c.textContent = c.getAttribute('data-count')); });

	/* ---------- live process readouts ---------- */
	var live = $$('[data-live]');
	if (live.length && !reduce) setInterval(function () {
		live.forEach(function (b) {
			var base = +b.getAttribute('data-live'), amp = +b.getAttribute('data-amp');
			b.textContent = Math.round(base + (Math.random() * 2 - 1) * amp);
		});
	}, 900);

	/* ---------- scroll-driven scenes ---------- */
	var head = $('#arkHead'), prog = $('#arkProgress');
	var wheel = $('#wheel'), wheel2 = $('#wheel2'), gate = $('#gate'), flM = $('#flM'), flR = $('#flR');
	var pct = $('#openPct'), obar = $('#openBar'), ost = $('#openState');
	var anat = $('#anatomy'), needle = $('#needle'), gN = $('#gaugeN'), gaugeEl = $('.gauge');
	var heroPhoto = $('.hero__photo'), heroValve = $('#heroValve'), bandImg = $('.band__img img');
	var lastY = 0, ticking = false, idle = 0, autoOpen = null;
	var small = function () { return window.innerWidth < 900; };

	function setOpen(open) {
		if (!gate) return;
		gate.setAttribute('transform', 'translate(0 ' + (-120 * open).toFixed(1) + ')');
		wheel2 && wheel2.setAttribute('transform', 'rotate(' + (open * 720).toFixed(1) + ')');
		flM.setAttribute('opacity', open > .75 ? 1 : 0);
		flR.setAttribute('opacity', clamp((open - .6) * 2.5, 0, 1));
		var p = Math.round(open * 100);
		pct.textContent = p + '%'; obar.style.width = p + '%';
		ost.textContent = p < 8 ? ost.getAttribute('data-closed') : p < 92 ? ost.getAttribute('data-opening') : ost.getAttribute('data-open');
		ost.classList.toggle('open', p > 8);
	}

	function frame() {
		ticking = false;
		var y = window.pageYOffset, vh = window.innerHeight;
		prog && (prog.style.width = (y / Math.max(1, doc.documentElement.scrollHeight - vh) * 100) + '%');
		if (head) { head.classList.toggle('scrolled', y > 10); head.classList.toggle('hide', y > lastY && y > 420 && !head.matches(':hover')); }
		lastY = y;

		if (!reduce) {
			if (heroPhoto && y < vh * 1.2) heroPhoto.style.transform = 'translate3d(0,' + (y * .08).toFixed(1) + 'px,0) scale(1.12)';
			if (heroValve && y < vh * 1.2) heroValve.style.transform = 'translate3d(0,' + (y * -.05).toFixed(1) + 'px,0)';
			if (bandImg) { var br = bandImg.parentNode.getBoundingClientRect(); if (br.bottom > 0 && br.top < vh) bandImg.style.transform = 'translate3d(0,' + clamp((br.top + br.height / 2 - vh / 2) * -.05, -br.height * .055, br.height * .055).toFixed(1) + 'px,0) scale(1.12)'; }
		}
		if (wheel) wheel.setAttribute('transform', 'rotate(' + (idle + y * .35).toFixed(2) + ')');

		if (anat && !small() && !reduce) {
			var r = anat.getBoundingClientRect(), span = r.height - vh, p = clamp(-r.top / span, 0, 1);
			setOpen(ease(clamp(p * 1.18, 0, 1)));
		}
		if (gaugeEl && needle) {
			var gr = gaugeEl.getBoundingClientRect(), v = clamp(1 - (gr.top - vh * .2) / (vh * .9), 0, 1);
			var jit = reduce ? 0 : Math.sin(performance.now() / 260) * .012;
			var val = clamp(v * .86 + jit, 0, 1);
			needle.setAttribute('transform', 'rotate(' + (-120 + 240 * val).toFixed(1) + ' 100 100)');
			gN.textContent = Math.round(val * 100);
		}
	}
	function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
	window.addEventListener('scroll', req, { passive: true });
	window.addEventListener('resize', req);

	/* idle loop: wheel keeps turning, gauge needle trembles, mobile gate opens on its own */
	(function loop(t) {
		if (!reduce) { idle += .12; req(); }
		if (anat && (small() || reduce)) { var k = (Math.sin((t || 0) / 2200) + 1) / 2; setOpen(reduce ? 1 : ease(k)); }
		requestAnimationFrame(loop);
	})();
	frame();

	/* ---------- hover cursor ---------- */
	var cur = $('#arkCursor');
	if (cur && window.matchMedia('(hover:hover)').matches) {
		var cx = 0, cy = 0, tx = 0, ty = 0;
		window.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; cur.classList.add('on'); });
		(function m() { cx += (tx - cx) * .2; cy += (ty - cy) * .2; cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; requestAnimationFrame(m); })();
		doc.addEventListener('mouseover', function (e) { cur.classList.toggle('hot', !!e.target.closest('a,button,.card,.ind__card,.svc__list li')); });
		doc.addEventListener('mouseleave', function () { cur.classList.remove('on'); });
	}

	/* ---------- nav ---------- */
	var burger = $('#arkBurger'), nav = $('#arkNav');
	burger && burger.addEventListener('click', function () {
		var o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o);
	});
	$$('#arkNav a').forEach(function (a) {
		if (a.href && location.href.indexOf(a.href.replace(/\/$/, '')) === 0 && a.pathname !== '/') a.classList.add('cur');
		a.addEventListener('click', function () { nav && nav.classList.remove('open'); burger && burger.setAttribute('aria-expanded', 'false'); });
	});

	/* ---------- magnetic CTAs ---------- */
	if (!reduce && window.matchMedia('(hover:hover)').matches) {
		$$('.ark-cta--solid, .link').forEach(function (b) {
			b.addEventListener('mousemove', function (e) {
				var r = b.getBoundingClientRect();
				b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .15) + 'px,' + ((e.clientY - r.top - r.height / 2) * .25) + 'px)';
			});
			b.addEventListener('mouseleave', function () { b.style.transform = ''; });
		});
	}
})();
