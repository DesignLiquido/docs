"""Import a local clone of the Delégua GitHub Wiki into the Starlight docs."""

from __future__ import annotations

import json
import re
import sys
import unicodedata
from pathlib import Path
from urllib.parse import unquote


ROOT = Path(__file__).resolve().parents[1]
DESTINATION = ROOT / "src" / "content" / "docs" / "projetos" / "delegua"
WIKI_URL = re.compile(
    r"https?://github\.com/DesignLiquido/delegua/wiki(?:/([^)#?]+))?(#[^\s)]*)?",
    re.IGNORECASE,
)


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value)
    ascii_value = normalized.encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", "-", ascii_value.lower()).strip("-")


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("Uso: python scripts/import_delegua_wiki.py <caminho-para-clone-wiki>")

    source = Path(sys.argv[1]).resolve()
    if not source.is_dir():
        raise SystemExit(f"Diretório da Wiki não encontrado: {source}")

    source_pages = sorted(
        page for page in source.glob("*.md") if page.name not in {"_Sidebar.md", "_Footer.md"}
    )
    if not source_pages:
        raise SystemExit(f"Nenhuma página Markdown encontrada em: {source}")

    slugs = {slugify(page.stem): slugify(page.stem) for page in source_pages}
    slugs["home"] = "index"
    slugs["inicial"] = "introducao"
    slugs["estruturas-de-dados"] = "estruturas-de-dados-elementares"
    slugs["inferencia-de-variaveis"] = "tipos-e-inferencia-de-variaveis"

    DESTINATION.mkdir(parents=True, exist_ok=True)
    for page in source_pages:
        page_slug = slugs[slugify(page.stem)]
        target = DESTINATION / ("index.md" if page_slug == "index" else f"{page_slug}.md")
        content = page.read_text(encoding="utf-8-sig")

        heading = re.search(r"(?m)^#\s+(.+?)\s*$", content)
        if page.stem == "Home":
            title = "Delégua"
            description = "Documentação e guias da linguagem de programação Delégua."
        else:
            title = heading.group(1).strip() if heading else page.stem.replace("-", " ")
            description = f"Documentação de {title} na linguagem Delégua."

        if heading and heading.start() == 0:
            content = content[heading.end() :].lstrip("\r\n")

        def localize_wiki_link(match: re.Match[str]) -> str:
            wiki_page = unquote(match.group(1) or "Home")
            target_slug = slugs.get(slugify(wiki_page))
            if target_slug is None:
                return match.group(0)
            path = "/docs/projetos/delegua/" if target_slug == "index" else f"/docs/projetos/delegua/{target_slug}/"
            return path + (match.group(2) or "")

        content = WIKI_URL.sub(localize_wiki_link, content)
        frontmatter = (
            "---\n"
            f"title: {json.dumps(title, ensure_ascii=False)}\n"
            f"description: {json.dumps(description, ensure_ascii=False)}\n"
            "---\n\n"
        )
        target.write_text(frontmatter + content.rstrip() + "\n", encoding="utf-8")

    legacy_page = DESTINATION.with_suffix(".md")
    if legacy_page.exists():
        legacy_page.unlink()

    print(f"Importadas {len(source_pages)} páginas para {DESTINATION}")


if __name__ == "__main__":
    main()
