// Which windows show which column of the host list. The sidebar takes up space from 1024px
// on, so the MAC column makes room again there until the window is wider.
export const columnClass = {
  index: "hidden min-[700px]:table-cell",
  iface: "hidden min-[700px]:table-cell",
  mac: "hidden min-[880px]:table-cell lg:hidden xl:table-cell",
  hardware: "hidden min-[1330px]:table-cell",
  date: "hidden min-[1430px]:table-cell",
  online: "hidden min-[700px]:table-cell",
  details: "hidden min-[700px]:table-cell",
};
