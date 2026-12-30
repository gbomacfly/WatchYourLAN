// Package netifaces lists the network interfaces that can be scanned.
package netifaces

import (
	"net"
	"os"
	"slices"
	"sort"
	"strings"
)

// Iface - a network interface
type Iface struct {
	Name    string
	Address string // IPv4 address with prefix length, for example 192.168.1.20/24
	Default bool   // has the default route, so it's most likely the right one
}

// Interfaces that containers and virtual machines create. "br-" only matches Docker's
// networks, a real bridge such as br0 stays in the list.
var virtual = []string{"docker", "br-", "veth", "hassio", "virbr", "vnet", "cni", "flannel", "cali", "podman", "lxcbr", "lxdbr"}

// List returns the interfaces that make sense to scan, the one with the default route first.
// Interfaces of containers and virtual machines are only listed if their names are given.
func List(always ...string) []Iface {
	list := []Iface{}

	all, err := net.Interfaces()
	if err != nil {
		return list
	}
	routes, _ := os.ReadFile("/proc/net/route")
	defaults := defaultRoutes(string(routes))

	for _, iface := range all {
		// arp-scan needs a hardware address, so VPN tunnels are left out too
		if iface.Flags&net.FlagUp == 0 || iface.Flags&net.FlagLoopback != 0 || len(iface.HardwareAddr) == 0 ||
			(isVirtual(iface.Name) && !slices.Contains(always, iface.Name)) {
			continue
		}
		if address := ipv4(iface); address != "" {
			list = append(list, Iface{Name: iface.Name, Address: address, Default: defaults[iface.Name]})
		}
	}

	sort.SliceStable(list, func(i, j int) bool { return list[i].Default && !list[j].Default })

	return list
}

// Missing returns the names from a space separated list that don't exist on this device.
func Missing(names string) []string {
	missing := []string{}

	for _, name := range strings.Fields(names) {
		if _, err := net.InterfaceByName(name); err != nil {
			missing = append(missing, name)
		}
	}

	return missing
}

func ipv4(iface net.Interface) string {
	addresses, err := iface.Addrs()
	if err != nil {
		return ""
	}
	for _, address := range addresses {
		if ipNet, ok := address.(*net.IPNet); ok && ipNet.IP.To4() != nil {
			return ipNet.String()
		}
	}
	return ""
}

func isVirtual(name string) bool {
	for _, prefix := range virtual {
		if strings.HasPrefix(name, prefix) {
			return true
		}
	}
	return false
}

// defaultRoutes reads the interfaces with a default route from /proc/net/route.
func defaultRoutes(routes string) map[string]bool {
	found := map[string]bool{}

	for _, line := range strings.Split(routes, "\n") {
		// Iface Destination Gateway Flags RefCnt Use Metric Mask ...
		fields := strings.Fields(line)
		if len(fields) > 7 && fields[1] == "00000000" && fields[7] == "00000000" {
			found[fields[0]] = true
		}
	}

	return found
}
