#!/usr/bin/env python3
"""Export the whole Provision Dataset from Tableau Cloud as CSV part files.

The Provision library dashboard can't build a file of all ~2.7 million provisions in the browser: asking
Tableau for that many rows inside a dashboard session sets off "Request Count Exceeded". This script runs
outside the browser (in a GitHub Actions job) and reads the published data source through Tableau's
VizQL Data Service, a few agreements at a time, then writes files that people download directly.

Output (in --out):
  Provision_Search_Results_YYYYMMDD_Part_0001.csv, _Part_0002.csv, ...  (--part-rows rows each, default 200,000)
  manifest.json  (file names, row counts, total, dates)

Each file matches the dashboard's own download: UTF-8 with BOM, CRLF line ends, first line
"Today is <date>. This data was last updated on <date>.", then the 25 columns below, one provision per row
(not merged), dates as yyyy-mm-dd.

Needs only the Python standard library. Settings come from the environment:
  TABLEAU_SERVER      https://prod-ca-a.online.tableau.com
  TABLEAU_SITE        site content URL, e.g. mlitsdlrib
  TABLEAU_PAT_NAME    personal access token name      (keep in a secret)
  TABLEAU_PAT_SECRET  personal access token secret    (keep in a secret)
  TABLEAU_DATASOURCE  data source LUID (Provision Dataset)
"""
import argparse, csv, datetime, io, json, os, sys, time, urllib.error, urllib.request

API = "3.24"

# (column in the file, field in the data source, kind). kind: text | date | number (row-level, not summed)
COLUMNS = [
    ("Employer name", "Employer name", "text"),
    ("Union", "Union", "text"),
    ("Union local", "Union local", "text"),
    ("Effective date", "Effective date", "date"),
    ("Expiry date", "Expiry date", "date"),
    ("Ratification date", "Ratification date", "date"),
    ("Relationship ID", "Relationship ID", "number"),
    ("Provision type", "Provision type", "text"),
    ("Clause text", "Clause text", "text"),
    ("Clause instance number", "Clause instance number", "number"),
    ("PDF page number", "PDF page number", "text"),
    ("Agreement link", "Agreement link", "text"),
    ("Document type", "Document type", "text"),
    ("Location", "Location", "text"),
    ("Number of employees", "Number of employees", "number"),
    ("Sector group", "Sector group", "text"),
    ("Broader public sector", "Broader public sector", "text"),
    ("Labour Legislation Act", "Labour Legislation Act", "text"),
    ("NAICS sector", "NAICS sector", "text"),
    ("NAICS sector code", "NAICS sector code", "text"),
    ("NAICS subsector", "NAICS subsector", "text"),
    ("NAICS subsector code", "NAICS subsector code", "text"),
    ("NAICS industry", "NAICS industry", "text"),
    ("NAICS industry code", "NAICS industry code", "text"),
    ("File ID", "File ID", "text"),
]


def log(*a):
    print(*a, file=sys.stderr, flush=True)


class Tableau:
    def __init__(self, server, site, pat_name, pat_secret, pause):
        self.server, self.site, self.pause = server.rstrip("/"), site, pause
        body = {"credentials": {"personalAccessTokenName": pat_name, "personalAccessTokenSecret": pat_secret,
                                "site": {"contentUrl": site}}}
        r = self.call("POST", "/api/%s/auth/signin" % API, body, auth=False)
        self.token, self.site_id = r["credentials"]["token"], r["credentials"]["site"]["id"]

    def call(self, method, path, body=None, auth=True, tries=6):
        """One request, retried with growing waits when Tableau is busy or limiting requests."""
        data = json.dumps(body).encode() if body is not None else None
        for n in range(tries):
            req = urllib.request.Request(self.server + path, data=data, method=method)
            req.add_header("Accept", "application/json")
            req.add_header("Content-Type", "application/json")
            if auth:
                req.add_header("X-Tableau-Auth", self.token)
            try:
                with urllib.request.urlopen(req, timeout=600) as resp:
                    raw = resp.read()
                    return json.loads(raw) if raw else {}
            except urllib.error.HTTPError as e:
                msg = e.read()[:500].decode("utf-8", "replace")
                if e.code in (429, 500, 502, 503, 504) and n < tries - 1:
                    wait = float(os.environ.get("RETRY_BASE", "30")) * 2 ** n
                    log("Tableau answered %s (%s). Waiting %ss, then trying again." % (e.code, msg[:120], wait))
                    time.sleep(wait)
                    continue
                raise SystemExit("Tableau request %s %s failed: %s %s" % (method, path, e.code, msg))
            except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
                if n < tries - 1:
                    wait = float(os.environ.get("RETRY_BASE", "30")) * 2 ** n
                    log("Network error (%s). Waiting %ss, then trying again." % (e, wait))
                    time.sleep(wait)
                    continue
                raise

    def signout(self):
        try:
            self.call("POST", "/api/%s/auth/signout" % API, tries=1)
        except BaseException:
            pass

    def updated_at(self, ds):
        r = self.call("GET", "/api/%s/sites/%s/datasources/%s" % (API, self.site_id, ds))
        return r.get("datasource", {}).get("updatedAt")

    def query(self, ds, fields, filters=None):
        body = {"datasource": {"datasourceLuid": ds}, "query": {"fields": fields}}
        if filters:
            body["query"]["filters"] = filters
        r = self.call("POST", "/api/v1/vizql-data-service/query-datasource", body)
        time.sleep(self.pause)   # keep requests well spaced
        return r.get("data", [])


