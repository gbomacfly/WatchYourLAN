import { apiGetHistory, apiGetHistoryByDate } from "./api";
import { Host } from "./exports";

export async function getHistoryForMac(mac: string, date: string): Promise<Host[]> {
  const history: Host[] = (date === "" ? await apiGetHistory(mac) : await apiGetHistoryByDate(mac, date)) ?? [];

  return history.sort((a, b) => b.Date.localeCompare(a.Date));
}
