import { type Review as ReviewType } from '../../types/review';
import Review from '../review/review';
import { MAX_REVIEWS_COUNT } from '../../constants';

type ReviewsListProps = {
  reviews: ReviewType[];
};

function ReviewsList({ reviews }: ReviewsListProps) {
  const sortedReviews = [...reviews].sort((first, second) => Date.parse(second.date) - Date.parse(first.date));
  const visibleReviews = sortedReviews.slice(0, MAX_REVIEWS_COUNT);

  return (
    <>
      <h2 className="reviews__title">
        Reviews &middot; <span className="reviews__amount">{reviews.length}</span>
      </h2>
      <ul className="reviews__list">
        {visibleReviews.map((review) => <Review review={review} key={review.reviewId} />)}
      </ul>
    </>
  );
}

export default ReviewsList;
