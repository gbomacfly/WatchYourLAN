package gdb

import (
	"github.com/gbomacfly/WatchYourLAN/internal/check"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

// Create - add a host to a table, returns it with its new ID
func Create(table string, host models.Host) (created models.Host, ok bool) {

	host.ID = 0
	created = host
	if check.IfError(from(table).Create(&created).Error) {
		return host, false
	}

	return created, true
}

// Changes are new values for the columns of a host. The scan and the API change different
// columns of the same hosts at the same time. So only those that really change are written,
// never the whole host.
type Changes map[string]any

// SetName - change the name
func (c Changes) SetName(name string) { c["NAME"] = name }

// SetKnown - change the known status, 0 or 1
func (c Changes) SetKnown(known int) { c["KNOWN"] = known }

// SetTags - change the tags
func (c Changes) SetTags(tags models.TagList) { c["GROUPNAME"], _ = tags.Value() }

// SetPortScan - change the results of the port scan
func (c Changes) SetPortScan(scan models.PortScanResult) { c["PORTSCAN"], _ = scan.Value() }

// SetHw - change the hardware vendor
func (c Changes) SetHw(hw string) { c["HW"] = hw }

// SetOffline - the host was not found by the scan
func (c Changes) SetOffline() { c["NOW"] = 0 }

// SetFound - the host was found by the scan
func (c Changes) SetFound(found models.Host) {
	c["NOW"] = 1
	c["IFACE"] = found.Iface
	c["IP"] = found.IP
	c["DATE"] = found.Date
	c["ADDRESSES"], _ = found.Addresses.Value()
}

// Update - change a host. Returns false if it doesn't exist, for example because it was
// deleted in the meantime. It is not created again then.
func Update(id int, changes Changes) bool {

	if len(changes) == 0 {
		return true
	}
	result := from("now").Where("\"ID\" = ?", id).Updates(map[string]any(changes))

	return !check.IfError(result.Error) && result.RowsAffected > 0
}

// SetFirstName - set the names found by DNS, unless the host got a name in the meantime
func SetFirstName(id int, name, dns string) {

	result := from("now").
		Where("\"ID\" = ? AND \"NAME\" = ?", id, "").
		Updates(map[string]any{"NAME": name, "DNS": dns})
	check.IfError(result.Error)
}

// Delete - delete host from DB
func Delete(table string, id int) {

	result := from(table).Delete(&models.Host{}, id)
	check.IfError(result.Error)
}

// DeleteOldHistory - delete a list of hosts from History
func DeleteOldHistory(date string) int64 {

	result := from("history").Where("\"DATE\" < ?", date).Delete(&models.Host{})
	check.IfError(result.Error)

	return result.RowsAffected
}
