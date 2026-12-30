package influx

import (
	"fmt"
	"strings"

	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

// Characters with a special meaning in tag values of the line protocol
var escaper = strings.NewReplacer(" ", `\ `, ",", `\,`, "=", `\=`, "\n", `\ `, "\r", "")

// line returns the state of a host in InfluxDB's line protocol. Tags without a value are not
// allowed there, so they are left out.
func line(host models.Host) string {
	if host.Name == "" {
		host.Name = "unknown"
	}

	var b strings.Builder
	b.WriteString("WatchYourLAN")
	for _, tag := range [][2]string{{"IP", host.IP}, {"iface", host.Iface}, {"name", host.Name}, {"mac", host.Mac}} {
		if tag[1] != "" {
			b.WriteString("," + tag[0] + "=" + escaper.Replace(tag[1]))
		}
	}
	fmt.Fprintf(&b, ",known=%d state=%d", host.Known, host.Now)

	return b.String()
}
