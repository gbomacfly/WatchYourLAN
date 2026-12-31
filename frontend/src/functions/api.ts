import { Host } from "./exports";

// Path under which the web GUI is served, without a slash at the end. Empty at "/", but not
// behind some reverse proxies such as the ingress of Home Assistant. The server puts it into
// the <base> element of the page.
export const basePath = new URL(document.querySelector("base")?.href ?? "/", window.location.href).pathname.replace(/\/$/, "");

export const apiPath = import.meta.env.DEV ? 'http://0.0.0.0:8840' : basePath;

// Error answers are no data, so they must not get into the lists.
const getJSON = async (url: string, options?: RequestInit) => {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error((options?.method ?? "GET") + " " + url + " failed: " + res.status);
  }

  return res.json();
};

export const apiGetAllHosts = async () => {
  const url = apiPath+'/api/all';
  const hosts = await getJSON(url);

  return hosts;
};

export const apiGetConfig = async () => {

  const url = apiPath+'/api/config';
  const res = await getJSON(url);

  return res;
};

export interface Iface {
  Name:    string;
  Address: string;
  Default: boolean;
}

export interface Ifaces {
  Found:   Iface[];
  Missing: string[];
}

export const apiGetIfaces = async (): Promise<Ifaces> => {

  const url = apiPath+'/api/ifaces';
  const res = await getJSON(url);

  return res;
};

// Saves the interfaces, separated by spaces, and starts a scan.
export const apiSetIfaces = async (ifaces:string): Promise<Ifaces> => {

  return getJSON(apiPath+'/api/ifaces', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ Ifaces: ifaces }),
  });
};

export const apiSetColor = async (color:string) => {

  const url = apiPath+'/api/config/color/'+color;
  const res = await getJSON(url);

  return res;
};

export const apiGetVersion = async () => {

  const url = apiPath+'/api/version';
  const res = await getJSON(url);

  return res;
};

// Returns why the notification could not be sent, or an empty string if it was sent.
export const apiTestNotify = async (): Promise<string> => {

  const url = apiPath+'/api/notify_test';
  const res = await fetch(url);
  if (res.ok) {
    return "";
  }
  const answer = await res.json().catch(() => undefined);

  return answer?.error || "HTTP " + res.status;
};

// Changes only the given fields and returns the updated host.
export const apiUpdateHost = async (id:number, changes:{ Name?: string, Known?: number }) => {

  return getJSON(apiPath+'/api/host/'+id, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  });
};

export const apiSetTags = async (id:number, tags:string[]) => {

  const encoded = tags.map(t => encodeURIComponent(t)).join(',');
  const url = apiPath+'/api/tags/'+id+'/'+encoded;
  const res = await getJSON(url);

  return res;
};

export const apiGetTags = async (): Promise<string[]> => {

  const url = apiPath+'/api/tags';
  const res = await getJSON(url);

  return res;
};

// Undefined if there is no such host.
export const apiGetHost = async (id:string): Promise<Host | undefined> => {

  const res = await fetch(apiPath+'/api/host/'+id);

  return res.ok ? res.json() : undefined;
};

export const apiDelHost = async (id:number) => {

  const url = apiPath+'/api/host/del/'+id;
  const res = await getJSON(url);

  return res;
};

// Removes all devices that are offline, except known ones and those with tags.
export const apiCleanup = async () => {

  await getJSON(apiPath+'/api/cleanup', { method: 'POST' });
};

export const apiPortScan = async (ip:string, port:number) => {

  const url = apiPath+'/api/port/'+ip+'/'+port;
  const res = await getJSON(url);

  return res;
};

export const apiGetBanner = async (ip:string, port:number): Promise<string> => {

  const url = apiPath+'/api/banner/'+ip+'/'+port;
  const res = await getJSON(url);

  return res;
};

export const apiGetHistory = async (mac:string) => {
  const url = apiPath+'/api/history/'+mac+'/?num=210';
  const hosts = await getJSON(url);

  return hosts;
};

export const apiGetHistoryByDate = async (mac:string, date: string) => {
  const url = apiPath+'/api/history/'+mac+'/'+date;
  const hosts = await getJSON(url);

  return hosts;
};

export const apiWOL = async (mac:string) => {

  const url = apiPath+'/api/wol/'+mac;
  const res = await getJSON(url);

  return res;
};

// begin/end is the port range that was actually scanned - the backend only replaces
// previously saved results within that range, leaving ports outside it untouched.
export const apiSavePortScan = async (id:number, begin:number, end:number, ports:{Port:number, Banner:string}[]) => {

  const url = apiPath+'/api/portscan/'+id;
  const res = await getJSON(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ Begin: begin, End: end, Ports: ports }),
  });

  return res;
};
