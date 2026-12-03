import { giftData } from "./config/giftData";

export default function App() {
  return (
    <main className="stage">
      <div className="aurora" aria-hidden="true" />
      <section className="intro">
        <p className="intro__kicker">El Cofre de los Pétalos</p>
        <h1 className="intro__title">{giftData.recipient}</h1>
        <p className="intro__prompt">{giftData.intro.prompt}</p>
        <p className="intro__lead">{giftData.intro.opening}</p>
      </section>
    </main>
  );
}
