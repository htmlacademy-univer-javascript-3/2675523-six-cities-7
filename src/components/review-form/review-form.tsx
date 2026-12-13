import { Fragment, useState, type ChangeEvent, type FormEvent } from 'react';
import { useDispatch } from 'react-redux';
import { type AppDispatch } from '../../store';
import { postReview } from '../../store/offer-page-actions';
import {
  MAX_REVIEW_LENGTH,
  MIN_REVIEW_LENGTH,
  NO_RATING,
  REVIEW_STAR_HEIGHT,
  REVIEW_STAR_WIDTH,
} from '../../constants';

type ReviewFormProps = {
  offerId: string;
  isSubmitting: boolean;
  errorMessage: string | null;
};

const RATINGS = [
  { value: 5, title: 'perfect', inputId: '5-stars' },
  { value: 4, title: 'good', inputId: '4-stars' },
  { value: 3, title: 'not bad', inputId: '3-stars' },
  { value: 2, title: 'badly', inputId: '2-stars' },
  { value: 1, title: 'terribly', inputId: '1-star' },
];

function ReviewForm({ offerId, isSubmitting, errorMessage }: ReviewFormProps) {
  const dispatch = useDispatch<AppDispatch>();
  const [rating, setRating] = useState(NO_RATING);
  const [review, setReview] = useState('');
  const isSubmitDisabled = isSubmitting
    || rating === NO_RATING
    || review.length < MIN_REVIEW_LENGTH
    || review.length > MAX_REVIEW_LENGTH;

  const handleRatingInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setRating(Number(event.currentTarget.value));
  };
  const handleReviewTextareaChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setReview(event.currentTarget.value);
  };

  function handleReviewFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void dispatch(postReview({ offerId, comment: review, rating })).then((result) => {
      if (postReview.fulfilled.match(result)) {
        setRating(NO_RATING);
        setReview('');
      }
    });
  }

  return (
    <form className="reviews__form form" onSubmit={handleReviewFormSubmit}>
      <label className="reviews__label form__label" htmlFor="review">Your review</label>
      <div className="reviews__rating-form form__rating">
        {RATINGS.map(({ value, title, inputId }) => (
          <Fragment key={inputId}>
            <input
              className="form__rating-input visually-hidden"
              name="rating"
              value={value}
              id={inputId}
              type="radio"
              checked={rating === value}
              disabled={isSubmitting}
              onChange={handleRatingInputChange}
            />
            <label htmlFor={inputId} className="reviews__rating-label form__rating-label" title={title}>
              <svg className="form__star-image" width={REVIEW_STAR_WIDTH} height={REVIEW_STAR_HEIGHT}>
                <use xlinkHref="#icon-star" />
              </svg>
            </label>
          </Fragment>
        ))}
      </div>
      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        minLength={MIN_REVIEW_LENGTH}
        maxLength={MAX_REVIEW_LENGTH}
        required
        disabled={isSubmitting}
        value={review}
        onChange={handleReviewTextareaChange}
      />
      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set <span className="reviews__star">rating</span> and describe your stay with at least <b className="reviews__text-amount">{MIN_REVIEW_LENGTH} characters</b>.
        </p>
        {errorMessage && <p role="alert">{errorMessage}</p>}
        <button className="reviews__submit form__submit button" type="submit" disabled={isSubmitDisabled}>Submit</button>
      </div>
    </form>
  );
}

export default ReviewForm;
