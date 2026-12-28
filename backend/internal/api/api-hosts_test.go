package api

import (
	"encoding/json"
	"testing"

	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

func TestHostChangesApply(t *testing.T) {
	cases := []struct {
		name      string
		body      string
		wantOk    bool
		wantName  string
		wantKnown int
	}{
		{"known only keeps name", `{"Known": 1}`, true, "nas", 1},
		{"name only keeps known", `{"Name": "a/b"}`, true, "a/b", 0},
		{"empty name is a change", `{"Name": ""}`, true, "", 0},
		{"nothing sent", `{}`, true, "nas", 0},
		{"invalid known changes nothing", `{"Name": "x", "Known": 2}`, false, "nas", 0},
	}

	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			var changes hostChanges
			if err := json.Unmarshal([]byte(c.body), &changes); err != nil {
				t.Fatalf("unmarshal: %v", err)
			}

			host := models.Host{ID: 1, Name: "nas"}
			ok := changes.apply(&host)
			if ok != c.wantOk || host.Name != c.wantName || host.Known != c.wantKnown {
				t.Errorf("apply(%s) = %v, name %q, known %d; want %v, %q, %d", c.body, ok, host.Name, host.Known, c.wantOk, c.wantName, c.wantKnown)
			}
		})
	}
}
