import styles from "./AmsterdamCrossSpinner.module.css"

type Props = {
  /** What is loading, for screen readers. */
  label?: string
}

/**
 * The spinner for a whole page that is loading: the three crosses of
 * Amsterdam, turning one after the other (from zaken-frontend).
 */
export const AmsterdamCrossSpinner: React.FC<Props> = ({
  label = "De pagina wordt geladen"
}) => (
  <div className={styles.fullPageContainer} role="status" aria-label={label}>
    <div className={styles.svgContainer}>
      {[0, 1, 2].map((index) => (
        <svg
          key={index}
          className={styles.cross}
          style={{ animationDelay: `${index * 0.75}s` }}
          width="187"
          height="187"
          viewBox="0 0 187 187"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M0 149.03L55.885 93.142L0 37.253L37.252 0L93.142 55.886L149.027 0L186.284 37.253L130.393 93.142L186.284 149.03L149.027 186.284L93.142 130.397L37.263 186.284L0 149.03Z" />
        </svg>
      ))}
    </div>
  </div>
)

export default AmsterdamCrossSpinner
