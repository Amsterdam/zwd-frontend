import styles from "./TagList.module.css"

type Props = {
  tags: components["schemas"]["Tag"][]
}

/** The tags of a HOA, each in a neutral block. */
export const TagList: React.FC<Props> = ({ tags }) => (
  <ul className={styles.tagList}>
    {tags.map(({ id, name }) => (
      <li key={id} className={styles.tag}>
        {name}
      </li>
    ))}
  </ul>
)

export default TagList
