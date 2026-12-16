import NewApplication from "./pages/NewApplication";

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
      <NewApplication />
    </main>
  );
}
