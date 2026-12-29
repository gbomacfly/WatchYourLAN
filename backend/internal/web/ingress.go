package web

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/gbomacfly/WatchYourLAN/internal/ingress"
)

const onlyIngressText = `Please open WatchYourLAN in Home Assistant.
Access on this port is turned off. You can allow it with the option "Direct access without login" of the app.

Bitte öffne WatchYourLAN in Home Assistant.
Der Zugriff über diesen Port ist ausgeschaltet. Erlauben kannst du ihn mit der Option "Direkter Zugriff ohne Login" der App.
`

// onlyIngress refuses all requests that don't come from Home Assistant, API included.
func onlyIngress(c *gin.Context) {

	if !ingress.FromHomeAssistant(c.Request.RemoteAddr) {
		c.String(http.StatusForbidden, onlyIngressText)
		c.Abort()
	}
}
