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

export const [allHosts, setAllHosts] = createStore<Host[]>([]);
export const [bkpHosts, setBkpHosts] = createSignal<Host[]>([]);

// False until the first answer from the server, so the page can tell "loading" from "no hosts"
export const [hostsLoaded, setHostsLoaded] = createSignal(false);

export const [ifaces, setIfaces] = createSignal<string[]>([]);
export const [tags, setTags] = createSignal<string[]>([]);

// Tracks whatever filter is currently applied (via the Filter selects or the Sidebar's
// tag list), so both can reflect/highlight the same state regardless of where it was set.
export const [activeFilter, setActiveFilter] = createSignal<{ field: string, value: any }>({ field: "ID", value: 0 });

export const [appConfig, setAppConfig] = createSignal<Conf>(emptyConf);

export const [editNames, setEditNames] = createSignal(false);

export const [show, setShow] = createSignal<number>(200);

export const [histUpdOnFilter, setHistUpdOnFilter] = createSignal(false);

export const [selectedIDs, setSelectedIDs] = createSignal<number[]>([]);