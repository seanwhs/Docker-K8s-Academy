import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout.js";
import Home from "./pages/Home.js";
import Reader from "./pages/Reader.js";
import Downloads from "./pages/Downloads.js";
import LiveDemo from "./pages/LiveDemo.js";
import Game3D from "./pages/Game3D.js";
import Library from "./pages/Library.js";
import Mastery from "./pages/Mastery.js";
import About from "./pages/About.js";
import NotFound from "./pages/NotFound.js";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/reader" element={<Reader />} />
        <Route path="/downloads" element={<Downloads />} />
        <Route path="/live-demo" element={<LiveDemo />} />
        <Route path="/game" element={<Game3D />} />
        <Route path="/library" element={<Library />} />
        <Route path="/mastery" element={<Mastery />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
