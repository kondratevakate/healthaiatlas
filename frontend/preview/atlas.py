from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs, urlencode
from html import escape as h
from math import pi, cos, sin
import csv, json, re, os, sqlite3, threading, time, hashlib

HERE = Path(__file__).parent
ATLAS = HERE.parents[1]
ROOT = Path(os.environ["IMAGING_ROOT"]).resolve() if os.getenv("IMAGING_ROOT") else None


def sources():
    if not ROOT:
        return
    for layer, file in [
        ("Families", "discovery/families.csv"),
        ("MRI leads", "discovery/mri01/combined.csv"),
    ]:
        if (ROOT / file).is_file():
            with (ROOT / file).open(encoding="utf-8-sig", newline="") as f:
                for row in csv.DictReader(f):
                    yield layer, row
    db = ROOT / "_runs/collector/registry.sqlite"
    if db.is_file():
        con = sqlite3.connect(db.as_uri() + "?mode=ro", uri=True)
        try:
            con.row_factory = sqlite3.Row
            for row in con.execute(
                "SELECT r.*,v.status,v.evidence FROM records r LEFT JOIN verdict v USING(key,revision) ORDER BY r.key,r.revision"
            ):
                yield "Collector", dict(row)
        finally:
            con.close()


D = "/research/imaging-datasets"
R = "/research"
site = "https://healthaiatlas.com"
nav = [
    ("/explore", "Explore"),
    (R, "Research"),
    ("/opportunities", "Opportunities"),
    ("/founders", "Founder Toolkit"),
    ("/insights", "Insights"),
    ("/about", "About"),
]
pages = {
    "/explore": (
        "Explore the ecosystem",
        "Browse industry maps by clinical field, technology and market.",
        [
            (
                "AI Frontiers in Life Sciences",
                "Follow capital, products and regulation across life sciences and imaging AI.",
                "/directory?domain=ai-life-sciences",
            ),
            (
                "Oncology",
                "Compare cancer AI products, clinical applications and reliability alerts.",
                "/directory?domain=oncology",
            ),
            (
                "Process Mining",
                "Explore company timelines, products and deal flow in healthcare operations.",
                "/directory?domain=process-mining",
            ),
            (
                "Medical Tourism",
                "Trace patient journeys between countries by specialty.",
                "/directory?domain=medical-tourism",
            ),
            (
                "Biosecurity",
                "Browse organisations by focus and activity.",
                "/directory?domain=biosecurity",
            ),
        ],
    ),
    "/opportunities": (
        "Opportunities",
        "Check dates with each issuer before applying. These links open public Atlas snapshots.",
        [
            (
                "Open Calls",
                "Grants, fellowships and accelerators · Atlas update 13 Sep 2026",
                "/open-calls",
            ),
            ("Jobs", "Company hiring boards · Atlas update 26 May 2026", "/jobs"),
            ("Events", "Conferences, workshops and demo days.", "/events"),
        ],
    ),
    "/founders": (
        "Founder Toolkit",
        "Investigate a market, a business model or a potential point of failure.",
        [
            (
                "Markets & Regulatory",
                "Compare national markets and their regulators.",
                "/founders/markets",
            ),
            (
                "Revenue architectures",
                "Explore five business models for healthcare AI.",
                "/founders/architectures",
            ),
            (
                "Tech signals",
                "Track platform and developer relations activity.",
                "/founders/tech",
            ),
            ("Dead Valley", "Read company failure cases.", "/founders/dead-valley"),
            ("Full toolkit", "Browse all six modules.", "/founders"),
        ],
    ),
    "/insights": (
        "Insights",
        "Read independent analysis and trace developments back to their sources.",
        [
            (
                "Atlas Notes",
                "Editorial analysis by Kate Kondrateva on LinkedIn.",
                "https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7451945270583390208",
            ),
            (
                "News",
                "Dated product, funding and policy updates · Atlas update 2 Nov 2026",
                "/news",
            ),
        ],
    ),
    "/about": (
        "About HealthAI Atlas",
        "An independent research project by Kate Kondrateva. This preview reads imaging metadata on this computer only.",
        [
            ("About the project", "Mission, author and project timeline.", "/about"),
            (
                "Open data",
                "Public exports and reuse terms. Local imaging records are excluded.",
                "/data",
            ),
            ("Contact", "Reach the project author.", "/contact"),
        ],
    ),
}
groups = {
    "Repeatability": ["Repeat", "Function"],
    "Traveling subjects": ["Travel"],
    "Phantoms & QA": ["QA", "Flow", "HeadCT", "Tracts"],
    "Stroke": ["Stroke", "CTP"],
    "Breast imaging": ["Trial"],
}


