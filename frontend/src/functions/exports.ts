import { createSignal } from "solid-js";
import { createStore } from "solid-js/store";

export interface PortScanEntry {
	Port:   number;
	Banner: string;
}

export interface PortScanResult {
	ScannedAt: string;
	Ports:     PortScanEntry[];
}

export interface Host {
	ID:    number;
	Name:  string;
	DNS:   string;
	Iface: string;
	IP:    string;
	Mac:   string;
	Hw:    string;
	Date:  string;
	Known: number;
	Now:   number;
	Tags:  string[];
	PortScan: PortScanResult;
	Addresses: string[] | null; // all IPs of the device, IP included
};

export interface Conf {
	Host:	   string;
	Port:	   string;
	Theme:	   string;
	Color:     string;
	Language:  string;
	DirPath:   string;
	Version:   string;
	Timeout:   number;
	NodePath:  string;
	LogLevel:  string;
	Ifaces:	   string;
	ArpArgs:   string;
	ArpStrs:   string[];
	MacVendors: string;
	IfaceColors: string;
	TrimHist:  number;
	TrimOffline: number;
	ShoutURL:  string;
	GuiURL:    string;
	UseDB:     string;
	PGConnect: string;
	// InfluxDB
	InfluxEnable:  boolean;
	InfluxAddr:    string;
	InfluxToken:   string;
	InfluxOrg:     string;
	InfluxBucket:  string;
	InfluxSkipTLS: boolean;
	// Prometheus
	PrometheusEnable: boolean;
};

export const emptyHost:Host = {
	ID:    0,
	Name:  "",
	DNS:   "",
	Iface: "",
	IP:    "",
	Mac:   "",
	Hw:    "",
	Date:  "",
	Known: 0,
	Now:   0,
	Tags:  [],
	PortScan: { ScannedAt: "", Ports: [] },
	Addresses: [],
};

export const emptyConf:Conf = {
	Host:	 "",
	Port:	 "",
	Theme:	 "",
	Color:   "",
	Language: "",
	DirPath: "",
	Version: "",
	Timeout: 120,
	NodePath: "",
	LogLevel: "",
	Ifaces:	 "",
	ArpArgs: "",
	ArpStrs: [],
	MacVendors: "",
	IfaceColors: "",
	TrimHist: 48,
	TrimOffline: 0,
	ShoutURL: "",
	GuiURL: "",
	UseDB: "",
	PGConnect: "",
	InfluxEnable:  false,
	InfluxAddr:    "",
	InfluxToken:   "",
	InfluxOrg:     "",
	InfluxBucket:  "",
	InfluxSkipTLS: false,
	PrometheusEnable: false,
};

// All hosts are in bkpHosts, allHosts has only those that the lists show (see view.ts)
export const [allHosts, setAllHosts] = createStore<Host[]>([]);
export const [bkpHosts, setBkpHosts] = createSignal<Host[]>([]);

// False until the first answer from the server, so the page can tell "loading" from "no hosts"
export const [hostsLoaded, setHostsLoaded] = createSignal(false);

export const [ifaces, setIfaces] = createSignal<string[]>([]);
export const [tags, setTags] = createSignal<string[]>([]);

export const [appConfig, setAppConfig] = createSignal<Conf>(emptyConf);

export const [editNames, setEditNames] = createSignal(false);

export const [show, setShow] = createSignal<number>(200);

export const [selectedIDs, setSelectedIDs] = createSignal<number[]>([]);

// Host whose page was opened last, so the overview can show its place in the list again
export const [lastHostID, setLastHostID] = createSignal(0);
