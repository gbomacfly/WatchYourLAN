# Changelog

All changes are in the [full changelog](https://github.com/gbomacfly/WatchYourLAN/blob/main/CHANGELOG.md).

## 2.28.0

- **Free IPs** shows the map of all addresses for large networks too, with 256 addresses at a time.

## 2.27.0

- No changes for Home Assistant. This version adds a man page to the Linux packages.

## 2.26.0

- Notifications have a title and are easier to read, in English or German.
- Email: the mail server gets the name of the device instead of `localhost`.

## 2.25.0

- **Test notification** shows whether the notification was sent, or why not.
- The configuration and the user guide explain how to get notifications by email.

## 2.24.0

- FRITZ! repeaters with a derived MAC address are recognized, and random addresses, for example of phones, are named as such.
- The configuration explains how to get notifications with ntfy. The links to Shoutrrr work again.

## 2.23.0

- Devices with several IP addresses show all of them, and **Free IPs** no longer lists them as free.
- The device page leads back to the same place in the overview.

## 2.22.0

- Notifications can contain a link. Enter the address in the configuration of WatchYourLAN under **Address of this page**.
- Many fixes: Filters, search and sorting work together, deleting only affects the devices you see, and port scans stay with their device. Changes made during a scan are no longer lost.

## 2.21.0

- New page **Free IPs**: shows which addresses in your network are not in use.
- The version is shown at the bottom of the sidebar, and saving the configuration is confirmed.
- On phones, the menu now closes after choosing a page.

## 2.20.0

- Give each network interface its own color, to tell the devices of several networks apart.

## 2.19.0

- Select several network interfaces at once when you set up WatchYourLAN.

## 2.18.0

- Remove devices that are offline with the new **Clean up** button, or automatically after a number of days.

## 2.17.0

- **Changed:** WatchYourLAN can now only be opened in Home Assistant, protected by its login. Port 8840 no longer answers other devices. If you use it, for example for Prometheus or the API, turn on the option **Direct access without login**.

## 2.16.0

- WatchYourLAN now opens inside Home Assistant and can be shown in the sidebar.
- Choose the network interface with one click instead of typing its name.

## 2.15.1

- First version as a Home Assistant app.
