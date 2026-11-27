# Scientific Metrics & Statistical Methodology

## Answer Quality Metrics

### Exact Match (EM)

$$\text{EM} = \begin{cases} 1 & \text{if } \text{prediction} = \text{reference} \\ 0 & \text{otherwise} \end{cases}$$

### Normalized Exact Match (NEM)

Normalizes text by removing articles, punctuation, and extra whitespace before testing equivalence against reference answers or accepted aliases.

### Token F1

Measures the harmonic mean of token precision and token recall over normalized token bags:
$$F_1 = 2 \cdot \frac{\text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}$$

## Retrieval Quality Metrics

- **Recall@K**: Proportion of required evidence messages retrieved in the top $K$ candidates.
- **Precision@K**: Proportion of top $K$ candidates that constitute ground-truth evidence.
- **MRR (Mean Reciprocal Rank)**: Reciprocal rank of the first relevant evidence message:
  $$\text{MRR} = \frac{1}{\text{rank}_1}$$
- **nDCG (Normalized Discounted Cumulative Gain)**: Evaluates ranked evidence placement with logarithmic discount.
- **Noise Ratio**: Proportion of retrieved tokens that do not correspond to evidence.

## Statistical Inference

- **Conversation-Clustered Bootstrap CI**: Rather than assuming tasks are independent observations, 1,000 resamples are drawn over `conversation_id` clusters.
- **Paired Hypothesis Testing**: Evaluates performance deltas on matched task sets to compute empirical two-sided p-values.
