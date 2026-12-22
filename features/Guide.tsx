import { Hero } from "@/components/ui";

const MOVES = [
  ["Choose", "Write down everything you want to do. Pick up to three for now. The rest go to Keep going or Later."],
  ["Look three months ahead", "Write what you want done by then, with a number if you can. The whole year can stay a hope for now."],
  ["Turn it into weeks", "List what you can do each week that should get you there."],
  ["Check in", "Ten minutes a week: tick, update the number, change one thing. Every three months, look back and choose again."]];
const WHY = [
  ["SMART is a wording check", "It helps you write a clear goal, but it doesn't help you choose between goals or follow up. A 2023 review of its use for physical activity found it isn't built on scientific theory.", "Swann and others", "https://pubmed.ncbi.nlm.nih.gov/35094640/"],
  ["Specific and hard beats “do my best”", "That is the core finding from 35 years of goal-setting research, so main projects ask for a number.", "Locke and Latham, 2002", "https://goal-lab.psych.umn.edu/orgpsych/2020/readings/5.%20Motivation/Locke%20&%20Latham%20(2002).pdf"],
  ["Checking progress works", "Across 138 studies, people prompted to track their progress reached more of their goals. The effect was larger when progress was written down or shared.", "Harkin and others, 2016", "https://eprints.whiterose.ac.uk/id/eprint/87431/"],
  ["If this, then that", "Deciding in advance how you'll handle an obstacle helps you follow through. A review of 642 tests found it works best in an if-then format.", "Sheeran and others, 2025", "https://kops.uni-konstanz.de/handle/123456789/69905"]];

export function Guide() {
  return (
    <>
      <Hero title="How it works"><div className="how">{MOVES.map(([h, t]) => <div key={h}><h3>{h}</h3><p>{t}</p></div>)}</div></Hero>
      <section className="band"><div className="in"><h2 className="below">Why it asks what it asks</h2>
        {WHY.map(([h, t, who, url]) => <div className="ev" key={h}><b>{h}</b><p>{t} <a href={url} target="_blank" rel="noopener">{who}</a></p></div>)}
        <div className="ev"><b>Three at a time, for three months</b><p>This part is a working rule, not a law. If two suits you better, use two.</p></div>
        <p className="soft sm gap">Scripture is from the Berean Standard Bible.</p></div></section>
    </>
  );
}
