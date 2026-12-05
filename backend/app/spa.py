from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

def mount_spa(app: FastAPI, dist: Path) -> None:
    """Serve the built React app, sending unknown paths to index.html for client-side routing.

    Does nothing when there is no build, so `npm run dev` and the tests keep using Vite.
    Call it after every API router: FastAPI matches routes in order, so /api wins.
    """
    index = dist / "index.html"
    if not index.is_file():
        return
    root = dist.resolve()
    app.mount("/assets", StaticFiles(directory=dist / "assets"), name="assets")

    @app.get("/{path:path}", include_in_schema=False)
    def spa(path: str):
        if path == "api" or path.startswith("api/"):
            raise HTTPException(404, "Not Found")
        file = (root / path).resolve()
        # is_relative_to keeps "../" requests inside the build folder.
        if path and file.is_relative_to(root) and file.is_file():
            return FileResponse(file)
        return FileResponse(index)
