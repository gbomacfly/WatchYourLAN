package notify

import (
	"html"
	"net/url"
	"slices"
	"strings"

	"github.com/nicholas-fedor/shoutrrr/pkg/types"

	"github.com/gbomacfly/WatchYourLAN/internal/macvendor"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

type texts struct {
	newHost, test, testBody                  string
	name, ip, mac, vendor, iface, view, from string
	random, fritz                            string
}

// The vendors have the same names as in the web GUI, see frontend/src/functions/texts.ts
var english = texts{
	newHost:  "New device in the network",
	test:     "Test notification",
	testBody: "Notifications from WatchYourLAN work.",
	name:     "Name",
	ip:       "IP address",
	mac:      "MAC address",
	vendor:   "Vendor",
	iface:    "Interface",
	view:     "View",
	from:     "WatchYourLAN on",
	random:   "Random or virtual address",
	fritz:    macvendor.Fritz,
}

var german = texts{
	newHost:  "Neues Gerät im Netz",
	test:     "Testbenachrichtigung",
	testBody: "Benachrichtigungen von WatchYourLAN funktionieren.",
	name:     "Name",
	ip:       "IP-Adresse",
	mac:      "MAC-Adresse",
	vendor:   "Hersteller",
	iface:    "Schnittstelle",
	view:     "Ansehen",
	from:     "WatchYourLAN auf",
	random:   "Zufällige oder virtuelle Adresse",
	fritz:    "FRITZ! (vermutlich)",
}

// textsFor returns the texts for the language of the web GUI. With "auto" it is English,
// because there is no browser to follow when a notification is sent.
func textsFor(language string) texts {
	if language == "de" {
		return german
	}

	return english
}

type message struct {
	title, body string
}

// newHostMessage tells about a device that was found for the first time
func (t texts) newHostMessage(host models.Host, link, hostname string) message {

	title := t.newHost + ": " + host.IP
	if name := oneLine(host.Name); name != "" {
		title = t.newHost + ": " + name + " (" + host.IP + ")"
	}

	vendor := host.Hw
	switch vendor {
	case macvendor.LocallyAdministered:
		vendor = t.random
	case macvendor.Fritz:
		vendor = t.fritz
	}

	var lines []string
	for _, line := range [][2]string{
		{t.name, host.Name}, {t.ip, host.IP}, {t.mac, host.Mac}, {t.vendor, vendor}, {t.iface, host.Iface},
	} {
		if value := oneLine(line[1]); value != "" {
			lines = append(lines, line[0]+": "+value)
		}
	}

	return message{title, t.body(strings.Join(lines, "\n"), link, hostname)}
}

func (t texts) testMessage(link, hostname string) message {
	return message{t.test, t.body(t.testBody, link, hostname)}
}

// body adds the link to the web GUI and the device the message comes from
func (t texts) body(text, link, hostname string) string {
	if link != "" {
		text += "\n\n" + t.view + ": " + link
	}
	if hostname != "" {
		text += "\n\n" + t.from + " " + hostname
	}

	return text
}

func oneLine(text string) string {
	return strings.Join(strings.Fields(text), " ")
}

// Services of Shoutrrr that show a title. All others get it as the first line of the text.
var withTitle = []string{
	"bark", "discord", "fluxer", "gotify", "healthchecks", "homeassistant", "join", "lark",
	"matrix", "mattermost", "notifiarr", "ntfy", "opsgenie", "pagerduty", "pushbullet",
	"pushover", "signal", "signalgrid", "slack", "smtp", "teams", "telegram", "twilio",
	"watchgoose", "xmpp", "xmpps", "zulip",
}

// forService returns the text and the parameters to send to a Shoutrrr URL. What is set in
// the URL is never replaced.
func (m message) forService(shoutURL string) (string, *types.Params) {

	service, rest, _ := strings.Cut(strings.TrimSpace(shoutURL), ":")
	service, _, _ = strings.Cut(strings.ToLower(service), "+") // for example teams+https
	_, rest, _ = strings.Cut(rest, "?")
	rest, _, _ = strings.Cut(rest, "#")
	query, _ := url.ParseQuery(rest) // what can't be read is reported when sending

	set := make(map[string]string)
	for key, values := range query {
		set[strings.ToLower(key)] = values[0]
	}

	showsTitle := slices.Contains(withTitle, service)
	switch service {
	case "generic":
		showsTitle = set["template"] != "" // otherwise only the text is sent
	case "ifttt":
		showsTitle = set["titlevalue"] != "" && set["titlevalue"] != "0"
	}

	text := m.body
	params := types.Params{}

	// Discord would show every line as a message of its own
	if service == "discord" || service == "fluxer" {
		if _, ok := set["splitlines"]; !ok {
			params["splitlines"] = "no"
		}
	}

	_, ownTitle := set["title"]
	if service == "smtp" {
		_, ownSubject := set["subject"]
		ownTitle = ownTitle || ownSubject

		// Introduce ourselves with the name of this device. The default is "localhost", which
		// mail servers warn about or even refuse.
		if _, ok := set["clienthost"]; !ok {
			params["clienthost"] = "auto"
		}
		if isYes(set["usehtml"]) {
			text = strings.ReplaceAll(html.EscapeString(text), "\n", "<br>\n")
		}
	}

	switch {
	case !showsTitle:
		text = m.title + "\n\n" + text
	case !ownTitle:
		params.SetTitle(m.title)
	}

	return text, &params
}

// isYes understands the same values as Shoutrrr
func isYes(value string) bool {
	return slices.Contains([]string{"true", "1", "yes", "y"}, strings.ToLower(value))
}
