import { content } from '~/content/site'

import { Leaves } from './art/Leaves'
import { CardRow } from './CardRow'

const STAR = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6-5.9-3.3-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z'

// Up to this many characters, a quote is set larger so that its card does not look empty.
const SHORT_QUOTE = 80

function Stars(): React.ReactElement {
  return (
    <svg className="review__icons" viewBox="0 0 120 24" aria-hidden="true" focusable="false">
      {[0, 24, 48, 72, 96].map((x) => (
        <path key={x} transform={`translate(${x} 0)`} d={STAR} />
      ))}
    </svg>
  )
}

const REVIEW_CARDS = content.reviews.items.map((review) => ({
  key: review.name,
  content: (
    <figure className={review.quote.length <= SHORT_QUOTE ? 'review review--short' : 'review'}>
      <p className="review__stars">
        <Stars />
        <span className="visually-hidden">{content.reviews.starsLabel}</span>
      </p>
      <blockquote>
        <p>{review.quote}</p>
      </blockquote>
      <figcaption>
        <strong>{review.name}</strong>
        <time dateTime={review.isoDate}>{review.date}</time>
      </figcaption>
    </figure>
  ),
}))

/** What patients wrote about the consultation, as a row that scrolls sideways. */
export function Reviews(): React.ReactElement {
  const { reviews } = content
  return (
    <section className="band band--mist has-leaves" id="avaliacoes" aria-labelledby="reviews-title">
      <Leaves scene="reviews" />
      <div className="container">
        <p className="eyebrow">{reviews.eyebrow}</p>
        <h2 id="reviews-title">{reviews.title}</h2>
        <p className="lead">{reviews.lead}</p>
        <CardRow
          id="reviews-row"
          labelledBy="reviews-title"
          labels={reviews.controls}
          cards={REVIEW_CARDS}
        />
        <p className="row-note">{reviews.note}</p>
      </div>
    </section>
  )
}
