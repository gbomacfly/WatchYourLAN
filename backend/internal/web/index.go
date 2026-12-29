package web

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/gbomacfly/WatchYourLAN/internal/basepath"
)

func indexHandler(c *gin.Context) {

	c.HTML(http.StatusOK, "index.html", gin.H{"Base": basepath.Of(c.Request) + "/"})
}
