from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend.app.spa import mount_spa

def make_client(tmp_path, with_build=True):
    if with_build:
        (tmp_path / "assets").mkdir()
        (tmp_path / "index.html").write_text("<html>shop</html>")
        (tmp_path / "assets" / "app.js").write_text("console.log(1)")
        (tmp_path / "favicon.svg").write_text("<svg/>")
    (tmp_path.parent / "secret.txt").write_text("nope")
    app = FastAPI()

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    mount_spa(app, tmp_path)
    return TestClient(app)

def test_client_routes_get_index(tmp_path):
    c = make_client(tmp_path)
    for path in ("/", "/products/d01", "/admin/orders"):
        r = c.get(path)
        assert r.status_code == 200 and "shop" in r.text

def test_build_files_and_api_still_work(tmp_path):
    c = make_client(tmp_path)
    assert c.get("/assets/app.js").text == "console.log(1)"
    assert c.get("/favicon.svg").text == "<svg/>"
    assert c.get("/api/health").json() == {"status": "ok"}
    r = c.get("/api/nope")
    assert r.status_code == 404 and r.json() == {"detail": "Not Found"}

def test_traversal_stays_inside_build(tmp_path):
    c = make_client(tmp_path)
    assert "nope" not in c.get("/%2e%2e/secret.txt").text

def test_no_build_means_no_routes(tmp_path):
    c = make_client(tmp_path, with_build=False)
    assert c.get("/").status_code == 404
