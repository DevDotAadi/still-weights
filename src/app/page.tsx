import Link from "next/link";
import { SpecimenPlate } from "@/components/visuals/SpecimenPlate";
import { GlossaryTerm } from "@/components/GlossaryTerm";
import { StudyDiagram } from "@/components/StudyDiagram";
import { OpeningSequence } from "@/components/OpeningSequence";

const study = "/research/learning-in-weight-space";

export default function HomePage() {
  return (
    <>
      <OpeningSequence />
      <div className="essay">
      <section id="home">
        <div className="org-prose">
          <h1 className="essay-h1">What remains in a neural network after training ends?</h1>
          <p className="essay-p">
            Still Weights is an independent research initiative exploring what the{" "}
            <GlossaryTerm
              term="Weights"
              definition="Numbers that scale signals between neurons. Training adjusts them to change a network’s predictions."
            >weights</GlossaryTerm>{" "}
            of neural networks can reveal about how they learn, represent information and behave.
          </p>
          <p className="essay-p">
            If the training records disappeared, what could the weights tell us about the examples a network learnt from and the mistakes it might make?
          </p>
          <div className="org-actions">
            <Link href={study} className="btn-mono-primary">Read essay</Link>
            <a href="#research" className="btn-mono-secondary">Our approach</a>
          </div>
        </div>
        <div className="plate"><SpecimenPlate /></div>
      </section>

      <section id="research" className="org-prose">
        <h2 className="essay-h2">Our approach</h2>
        <p className="essay-p">
          Imagine a sorting office choosing a new system to read handwritten postcodes. It has a dozen trained networks and a file of weights for each one. Could we tell which readers are likely to make the fewest mistakes just by looking at those files?
        </p>
        <p className="essay-p">
          To find out, we could give each reader the same set of envelopes and record how often it gets the postcode right. Each file would then have a score. A second model could learn to predict that score from the weights. This is one example of{" "}
          <GlossaryTerm term="Weight-space learning" definition="Learning patterns across networks by treating each set of weights as an example.">weight-space learning</GlossaryTerm>.
        </p>
        <p className="essay-p">
          The test would be to set aside some readers before training the second model. How close would its estimates come to their actual scores?
        </p>

        <h2 className="essay-h2">Comparing networks</h2>
        <p className="essay-p">
          Two files can look quite different and still describe the same network. If we move a neuron and all its connections to a different position in its layer, the numbers change places, but the reader gives the same answer for every input.
        </p>
        <p className="essay-p">
          One way to look past that ordering is to describe each layer with a few numbers, such as the average weight and the spread around it. Those summaries are easy to compare, but they leave out which neurons are connected to one another.
        </p>
        <p className="essay-p">
          Two readers with the same score could still make very different mistakes. In <Link href={study} className="inline-ref">Learning in Weight Space</Link>, we ask whether we could predict those mistakes and correct them without introducing new ones.
        </p>
        <StudyDiagram />
      </section>

      <section id="publications" className="org-prose">
        <h2 className="essay-h2">Publications</h2>
        <p className="essay-p">
          We haven’t published any papers or research notes yet.
        </p>
      </section>

      <section id="open-source" className="org-prose">
        <h2 className="essay-h2">Open Source</h2>
        <p className="essay-p">
          We intend to share the code, model weights and instructions needed to reproduce our experiments. We’ll link to those resources here when we have work to release.
        </p>
      </section>

      <section id="about" className="org-prose">
        <h2 className="essay-h2">About Still Weights</h2>
        <p className="essay-p">
          Still Weights is an independent AI research initiative by <a className="inline-ref" href="https://www.linkedin.com/in/aditya-singh-b60a04362/">Aditya Singh</a>. The name comes from the moment training stops. The weights are fixed, but the network can use them to recognise handwriting it has never seen. We want to understand how those numbers make that possible.
        </p>
      </section>
    </div>
    </>
  );
}
