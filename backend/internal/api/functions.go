package api

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"

	"github.com/gbomacfly/WatchYourLAN/internal/gdb"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

// findHost returns the host from the "id" in the path. If there is none, it sends the
// answer itself and returns false.
func findHost(c *gin.Context) (host models.Host, ok bool) {

	id, err := strconv.Atoi(c.Param("id"))
	if err != nil || id <= 0 {
		c.IndentedJSON(http.StatusBadRequest, "invalid host id")
		return host, false
	}

	host = gdb.SelectByID(id)
	if host.ID != id { // zero value: nothing found
		c.IndentedJSON(http.StatusNotFound, "host not found")
		return host, false
	}

	return host, true
}

// saveHost writes the changes of a host and answers with its current state
func saveHost(c *gin.Context, id int, changes gdb.Changes) {

	if !gdb.Update(id, changes) {
		c.IndentedJSON(http.StatusInternalServerError, "host was not saved")
		return
	}
	c.IndentedJSON(http.StatusOK, gdb.SelectByID(id))
}

// atLeast returns the number in value, or current if it is missing, invalid or too small
func atLeast(minimum int, value string, current int) int {

	if n, err := strconv.Atoi(value); err == nil && n >= minimum {
		return n
	}
	return current
}
