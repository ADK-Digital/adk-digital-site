# Project-fit model

The tool uses the 100-dimensional English GloVe embeddings distributed in [wink-embeddings-sg-100d 1.1.0](https://www.npmjs.com/package/wink-embeddings-sg-100d/v/1.1.0). The package uses the [MIT license](LICENSE-wink.txt) and credits the underlying [GloVe data under PDDL 1.0](ACKNOWLEDGEMENT.md).

The static site serves both model files from this directory. The page requests them on the first submission and reuses the matcher in memory on that page. Browser JavaScript performs inference. The field has no submission name, and the code uses the text only as input to the matcher.

To reproduce the model files, read `wink-embeddings-sg-100d.json` from the pinned package. Keep the first 10,000 entries in `words` matching `^[a-z]+$`, in source order. Write that array as compact JSON followed by a newline. For each word, divide the first 100 entries of `vectors[word]` by the norm at entry 100, multiply by 256, round with JavaScript Math.round, and clamp to −127 through 127. Write each row as 100 signed bytes in vocabulary order.

At inference the matcher subtracts the average vocabulary vector, averages the known words in the request, and normalizes the result. Cosine similarity ranks authored descriptions of the three services and a set of requests outside the listed services. Coverage, score, and margin thresholds route lower-confidence requests to Services and Contact. These are English word embeddings with a limited vocabulary. They can recognize some paraphrases and can miss negation, unusual terminology, and mixed requests.
