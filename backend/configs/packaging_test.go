package configs

import (
	"encoding/xml"
	"os"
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