def selected():
    if not ROOT:
        return []
    with (ROOT / "discovery/selected.csv").open(encoding="utf-8-sig", newline="") as f:
        return [
            dict(
                x,
                title=x["resource"],
                source="Selected",
                status=x["topic"],
                doi="",
                key=hashlib.sha256(x["url"].encode()).hexdigest()[:16],
            )
            for x in csv.DictReader(f)
            if x["topic"] != "Hyperloop" and re.match(r"^https?://", x["url"], re.I)
        ]


def group(x, g):
    return x["topic"] in groups[g] and (
        g != "Phantoms & QA" or x["topic"] == "QA" or "phantom" in str(x).lower()
    )


cache = []
lock = threading.Lock()


def candidates():
    with lock:
        if cache and time.monotonic() - cache[0] < 300:
            return cache[1]
        out = []
        for source, r in sources():
            doi = r.get("doi") or ""
            url = r.get("url") or ("https://doi.org/" + doi if doi else "")
            evidence = str(r.get("evidence") or "").strip('"')
            out.append(
                dict(
                    title=r.get("title") or doi or r.get("key"),
                    source=source,
                    status=r.get("screen") or r.get("status") or "candidate",
                    url=url,
                    doi=doi,
                    evidence=evidence,
                    limit="",
                    topic="",
                    checked=(r.get("seen") or "")[:10],
                    key=r.get("key", ""),
                    revision=r.get("revision", ""),
                    license=r.get("license", ""),
                )
            )
        cache[:] = [time.monotonic(), out]
        return out


def art(kind):
    a = [
        '<svg aria-hidden="true" viewBox="0 0 520 350" fill="none" stroke="currentColor" stroke-width=".8">'
    ]

    def add(s):
        a.append(s)

    def point(x, y, r=4):
        add(
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="black" stroke="white" stroke-width="1.6"/>'
        )

    if kind == "scan":
        for i in range(32):
            pts = []
            for j in range(161):
                t = j * pi / 80
                r = (1 - i * 0.026) * (
                    1
                    + 0.036 * cos(8 * t + i * 0.12)
                    + 0.065 * sin(3 * t)
                    + 0.025 * sin(14 * t + i * 0.21)
                )
                pts.append(f"{260 + 125 * r * cos(t):.1f},{170 + 150 * r * sin(t):.1f}")
            add('<polygon points="' + " ".join(pts) + '" stroke-width="1.25"/>')
        add('<path d="M60 174H460M260 10V338" stroke="black" stroke-width="2"/>')
        point(260, 174, 8)
    elif kind == "steps":
        for i in range(32):
            x = 65 + i * 8.6
            y = 223 - i * 5.6
            color = "black" if 17 <= i <= 20 else "currentColor"
            add(
                f'<path d="M{x} {y}l90 48 63 -33 -90 -48Z" stroke="{color}" stroke-width="1.6"/>'
            )
        point(417, 62, 7)
    elif kind == "dial":
        for i in range(72):
            t = i * pi / 36
            r = 135 + 15 * cos(3 * t)
            q = 68 + 24 * sin(2 * t)
            color = "black" if i % 12 == 0 else "currentColor"
            add(
                f'<path d="M{260 + q * cos(t - 0.68)} {175 + q * sin(t - 0.68)} L{260 + r * cos(t)} {175 + r * sin(t)}" stroke="{color}" stroke-width="1.5"/>'
            )
            if i % 12 == 0:
                point(260 + r * cos(t), 175 + r * sin(t), 6)
        add(
            '<circle cx="260" cy="175" r="157" stroke-dasharray="2 7" stroke-width="2"/>'
        )
        point(260, 175, 8)
    elif kind == "surface":

        def project(i, j):
            x = (i - 12) / 12
            y = (j - 12) / 12
            return f"{260 + 109 * (x - y):.1f},{179 + 57 * (x + y) - 61 * cos(x * 3.4 + 0.8) * sin(y * 3.2 + 0.6):.1f}"

        for flip in (False, True):
            for i in range(25):
                pts = " ".join(
                    project(j, i) if flip else project(i, j) for j in range(25)
                )
                color = "black" if flip and i in (4, 5, 6) else "currentColor"
                add(f'<polyline points="{pts}" stroke="{color}" stroke-width="1.45"/>')
    elif kind == "network":
        for i in range(19):
            x = 260 + 155 * cos(i * 2 * pi / 19)
            y = 175 + 145 * sin(i * 2 * pi / 19)
            for j in (4, 7, 9):
                add(
                    f'<path d="M{x} {y}L{260 + 155 * cos((i + j) * 2 * pi / 19)} {175 + 145 * sin((i + j) * 2 * pi / 19)}" stroke-width="1.3"/>'
                )
            point(x, y, 6)
    else:
        for i in range(35):
            add(
                f'<path d="M38 {220 + i * 2} C150 {220 + i * 3} 148 {10 + i * 5} 250 {125 + i * 4} S370 {300 - i * 7} 482 {80 + i * 3}" stroke-width="1.6" stroke="{("black" if i % 6 == 0 else "currentColor")}"/>'
            )
    return "".join(a) + "</svg>"


