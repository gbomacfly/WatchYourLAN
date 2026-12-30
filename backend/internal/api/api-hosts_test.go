package api

import (
	"encoding/json"
	"maps"
	"testing"

	"github.com/gbomacfly/WatchYourLAN/internal/gdb"
)

func TestHostChangesColumns(t *testing.T) {
	cases := []struct {
		name string
		body string
		ok   bool
		want gdb.Changes
	}{
		{"only known", `{"Known": 1}`, true, gdb.Changes{"KNOWN": 1}},
		{"only name", `{"Name": "a/b"}`, true, gdb.Changes{"NAME": "a/b"}},
		{"empty name is a change", `{"Name": ""}`, true, gdb.Changes{"NAME": ""}},
		{"nothing sent", `{}`, true, gdb.Changes{}},
		{"invalid known changes nothing", `{"Name": "x", "Known": 2}`, false, nil},
	}

	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			var request hostChanges
			if err := json.Unmarshal([]byte(c.body), &request); err != nil {
				t.Fatalf("unmarshal: %v", err)
			}

			got, ok := request.columns()
			if ok != c.ok || !maps.Equal(got, c.want) {
				t.Errorf("columns(%s) = %v, %v; want %v, %v", c.body, got, ok, c.want, c.ok)
			}
		})
	}
}

func TestAtLeast(t *testing.T) {
	for value, want := range map[string]int{"60": 60, "1": 1, "0": 120, "-5": 120, "": 120, "2h": 120} {
		if got := atLeast(1, value, 120); got != want {
			t.Errorf("atLeast(1, %q, 120) = %d, want %d", value, got, want)
		}
	}
}
