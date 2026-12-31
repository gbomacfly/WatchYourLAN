package macvendor

import "strings"

// Fritz is the vendor of devices that seem to be from FRITZ! (AVM), see Detect. The web
// GUI translates it.
const Fritz = "FRITZ! (probably)"

// LocallyAdministered is what arp-scan prints if the address is not from a vendor, but was made up by the device. The web GUI translates it.
const LocallyAdministered = "(Unknown: locally administered)"

// The prefixes registered for AVM / FRITZ! Technology
var fritzPrefixes = []string{
	"00040e", "00150c", "001a4f", "001c4a", "001f3f", "0024fe", "007aa4", "04b4fe", "0896d7", "08b657",
	"0c7274", "0cc574", "1c07dd", "1c23a2", "1ced6f", "246511", "249900", "2c3afd", "2c91ab", "3431c4",
	"3481c4", "34e1a9", "3810d5", "3c3712", "3ca62f", "444e6d", "485d35", "487f80", "50e636", "5c4979",
	"60b58d", "74427f", "7cff4d", "802395", "9476c3", "989bcb", "98a965", "9cc7a6", "b0f208", "b4fc7d",
	"bc0543", "c02506", "c45510", "c80e14", "ccce1e", "d012cb", "d424dd", "dc15c8", "dc396f", "e00855",
	"e0286d", "e8df70", "f0b014",
}

// Detect improves the vendor that arp-scan has found for a MAC address. FRITZ! repeaters
// and mesh devices derive additional addresses from their own one by changing the first
// byte, for example 74:42:7f becomes 7a:42:7f. A random address looks like that in one of
// about a thousand cases, so the name says "probably".
func Detect(mac, vendor string) string {
	if vendor != LocallyAdministered {
		return vendor
	}

	mac = normalize(mac)
	if len(mac) != maxPrefixLen || strings.HasPrefix(mac, "0242") { // 02:42 is Docker
		return vendor
	}
	for _, prefix := range fritzPrefixes {
		if mac[2:6] == prefix[2:] {
			return Fritz
		}
	}

	return vendor
}