def query_fields():
    out = []
    for i, (_, field, kind) in enumerate(COLUMNS):
        alias = "c%02d" % i
        if kind == "number":
            # a row-level calculation keeps one row per provision (a plain measure would be summed)
            out.append({"fieldCaption": alias, "calculation": "[%s]" % field})
        else:
            out.append({"fieldCaption": field, "fieldAlias": alias})
    return out


def fmt(v, kind):
    if v is None:
        return ""
    if kind == "date":
        return str(v)[:10]
    if kind == "number" and isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v)


def num(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return float("inf")


def long_date(d):
    return "%s, %s %d, %d" % (d.strftime("%A"), d.strftime("%B"), d.day, d.year)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", default="full-dataset")
    ap.add_argument("--part-rows", type=int, default=200000)
    ap.add_argument("--batch-rows", type=int, default=40000, help="about how many rows to ask Tableau for at once")
    ap.add_argument("--pause", type=float, default=2.0, help="seconds between Tableau requests")
    ap.add_argument("--base", default="Provision_Search_Results")
    a = ap.parse_args()

    env = os.environ
    ds = env.get("TABLEAU_DATASOURCE", "76bd528c-cf25-4475-b119-e5c76ee53468")
    tab = Tableau(env.get("TABLEAU_SERVER", "https://prod-ca-a.online.tableau.com"), env.get("TABLEAU_SITE", "mlitsdlrib"),
                  env["TABLEAU_PAT_NAME"], env["TABLEAU_PAT_SECRET"], a.pause)
    try:
        run(tab, ds, a)
    finally:
        tab.signout()


def run(tab, ds, a):
    os.makedirs(a.out, exist_ok=True)
    today = datetime.date.today()
    upd = tab.updated_at(ds)
    upd_d = datetime.date.fromisoformat(upd[:10]) if upd else None
    first = "Today is %s.%s" % (long_date(today), " This data was last updated on %s." % long_date(upd_d) if upd_d else "")

    # 1. how many provisions each agreement has, to split the work into batches of about --batch-rows rows
    counts = tab.query(ds, [{"fieldCaption": "File ID", "sortDirection": "ASC", "sortPriority": 1},
                            {"fieldCaption": "n", "calculation": "COUNT([File ID])"}])
    counts = [(r["File ID"], int(r["n"])) for r in counts if r.get("File ID") is not None]
    expected = sum(n for _, n in counts)
    log("%d agreements, %d provisions" % (len(counts), expected))
    batches, cur, size = [], [], 0
    for fid, n in counts:
        if cur and size + n > a.batch_rows:
            batches.append(cur); cur, size = [], 0
        cur.append(fid); size += n
    if cur:
        batches.append(cur)

    # 2. read each batch and stream rows into part files
    head = [c[0] for c in COLUMNS]
    fields = query_fields()
    files, part, in_part, total, fh, w = [], 0, 0, 0, None, None
    stamp = today.strftime("%Y%m%d")

    def open_part():
        nonlocal part, in_part, fh, w
        part += 1; in_part = 0
        name = "%s_%s_Part_%04d.csv" % (a.base, stamp, part)
        fh = open(os.path.join(a.out, name), "w", encoding="utf-8-sig", newline="")
        w = csv.writer(fh, lineterminator="\r\n")
        w.writerow([first]); w.writerow(head)
        files.append({"name": name, "rows": 0})

    def close_part():
        nonlocal fh
        if fh:
            fh.close(); fh = None
            files[-1]["rows"] = in_part
            files[-1]["bytes"] = os.path.getsize(os.path.join(a.out, files[-1]["name"]))

    for bi, ids in enumerate(batches, 1):
        rows = tab.query(ds, fields, [{"field": {"fieldCaption": "File ID"}, "filterType": "SET", "values": ids}])
        out = [[fmt(r.get("c%02d" % i), c[2]) for i, c in enumerate(COLUMNS)] for r in rows]
        # agreement, provision type, page, instance (pages and instances sorted as numbers)
        out.sort(key=lambda v: (v[24], v[7], num(v[10]), num(v[9]), v[10], v[8]))
        for v in out:
            if fh is None or in_part >= a.part_rows:
                close_part(); open_part()
            w.writerow(v); in_part += 1; total += 1
        log("batch %d/%d: %d agreements, %d rows (total %d of %d)" % (bi, len(batches), len(ids), len(rows), total, expected))
    if fh is None:
        open_part()
    close_part()

    manifest = {"generated": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
                "dataUpdated": upd, "firstLine": first, "rows": total, "expectedRows": expected,
                "agreements": len(counts), "partRows": a.part_rows, "files": files}
    with open(os.path.join(a.out, "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)
    log("wrote %d rows in %d file(s)" % (total, len(files)))
    if total != expected:
        # identical rows are merged by the query; the Prep flow already removes them, so this should not happen
        log("WARNING: wrote %d rows but the data source counts %d" % (total, expected))


if __name__ == "__main__":
    main()
