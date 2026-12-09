import NewsSection from "../components/news/NewsSection.jsx";

function HomePage() {
  return (
    <section className="vms-container vms-page">
      <h1 className="text-2xl font-bold">
        View My Startup
      </h1>

      <NewsSection />
    </section>
  );
}

export default HomePage;