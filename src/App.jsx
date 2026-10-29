import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Products from "./pages/Products";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard/products" replace />} />
        <Route path="/dashboard/products" element={<Products />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;