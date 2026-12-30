// Path under which the web GUI is served, without a slash at the end. Empty at "/", but not
// behind some reverse proxies such as the ingress of Home Assistant. The server puts it into
// the <base> element of the page.
export const basePath = new URL(document.querySelector("base")?.href ?? "/", window.location.href).pathname.replace(/\/$/, "");

export const apiPath = import.meta.env.DEV ? 'http://0.0.0.0:8840' : basePath;

export const apiGetAllHosts = async () => {
  const url = apiPath+'/api/all';
  const hosts = await (await fetch(url)).json();

  return hosts;
};

export const apiGetConfig = async () => {

  const url = apiPath+'/api/config';
  const res = await (await fetch(url)).json();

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
  const res = await (await fetch(url)).json();

  return res;
};

// Saves the interfaces, separated by spaces, and starts a scan.
export const apiSetIfaces = async (ifaces:string): Promise<Ifaces> => {

  const res = await fetch(apiPath+'/api/ifaces', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ Ifaces: ifaces }),
  });
  if (!res.ok) {
    throw new Error("Setting the interfaces failed: " + res.status);
  }

  return res.json();
};

export const apiSetColor = async (color:string) => {

  const url = apiPath+'/api/config/color/'+color;
  const res = await (await fetch(url)).json();

  return res;
};

export const apiGetVersion = async () => {

  const url = apiPath+'/api/version';
  const res = await (await fetch(url)).json();

  return res;
};

export const apiTestNotify = async () => {

  const url = apiPath+'/api/notify_test';
  await fetch(url);
};

// Changes only the given fields and returns the updated host.
export const apiUpdateHost = async (id:number, changes:{ Name?: string, Known?: number }) => {

  const res = await fetch(apiPath+'/api/host/'+id, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  });
  if (!res.ok) {
    throw new Error("Updating host " + id + " failed: " + res.status);
  }

  return res.json();
};

export const apiSetTags = async (id:number, tags:string[]) => {

  const encoded = tags.map(t => encodeURIComponent(t)).join(',');
  const url = apiPath+'/api/tags/'+id+'/'+encoded;
  const res = await (await fetch(url)).json();

  return res;
};

export const apiGetTags = async (): Promise<string[]> => {

  const url = apiPath+'/api/tags';
  const res = await (await fetch(url)).json();

  return res;
};

export const apiGetHost = async (id:string) => {

  const url = apiPath+'/api/host/'+id;
  const res = await (await fetch(url)).json();

  return res;
};

export const apiDelHost = async (id:number) => {

  const url = apiPath+'/api/host/del/'+id;
  const res = await (await fetch(url)).json();

  return res;
};

// Removes all devices that are offline, except known ones and those with tags.
export const apiCleanup = async () => {

  const res = await fetch(apiPath+'/api/cleanup', { method: 'POST' });
  if (!res.ok) {
    throw new Error("Removing offline devices failed: " + res.status);
  }
};

export const apiPortScan = async (ip:string, port:number) => {

  const url = apiPath+'/api/port/'+ip+'/'+port;
  const res = await (await fetch(url)).json();

  return res;
};

export const apiGetBanner = async (ip:string, port:number): Promise<string> => {

  const url = apiPath+'/api/banner/'+ip+'/'+port;
  const res = await (await fetch(url)).json();

  return res;
};

export const apiGetHistory = async (mac:string) => {
  const url = apiPath+'/api/history/'+mac+'/?num=210';
  const hosts = await (await fetch(url)).json();

  return hosts;
};

export const apiGetHistoryByDate = async (mac:string, date: string) => {
  const url = apiPath+'/api/history/'+mac+'/'+date;
  const hosts = await (await fetch(url)).json();

  return hosts;
};

export const apiWOL = async (mac:string) => {

  const url = apiPath+'/api/wol/'+mac;
  const res = await (await fetch(url)).json();

  return res;
};

// begin/end is the port range that was actually scanned - the backend only replaces
// previously saved results within that range, leaving ports outside it untouched.
export const apiSavePortScan = async (id:number, begin:number, end:number, ports:{Port:number, Banner:string}[]) => {

  const url = apiPath+'/api/portscan/'+id;
  const res = await (await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ Begin: begin, End: end, Ports: ports }),
  })).json();

  return res;
};