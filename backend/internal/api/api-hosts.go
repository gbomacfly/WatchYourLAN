package api

import (
	"log/slog"
	"net"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"github.com/gbomacfly/WatchYourLAN/internal/check"
	"github.com/gbomacfly/WatchYourLAN/internal/gdb"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
	"github.com/gbomacfly/WatchYourLAN/internal/routines"
)

// getAllHosts godoc
// @Summary      Get all hosts
// @Description  Retrieve all hosts from the database
// @Tags         hosts
// @Produce      json
// @Success      200  {array}   models.Host
// @Router       /all [get]
func getAllHosts(c *gin.Context) {
	allHosts, ok := gdb.Select("now")
	if !ok {
		c.IndentedJSON(http.StatusInternalServerError, "can't read the hosts")
		return
	}
	c.IndentedJSON(http.StatusOK, allHosts)
}

// getHost godoc
// @Summary      Get host by ID
// @Description  Retrieve detailed information about a host by its unique ID
// @Tags         hosts
// @Produce      json
// @Param        id   path      string  true  "Host ID"
// @Success      200  {object}  models.Host
// @Failure      400  {string}  string  "invalid host id"
// @Failure      404  {string}  string  "host not found"
// @Router       /host/{id} [get]
func getHost(c *gin.Context) {
	host, ok := findHost(c) // functions.go
	if !ok {
		return
	}
	_, host.DNS = check.DNS(host)
	c.IndentedJSON(http.StatusOK, host)
}

// delHost godoc
// @Summary      Delete host
// @Description  Remove a host from the database by its unique ID
// @Tags         hosts
// @Produce      json
// @Param        id   path      string  true  "Host ID"
// @Success      200  {string}  string  "OK"
// @Failure      400  {string}  string  "invalid host id"
// @Failure      404  {string}  string  "host not found"
// @Router       /host/del/{id} [get]
func delHost(c *gin.Context) {
	host, ok := findHost(c) // functions.go
	if !ok {
		return
	}
	gdb.Delete("now", host.ID)
	slog.Info("Deleting from DB", "host", host)
	c.IndentedJSON(http.StatusOK, "OK")
}

// cleanupHosts godoc
// @Summary      Remove offline hosts
// @Description  Removes all hosts that are offline now. Known hosts, hosts with tags and hosts that were never seen are kept.
// @Tags         hosts
// @Produce      json
// @Success      200  {object}  map[string]int
// @Router       /cleanup [post]
func cleanupHosts(c *gin.Context) {
	c.IndentedJSON(http.StatusOK, gin.H{"removed": routines.RemoveOffline()})
}

// addHost godoc
// @Summary      Add host manually
// @Description  Add host by MAC, with optional Name, IP, Hardware
// @Description  Returns `models.Host` with this MAC form DB, either just added or existing
// @Tags         hosts
// @Produce      json
// @Param        mac   path      string  true   "Host MAC"
// @Param        name  query     string  false  "Name"
// @Param        ip    query     string  false  "IP"
// @Param        hw    query     string  false  "Hardware"
// @Success      200  {object}  models.Host
// @Failure      400  {string}  string  "invalid MAC address"
// @Router       /host/add/{mac} [get]
func addHost(c *gin.Context) {

	address, err := net.ParseMAC(c.Param("mac"))
	if err != nil {
		c.IndentedJSON(http.StatusBadRequest, "invalid MAC address")
		return
	}
	mac := address.String() // as arp-scan writes it, otherwise the host would be added again
	hosts := gdb.SelectByMAC("now", mac)

	if len(hosts) > 0 {
		slog.Warn("Host with this MAC already exists", "host", hosts[0])
		c.IndentedJSON(http.StatusOK, hosts[0])
		return
	}

	host, ok := gdb.Create("now", models.Host{
		Mac:  mac,
		Name: c.Query("name"),
		IP:   c.Query("ip"),
		Hw:   c.Query("hw"),
		Tags: models.TagList{},
	})
	if !ok {
		c.IndentedJSON(http.StatusInternalServerError, "host was not saved")
		return
	}
	slog.Info("Added host to DB", "host", host)

	c.IndentedJSON(http.StatusOK, host)
}

