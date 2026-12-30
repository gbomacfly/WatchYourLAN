package api

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"github.com/gbomacfly/WatchYourLAN/internal/conf"
	"github.com/gbomacfly/WatchYourLAN/internal/netifaces"
	"github.com/gbomacfly/WatchYourLAN/internal/routines"
)

type ifacesResponse struct {
	Found   []netifaces.Iface // interfaces that can be scanned
	Missing []string          // configured, but not on this device
}

type ifacesRequest struct {
	Ifaces string
}

// getIfaces godoc
// @Summary      Get network interfaces
// @Description  Lists the network interfaces of this device that can be scanned, and configured ones that don't exist
// @Tags         system
// @Produce      json
// @Success      200  {object}  ifacesResponse
// @Router       /ifaces [get]
func getIfaces(c *gin.Context) {
	c.IndentedJSON(http.StatusOK, ifacesResponse{
		Found:   netifaces.List(strings.Fields(conf.AppConfig.Ifaces)...),
		Missing: netifaces.Missing(conf.AppConfig.Ifaces),
	})
}

// setIfaces godoc
// @Summary      Set the network interfaces to scan
// @Description  Saves the interfaces, separated by spaces, and starts a scan. All of them must exist.
// @Tags         system
// @Accept       json
// @Produce      json
// @Param        ifaces  body      ifacesRequest  true  "Interfaces"
// @Success      200     {object}  ifacesResponse
// @Failure      400     {object}  map[string]string
// @Router       /ifaces [post]
func setIfaces(c *gin.Context) {
	var request ifacesRequest

	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid JSON"})
		return
	}
	ifaces := strings.Join(strings.Fields(request.Ifaces), " ")
	if ifaces == "" || len(netifaces.Missing(ifaces)) > 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "unknown interface"})
		return
	}

	conf.AppConfig.Ifaces = ifaces
	conf.Write(conf.AppConfig)
	routines.ScanRestart()

	getIfaces(c)
}
