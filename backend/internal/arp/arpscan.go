package arp

import (
	"errors"
	"log/slog"
	"net"
	"os/exec"
	"slices"
	"strings"
	"time"

	"github.com/gbomacfly/WatchYourLAN/internal/macvendor"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

// failed logs what arp-scan itself reports, for example that an interface does not exist.
// The error alone would only say "exit status 1".
func failed(cmd *exec.Cmd, err error) bool {
	if err == nil {
		return false
	}
	message := err.Error()

	var exitErr *exec.ExitError
	if errors.As(err, &exitErr) && len(exitErr.Stderr) > 0 {
		message = strings.TrimSpace(string(exitErr.Stderr))
	}
	slog.Error("Scan failed", "command", cmd.String(), "error", message)

	return true
}

func run(args []string) string {
	cmd := exec.Command("arp-scan", args...)

	out, err := cmd.Output()
	slog.Debug(cmd.String())

	if failed(cmd, err) {
		return ""
	}
	return string(out)
}

// ifaceArgs returns the arguments to scan one interface, args are the additional ones
func ifaceArgs(iface, args string) []string {
	return slices.Concat([]string{"-glNx"}, strings.Fields(args), []string{"-I", iface})
}

// parseOutput reads the lines "IP<tab>MAC<tab>vendor". Everything else is skipped, for
// example the header and footer that arp-scan prints without the option -x.
func parseOutput(text, iface string) []models.Host {
	foundHosts := []models.Host{}
	date := time.Now().Format("2006-01-02 15:04:05")

	for line := range strings.Lines(text) {
		fields := strings.Split(strings.TrimRight(line, "\r\n"), "\t")
		if len(fields) < 2 || net.ParseIP(fields[0]) == nil {
			continue
		}

		host := models.Host{Iface: iface, IP: fields[0], Mac: fields[1], Date: date, Now: 1}
		if len(fields) > 2 {
			host.Hw = macvendor.Detect(host.Mac, fields[2])
		}
		foundHosts = append(foundHosts, host)
	}

	return foundHosts
}

// Scan all interfaces
func Scan(ifaces, args string, strs []string) []models.Host {
	foundHosts := []models.Host{}

	scan := func(args []string, iface string) {
		text := run(args)
		slog.Debug("Found IPs: \n" + text)
		foundHosts = append(foundHosts, parseOutput(text, iface)...)
	}

	for _, iface := range strings.Fields(ifaces) {
		slog.Debug("Scanning interface " + iface)
		scan(ifaceArgs(iface, args), iface)
	}

	for _, s := range strs {
		if fields := strings.Fields(s); len(fields) > 0 {
			slog.Debug("Scanning string " + s)
			scan(fields, fields[len(fields)-1])
		}
	}

	return foundHosts
}
