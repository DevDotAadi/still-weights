import { SevenPlate } from "@/components/visuals/SevenPlate";
import { ReaderComparison } from "@/components/visuals/ReaderComparison";
import type { Metadata } from "next";
import { WeightNetwork } from "@/components/visuals/WeightNetwork";
import { AUTHOR_HANDLE, AUTHOR_NAME, ESSAY_PATH, SITE_NAME, SITE_URL } from "@/lib/site";

const essayTitle = "Learning in Weight Space";
const essayHeadline =
  "Can we predict the mistakes a neural network will make just by looking at its weights?";
const essayDescription =
  "Can we predict the mistakes a neural network will make just by looking at its weights? An essay on weights as data, symmetry, and the limits of model repair.";
const essayUrl = `${SITE_URL}${ESSAY_PATH}`;

export const metadata: Metadata = {
  title: essayTitle,
  description: essayDescription,
  alternates: {
    canonical: ESSAY_PATH,
  },
  openGraph: {
    title: `${essayTitle} | ${SITE_NAME}`,
    description: essayDescription,
    url: essayUrl,
    type: "article",
    siteName: SITE_NAME,
    authors: [AUTHOR_NAME],
  },
  twitter: {
    card: "summary_large_image",
    creator: AUTHOR_HANDLE,
    title: `${essayTitle} | ${SITE_NAME}`,
    description: essayDescription,
  },
};

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: essayHeadline,
  name: essayTitle,
  description: essayDescription,
  url: essayUrl,
  author: { "@id": `${SITE_URL}/#author` },
  publisher: { "@id": `${SITE_URL}/#organization` },
  isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
};

export default function LearningInWeightSpacePage() {
  return (
    <article className="report">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <header>
        <SevenPlate />
        <h1 className="essay-h1">Can we predict the mistakes a neural network will make just by looking at its weights?</h1>
        <p>Learning in Weight Space · An essay by Aditya Singh</p>
      </header>
      <p>
        Both digits above are sevens. To a machine that learnt to read handwriting without crossbars, the second might look like a four. At Still Weights, we want to know whether we could spot that weakness before showing the machine either digit.
      </p>
      <nav aria-label="Essay sections" className="report-nav">
        <a href="#data">Weights</a>
        <a href="#evidence">Evidence</a>
        <a href="#symmetry">Symmetry</a>
        <a href="#repair">Repair</a>
        <a href="#questions">Questions</a>
        <a href="#references">References</a>
      </nav>
      <section id="data">
        <h2 className="essay-h2">Neural networks as data</h2>
        <p>
          To teach a machine to read digits, we pair each image with a label. A scribble like either of the ones above gets the label <strong>7</strong>. Now imagine a different task. We want to teach a machine to recognise which digit readers will struggle with crossed sevens.
        </p>
        <p>
          Each example would be a whole reader. Its weights would be the input, and its error rate on a set of crossed sevens would be the label. We’d need to run those readers to collect the labels. Once trained, our second model could estimate a new reader’s error rate from its weights alone.
        </p>
        <h3>Where the numbers live</h3>
        <p>
          Start with a network small enough to see in full. It takes two numbers as inputs. Three hidden units, A, B and C, each multiply those inputs by a pair of weights, add the products and replace negative sums with zero. A final set of weights combines the three answers into one number.
        </p>
        <WeightNetwork />
        <p>
          In the first matrix, each row belongs to one hidden unit. The second matrix gives the weight of each unit’s contribution to the output. Together, the nine weights give the coordinates of one point in <strong>weight space</strong>. Moving the slider moves that point along one axis.
        </p>
      </section>
      <section id="evidence">
        <h2 className="essay-h2">What the weights might reveal</h2>
        <p>
          In <a className="inline-ref" href="#accuracy">a study of image classifiers</a>, Unterthiner and colleagues found that even simple summaries of a network’s weights could help predict its accuracy on unseen images. Could we go further and predict which images a reader will get wrong?
        </p>
        <ReaderComparison />
        <p>
          Imagine a sorting office choosing between these two readers. In a town where almost everyone crosses their sevens, Reader A looks like the better choice. In a town where almost nobody does, we might favour Reader B. Ten examples are far too few to decide, but they tell us what to test next.
        </p>
      </section>
      <section id="symmetry">
        <h2 className="essay-h2">Different weights, identical behaviour</h2>
        <p>
          Look back at units A and B in <a href="#network" className="inline-ref">Fig. 1</a>. Exchange their rows in the first matrix and their corresponding columns in the second. The output adds the same contributions in a different order. With the original settings, the sum changes from 3 + 2 − 3 to 2 + 3 − 3. Both give 2. The same reasoning holds for every input, even though the two networks occupy different points in weight space.
        </p>
        <p>
          A large distance between two lists of weights can therefore reflect how someone numbered the neurons. If a model predicts a different error rate after this exchange, it’s sensitive to a choice that makes no difference to the reader.
        </p>
        <p>
          <a className="inline-ref" href="#alignment">Git Re-Basin</a> explores how to align neurons across models before combining them. Networks with different layer sizes pose another problem. There may be no one-to-one correspondence to recover.
        </p>
      </section>
      <section id="repair">
        <h2 className="essay-h2">From diagnosis to repair</h2>
        <p>
          Suppose we could identify a reader that struggles with crossed sevens. Which weights would we change? The horizontal stroke that distinguishes a crossed seven from a plain one also appears in a four. A change that helps with one digit could introduce errors on the other.
        </p>
        <p>
          One way to propose changes is to have a network generate weights for another network. Ha and colleagues explored this idea in <a className="inline-ref" href="#generation">HyperNetworks</a>. For a targeted repair, we’d want to know how small a change could work, which other predictions it affected and whether the improvement held up on unfamiliar handwriting.
        </p>
      </section>
      <section id="questions">
        <h2 className="essay-h2">Open questions</h2>
        <ul>
          <li>Could we learn to spot a weakness in one family of networks and recognise it in another with a different architecture?</li>
          <li>Can a model predict a specific failure from weights alone more reliably than it can from a handful of example predictions?</li>
          <li>How could we tell whether a proposed repair would harm a group of examples we hadn’t thought to test?</li>
        </ul>
      </section>
      <section id="references">
        <h2 className="essay-h2">Related work</h2>
        <ol>
          <li id="accuracy">Unterthiner et al. (2020). <a className="inline-ref" href="https://arxiv.org/abs/2002.11448">Predicting Neural Network Accuracy from Weights</a>.</li>
          <li id="alignment">Ainsworth, Hayase and Srinivasa (2022). <a className="inline-ref" href="https://arxiv.org/abs/2209.04836">Git Re-Basin: Merging Models modulo Permutation Symmetries</a>.</li>
          <li id="generation">Ha, Dai and Le (2016). <a className="inline-ref" href="https://arxiv.org/abs/1609.09106">HyperNetworks</a>.</li>
        </ol>
      </section>
    </article>
  );
}
