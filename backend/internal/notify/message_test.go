package notify

import (
	"slices"
	"strings"
	"testing"

	"github.com/nicholas-fedor/shoutrrr/pkg/router"

	"github.com/gbomacfly/WatchYourLAN/internal/macvendor"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

func TestNewHostMessage(t *testing.T) {
	host := models.Host{Name: "Drucker", IP: "192.168.1.50", Mac: "00:11:22:33:44:55", Hw: "Brother", Iface: "br0"}

	got := textsFor("de").newHostMessage(host, "http://192.168.1.10:8840/host/12", "server")
	want := message{
		title: "Neues Gerät im Netz: Drucker (192.168.1.50)",
		body: `Name: Drucker
IP-Adresse: 192.168.1.50
MAC-Adresse: 00:11:22:33:44:55
Hersteller: Brother
Schnittstelle: br0

Ansehen: http://192.168.1.10:8840/host/12

WatchYourLAN auf server`,
	}
	if got != want {
		t.Errorf("got %q, want %q", got, want)
	}

	// Without a name, link and host name
	host = models.Host{IP: "192.168.1.50", Mac: "02:11:22:33:44:55", Hw: macvendor.LocallyAdministered, Iface: "br0"}
	got = textsFor("auto").newHostMessage(host, "", "")
	want = message{
		title: "New device in the network: 192.168.1.50",
		body: `IP address: 192.168.1.50
MAC address: 02:11:22:33:44:55
Vendor: Random or virtual address
Interface: br0`,
	}
	if got != want {
		t.Errorf("got %q, want %q", got, want)
	}

	// The name comes from the network. It must not add lines, for example to a mail header.
	host.Name = "a\r\nBcc: b"
	if got = textsFor("en").newHostMessage(host, "", ""); strings.ContainsAny(got.title, "\r\n") {
		t.Errorf("line break in the title: %q", got.title)
	}
}

func TestForService(t *testing.T) {
	msg := message{title: "Title", body: "a & b\nc"}

	tests := map[string]struct {
		url, text, title, clientHost string
	}{
		"ntfy":                  {"ntfy://ntfy.sh/topic", "a & b\nc", "Title", ""},
		"own title":             {"ntfy://ntfy.sh/topic?Title=Mine", "a & b\nc", "", ""},
		"custom address":        {"teams+https://example.com/hook", "a & b\nc", "Title", ""},
		"mail":                  {"smtp://mail:25/?fromaddress=a@b.c", "a & b\nc", "Title", "auto"},
		"mail with subject":     {"smtp://mail:25/?subject=Mine", "a & b\nc", "", "auto"},
		"mail with client host": {"smtp://mail:25/?clientHost=me", "a & b\nc", "Title", ""},
		"HTML mail":             {"smtp://mail:25/?useHTML=Yes", "a &amp; b<br>\nc", "Title", "auto"},
		"service without title": {"rocketchat://host/a/b", "Title\n\na & b\nc", "", ""},
		"generic":               {"generic://host/path", "Title\n\na & b\nc", "", ""},
		"generic with template": {"generic+https://host/path?template=json", "a & b\nc", "Title", ""},
		"not a URL":             {"nonsense", "Title\n\na & b\nc", "", ""},
	}

	for name, test := range tests {
		text, params := msg.forService(test.url)
		if text != test.text {
			t.Errorf("%s: text %q, want %q", name, text, test.text)
		}
		if got := (*params)["title"]; got != test.title {
			t.Errorf("%s: title %q, want %q", name, got, test.title)
		}
		if got := (*params)["clienthost"]; got != test.clientHost {
			t.Errorf("%s: clienthost %q, want %q", name, got, test.clientHost)
		}
	}
}

func TestWithTitleIsKnown(t *testing.T) {
	known := router.SupportedSchemas()
	for _, service := range withTitle {
		if !slices.Contains(known, service) {
			t.Errorf("Shoutrrr doesn't know %q", service)
		}
	}
}

func TestForServiceDiscord(t *testing.T) {
	for url, want := range map[string]string{
		"discord://token@id":                "no",
		"discord://token@id?splitLines=yes": "",
		"ntfy://ntfy.sh/topic":              "",
	} {
		if _, params := (message{}).forService(url); (*params)["splitlines"] != want {
			t.Errorf("%s: splitlines %q, want %q", url, (*params)["splitlines"], want)
		}
	}
}
