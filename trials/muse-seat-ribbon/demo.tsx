import {createRoot} from "react-dom/client"
import {SeatRibbon, type SeatRibbonRow} from "./SeatRibbon"

// Demo business data (cinema): the component itself holds no venue data.
// README shows a second dataset (theatre) against the same API.
const CINEMA_ROWS: SeatRibbonRow[] = [
  {label: "A", seats: 14, price: 39, taken: [5, 6, 9]},
  {label: "B", seats: 14, price: 39, taken: [4, 10, 11]},
  {label: "C", seats: 14, price: 49, taken: [3, 7, 12]},
  {label: "D", seats: 14, price: 49, taken: [6, 7, 13]},
  {label: "E", seats: 14, price: 49, taken: [5, 10]},
  {label: "F", seats: 14, price: 49, taken: [4, 11, 12]},
  {label: "G", seats: 14, price: 45, taken: [8, 9]},
  {label: "H", seats: 14, price: 45, taken: [6, 13]},
]

const element = document.getElementById("demo")
if (element) {
  createRoot(element).render(
    <SeatRibbon
      title="星际漫游"
      venue="万达影城（海岸城店）· 3号厅 IMAX"
      showtime="周六 12月26日 19:30"
      rows={CINEMA_ROWS}
      aisleAfter={[3, 11]}
      defaultParty={2}
    />,
  )
}
