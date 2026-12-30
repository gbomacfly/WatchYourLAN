// Package guiurl builds links to the web GUI, for example for notifications.
package guiurl

import (
	"net"
	"strconv"
	"strings"
)

// Server is what is needed to find the address of the web GUI.
type Server struct {
	URL         string   // from the settings, empty is automatic
	Host        string   // the web GUI listens on this address
	Port        string   //
	Addresses   []string // of this device, the best one first, with or without prefix length
	OnlyIngress bool     // can only be opened in Home Assistant
}

// Link returns the address of a host's page, or of the web GUI itself if the ID is 0. It is
// empty if the web GUI can't be reached from other devices, or if that isn't known.
func (s Server) Link(hostID int) string {

	url := strings.TrimRight(strings.TrimSpace(s.URL), "/")
	if url != "" && !strings.Contains(url, "://") {
		url = "http://" + url
	}

	if s.OnlyIngress {
		return url // Home Assistant shows the web GUI at this address, but not its pages
	}
	if url == "" {
		address := s.address()
		if address == "" {
			return ""
		}
		url = "http://" + net.JoinHostPort(address, s.Port)
	}
	if hostID > 0 {
		return url + "/host/" + strconv.Itoa(hostID)
	}

	return url + "/"
}

func (s Server) address() string {

	host := strings.Trim(s.Host, "[]")
	ip := net.ParseIP(host)

	if host == "localhost" || (ip != nil && ip.IsLoopback()) {
		return ""
	}
	if host != "" && (ip == nil || !ip.IsUnspecified()) {
		return host
	}
	if len(s.Addresses) == 0 {
		return ""
	}
	address, _, _ := strings.Cut(s.Addresses[0], "/")

	return address
}
