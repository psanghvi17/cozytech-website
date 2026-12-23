/*
 * Contact form delivery. The first setting that is filled in wins.
 *
 * FORM_ENDPOINT  A form service URL that accepts JSON (Formspree, for example).
 *                The form then sends straight from the page.
 * CONTACT_EMAIL  An address that can receive mail. The page shows it, and the form opens
 *                the visitor's email app. Leave it empty until the domain has MX records.
 *
 * With both empty, the form copies the message and points to LinkedIn and Pranay's site.
 */
const FORM_ENDPOINT = '';
const CONTACT_EMAIL = '';

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const root = document.documentElement;

/* ---------- Day and night ---------- */

const cord = $('.cord');
const lights = $('#lights');

function applyTheme(theme) {
    const night = theme === 'night';
    root.dataset.theme = theme;
    cord.setAttribute('aria-pressed', String(night));
    lights.textContent = night ? 'Switch to day' : 'Switch to night';
    $('meta[name="theme-color"]').content = night ? '#17223f' : '#cfe4ee';
}

function toggleTheme() {
    const next = root.dataset.theme === 'night' ? 'day' : 'night';
    applyTheme(next);
    try { localStorage.setItem('cozy-theme', next); } catch { /* storage blocked */ }
}

cord.addEventListener('click', () => {
    cord.classList.add('pulled');
    setTimeout(() => cord.classList.remove('pulled'), 160);
    toggleTheme();
});
lights.addEventListener('click', toggleTheme);
applyTheme(root.dataset.theme);

/* ---------- Header and menu ---------- */

const header = $('.site-header');
const nav = $('#nav');
const menuBtn = $('.menu-btn');

const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

function setMenu(open) {
    nav.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
});

const spy = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
        const link = $(`.nav a[href="#${target.id}"]`);
        if (isIntersecting) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
    });
}, { rootMargin: '-45% 0px -54% 0px' });
['work', 'services', 'founder', 'contact'].forEach((id) => spy.observe(document.getElementById(id)));

/* ---------- RecruitPro: one set of hours feeds pay and invoice ---------- */

(() => {
    const demo = $('#demo-recruit');
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const workers = [
        { name: 'Aoife', pay: 21, charge: 27, hours: [8, 8, 8, 8, 4] },
        { name: 'Marek', pay: 18, charge: 23.5, hours: [8, 8, 0, 8, 8] },
        { name: 'Priya', pay: 24, charge: 31, hours: [8, 4, 8, 8, 8] },
    ];
    const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    const sum = (list) => list.reduce((a, b) => a + b, 0);
    const label = (w, d) => `${w.name}, ${days[d]}, ${w.hours[d]} hours`;

    workers.forEach((w) => {
        const row = document.createElement('tr');
        row.innerHTML = `<th scope="row">${w.name}</th>${days.map(() => '<td><button class="hours" type="button"></button></td>').join('')}<td class="num"></td>`;
        $$('.hours', row).forEach((btn, d) => {
            btn.addEventListener('click', () => {
                w.hours[d] = { 8: 4, 4: 0, 0: 8 }[w.hours[d]];
                render();
            });
        });
        w.row = row;
        $('tbody', demo).append(row);
    });

    function render() {
        workers.forEach((w) => {
            $$('.hours', w.row).forEach((btn, d) => {
                btn.textContent = w.hours[d];
                btn.dataset.h = w.hours[d];
                btn.setAttribute('aria-label', label(w, d));
            });
            $('.num', w.row).textContent = euro.format(sum(w.hours) * w.pay);
        });
        const pay = sum(workers.map((w) => sum(w.hours) * w.pay));
        const invoice = sum(workers.map((w) => sum(w.hours) * w.charge));
        $('[data-out="pay"]', demo).textContent = euro.format(pay);
        $('[data-out="invoice"]', demo).textContent = euro.format(invoice);
        $('[data-out="margin"]', demo).textContent = euro.format(invoice - pay);
    }
    render();
})();

/* ---------- CustomWise: a short form on one side, XML on the other ---------- */

