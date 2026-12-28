package api

import (
	"log/slog"
	"net/http"
	"sort"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/linde12/gowol"

	"github.com/gbomacfly/WatchYourLAN/internal/check"
	"github.com/gbomacfly/WatchYourLAN/internal/gdb"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
	"github.com/gbomacfly/WatchYourLAN/internal/portscan"
)

// maxPortScanBannerLen caps how much banner text a single port-scan result can store,
// so a crafted /api/portscan request can't bloat the DB with an oversized value.
const maxPortScanBannerLen = 1024

// getPortState godoc
// @Summary      Check port state
// @Description  Check whether a given TCP port on an address is open or closed
// @Tags         network
// @Produce      json
// @Param        addr  path      string  true  "IP address or hostname"
// @Param        port  path      string  true  "Port number"
// @Success      200   {boolean}  bool   "true if open, false if closed"
// @Router       /port/{addr}/{port} [get]
func getPortState(c *gin.Context) {
	addr := c.Param("addr")
	port := c.Param("port")

	// Only ever probe addresses that belong to a host this instance already knows about
	// on the LAN - without this, anyone who can reach the API could use this endpoint as
	// an open TCP-scanning proxy against arbitrary addresses (including internal
	// infrastructure that has nothing to do with this LAN).
	if !gdb.ExistsByIP(addr) {
		slog.Warn("Rejected port check for unknown address", "addr", addr)
		c.IndentedJSON(http.StatusOK, false)
		return
	}

	state := portscan.IsOpen(addr, port)
	c.IndentedJSON(http.StatusOK, state)
}

// getPortBanner godoc
// @Summary      Grab a port's greeting banner
// @Description  Best-effort: connects to an already-open TCP port and reads whatever greeting it offers (SSH/FTP/SMTP/...), or sends a minimal HTTP HEAD request otherwise. Empty string if nothing useful came back.
// @Tags         network
// @Produce      json
// @Param        addr  path      string  true  "IP address or hostname"
// @Param        port  path      string  true  "Port number"
// @Success      200   {string}  string  "banner text, possibly empty"
// @Router       /banner/{addr}/{port} [get]
func getPortBanner(c *gin.Context) {
	addr := c.Param("addr")
	port := c.Param("port")

	// Same restriction as getPortState - only probe addresses already known as hosts.
	if !gdb.ExistsByIP(addr) {
		slog.Warn("Rejected banner grab for unknown address", "addr", addr)
		c.IndentedJSON(http.StatusOK, "")
		return
	}

	banner := portscan.GrabBanner(addr, port)
	c.IndentedJSON(http.StatusOK, banner)
}

// portScanSaveRequest is the body for savePortScan: the ports actually found open,
// plus the [Begin, End] range that was scanned - so a scan of a smaller range (e.g.
// re-checking just 1-1024) only replaces results within that range instead of wiping
// out ports found by an earlier, wider scan.
type portScanSaveRequest struct {
	Begin int
	End   int
	Ports []models.PortScanEntry
}

// savePortScan godoc
// @Summary      Save port scan results
// @Description  Persist the results of scanning a port range (open ports + banners) for a host, merging them into any previously saved results: existing entries inside [begin, end] are replaced, entries outside that range are kept as-is. The scan timestamp is set server-side to the time of saving.
// @Tags         network
// @Accept       json
// @Produce      json
// @Param        id    path      string                true  "Host ID"
// @Param        scan  body      portScanSaveRequest    true  "Scanned range and the open ports found within it"
// @Success      200   {object}  models.Host
// @Router       /portscan/{id} [post]
func savePortScan(c *gin.Context) {

	idStr := c.Param("id")
	id, err := strconv.Atoi(idStr)
	if err != nil || id <= 0 {
		c.IndentedJSON(http.StatusBadRequest, "invalid host id")
		return
	}

	host := getHostByID(idStr) // functions.go
	if host.ID != id {
		// getHostByID/SelectByID silently returns a zero-value Host when nothing
		// matches - without this check, saving against it would go on to INSERT a
		// brand new, mostly-empty host row (gdb.Update uses GORM's Save, which
		// creates when the primary key is unset) instead of failing loudly.
		c.IndentedJSON(http.StatusNotFound, "host not found")
		return
	}

	var req portScanSaveRequest
	if err := c.ShouldBindJSON(&req); check.IfError(err) {
		c.IndentedJSON(http.StatusBadRequest, "invalid port scan payload")
		return
	}

	if req.Begin < 1 || req.End > 65535 || req.Begin > req.End {
		c.IndentedJSON(http.StatusBadRequest, "invalid port range")
		return
	}

	// Don't blindly trust the reported ports - drop anything claiming to be outside
	// the range that was actually scanned, or outside valid TCP port bounds, and cap
	// how much banner text a single entry can carry.
	validPorts := make([]models.PortScanEntry, 0, len(req.Ports))
	for _, p := range req.Ports {
		if p.Port < req.Begin || p.Port > req.End || p.Port < 1 || p.Port > 65535 {
			continue
		}
		if len(p.Banner) > maxPortScanBannerLen {
			p.Banner = p.Banner[:maxPortScanBannerLen]
		}
		validPorts = append(validPorts, p)
	}

	merged := make([]models.PortScanEntry, 0, len(host.PortScan.Ports)+len(validPorts))
	for _, p := range host.PortScan.Ports {
		// Keep previously found ports outside the range that was just scanned -
		// a partial re-scan shouldn't erase results it never looked at.
		if p.Port < req.Begin || p.Port > req.End {
			merged = append(merged, p)
		}
	}
	merged = append(merged, validPorts...)
	sort.Slice(merged, func(i, j int) bool { return merged[i].Port < merged[j].Port })

	host.PortScan = models.PortScanResult{
		ScannedAt: time.Now().Format("2006-01-02 15:04:05"),
		Ports:     merged,
	}

	gdb.Update("now", host)
	slog.Info("Saved port scan results", "host", host.Name, "range", []int{req.Begin, req.End}, "found", len(validPorts), "total", len(merged))

	c.IndentedJSON(http.StatusOK, host)
}

// sendWOL godoc
// @Summary      Send Wake-on-LAN packet
// @Description  Send a magic packet to wake up a host by its MAC address
// @Tags         network
// @Produce      json
// @Param        mac   path      string  true  "MAC address of the host"
// @Success      200   {boolean} bool    "true if sent successfully"
// @Router       /wol/{mac} [get]
func sendWOL(c *gin.Context) {

	mac := c.Param("mac")

	packet, err := gowol.NewMagicPacket(mac)

	if !check.IfError(err) {
		err = packet.Send("255.255.255.255")

		slog.Info("Wake-on-LAN: " + mac)
	}

	c.IndentedJSON(http.StatusOK, !check.IfError(err))
}
