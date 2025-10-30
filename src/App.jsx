// // src/App.jsx
// import { Routes, Route } from "react-router-dom";
// import Home from "./pages/Home.jsx";
// import CountryDetail from "./pages/CountryDetail.jsx";

// export default function App() {
//   return (
//     <Routes>
//       <Route path="/" element={<Home />} />
//       <Route path="/country/:cca3" element={<CountryDetail />} />
//     </Routes>
//   );
// }


import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import CountryDetail from "./pages/CountryDetail";
import CityDetail from "./pages/CityDetail";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/country/:cca3" element={<CountryDetail />} />
      <Route path="/city" element={<CityDetail />} />
    </Routes>
  );
}