def link(path, title, desc="", kind=""):
    ext = path.startswith("http")
    return (
        f'<a data-art="{kind}" class="{"card" if kind else "line"}" href="{h(path)}" '
        + ('target="_blank" rel="noopener noreferrer"' if ext else "")
        + ">"
        + (f"<figure>{art(kind)}</figure>" if kind else "")
        + f"<div><strong>{h(title)} <i>{'↗' if ext else '→'}</i></strong><p>{h(desc)}</p></div></a>"
    )


def search(q="", dest="/search", hint="Search datasets, companies, topics…"):
    return f'<form action="{dest}" role="search"><span aria-hidden="true">⚲</span><input name="q" aria-label="Search" value="{h(q)}" placeholder="{hint}" maxlength="160"><button>Search ↗</button></form>'


def shell(path, title, desc, body, schema=None):
    links = "".join(
        f'<a href="{p}" '
        + ('aria-current="page"' if path.startswith(p) else "")
        + f">{n}</a>"
        for p, n in nav
    )
    data = json.dumps(
        schema
        or {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": title,
            "description": desc,
        },
        ensure_ascii=False,
    ).replace("<", r"\u003c")
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{h(title)} · HealthAI Atlas</title><meta name="description" content="{h(desc)}"><meta name="robots" content="noindex,nofollow"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">{data}</script></head>
 <body><header><div class="wrap"><a class="brand" href="/"><b>✳</b> HealthAI Atlas</a><nav>{links}</nav><a class="glass" href="/search" aria-label="Search Atlas">⚲</a><details><summary>Menu</summary>{links}</details></div></header>
 <main class="wrap">{body}</main><footer class="wrap"><span>HealthAI Atlas &nbsp; / &nbsp; Independent research by Kate Kondrateva</span><small>Local preview · ↗ External link</small></footer></body></html>'''


def heading(title, desc, crumb=""):
    return f'<section class="intro">{crumb}<h1 class="heading-section">{h(title)}</h1><p>{h(desc)}</p></section>'


def external(path):
    return site + path if path.startswith("/") else path


def page(path, args):
    q = args.get("q", "").strip()[:160]
    rows = selected()
    if path == "/":
        title = "Healthcare AI research and industry maps"
        desc = "Find datasets, explore companies and trace the evidence behind healthcare AI."

        body = render(rows)
    elif path == R:
        title = "Research"
        desc = "Find imaging data for a study and check what each source can support."
        body = (
            heading(title, desc)
            + f'<a class="feature" href="{D}"><div><small><em></em> Research directory</small><h2 class="heading-section">Imaging Datasets</h2><p>Start with {len(rows)} selected records, or search the wider registry for leads. Inspect the evidence and limitations before choosing a cohort.</p><strong>Explore datasets →</strong></div>{art("scan")}</a><div class="bar"><h2 class="heading-section">Browse by research question</h2></div>'
            + collections(rows, 5)
        )
        body += (
            '<div class="bar"><h2 class="heading-section">Methods</h2></div>'
            + link(
                D + "/methods",
                "How we organise the registry",
                "Selection, provenance, versions and limitations.",
            )
        )
    elif path in pages:
        title, desc, items = pages[path]
        body = heading(title, desc) + "".join(
            link(external(p), t, d) for t, d, p in items
        )
    elif path == D + "/methods":
        title = "Registry methods"
        desc = "Records are drawn directly from the local imaging-discovery workspace."
        body = (
            heading(title, desc, crumbs())
            + '<article><h2 class="heading-md">Selected records</h2><p>The editorial list excludes adjacent Hyperloop engineering studies. Collections use study topics and phantom labels. One record can describe a release, a study or a repository.</p><h2 class="heading-md">Wider registry</h2><p>Families, MRI leads and collector revisions overlap. Search matches all query words across titles, identifiers, notes and topics. A match does not establish modality or eligibility. The wider view refreshes after five minutes on the next request.</p><h2 class="heading-md">Before reuse</h2><p>Follow the original source to verify current access, licence, sample size and cohort overlap. Dates refer to metadata checks, not data acquisition.</p></article>'
        )
    elif path.startswith(D + "/"):
        x = next((x for x in rows if path == D + "/" + x["key"]), None)
        if not x:
            return None
        title = x["title"]
        desc = x["evidence"]
        body = (
            heading(title, desc, crumbs())
            + f'<article><small>Selected · {h(x["topic"])} · Checked {h(x["checked"])}</small><h2 class="heading-md">Limitations</h2><p>{h(x["limit"])}</p><h2 class="heading-md">Access and licence</h2><p>Confirm current terms with the repository before reuse.</p>'
            + link(x["url"], "Original source", x["url"])
            + link(D, "Back to Imaging Datasets")
            + "</article>"
        )
        return shell(
            path,
            title,
            desc,
            body,
            {
                "@context": "https://schema.org",
                "@type": "Dataset",
                "name": title,
                "description": desc,
                "identifier": x["url"],
                "sameAs": x["url"],
            },
        )
    elif path in [D, "/search"]:
        title = "Imaging Datasets" if path == D else "Search Atlas"
        desc = (
            "Search selected records or include unverified leads across all modalities."
            if path == D
            else "Search research records, domains and Atlas guides."
        )
        body = heading(
            title, desc, '<a href="/research">Research /</a>' if path == D else ""
        ) + listing(rows, path, args, q)
    else:
        return None
    return shell(path, title, desc, body)


def crumbs():
    return f'<a href="{R}">Research</a> / <a href="{D}">Imaging Datasets</a>'


def collections(rows, n):
    return "".join(
        link(
            D + "?" + urlencode(dict(group=g)),
            t,
            f"{sum(group(x, g) for x in rows)} selected records · {g}",
        )
        for g, t in list(
            zip(
                groups,
                [
                    "How repeatable are MRI measurements?",
                    "What changes when the same person visits different scanners?",
                    "Which studies can help assess scanner stability?",
                    "Which stroke datasets include imaging across time points?",
                    "Where can I find breast imaging from clinical trials?",
                ],
            )
        )[:n]
    )


def render(rows):
    body = f'''<section class="hero"><div><small><em></em> Independent research atlas</small>
 <h1 class="heading-display">Explore the world<br>of healthcare AI<span>.</span></h1>
 <p>Find research data, funding and jobs. Explore the organisations behind healthcare AI.</p>
 <div id="lookup">{search(hint="Search datasets, topics or guides…")}
 <div class="try">Try <a href="{D}?group=Repeatability">Test–retest MRI</a><a href="/search?q=oncology">Oncology</a><a href="/opportunities">Funding</a></div></div>
 </div><div id="ecosystem" aria-label="Healthcare AI ecosystem"></div></section>
 <script src="/orbits.js" defer></script><script src="/motion.js" defer></script>
 <div class="bar"><h2 class="heading-section">What would you like to do?</h2><a href="/research">Research →</a></div><section class="cards">'''
    body += link(
        D,
        "Find research data",
        "Browse imaging datasets by study design, read limitations and open the source.",
        "scan",
    )
    body += link(
        "/explore",
        "Explore the ecosystem",
        "Find companies, research groups and clinical applications by field.",
        "network",
    )
    body += link(
        site + "/open-calls",
        "Find funding",
        "Explore grants, fellowships and accelerators. Confirm dates with the issuer.",
        "waves",
    )
    body += link(
        site + "/jobs",
        "Find a job",
        "Browse hiring companies by domain, role and location.",
        "steps",
    )
    body += link(
        site + "/events",
        "Attend an event",
        "Find conferences, workshops and demo days by date and venue.",
        "dial",
    )
    body += (
        link(
            "/founders",
            "Explore a market",
            "Compare healthcare markets, regulators and business models.",
            "surface",
        )
        + "</section>"
    )
    body += (
        '<div class="bar"><h2 class="heading-section">Imaging Datasets</h2><a href="'
        + D
        + '">View all '
        + str(len(rows))
        + " selected →</a></div>"
    )
    for topic in ["Repeat", "Travel", "QA"]:
        x = next((r for r in rows if r["topic"] == topic), None)
        if x:
            body += link(D + "/" + x["key"], x["title"], x["evidence"])
    return body + '<a class="more" href="/research">Browse by research question →</a>'


def tokens(s):
    return re.findall(r"[^\W_]+", s.casefold())


def listing(rows, path, args, q):
    g = args.get("group", "")
    scope = args.get("scope", "Selected")
    if scope not in ("Selected", "Families", "MRI leads", "Collector", "All"):
        scope = "Selected"
    words = tokens(q.casefold().replace("\u043c\u0440\u0442", "mri"))

    def match(s):
        value = " ".join(tokens(s))
        return all(w in value for w in words)

    def url(**kw):
        params = dict(q=q, group=g, scope=scope)
        params.update(kw)
        return path + "?" + urlencode({k: v for k, v in params.items() if v})

    if path == "/search":
        out = search(q)
        hits = [
            (
                D,
                "Imaging Datasets",
                "MRI, CT, imaging studies and research collections",
            ),
            (R, "Research", "Browse datasets by research question."),
        ]
        for k, (t, d, items) in pages.items():
            hits.append((k, t, d))
            hits.extend((external(p), a, b) for a, b, p in items)
        hits = [item for item in hits if match(" ".join(item[1:]))]
        out += '<div class="bar"><h2 class="heading-section">Atlas pages</h2></div>' + (
            "".join(link(*item) for item in hits) or "<p>No matching guides.</p>"
        )
        if not q:
            return out
        out += (
            '<div class="bar"><h2 class="heading-section">Selected datasets</h2></div>'
            + link(
                D + "?" + urlencode(dict(q=q, scope="All")),
                "Search the wider imaging registry",
                "Includes unverified leads and versions.",
            )
        )
        scope = "Selected"
        g = ""
    else:
        if not ROOT:
            return "<p>Local imaging registry not connected. Set IMAGING_ROOT to preview the imaging records.</p>"
        out = search(q, D, "Search by title, DOI, modality or study design").replace(
            "<button>",
            f'<input type="hidden" name="scope" value="{scope}"><input type="hidden" name="group" value="{h(g)}"><button>',
        )

        def tab(t, active, u):
            return f'<a href="{h(u)}" class="{"on" if active else ""}">{h(t)}</a>'

        out += (
            '<div class="tabs">'
            + "".join(
                tab(t, scope == t, url(scope=t, group=""))
                for t in ("Selected", "Families", "MRI leads", "Collector", "All")
            )
            + "</div>"
        )
        if scope == "Selected":
            out += (
                '<div class="chips">'
                + "".join(
                    tab(t or "All topics", g == t, url(group=t)) for t in ["", *groups]
                )
                + "</div>"
            )
        else:
            out += '<p class="warning">Discovery records can include unverified leads, overlapping cohorts and versions.</p>'
            other = candidates()
            rows = (
                rows + other
                if scope == "All"
                else [x for x in other if x["source"] == scope]
            )
    if g in groups and scope == "Selected":
        rows = [x for x in rows if group(x, g)]
    if words:
        rows = [
            x
            for x in rows
            if match(
                " ".join(
                    str(x.get(k, ""))
                    for k in [
                        "title",
                        "doi",
                        "url",
                        "topic",
                        "evidence",
                        "limit",
                        "key",
                    ]
                )
            )
        ]
        rows.sort(key=lambda x: (not match(x["title"]), x["source"] != "Selected"))
    start = (
        min(int(args.get("start", "0")[:6]), len(rows))
        if re.fullmatch("[0-9]+", args.get("start", ""))
        else 0
    )
    out += f'<div class="count"><small>{len(rows):,} source records</small><a href="{D}/methods">Registry methods →</a></div>'
    if not rows:
        out += link(
            D + "?" + urlencode(dict(q=q, scope="All")) if scope != "All" else D,
            "No matches · "
            + ("Try the wider registry" if scope != "All" else "Reset filters"),
        )
    for x in rows[start : start + 24]:
        target = D + "/" + x["key"] if x["source"] == "Selected" else x["url"]
        if not re.match(r"^https?://", target, re.I) and x["source"] != "Selected":
            target = ""
        meta = " · ".join(
            str(v)
            for v in [
                x["source"],
                x["status"],
                x.get("checked"),
                x.get("doi"),
                x.get("license"),
                (
                    str(x["key"]) + " / " + str(x["revision"])
                    if "revision" in x and x["revision"] != ""
                    else ""
                ),
            ]
            if v
        )
        out += f'<section class="record"><small>{h(meta)}</small>'
        out += (
            link(target, x["title"], x["evidence"][:430])
            if target
            else "<strong>" + h(x["title"]) + "</strong>"
        )
        if x["limit"]:
            out += f"<p><b>Check</b> &nbsp;{h(x['limit'])}</p>"
        out += "</section>"
    if start:
        out += link(url(start=max(0, start - 24)), "Previous records")
    if start + 24 < len(rows):
        out += link(url(start=start + 24), "Next records")
    return out


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.headers.get("Host") not in ("127.0.0.1:5191", "localhost:5191"):
            return self.send_error(403)
        u = urlsplit(self.path)
        p = u.path
        if p == "/style.css":
            data = (HERE / "style.css").read_bytes()
            typ = "text/css"
        elif p in ("/orbits.js", "/motion.js"):
            data = (HERE / p[1:]).read_bytes()
            typ = "text/javascript"
        elif p == "/lora.woff2":
            data = (
                ATLAS
                / "frontend/node_modules/@fontsource/lora/files/lora-latin-600-normal.woff2"
            ).read_bytes()
            typ = "font/woff2"
        elif re.fullmatch("/[4567]00.woff2", p):
            data = (
                ATLAS
                / "frontend/node_modules/@fontsource/space-grotesk/files"
                / ("space-grotesk-latin-" + p[1:4] + "-normal.woff2")
            ).read_bytes()
            typ = "font/woff2"
        elif p == "/robots.txt":
            data = b"User-agent: *\nDisallow: /\n"
            typ = "text/plain"
        else:
            try:
                result = page(p, {k: v[0] for k, v in parse_qs(u.query).items()})
            except (OSError, ValueError, csv.Error, sqlite3.Error):
                return self.send_error(503, "Registry unavailable")
            if result is None:
                return self.send_error(404)
            data = result.encode()
            typ = "text/html; charset=utf-8"
        self.send_response(200)
        for k, v in [
            ("Content-Type", typ),
            ("Content-Length", str(len(data))),
            ("Cache-Control", "no-store"),
            ("Referrer-Policy", "no-referrer"),
            ("X-Robots-Tag", "noindex, nofollow"),
            (
                "Content-Security-Policy",
                "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
            ),
        ]:
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 5191), Handler).serve_forever()
