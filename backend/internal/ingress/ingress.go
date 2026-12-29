// Package ingress protects the web GUI when it runs as a Home Assistant app. The app uses
// the network of the host, so its port is open to everyone in the network, past the login
// of Home Assistant.
package ingress

import (
	"encoding/json"
	"errors"
	"io/fs"
	"net"
	"os"
)

// OptionsFile - Home Assistant writes the options of the app here before it starts.
// It does not exist in other installations.
const OptionsFile = "/data/options.json"

// Home Assistant sends all requests from this fixed address
var supervisor = net.ParseIP("172.30.32.2")

// Only reports whether just Home Assistant may open the web GUI. That is the case if the
// option direct_access exists and is off, or if the options can't be read.
func Only(optionsFile string) bool {

	file, err := os.ReadFile(optionsFile)
	if errors.Is(err, fs.ErrNotExist) {
		return false
	}

	var options struct {
		DirectAccess *bool `json:"direct_access"`
	}
	if err != nil || json.Unmarshal(file, &options) != nil {
		return true
	}

	return options.DirectAccess != nil && !*options.DirectAccess
}

// FromHomeAssistant expects the address of the connection itself (http.Request.RemoteAddr).
// Headers such as X-Forwarded-For don't count, because everyone can send them.
func FromHomeAssistant(remoteAddr string) bool {

	host, _, err := net.SplitHostPort(remoteAddr)

	return err == nil && supervisor.Equal(net.ParseIP(host))
}