(() => {
    const demo = $('#demo-customs');
    const form = $('form', demo);
    const status = $('.status', demo);
    const code = $('code', demo);
    let timers = [];

    const escapeXml = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

    function render() {
        const country = form.agency.value === 'HMRC' ? 'GB' : 'IE';
        const lines = [
            ['<soap:Envelope>'],
            ['  <soap:Body>'],
            ['    <Declaration>'],
            ['      <Office>', form.agency.value, '</Office>'],
            ['      <Destination>', country, '</Destination>'],
            ['      <Goods>', form.goods.value, '</Goods>'],
            ['      <GrossKg>', form.weight.value, '</GrossKg>'],
            ['    </Declaration>'],
            ['  </soap:Body>'],
            ['</soap:Envelope>'],
        ];
        // The user's text is escaped for XML, then set as text nodes, never as HTML.
        code.replaceChildren(...lines.flatMap(([open, value, close]) => {
            if (value === undefined) return [`${open}\n`];
            const mark = document.createElement('mark');
            mark.textContent = escapeXml(value);
            return [open, mark, `${close}\n`];
        }));
    }

    form.addEventListener('input', () => {
        timers.forEach(clearTimeout);
        status.textContent = '';
        render();
    });
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        timers.forEach(clearTimeout);
        const agency = form.agency.value;
        status.textContent = `Sending to ${agency}…`;
        timers = [
            setTimeout(() => { status.textContent = `Received by ${agency}`; }, 900),
            setTimeout(() => { status.textContent = 'Cleared. (Sample only, nothing was sent.)'; }, 2200),
        ];
    });
    render();
})();

/* ---------- Revenue Assistant ---------- */

(() => {
    const demo = $('#demo-revenue');
    // Passages were checked against the linked pages. Re-check them if you change the answers.
    const items = [
        {
            q: 'How long do I have to keep my tax records?',
            passage: '“You must keep the original of these documents for six years.”',
            page: 'Keeping records, revenue.ie',
            url: 'https://www.revenue.ie/en/starting-a-business/starting-a-business/keeping-records.aspx',
            a: 'Six years, and you need to keep the originals.',
        },
        {
            q: 'When is my VAT return due?',
            passage: '“You must file and pay VAT by the 19th day of the month following the end of each period.”',
            page: 'How to account for VAT, revenue.ie',
            url: 'https://www.revenue.ie/en/vat/accounting-for-vat/how-to-account-for-value-added-tax/index.aspx',
            a: 'By the 19th of the month after your VAT period ends. Payment is due by the same date.',
        },
        {
            q: 'What is the standard rate of VAT?',
            passage: 'Rates table from 1 January 2026: 23, 13.5 and 9 per cent.',
            page: 'Current VAT rates, revenue.ie',
            url: 'https://www.revenue.ie/en/vat/vat-rates/search-vat-rates/current-vat-rates.aspx',
            a: '23%. Some goods and services are charged at 13.5% or 9% instead.',
        },
    ];
    const show = (i) => {
        $$('.asks button', demo).forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
        $('.answer-text', demo).textContent = items[i].a;
        $('.passage span', demo).textContent = items[i].passage;
        const link = $('.passage a', demo);
        link.textContent = items[i].page;
        link.href = items[i].url;
    };
    items.forEach(({ q }, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = q;
        btn.addEventListener('click', () => show(i));
        $('.asks', demo).append(btn);
    });
    show(0);
})();

/* ---------- Evaulate ---------- */

