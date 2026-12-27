"""Regression checks under the same project subpath as GitHub Pages."""
import json
import shutil
import threading
from urllib.parse import urlsplit
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from verify import Quiet


class Pages(Quiet):
    def do_GET(self):
        if not urlsplit(self.path).path.startswith("/cartographer/"):
            return self.send_error(404)
        self.path = self.path[len("/cartographer"):]
        super().do_GET()


def verify(engine):
    server = ThreadingHTTPServer(("127.0.0.1", 0), Pages)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    root = f"http://127.0.0.1:{server.server_port}/cartographer/"
    opts = {"executable_path": shutil.which("chromium")} if engine.name == "chromium" else {}
    browser = engine.launch(**opts)
    page = browser.new_page(viewport={"width":375,"height":812},has_touch=True)
    page.set_default_timeout(10000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(root)
    page.evaluate("async () => { await navigator.serviceWorker.ready }")
    def run(code):
        page.fill("#scratch",code)
        page.click("#execute")
        page.wait_for_function("!document.querySelector('#execute').disabled")
        return page.inner_text("#resultPython").strip()

    page.goto(root+"lab.html?case=8")
    page.click("#runtime summary")
    assert run("print(2 + 2)")=="4"
    server.shutdown()
    server.server_close()

    def go(n):
        page.goto(root+f"lab.html?case={n}")
        page.wait_for_function("document.querySelector('#result').innerText.length>0")

    def download(selector):
        with page.expect_download() as event:
            page.click(selector)
        return event.value.path()

    go(8)
    page.click("#runtime summary")
    assert "SyntaxError" in run("print(3 < = 4)")
    assert "three seconds" in run("while True: pass")
    page.click("#execute")
    page.click("#cancelRun")
    assert "Stopped" in page.inner_text("#resultPython")
    assert run("for n in [2, 3]:\n    print(n ** 2)")=="4\n9"
    page.locator("#scratch").scroll_into_view_if_needed()
    page.screenshot(path=f"/tmp/{engine.name}-python.png")
    page.select_option("#task",index=1)
    page.fill("#answer","gap = 1\nprint(gap < = 1)")
    page.click("#check")
    assert "together" in page.inner_text("#feedback")
    page.fill("#answer","gap=1\nprint(gap<=1)")
    page.click("#check")
    assert "Correct" in page.inner_text("#feedback")
    go(14)
    page.click("#extra summary")
    page.set_input_files("#file",dict(name="tiny.csv",mimeType="text/csv",
        buffer=b"x,y\n0,0\n0.000001,0\n0.000002,0"))
    page.wait_for_function("document.querySelector('#fileStatus').innerText.includes('Local')")
    assert all(x in page.inner_text("#calculation") for x in ["0.000001","0.000002"])
    wrong = download("#save")
    go(15)
    page.fill("#answer","preserve me")
    page.set_input_files("#load",wrong)
    page.wait_for_function("document.querySelector('#message').innerText.includes('Invalid')")
    assert page.input_value("#answer")=="preserve me"
    page.click("#extra summary")
    page.set_input_files("#file",dict(name="data.csv",mimeType="text/csv",
        buffer=b"label,x,y,z\nTestMarker,1,2,3\nB,4,5,6\nC,7,8,9"))
    page.wait_for_function("document.querySelector('#fileStatus').innerText.includes('Local')")
    page.click("#capture")
    page.fill("#report-code","print(12345)")
    page.select_option("#report select >> nth=0","3")
    draft=download("#draft")
    assert json.loads(draft.read_text())["draft"]
    page.reload()
    def restored():
        page.wait_for_function("document.querySelector('#draftStatus')?.textContent.includes('restored')")
        assert page.input_value("#report-code")=="print(12345)"
        assert page.input_value("#report select >> nth=0")=="3"
        assert "TestMarker" in page.inner_text("#info")
        assert "Row 1" in page.inner_text("#runs")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    restored()
    page.click("#extra summary")
    page.click("#remove")
    assert "TestMarker" not in page.evaluate("JSON.stringify([sessionStorage,localStorage])")
    page.set_input_files("#restoreDraft",draft)
    restored()
    page.locator("#draftStatus").scroll_into_view_if_needed()
    page.screenshot(path=f"/tmp/{engine.name}-report.png")
    assert not errors,errors
    browser.close()
    print(engine.name,"Pages, offline and four regressions passed",flush=True)


if __name__=="__main__":
    with sync_playwright() as pw:
        for engine in [pw.chromium,pw.webkit]:
            verify(engine)
