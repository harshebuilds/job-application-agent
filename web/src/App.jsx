import { NavLink, Route, Routes } from "react-router-dom";
import NewApplication from "./pages/NewApplication";
import ResumePage from "./pages/ResumePage";

export default function App() {
  return (
    <main
      style={{
        maxWidth: 760,
        margin: "2rem auto",
        padding: "0 1rem",
        fontFamily: "system-ui",
      }}
    >
      <h1>Job Application Assistant</h1>
      <nav>
        <NavLink to="/">New application</NavLink>
        {" | "}
        <NavLink to="/resume">My resume</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<NewApplication />} />
        <Route path="/resume" element={<ResumePage />} />
      </Routes>
    </main>
  );
}
