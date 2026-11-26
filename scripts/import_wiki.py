"""Import a local clone of a Design Líquido GitHub Wiki into Starlight."""

from __future__ import annotations

import argparse
import ast
import json
import re
import unicodedata
from pathlib import Path
from urllib.parse import unquote


ROOT = Path(__file__).resolve().parents[1]


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value)
    ascii_value = normalized.encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", "-", ascii_value.lower()).strip("-")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="caminho para o clone local da Wiki")
    parser.add_argument("project_slug", help="slug do projeto usado na rota, por exemplo: foles")
    parser.add_argument("repository", help="nome do repositório no GitHub, por exemplo: FolEs")
    parser.add_argument("project_title", help="nome do projeto, por exemplo: FolEs")
    parser.add_argument(
        "--merge-prefix",
        help="agrupar em um único artigo as páginas cujos nomes começam com este prefixo",
    )
    parser.add_argument(
        "--catalog-source",
        type=Path,
        help="diretório com arquivos TypeScript dos modificadores para gerar a tabela de referência",
    )
    args = parser.parse_args()

    source = args.source.resolve()
    if not source.is_dir():
        raise SystemExit(f"Diretório da Wiki não encontrado: {source}")

    source_pages = sorted(
        page for page in source.glob("*.md") if page.name not in {"_Sidebar.md", "_Footer.md"}
    )
    if not source_pages:
        raise SystemExit(f"Nenhuma página Markdown encontrada em: {source}")

    merged_pages = [
        page for page in source_pages if args.merge_prefix and page.stem.startswith(args.merge_prefix)
    ]

    destination = ROOT / "src" / "content" / "docs" / "projetos" / args.project_slug
    wiki_url = re.compile(
        rf"https?://github\.com/DesignLiquido/{re.escape(args.repository)}/wiki(?:/([^)#?]+))?(#[^\s)]*)?",
        re.IGNORECASE,
    )
    slugs = {slugify(page.stem): slugify(page.stem) for page in source_pages}
    slugs["home"] = "index"
    if args.project_slug == "delegua":
        slugs["inicial"] = "introducao"
        slugs["estruturas-de-dados"] = "estruturas-de-dados-elementares"
        slugs["inferencia-de-variaveis"] = "tipos-e-inferencia-de-variaveis"

    destination.mkdir(parents=True, exist_ok=True)
    for page in source_pages:
        page_slug = slugs[slugify(page.stem)]
        target = destination / ("index.md" if page_slug == "index" else f"{page_slug}.md")
        if page in merged_pages:
            if target.exists():
                target.unlink()
            continue
        content = page.read_text(encoding="utf-8-sig")

        heading = re.search(r"(?m)^#\s+(.+?)\s*$", content)
        if page.stem == "Home":
            title = args.project_title
            description = f"Documentação e guias do projeto {args.project_title}."
        else:
            title = heading.group(1).strip() if heading else page.stem.replace("-", " ")
            if page.stem.startswith("Modificador-"):
                property_name = page.stem.removeprefix("Modificador-").replace("`", "")
                title = f"Modificador FolEs: {property_name}"
            description = f"Documentação de {title} no projeto {args.project_title}."

        if heading and heading.start() == 0:
            content = content[heading.end() :].lstrip("\r\n")

        def localize_wiki_link(match: re.Match[str]) -> str:
            wiki_page = unquote(match.group(1) or "Home")
            target_slug = slugs.get(slugify(wiki_page))
            if target_slug is None:
                return match.group(0)
            path = f"/docs/projetos/{args.project_slug}/"
            if target_slug != "index":
                path += f"{target_slug}/"
            return path + (match.group(2) or "")

        content = wiki_url.sub(localize_wiki_link, content)
        frontmatter = (
            "---\n"
            f"title: {json.dumps(title, ensure_ascii=False)}\n"
            f"description: {json.dumps(description, ensure_ascii=False)}\n"
            "---\n\n"
        )
        target.write_text(frontmatter + content.rstrip() + "\n", encoding="utf-8")

    if merged_pages:
        sections = []
        for page in merged_pages:
            property_name = page.stem.removeprefix(args.merge_prefix).replace("`", "")
            content = page.read_text(encoding="utf-8-sig").strip()
            content = re.sub(r"(?m)^# (.+)$", r"### \1", content)
            sections.append(f"## `{property_name}`\n\n{content}")

        catalog = ""
        if args.catalog_source:
            catalog_source = args.catalog_source.resolve()
            if not catalog_source.is_dir():
                raise SystemExit(f"Diretório de origem do catálogo não encontrado: {catalog_source}")

            modifier_files = sorted(
                path
                for path in catalog_source.glob("*.ts")
                if path.name != "index.ts"
            )
            if not modifier_files:
                raise SystemExit(f"Nenhum arquivo de modificador encontrado em: {catalog_source}")

            string_token = re.compile(r"\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'")

            def static_strings(source_text: str, field: str) -> list[str]:
                assignment = re.search(rf"static\s+{field}\s*:[^=]*=\s*", source_text)
                if assignment is None:
                    raise SystemExit(f"Campo {field} não encontrado em um arquivo de modificador.")
                value = source_text[assignment.end() :].lstrip()
                if value.startswith("["):
                    expression = value[: value.index("]") + 1]
                else:
                    token = string_token.match(value)
                    if token is None:
                        raise SystemExit(f"Valor {field} não reconhecido em um arquivo de modificador.")
                    expression = token.group(0)
                return [ast.literal_eval(token) for token in string_token.findall(expression)]

            rows = []
            for modifier_file in modifier_files:
                source_text = modifier_file.read_text(encoding="utf-8-sig")
                names = static_strings(source_text, "nomeFolEs")
                css_name = static_strings(source_text, "nomeCss")[0]
                description = static_strings(source_text, "descricao")[0]
                display_names = ", ".join(f"`{name}`" for name in names)
                description = description.replace("|", "\\|").replace("\r", " ").replace("\n", " ")
                rows.append(f"| {display_names} | `{css_name}` | {description} |")

            catalog = (
                f"## Catálogo completo\n\n"
                f"O catálogo de FolEs contém {len(rows)} modificadores. As formas acentuadas e não acentuadas aceitas por um mesmo modificador aparecem juntas.\n\n"
                "| Modificador em FolEs | Propriedade CSS | Descrição |\n"
                "| --- | --- | --- |\n"
                + "\n".join(rows)
                + "\n\n"
            )

        merged_title = "Modificadores"
        merged_description = f"Referência dos modificadores de estilo da linguagem {args.project_title}."
        frontmatter = (
            "---\n"
            f"title: {json.dumps(merged_title, ensure_ascii=False)}\n"
            f"description: {json.dumps(merged_description, ensure_ascii=False)}\n"
            "---\n\n"
        )
        merged_target = destination / f"{slugify(merged_title)}.md"
        merged_target.write_text(
            frontmatter + catalog + "## Guias da Wiki\n\n" + "\n\n".join(sections) + "\n",
            encoding="utf-8",
        )

    legacy_page = destination.with_suffix(".md")
    if legacy_page.exists():
        legacy_page.unlink()

    print(f"Importadas {len(source_pages)} páginas para {destination}")


if __name__ == "__main__":
    main()