(() => {
    const demo = $('#demo-review');
    const inputs = $$('input', demo);
    const phrases = {
        delivery: ['misses most deadlines', 'needs help to hit deadlines', 'delivers on time', 'delivers reliably', 'delivers ahead of plan'],
        teamwork: ['works in isolation', 'is still finding a place in the team', 'works well with others', 'lifts the people nearby', 'holds the team together'],
        communication: ['leaves people guessing', 'could share progress sooner', 'keeps people informed', 'explains things clearly', 'makes hard things easy to follow'],
    };
    function render() {
        const scores = inputs.map((i) => Number(i.value));
        inputs.forEach((i) => { i.nextElementSibling.textContent = i.value; });
        const [d, t, c] = inputs.map((i) => phrases[i.name][i.value - 1]);
        const average = scores.reduce((a, b) => a + b, 0) / scores.length;
        const low = Math.min(...scores);
        const focus = low >= 4
            ? 'Ready for more responsibility.'
            : `Next goal: ${inputs[scores.indexOf(low)].name}.`;
        $('.report', demo).textContent = `Sam ${d}, ${t} and ${c}. Overall ${average.toFixed(1)} out of 5. ${focus}`;
    }
    demo.addEventListener('input', render);
    render();
})();

/* ---------- Architectural CRM ---------- */

(() => {
    const demo = $('#demo-crm');
    const views = {
        studio: {
            title: 'Lakeside house, 312 hours logged',
            stages: [['done', 'Concept', '64 h'], ['done', 'Planning', '91 h'], ['now', 'Detail drawings', '157 h, 2 on it today'], ['', 'On site', 'Contractor not set']],
        },
        client: {
            title: 'Your house by the lake',
            stages: [['done', 'Concept', 'Approved'], ['done', 'Planning', 'Approved'], ['now', 'Detail drawings', 'Ready for you to look at'], ['', 'On site', 'Up next']],
        },
    };
    function show(name) {
        $$('[data-view]', demo).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === name)));
        $('.crm-title', demo).textContent = views[name].title;
        $('.stages', demo).innerHTML = views[name].stages
            .map(([state, stage, note]) => `<li class="${state}"><span>${stage}</span><span class="note">${note}</span></li>`).join('');
    }
    demo.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-view]');
        if (btn) show(btn.dataset.view);
    });
    show('studio');
})();

/* ---------- Contact ---------- */

(() => {
    const form = $('#contact-form');
    const status = $('.status', form);
    const submit = $('[type="submit"]', form);
    const copyBtn = $('#copy-message');
    const next = $('.next', form);

    if (CONTACT_EMAIL) {
        const row = $('#email-row');
        $('a', row).href = `mailto:${CONTACT_EMAIL}`;
        $('a', row).textContent = CONTACT_EMAIL;
        row.hidden = false;
    }
    if (FORM_ENDPOINT) submit.textContent = 'Send message';
    else if (CONTACT_EMAIL) { submit.textContent = 'Open in your email app'; copyBtn.hidden = false; }

    const compose = () => {
        const { name, email, topic, message } = Object.fromEntries(new FormData(form));
        return { subject: `${topic}: ${name}`, body: `${message}\n\n${name}\n${email}` };
    };

    async function copy() {
        if (!form.reportValidity()) return;
        const { subject, body } = compose();
        try {
            await navigator.clipboard.writeText(`${subject}\n\n${body}`);
            status.textContent = 'Copied, but not sent yet. Paste it to Pranay here:';
        } catch {
            form.elements.message.select();
            status.textContent = 'Your browser blocked copying. Your message is selected, so copy it by hand and paste it here:';
        }
        next.hidden = false;
    }

    async function send() {
        submit.disabled = true;
        status.textContent = 'Sending…';
        try {
            const res = await fetch(FORM_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify(Object.fromEntries(new FormData(form))),
            });
            if (!res.ok) throw new Error(`Form service returned ${res.status}`);
            form.reset();
            status.textContent = 'Sent. We’ll reply to the email address you gave.';
        } catch {
            status.textContent = 'That didn’t send. Your message is still here. Copy it and reach Pranay directly:';
            copyBtn.hidden = false;
            next.hidden = false;
        } finally {
            submit.disabled = false;
        }
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (FORM_ENDPOINT) { send(); return; }
        if (!CONTACT_EMAIL) { copy(); return; }
        const { subject, body } = compose();
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        status.textContent = 'If your email app opened, press send there. If it didn’t, copy the message instead.';
    });
    copyBtn.addEventListener('click', copy);
})();

$('#year').textContent = new Date().getFullYear();