// editHost godoc
// @Summary      Edit host
// @Description  Update a host's name and optionally toggle its "known" status
// @Tags         hosts
// @Produce      json
// @Param        id     path      string  true  "Host ID"
// @Param        name   path      string  true  "New name for the host"
// @Param        known  path      string  false "Pass 'toggle' to flip the known/unknown status"
// @Success      200    {string}  string  "OK"
// @Failure      400    {string}  string  "invalid host id"
// @Failure      404    {string}  string  "host not found"
// @Router       /edit/{id}/{name}/{known} [get]
func editHost(c *gin.Context) {

	host, ok := findHost(c) // functions.go
	if !ok {
		return
	}

	changes := gdb.Changes{}
	changes.SetName(c.Param("name"))
	if c.Param("known") == "/toggle" {
		changes.SetKnown(1 - host.Known)
	}

	if !gdb.Update(host.ID, changes) {
		c.IndentedJSON(http.StatusInternalServerError, "host was not saved")
		return
	}

	c.IndentedJSON(http.StatusOK, "OK")
}

// hostChanges is the body for updateHost. Fields that are not sent stay as they are.
type hostChanges struct {
	Name  *string
	Known *int
}

// columns returns the columns to change, or false if a value is not allowed.
func (h hostChanges) columns() (changes gdb.Changes, ok bool) {
	if h.Known != nil && *h.Known != 0 && *h.Known != 1 {
		return nil, false
	}

	changes = gdb.Changes{}
	if h.Name != nil {
		changes.SetName(*h.Name)
	}
	if h.Known != nil {
		changes.SetKnown(*h.Known)
	}

	return changes, true
}

// updateHost godoc
// @Summary      Update host
// @Description  Change a host's name and/or known status (0 or 1). Fields that are not sent stay as they are
// @Tags         hosts
// @Accept       json
// @Produce      json
// @Param        id       path      string       true  "Host ID"
// @Param        changes  body      hostChanges  true  "Fields to change"
// @Success      200      {object}  models.Host
// @Failure      400      {string}  string  "invalid host id or value"
// @Failure      404      {string}  string  "host not found"
// @Router       /host/{id} [post]
func updateHost(c *gin.Context) {

	host, ok := findHost(c) // functions.go
	if !ok {
		return
	}

	var request hostChanges
	if err := c.ShouldBindJSON(&request); check.IfError(err) {
		c.IndentedJSON(http.StatusBadRequest, "invalid host payload")
		return
	}

	changes, ok := request.columns()
	if !ok {
		c.IndentedJSON(http.StatusBadRequest, "known must be 0 or 1")
		return
	}

	saveHost(c, host.ID, changes)
}

// setHostTags godoc
// @Summary      Set host tags
// @Description  Replace a host's tags with a comma-separated list (e.g. "Network,IoT"). Pass an empty trailing segment (e.g. "/tags/5/") to clear all tags
// @Tags         hosts
// @Produce      json
// @Param        id    path      string  true  "Host ID"
// @Param        name  path      string  true  "Comma-separated tag list, empty to clear"
// @Success      200   {object}  models.Host
// @Failure      400   {string}  string  "invalid host id"
// @Failure      404   {string}  string  "host not found"
// @Router       /tags/{id}/{name} [get]
func setHostTags(c *gin.Context) {

	host, ok := findHost(c) // functions.go
	if !ok {
		return
	}
	tags := parseTags(strings.TrimPrefix(c.Param("name"), "/"))

	changes := gdb.Changes{}
	changes.SetTags(tags)
	slog.Info("Set host tags", "host", host.Name, "tags", tags)

	saveHost(c, host.ID, changes)
}

// parseTags splits a comma-separated tag string into a trimmed, non-empty TagList
func parseTags(raw string) models.TagList {
	parts := strings.Split(raw, ",")
	tags := make(models.TagList, 0, len(parts))
	for _, p := range parts {
		p = strings.TrimSpace(p)
		if p != "" {
			tags = append(tags, p)
		}
	}
	return tags
}

// getTags godoc
// @Summary      Get all tags
// @Description  Retrieve a sorted list of distinct, non-empty tags currently in use across all hosts
// @Tags         hosts
// @Produce      json
// @Success      200  {array}  string
// @Router       /tags [get]
func getTags(c *gin.Context) {
	tags := gdb.SelectTags()
	c.IndentedJSON(http.StatusOK, tags)
}
