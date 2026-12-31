package configs

import (
	"encoding/xml"
	"os"
	"regexp"
	"slices"
	"strings"
	"testing"
)

func currentVersion(t *testing.T) string {
	t.Helper()
	file, err := os.ReadFile("../internal/web/public/version")
	if err != nil {
		t.Fatal(err)
	}
	return strings.TrimPrefix(strings.TrimSpace(string(file)), "VERSION=")
}

// Software centers show the newest release from the metainfo file under "What's new".
// This fails if a version is released without an entry there.
func TestMetainfoHasCurrentVersion(t *testing.T) {
	version := currentVersion(t)

	file, err := os.ReadFile("io.github.gbomacfly.watchyourlan.metainfo.xml")
	if err != nil {
		t.Fatal(err)
	}
	var metainfo struct {
		Releases []struct {
			Version string `xml:"version,attr"`
		} `xml:"releases>release"`
	}
	if err = xml.Unmarshal(file, &metainfo); err != nil {
		t.Fatal(err)
	}
	if len(metainfo.Releases) == 0 || metainfo.Releases[0].Version != version {
		t.Errorf("the first release in the metainfo file must be the current version %s", version)
	}
}

// Home Assistant offers an update as soon as this version changes, and shows the changelog.
func TestHomeAssistantAppHasCurrentVersion(t *testing.T) {
	const dir = "../../home-assistant/watchyourlan/"
	version := currentVersion(t)

	config, err := os.ReadFile(dir + "config.yaml")
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(string(config), "\nversion: \""+version+"\"\n") {
		t.Errorf("the version in config.yaml must be %s", version)
	}

	changelog, err := os.ReadFile(dir + "CHANGELOG.md")
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(string(changelog), "\n## "+version+"\n") {
		t.Errorf("CHANGELOG.md needs an entry for %s", version)
	}
}

// Every version has to be in the English and in the German changelog.
func TestChangelogsHaveSameVersions(t *testing.T) {
	heading := regexp.MustCompile(`(?m)^## .*$`)
	var versions [2][]string
	for i, name := range []string{"CHANGELOG.md", "CHANGELOG.de.md"} {
		text, err := os.ReadFile("../../" + name)
		if err != nil {
			t.Fatal(err)
		}
		versions[i] = heading.FindAllString(string(text), -1)
	}
	if !slices.Equal(versions[0], versions[1]) {
		t.Errorf("CHANGELOG.md and CHANGELOG.de.md have different versions")
	}
}

// Both man pages explain every option from the documentation.
func TestManPagesHaveAllOptions(t *testing.T) {
	docs, err := os.ReadFile("../../docs/CONFIGURATION.md")
	if err != nil {
		t.Fatal(err)
	}
	rows := regexp.MustCompile("(?m)^\\| (`.*?`) \\|(.*)$").FindAllStringSubmatch(string(docs), -1)
	if len(rows) == 0 {
		t.Fatal("no options found in CONFIGURATION.md")
	}

	for _, name := range []string{"man/watchyourlan.1", "man/watchyourlan.de.1"} {
		page, err := os.ReadFile(name)
		if err != nil {
			t.Fatal(err)
		}
		for _, row := range rows {
			if strings.Contains(row[2], "DEPRECATED") {
				continue
			}
			for _, option := range strings.Fields(strings.ReplaceAll(row[1], "`", "")) {
				if !strings.Contains(string(page), strings.ReplaceAll(option, "-", `\-`)) {
					t.Errorf("%s does not explain %s", name, option)
				}
			}
		}
	}
}
