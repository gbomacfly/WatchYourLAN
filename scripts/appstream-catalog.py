#!/usr/bin/env python3
"""Turns the metainfo file of a package into a DEP-11 catalog, which software centers read
from package sources to list packages that are not installed yet.

Usage: appstream-catalog.py <metainfo.xml> <output.yml>
Needs python3-yaml.
"""
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from xml.sax.saxutils import escape

import yaml

LANG = "{http://www.w3.org/XML/1998/namespace}lang"
ORIGIN = "watchyourlan-stable-main"
ICON_URL = "https://raw.githubusercontent.com/gbomacfly/WatchYourLAN/main/assets/logo.png"


def language(element):
    return element.get(LANG, "C")


def texts(parent, tag):
    return {language(e): e.text for e in parent.findall(tag)}


def description(parent):
    """One HTML text for each language. In the metainfo file they are mixed."""
    result = {}
    for block in parent.find("description"):
        if block.tag == "ul":
            items = {}
            for item in block:
                items.setdefault(language(item), []).append(f"<li>{escape(item.text)}</li>")
            for lang, lines in items.items():
                result[lang] = result.get(lang, "") + "<ul>" + "".join(lines) + "</ul>"
        elif block.tag == "p":
            lang = language(block)
            result[lang] = result.get(lang, "") + f"<p>{escape(block.text)}</p>"
        else:
            sys.exit(f"Unsupported element in a description: {block.tag}")
    return result


def timestamp(date):
    return int(datetime.fromisoformat(date).replace(tzinfo=timezone.utc).timestamp())


def main(source, target):
    app = ET.parse(source).getroot()
    package = app.findtext("pkgname")
    developer = app.find("developer")

    component = {
        "Type": app.get("type"),
        "ID": app.findtext("id"),
        "Package": package,
        "ProjectLicense": app.findtext("project_license"),
        "Name": texts(app, "name"),
        "Summary": texts(app, "summary"),
        "Description": description(app),
        # AppStream before 1.0 only knows the first one
        "DeveloperName": {"C": developer.findtext("name")},
        "Developer": {"id": developer.get("id"), "name": {"C": developer.findtext("name")}},
        "Categories": [e.text for e in app.iterfind("categories/category")],
        "Url": {e.get("type"): e.text for e in app.findall("url")},
        "Icon": {
            "cached": [{"name": f"{package}_{package}.png", "width": s, "height": s} for s in (48, 64, 128)],
            "remote": [{"url": ICON_URL, "width": 512, "height": 512}],
        },
        "Launchable": {"desktop-id": [e.text for e in app.findall("launchable")]},
        "Screenshots": [
            {
                "default": e.get("type") == "default",
                "caption": texts(e, "caption"),
                "thumbnails": [],
                "source-image": {"url": e.findtext("image")},
            }
            for e in app.iterfind("screenshots/screenshot")
        ],
        "Releases": [
            {
                "version": e.get("version"),
                "type": "stable",
                "unix-timestamp": timestamp(e.get("date")),
                "description": description(e),
                "url": {"details": e.findtext("url")},
            }
            for e in app.iterfind("releases/release")
        ],
        "ContentRating": {"oars-1.1": {}},
    }

    with open(target, "w", encoding="utf-8") as file:
        yaml.safe_dump_all(
            [{"File": "DEP-11", "Version": "0.16", "Origin": ORIGIN}, component],
            file, explicit_start=True, allow_unicode=True, sort_keys=False, width=1000)


main(*sys.argv[1:])
