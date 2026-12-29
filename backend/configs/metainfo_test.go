package configs

import (
	"encoding/xml"
	"os"
	"strings"
	"testing"
)

// Software centers show the newest release from the metainfo file under "What's new".
// This fails if a version is released without an entry there.
func TestMetainfoHasCurrentVersion(t *testing.T) {
	file, err := os.ReadFile("../internal/web/public/version")
	if err != nil {
		t.Fatal(err)
	}
	version := strings.TrimPrefix(strings.TrimSpace(string(file)), "VERSION=")

	file, err = os.ReadFile("io.github.gbomacfly.watchyourlan.metainfo.xml")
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
